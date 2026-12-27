// 騎士、車架和貨物在同一個位置取樣。光路有水面反射，城內有左側井光／觀景台的日光、右側住家的窗光，
// 或溫室頂光加葉片的反光。只在城內混入，仍保留布料、泥水與金屬自己的材質。
import * as THREE from 'three';
import { smooth } from '../core/noise.js';

const side=new THREE.Vector4(), sky=new THREE.Vector3(), windows=new THREE.Vector3();
export const roomUniforms={ uWayLight:{value:new THREE.Vector4()}, uPorch:{value:new THREE.Vector4()}, uWall:{value:side}, uSkyRoom:{value:sky}, uWarmRoom:{value:windows} };
export const roomLight= /* glsl */`
uniform vec4 uWall,uPorch,uWayLight;
uniform vec3 uSkyRoom,uWarmRoom;
uniform float uExposure;
vec3 localLight(vec3 day,Surf s,vec3 V,vec3 p){
  if(uWayLight.w>0.){
    vec3 l=uWayLight.xyz-p;
    float d2=dot(l,l);
    float facing=sat(dot(s.n,l)*inversesqrt(.02+d2));
    float rim=sq(1.-sat(dot(s.n,V)));
    float k=(.17+.87*facing+.43*rim)*uWayLight.w/(1.26+d2);
    vec3 gloss=s.alb+vec3(.063*rim+.035*s.metal);
    return day+gloss*vec3(.45,.81,1.)*k*(1.-smoothstep(8.,18.,d2))/uExposure;
  }
  if(uWall.w==0.) return day;
  vec3 N=s.n;
  vec3 A=normalize(vec3(uWall.x,uWall.z,uWall.y));
  vec3 B=normalize(vec3(-uWall.x,.58,-uWall.y));
  float a=max(0.,dot(N,A)),b=max(0.,dot(N,B));
  float k=mix(.005,.257,s.metal)+.064*sq(1.-s.rough);
  float r=pow(1.-sat(dot(N,V)),3.);
  float gloss=3.+61.*sq(1.-s.rough);
  vec3 C=(s.alb*(.26+.95*a)+k*pow(sat(dot(normalize(V+A),N)),gloss))*uSkyRoom
        +(s.alb*(.27+.89*b)+k*pow(sat(dot(normalize(V+B),N)),gloss))*uWarmRoom;
  C*=.48+.52*s.ao;
  C+=(s.alb+.011)*r*(1.2*uSkyRoom*a+uWarmRoom*b);
  return mix(day,C/uExposure,uWall.w);
}
`;
export function roomBounce(c,inside,city,lit=8) {
  if(!inside){side.w=0;return;}
  const s=c.s, f=c.at(s);
  const well=smooth(c.hall+4,c.hall-11,s), greenhouse=smooth(c.garden-8,c.garden+6,s)*smooth(c.south+38,c.south+20,s);
  const deck=smooth(c.deck-22,c.deck+3,s)*smooth(c.desk+26,c.desk+14,s), hall=1-well-greenhouse-deck;
  const wake=city.bell>0?.48*Math.min(1,city.bell):0;
  let lamp=Math.exp(-((((s+4.5)%9-4.5)/2.54)**2));
  if(s>=c.hall-9 && s<c.garden) {
    const a=c.shades[Math.floor((s-c.hall+9)/c.lampPitch)];
    lamp=a.rank<lit ? 1.48*Math.exp(-(((s-a.s)/3.8)**2)) : 0;
  }
  const power=smooth(15,61,s)*smooth(c.rise,c.rise-8,c.dy);
  side.set(f.dz,-f.dx,.56*well+1.15*hall+2.34*greenhouse-.52*deck,power*.89);
  const W=well*(.66+.18*Math.cos(s*.64)), H=hall*(.42+.535*lamp), G=greenhouse*(.96+.19*Math.cos(s*.53));
  sky.set(.48*well+.18*hall+.87*G+.76*deck, .844*well+.21*hall+G+1.07*deck, well+.21*hall+.85*G+1.22*deck);
  windows.set(W+H+.37*greenhouse+.65*deck+wake,.58*W+.58*H+.56*greenhouse+.42*deck+.65*wake,.27*W+.27*H+.21*greenhouse+.28*deck+.3*wake);
  if(s>c.len-7){
    const pool=.27+.472*Math.exp(-((((c.dy+1)%(c.rise/6)-3.71)/2.11)**2));
    const light=Math.exp((c.dy-c.rise)*.094)+.283;
    sky.set(light*.62,light*.84,light);
    windows.set(pool+wake,.619*pool,.292*pool);
  }
}
