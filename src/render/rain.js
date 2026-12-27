// 雨量和時間沿用故事的值。斜落的方向取草浪的風，鏡頭推進時雨點仍留在世界座標。
import * as THREE from 'three';
import { rng } from '../core/noise.js';
import { ZCUT } from '../world/parts.js';
import { worldMat } from './glsl.js';
import { reducedMotion } from './motion.js';

function seeds(count, rand) {
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1,0,0, 1,0,0, 1,1,0, -1,1,0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  const a = new Float32Array(count * 4);
  for (let i = 0; i < a.length; i++) a[i] = rand();
  g.setAttribute('aSeed', new THREE.InstancedBufferAttribute(a, 4));
  g.instanceCount = count;
  return g;
}

const streakVS = /* glsl */`
in vec4 aSeed;
uniform float uR,uStill;
uniform vec2 uRb;
out vec3 vT;
void main(){
  const vec3 box=vec3(38.,24.,38.);
  float speed=11.2+4.3*aSeed.w;
  vec3 v=vec3(uWind.x*.147,-1.,uWind.y*.147)*speed;
  vec3 w=mod(aSeed.xyz*box+v*uTime-uCam+.5*box,box)-.5*box;
  float d=length(w);
  float a=smoothstep(.0,.13,uR*1.13-fract(aSeed.x*92.3))*smoothstep(1.05,3.45,d)
    *(1.-smoothstep(12.,18.9,d))*(1.-smoothstep(9.4,11.98,abs(w.y)));
  if(a<.007){gl_Position=vec4(2,2,2,1);return;}
  vec4 h=viewMatrix*vec4(uCam+w,1.);
  if(h.z>=-.32){gl_Position=vec4(2,2,2,1);return;}
  vec4 head=projectionMatrix*h;
  vec4 dv=projectionMatrix*vec4(mat3(viewMatrix)*v,0.);
  vec2 nd=head.xy/head.w;
  vec2 slope=(dv.xy-nd*dv.w)*(.5*uRb/head.w);
  float len=max(.01,length(slope));
  // 快貼上鏡頭時限制拉絲的投影長度，別讓一條雨水劃過整個車身。
  float center=1.-smoothstep(.18,.74,length(vec2(nd.x*1.55,nd.y+.18)));
  float tail=min(.019+.009*aSeed.w,(.067-.028*center)*uRb.y/len)*(1.-.44*uStill);
  gl_Position=head-dv*(tail*position.y);
  float width=clamp((.79+2.25/d)*sqrt(uRb.y/720.),.76,1.48);
  vec2 normal=vec2(-slope.y,slope.x)/len;
  gl_Position.xy+=normal*position.x*width*2./uRb*gl_Position.w;
  // 暗岩前的粗雨點只加寬，保留視長，亮度不跟著面積再往上跳。
  a*=mix(1.,.68+.14*smoothstep(5.,13.,d),smoothstep(370.,695.,uRb.y));
  vT=vec3(position.xy,a*(.90+.17*aSeed.w)*(1.-.33*center)*(1.-.36*uStill)*min(1.,uRb.y/510.));
}`;
const streakFS = /* glsl */`
in vec3 vT;
uniform sampler2D tZb;
void main(){
  ${ZCUT}
  float a=(1.-smoothstep(.12,1.,abs(vT.x)))*(1.-smoothstep(.13,.99,vT.y))*vT.z;
  if(a<.018) discard;
  vec3 L=ambient(vec3(0,1,0))*vec3(.95,1.07,1.17)+uSunCol*.054;
  oC=vec4(L,a*.49);
}`;

// 地表的短冠：單顆水點先跳起再散到兩側，後半段回落；散點的生命週期和雨勢獨立。
const dropVS = /* glsl */`
in vec4 aSeed;
uniform float uR,uStill;
out vec4 vT;
void main(){
  float T=uTime*(3.8+1.9*aSeed.z)+aSeed.x;
  float f=fract(T);
  vec4 b=h4(uvec2(gl_InstanceID,int(floor(T))));
  const float span=24.;
  vec2 o=mod(b.xy*span-uCam.xz+.5*span,span)-.5*span;
  float a=smoothstep(0.,.15,uR*1.15-aSeed.w)*(1.-smoothstep(6.8,11.85,length(o)));
  if(a<.008){gl_Position=vec4(2,2,2,1);return;}
  vec2 p=uCam.xz+o;
  float y=groundH(p)+cover(p).b*(.12+.27*aSeed.y)+.008;
  vec3 right=vec3(viewMatrix[0].x,viewMatrix[1].x,viewMatrix[2].x);
  float r=.030+.046*b.a;
  vec3 q=vec3(p.x,y,p.y)+right*position.x*r*(.55+.82*f);
  q.y+=position.y*r;
  vT=vec4(position.xy,f,a*(.7+.3*b.z)*(1.-.44*uStill));
  gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);
}`;
const dropFS = /* glsl */`
in vec4 vT;
uniform sampler2D tZb;
void main(){
  ${ZCUT}
  float f=vT.z,x=abs(vT.x),y=vT.y;
  float line=(1.-smoothstep(.01,.21,x))*(1.-smoothstep(.05,.9,y+1.35*f));
  float arc=3.1*f*(1.-f)*(.78+.19*vT.x);
  float bead=1.-smoothstep(.06,.26,length(vec2(x-.26-.54*f,y-arc)));
  float a=max(line,bead)*(1.-f*f)*vT.w;
  if(a<.02)discard;
  oC=vec4(ambient(vec3(0,1,0))*1.26+uSunCol*.06,a*.54);
}`;

// 一次重建視線長度，在兩個距離取樣雨帶，取代圍繞相機的多層筒面與固定的接縫。
const veilVS = /* glsl */`
out vec3 vRay;
flat out vec2 vDepth;
flat out vec3 vLight;
void main(){
  gl_Position=vec4(position.xy,0.,1.);
  vec4 q=inverse(projectionMatrix)*vec4(position.xy,.5,1.);
  vRay=transpose(mat3(viewMatrix))*(q.xyz/-q.z);
  vDepth=vec2(projectionMatrix[3].z,projectionMatrix[2].z);
  vec3 L=ambient(vec3(0,1,0))+uSunCol*.032;
  vLight=mix(L,dot(L,vec3(.3,.55,.15))*vec3(.86,.96,1.05),.62);
}`;
const veilFS = /* glsl */`
in vec3 vRay;
flat in vec2 vDepth;
flat in vec3 vLight;
uniform float uR,uStill;
uniform sampler2D tZb;
void main(){
  float z=texelFetch(tZb,ivec2(gl_FragCoord.xy),0).x;
  #ifndef REVZ
    z=z*2.-1.;
  #endif
  float ray=length(vRay),d=ray*abs(vDepth.x)/max(1e-7,abs(z+vDepth.y));
  if(d<12.)discard;
  vec3 D=vRay/ray;
  vec2 r=D.xz+.147*uWind.xy*D.y;
  vec2 start=uCam.xz+.147*uWind.xy*uCam.y;
  // 寬雨帶順風緩移，較細的雨絲沿同一斜面下落，近坡漸隱。
  vec2 p=start+35.*r;
  float y=uCam.y+D.y*35.+uTime*13.;
  float small=textureLod(tN,p*.049+vec2(.003,-.002)*y,1.4).a;
  float fall=textureLod(tN,vec2(dot(p,uWind.xy)*.099,y*.007),.85).g;
  vec2 wind=start-uWind.xy*uTime*3.2;
  float front=textureLod(tN,(wind+75.*r)*.004,1.).r;
  float farBand=textureLod(tN,(wind+340.*r)*.0015,2.).g;
  float strand=(small-.5)*(.57+.52*fall)+.50*(fall-.5);
  float fog=smoothstep(12.,59.,d)*(.059+.078*front+.142*strand*(1.-.63*uStill))
    +smoothstep(47.,198.,d)*(.038+.11*smoothstep(.20,.84,front))
    +smoothstep(145.,660.,d)*(.032+.15*smoothstep(.23,.78,farBand));
  float a=uR*fog*(1.-smoothstep(.48,.98,abs(D.y))*.60);
  oC=vec4(vLight,clamp(a,0.,.56));
}`;

export function buildRain(fx) {
  const rand = rng(8), uR = { value: 0 }, uStill = { value: 0 };
  const uniforms = { ...fx.beamU, uR, uStill };
  function add(geometry, vs, fs, order) {
    const material = worldMat({ transparent: true, depthTest: false, depthWrite: false,
      side: THREE.DoubleSide, forceSinglePass: true, uniforms, vs, fs });
    const m = new THREE.Mesh(geometry, material);
    m.frustumCulled = m.visible = false;
    m.renderOrder = order;
    fx.beamScene.add(m);
    return m;
  }
  const rain = add(seeds(9000, rand), streakVS, streakFS, 960);
  const drops = add(seeds(1850, rand), dropVS, dropFS, 958);
  const veil = [add(new THREE.PlaneGeometry(2, 2), veilVS, veilFS, 950)];
  return { rain, drops, veil, uR, syncRain() {
    rain.visible = drops.visible = veil[0].visible = uR.value > .01;
    if (rain.visible) uStill.value = +reducedMotion();
  } };
}
