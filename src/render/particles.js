// 輪下碎屑放在同一個點雲。只送出還在動的前段，停車後連 draw call 一起停掉。
import * as THREE from 'three';
import { U, worldMat } from './glsl.js';

const LIMIT = 320;
export const DUST = 0, LEAF = 1, CLOD = 3, DROP = 4, SPRAY = 5;
const vs = /* glsl */`
in vec4 aC;in vec2 aS;in vec3 aV;
uniform float uH;
out vec4 vC;
flat out vec3 vS;
out vec2 vO;
void main(){
  vec4 p=viewMatrix*vec4(position,1.);
  gl_Position=projectionMatrix*p;
  float px=aS.x*uH*projectionMatrix[1][1]*.5/max(-p.z,.05);
  gl_PointSize=clamp(px,1.,uH*.17);
  float d=length(p.xyz),k=aS.y;
  vec3 beam=uSunCol*farShade(position)/PI;
  float back=pow(sat(dot(position-uCam,uSunDir)/max(d,.01)),4.);
  vec3 L=beam*(.31+.51*back)+ambient(vec3(0,1,0));
  float fade=smoothstep(.42,k<.5||k>=5.?1.9:.91,d)*sat(px);
  if(k>=1.&&k<5.)fade*=1.-smoothstep(.055,.175,px/uH);
  vC=vec4(aerial(aC.rgb*L,position),fade*aC.a);
  /* 水絲用這一幀鏡頭的投影，相片模式下也可以繞著定住的水珠看。 */
  vec2 dir=vec2(1.,0.);
  if(k>3.99&&k<4.99){
    vec3 vel=mat3(viewMatrix)*aV;
    vec2 uv=(vel.xy-p.xy*vel.z/min(p.z,-.1))*vec2(1.,-1.);
    if(dot(uv,uv)>.001)dir=normalize(uv);
  }else if(k>.5&&k<4.)dir=vec2(cos(aV.x),sin(aV.x));
  vS=vec3(k,dir);
  vO=position.xz*.05;
}`;
const fs = /* glsl */`
in vec4 vC;
flat in vec3 vS;
in vec2 vO;
void main(){
  vec2 q=gl_PointCoord*2.-1.;
  float r=dot(q,q),k=vS.x,alpha,shade=1.;
  if(k<.5){
    float n=nz(q*.21+vO).r*.6+nz(q*.54-vO).g*.4;
    alpha=smoothstep(.32,.90,n+(1.-r)*.41-.06)*(1.-smoothstep(.32,1.,r));
  }else if(k>4.99){
    alpha=exp(-r*3.5)*(1.-smoothstep(.42,1.,r));
  }else{
    vec2 t=vec2(dot(q,vS.yz),dot(q,vec2(-vS.z,vS.y)));
    if(k>3.99){ /* 投影的方向隨鏡頭變。前端較亮，尾端逐漸收細 */
      float w=abs(t.y)*mix(5.9,3.8,t.x*.5+.5);
      alpha=1.-smoothstep(.37,1.,w*w+t.x*t.x);
      shade=.87+.55*smoothstep(-.1,.45,t.x);
    }else if(k>2.99){ /* 稍有稜角的泥粒，背光面暗 */
      float s=fract(k);
      vec2 e=vec2(t.x+.17*t.y,t.y*(1.18+.48*s));
      float edge=dot(e,e)*1.32+abs(e.y+e.x*(s-.65))*.27+.28*e.x;
      edge=max(edge,dot(e,vec2(-1.23,1.07))+.16);
      alpha=1.-smoothstep(.61,.99,edge);
      shade=mix(1.62,.53,smoothstep(-.31,.34,q.y+.23*sin(7.*t.x+s*11.)));
    }else{ /* 轉動的細葉，葉脈有弧度 */
      float vein=t.y-.20*t.x*t.x+.09;
      alpha=1.-smoothstep(.68,1.,abs(vein)*5.2+abs(t.x)*.96);
      shade=mix(.7,1.28,smoothstep(-.05,.04,vein));
    }
  }
  oC=vec4(vC.rgb*shade,vC.a*alpha);
}`;

export class ParticleCloud {
  constructor() {
    const g = new THREE.BufferGeometry();
    const part = (key, n) => {
      const a = new THREE.BufferAttribute(new Float32Array(LIMIT * n), n).setUsage(THREE.DynamicDrawUsage);
      g.setAttribute(key, a); return a.array;
    };
    this.pp = part('position', 3); this.pc = part('aC', 4); this.ps = part('aS', 2); this.dir = part('aV', 3);
    this.pv = new Float32Array(LIMIT * 8);
    this.attrs = Object.values(g.attributes);
    this.height = { value: 1080 };
    this.pts = new THREE.Points(g, worldMat({ transparent: true, depthWrite: false, uniforms: { uH: this.height }, vs, fs }));
    this.pts.frustumCulled = false; this.pts.renderOrder = 960;
    this.count = 0; this.pts.visible = false;
  }
  clear() {
    if (!this.count) return;
    this.pc.fill(0, 0, this.count * 4);
    this.count = 0; this.pts.visible = false;
  }
  spawn(x, y, z, vx, vy, vz, life, size, kind, r, g, b, alpha, grow = 0, spin = 0) {
    if (this.count >= LIMIT) return;
    const i = this.count++, j = i * 3, k = i * 4, o = i * 8;
    const { pp, pc, ps, pv } = this;
    pp[j] = x; pp[j + 1] = y; pp[j + 2] = z;
    pc[k] = r; pc[k + 1] = g; pc[k + 2] = b; pc[k + 3] = alpha;
    ps[i * 2] = size; ps[i * 2 + 1] = kind;
    pv[o] = vx; pv[o + 1] = vy; pv[o + 2] = vz; pv[o + 3] = life;
    pv[o + 4] = life; pv[o + 5] = grow; pv[o + 6] = alpha; pv[o + 7] = spin;
  }
  step(dt, height) {
    if (!this.count) return;
    const { pp, pc, ps, pv, dir } = this, wind = U.uWind.value;
    const air = Math.exp(-2.3 * dt), drag = Math.exp(-.8 * dt), stone = Math.exp(-.36 * dt);
    for (let i = 0; i < this.count; i++) {
      const o = i * 8, j = i * 3, k = i * 4;
      const life = pv[o + 3] -= dt;
      if (life <= 0) {
        // 最後一顆補到空位，這一格也要積分。
        const n = --this.count;
        if (n !== i) {
          pp.copyWithin(j, n * 3, n * 3 + 3); pc.copyWithin(k, n * 4, n * 4 + 4);
          ps.copyWithin(i * 2, n * 2, n * 2 + 2); pv.copyWithin(o, n * 8, n * 8 + 8);
          i--;
        }
        pc[n * 4 + 3] = 0;
        continue;
      }
      const kind = ps[i * 2 + 1], soft = kind === DUST || kind === SPRAY, leaf = kind === LEAF;
      const f = soft || leaf ? air : kind >= DROP ? drag : stone;
      const g = kind === DUST ? .32 : kind === SPRAY ? 1.6 : leaf ? 6.5 : 9.81;
      const vx = pv[o] *= f, vy = pv[o + 1] = pv[o + 1] * f - g * dt, vz = pv[o + 2] *= f;
      const w = soft || leaf ? wind.z * (leaf ? .34 : .52) : 0;
      pp[j] += (vx + wind.x * w) * dt; pp[j + 1] += (vy + g * dt * .5) * dt; pp[j + 2] += (vz + wind.y * w) * dt;
      if (kind === DROP) {
        dir[j] = vx; dir[j + 1] = vy; dir[j + 2] = vz;
      } else if (!soft) dir[j] = life * pv[o + 7];
      const l = life / pv[o + 4];
      pc[k + 3] = pv[o + 6] * Math.min(1, l * (soft ? 1.75 : 3.8), soft ? (1 - l) * 9 : 1);
      ps[i * 2] += pv[o + 5] * dt;
    }
    this.height.value = height;
    this.pts.visible = this.count > 0;
    this.pts.geometry.setDrawRange(0, this.count);
    if (this.count) for (const a of this.attrs) {
      a.clearUpdateRanges(); a.addUpdateRange(0, this.count * a.itemSize); a.needsUpdate = true;
    }
  }
}
