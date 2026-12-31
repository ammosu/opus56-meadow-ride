// 重力流：一條往上流的薄水膜。斷面是淺淺的 U 形，轉彎時整面側傾；中間偏左偏右遊走的亮帶是「主流」，騎在上面推力最大。
import { guideParts } from '../render/guide.js';
import { flowVS, flowFS } from '../render/flow.js';
import { ZCUT } from './parts.js'; import * as THREE from 'three'; import { U, worldMat } from '../render/glsl.js'; import { Build, V, TAU } from './build.js'; import { LT, DK, GL, CU, ST } from './dock.js'; import { rng, lerp, clamp, sat } from '../core/noise.js';
const HW = 3.9, PROF = [-1.36, -1.27, -1.17, -1.08, -1, -.8, -.5, -.2, .1, .4, .65, .85, 1, 1.08, 1.17, 1.27, 1.36];
export const lift = v => { const e = Math.max(0, Math.abs(v) - .96); return e * e * 6.2; };
// 光帶上某一點的座標架：路徑方向、往右、往上（含側傾）
export function frame(W, s) { const i = clamp(Math.floor(s), 0, W.len - 1), a = W.way[Math.max(0, i - 1)], c = W.way[Math.min(W.len, i + 2)], q = W.way[i], r = W.way[i + 1], f = s - i, T = V(c[0] - a[0], c[1] - a[1], c[2] - a[2]).normalize(), h = Math.hypot(T.x, T.z) || 1, R0 = V(-T.z / h, 0, T.x / h), N0 = R0.clone().cross(T), k = W.bankAt(s), R = R0.clone().multiplyScalar(Math.cos(k)).addScaledVector(N0, -Math.sin(k)), N = R.clone().cross(T); return { o: V(lerp(q[0], r[0], f), lerp(q[1], r[1], f), lerp(q[2], r[2], f)), T, R, N, R0, N0 }; }
/* 光帶與花瓣畫在雲之後（fx.beamScene）：主場景的半透明不寫深度，會被後面的雲整片蓋掉。那裡沒有深度緩衝，要自己比 */
export function buildStream(W, u) {
  const p = [], uv = [], ln = [], nn = [], tt = [], ix = [], M = PROF.length; for (let i = 0, r = 0; i <= W.len; i += 2, r++) { const { o, T, R, N } = frame(W, i), lane = W.lane(i), lateral = Math.cos(W.bankAt(i)); for (const v of PROF) { const x = v * HW * (1 - .10 * Math.max(0, Math.abs(v) - 1)), y = lift(v); p.push(o.x + R.x * x + N.x * y, o.y + R.y * x + N.y * y, o.z + R.z * x + N.z * y); uv.push(i, v); ln.push(lane, lateral); nn.push(N.x, N.y, N.z); tt.push(T.x, T.y, T.z); } if (r) for (let j = 0; j < M - 1; j++) { const k = r * M + j; ix.push(k - M, k - M + 1, k, k - M + 1, k + 1, k); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aU', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('aL', new THREE.Float32BufferAttribute(ln, 2)); g.setAttribute('aN', new THREE.Float32BufferAttribute(nn, 3)); g.setAttribute('aT', new THREE.Float32BufferAttribute(tt, 3)); g.setIndex(ix);
  const mt = worldMat({ transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, uniforms: { ...u, uExposure: U.uExposure }, vs: flowVS, fs: flowFS });
  const m = new THREE.Mesh(g, mt); m.frustumCulled = false; m.renderOrder = 956;
  m.add(edgeLights(W,u));
  return m;
}

// 兩側的細光索與島緣共用一次繪製。跟著水膜側傾，島上則沿草坡起伏。
function edgeLights(W,u) {
  const pos=[], coords=[], indices=[];
  function strand(count, island, point) {
    const start=coords.length;
    let prev, along=0;
    for (let i=0;i<=count;i++) {
      const {base,up,s}=point(i);
      if (prev) along+=base.distanceTo(prev);
      const k=pos.length/3;
      for (const h of [0,1]) {
        const p=base.clone().addScaledVector(up,h);
        pos.push(p.x,p.y,p.z);
        coords.push(s ?? along,h,+island);
      }
      if (i) indices.push(k-2,k-1,k,k,k-1,k+1);
      prev=base;
    }
    // 島緣是一整圈，讓接縫兩側的起伏和亮度連續。
    if (island) {
      const period=TAU/.49, scale=Math.round(along/period)*period/along;
      for (let i=start;i<coords.length;i+=3) coords[i]*=scale;
    }
  }
  for (const side of [-1,1]) strand(Math.ceil(W.len/2),false,i=>{
    const s=Math.min(i*2,W.len), {o,R,N}=frame(W,s);
    return {base:o.addScaledVector(R,side*3.54),up:N,s};
  });
  const count=1536;
  strand(count,true,i=>{
    const [rx,rz]=W.rim(TAU*i/count,.977);
    const edge=W.islandEdge(rx,rz), offset=edge.gap-1.85;
    const x=rx+offset*edge.x,z=rz+offset*edge.z;
    // 崖壁從草坡急降，取內側草坡高度，避免光線藏在坡底。
    const ground=W.isleH(x,z), lip=W.isleH(x-2.25*edge.x,z-2.25*edge.z);
    return {base:V(x,Math.max(ground,lip)+.18,z),up:V(0,1,0)};
  });
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('aEdge',new THREE.Float32BufferAttribute(coords,3));
  geo.setIndex(indices);
  const mat=worldMat({
    transparent:true,depthWrite:false,depthTest:false,side:THREE.DoubleSide,
    uniforms:{...u,uExposure:U.uExposure},
    vs:`in vec3 aEdge;
      out vec3 vW,vEdge;
      void main(){
        vW=position; vEdge=aEdge;
        gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
      }`,
    fs:`in vec3 vW,vEdge;
      uniform sampler2D tZb;
      uniform float uExposure,uRev,uLen,uStill;
      void main(){
        ${ZCUT}
        float s=vEdge.x,h=vEdge.y,island=vEdge.z;
        float d=distance(uCam,vW);
        float fade=1.-smoothstep(38.,98.,d);
        if(island<.5) fade*=smoothstep(0.,5.,uRev*uLen*1.04-s)*(1.-smoothstep(uLen-15.,uLen,s));
        float wave=cos(s*.49);
        float y=h-(.63+.047*wave);
        float w=max(.026,.68*fwidth(y));
        float thread=exp(-y*y/(w*w))*.026/w;
        float halo=exp(-y*y*65.);
        float post=exp(-220.*(1.-wave))*(1.-smoothstep(.62,.73,h))*smoothstep(0.,.11,h);
        float gleam=.5+.5*cos(.49*s-uTime*.68*(1.-uStill));
        float alpha=fade*(.88*thread+.26*halo+.46*post);
        if(alpha<.003) discard;
        vec3 col=mix(vec3(.045,.28,.32),vec3(.67,1.32,1.28),min(1.,thread*1.42+.22*post));
        col*=(.88+.18*gleam)/max(.01,uExposure);
        oC=vec4(aerial(col,vW),min(.94,alpha));
      }`
  });
  const mesh=new THREE.Mesh(geo,mat);
  mesh.renderOrder=957;
  return mesh;
}
// 導流環：一百多公尺一個，浮在光帶外圍把流束約束住；車穿過去會亮、會被推一把
export function buildHoops(W) {
  const b = new Build(), parts = guideParts(b), R = rng(17); W.hoops.forEach((s, i) => { const f = frame(W, s), C = f.o.clone().addScaledVector(f.N, 1.5), r = 7.0, code = 100 + s, a0 = R() * TAU; const at = a => ({ X: f.R.clone().multiplyScalar(Math.cos(a)).addScaledVector(f.N, Math.sin(a)), Y: f.T }), P = (a, q) => C.clone().addScaledVector(at(a).X, q);
    for (let j = 0; j < 3; j++) { const u0 = a0 + j / 3 * TAU + .10, u1 = a0 + (j + 1) / 3 * TAU - .10, um = (u0 + u1) / 2, sw = (prof, r0, x0, x1, n, c, e = -code) => b.sweep(prof, t => { const a = lerp(x0, x1, t); return { o: P(a, r0), ...at(a) }; }, n, c, e);
      sw([[-.26, -.50], [.20, -.62], [.52, -.34], [.52, .34], [.20, .62], [-.26, .50]], r, u0, u1, 16, LT); sw([[-.32, -.13], [-.25, -.13], [-.25, .13], [-.32, .13]], r, u0 + .02, u1 - .02, 16, GL, code); sw([[.50, -.16], [.62, -.10], [.62, .10], [.50, .16]], r, u0 + .06, u1 - .06, 12, DK); for (const u of [u0, u1]) sw([[-.42, -.66], [.62, -.72], [.76, 0], [.62, .72], [-.42, .66]], r, u - .035, u + .035, 1, DK); for (const u of [-.45, -.15, .15, .45]) sw([[-.36, -.70], [.42, -.74], [.42, -.60], [-.36, -.54]], r, um + u - .03, um + u + .03, 1, CU);
      /* 背上的散熱片與姿態噴口 */ sw([[.5, -.4], [1.15, -.2], [1.15, .2], [.5, .4]], r, um - .05, um + .05, 1, DK); sw([[1.15, -.12], [1.3, -.12], [1.3, .12], [1.15, .12]], r, um - .035, um + .035, 1, GL, code);
      parts.mark(C,f,r,um);
    }
  });
  // 島上的收流門：石座半埋在草裡，流束在這裡散掉
  { const s = W.len - 13, f = frame(W, s), C = f.o.clone().add(V(0, .4, 0)), up = V(0, 1, 0), Q = V(f.T.x, 0, f.T.z).normalize(), code = 100 + s, at = a => ({ X: f.R0.clone().multiplyScalar(Math.cos(a)).addScaledVector(up, Math.sin(a)), Y: Q }), sw = (prof, x0, x1, n, c, e = -code) => b.sweep(prof, t => { const a = lerp(x0, x1, t), q = at(a); return { o: C.clone().addScaledVector(q.X, 6.4), ...q }; }, n, c, e);
    for (const m of [0, 1]) { const g = x => m ? Math.PI - x : x; sw([[-.42, -.70], [.36, -.86], [.78, -.40], [.78, .40], [.36, .86], [-.42, .70]], g(-.12), g(1.18), 14, LT, 0); sw([[-.49, -.14], [-.41, -.14], [-.41, .14], [-.49, .14]], g(-.05), g(1.12), 14, GL, code); sw([[.76, -.18], [.92, -.10], [.92, .10], [.76, .18]], g(.1), g(1.05), 10, DK, 0); for (const u of [.16, .46, .76, 1.06]) sw([[-.50, -.80], [.40, -.98], [.92, 0], [.40, .98], [-.50, .80]], g(u - .03), g(u + .03), 1, u > 1 ? CU : DK, 0); const X = f.R0.clone().multiplyScalar(m ? -1 : 1), o = C.clone().addScaledVector(X, 6.5); b.beam([o.clone().add(V(0, -3, 0)), o.clone().add(V(0, .9, 0))], Q, 1.7, 1.25, ST, 0, 2); b.beam([o.clone().add(V(0, .9, 0)), o.clone().add(V(0, 1.15, 0))], Q, 1.45, 1.05, DK, 0, 1); } }
  return parts.finish();
}
// 被流帶上來的花瓣、草屑與水珠：只在騎士前後一段，位置每格在 CPU 上算
export class Motes {
  constructor(W, u) { this.W = W; const N = this.N = 112, R = rng(5), g = this.g = new THREE.BufferGeometry(); this.o = Array.from({ length: N }, () => ({ s: R() * 130, v: 7 + 13 * R(), x: (R() * 2 - 1) * 6.5, y: .25 + R() * R() * 5.5, p: R() * 9, k: R() })); this.p = new Float32Array(N * 3); const c = new Float32Array(N * 4); this.o.forEach((o, i) => { const C = o.k < .40 ? [.80, .72, .74, 1] : o.k < .72 ? [.30, .36, .10, .8] : [.75, .88, 1, .5]; c.set(C, i * 4); }); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('aC', new THREE.BufferAttribute(c, 4)); this.m = new THREE.Points(g, worldMat({ transparent: true, depthWrite: false, depthTest: false, uniforms: { ...u, uHh: this.hh = { value: 450 } }, vs: /* glsl */`in vec4 aC;uniform float uHh;out vec4 vC;out vec2 vR;out vec3 vW;void main(){vC=aC;vW=position;float d=distance(position,uCam),f=float(gl_VertexID);vC.a=smoothstep(1.6,4.5,d)*(1.-smoothstep(53.,87.,d))*.85;float a=uTime*(2.+fract(f*.37)*5.)+f;vR=vec2(a,.35+.65*abs(sin(a*.7)));gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);gl_PointSize=clamp((aC.a>.9?.050:aC.a>.7?.042:.022)*uHh*projectionMatrix[1][1]/d,1.2,uHh*.05);}`, fs: /* glsl */`in vec4 vC;in vec2 vR;in vec3 vW;uniform sampler2D tZb;void main(){${ZCUT}vec2 q=gl_PointCoord*2.-1.;float c=cos(vR.x),s=sin(vR.x);q=vec2(c*q.x-s*q.y,(s*q.x+c*q.y)/vR.y);float a=1.-smoothstep(.55,.95,length(q*vec2(1.,1.5)));if(a*vC.a<.02)discard;vec3 L=vC.rgb*(ambient(vec3(0,1,0))+uSunCol*.42);oC=vec4(aerial(L,vW),a*vC.a);}` })); this.m.frustumCulled = false; this.m.renderOrder = 958; this.m.onBeforeRender = r => { this.hh.value = (r.getRenderTarget()?.height || r.domElement.height) / 2; }; this.m.visible = false; }
  update(dt, t, on) { this.m.visible = on; if (!on) return; const W = this.W, s0 = W.s - 22, P = this.p; this.o.forEach((o, i) => { o.s += o.v * dt; const s = clamp(s0 + ((o.s - s0) % 130 + 130) % 130, 0, W.len - 1), f = frame(W, s), x = o.x + Math.sin(t * .9 + o.p) * .6, y = o.y + Math.sin(t * 1.3 + o.p * 2) * .25; P[i * 3] = f.o.x + f.R.x * x + f.N.x * y; P[i * 3 + 1] = f.o.y + f.R.y * x + f.N.y * y; P[i * 3 + 2] = f.o.z + f.R.z * x + f.N.z * y; }); this.g.attributes.position.needsUpdate = true; }
}
