// 下山前看過的雨水鍊。晚上的水落到階前石盆，流量、盆裡的水位和收據讀同一筆雨。
import * as THREE from 'three';
import { U, worldMat } from '../render/glsl.js';
import { roomUniforms } from '../render/room-light.js';
import { Build, V } from './build.js';
import { HOUSE } from './yard.js';
import { rng, smooth } from '../core/noise.js';

function returning() {
  return worldMat({
    side:THREE.DoubleSide, transparent:true, depthWrite:false,
    uniforms: { uExposure:U.uExposure, uRunoff:{value:new THREE.Vector3()} },
    vs: /* glsl */`in float aE;in vec3 aCol;
      uniform vec3 uRunoff;out vec3 vQ;flat out float vE;
      void main(){
        vec3 P=position; vE=aE; vQ=aCol;
        if(aE==1.) P.y+=uRunoff.y*.079;
        if(aE>1.5) {
          float a=aCol.z*6.283, t=fract(uTime*(1.8+.9*fract(a*9.)) + aCol.z*31.);
          if(aE==4.) {
            P.y-=t*2.42; P.x+=.085*t+.016*sin(a*31.+t);
          }else if(aE==2.) {
            P.y-=t*(1.8-.25*aCol.z);
            P.x+=.009*sin(t*29.+a*5.);
          }else{
            P.xz+=vec2(sin(a),cos(a))*(.03+t*(.085+.18*fract(a*11.)));
            P.y+=uRunoff.y*.079+(.18+fract(a*39.)*.95)*t*(1.-t);
          }
          vQ.z*=.99;
        }
        gl_Position=projectionMatrix*modelViewMatrix*vec4(P,1.);
      }`,
    fs: /* glsl */`uniform vec3 uRunoff; uniform float uExposure;
      in vec3 vQ; flat in float vE;
      void main(){
        vec2 p=vQ.xy;
        vec3 c;float alpha=1.;
        if(vE==0.) {
          vec2 e=abs(p*2.-1.);
          float s=(1.-.55*e.x*e.x)*(1.-.52*e.y*e.y);
          float stripe=.64+.27*smoothstep(.25,.51,p.y+.14*sin(p.x*9.+vQ.z*23.));
          c=mix(vec3(1.,.35,.093),vec3(1.,.69,.29),p.y*.71)*(.09+stripe*s)*vQ.z;
        }else if(vE==1.){
          float r=length(p-.5), m=cos(r*127.-uTime*11.6+sin(p.x*14.+uTime));
          float ring=smoothstep(.68,.95,m)*uRunoff.x;
          float spec=pow(.5+.5*cos(p.y*44.+uTime*2.1+m*1.8),5.);
          c=mix(vec3(.045,.081,.106),vec3(.49,.256,.071),spec*.77+ring*.23)+ring*vec3(.18,.24,.28);
          alpha=.96;
        }else{
          float w=vE==4.?smoothstep(.55,.99,uRunoff.x):uRunoff.x;
          if(vQ.z>w || w<.03)discard;
          alpha=pow(4.*p.y*(1.-p.y),.55)*(.64-.34*abs(p.x*2.-1.));
          c=mix(vec3(.172,.34,.48),vec3(.95,.64,.29),p.x)*(.55+.45*p.y);
        }
        oC=vec4(c/uExposure,alpha*uRunoff.z);
      }`
  });
}
export function eve(g,root) {
  const b=new Build(), R=rng(785), up=V(0,1,0);
  function panel(o,X,Y,key,n) {
    const k=b.p.length/3;
    for(const [x,y] of [[0,0],[1,0],[1,1],[0,1]])
      b.v(o.clone().addScaledVector(X,x-.5).addScaledVector(Y,y-.5),up,[x,y,n],key);
    b.ix.push(k,k+1,k+2,k,k+2,k+3);
  }
  const { x,z,w,d,h }=HOUSE;
  for (const i of [.5,1.5,3.5,4.5]) {
    panel(V(x+w/2+.176,h+1.45,z+d*(i/5-.5)),V(0,0,1.06),V(0,1.11,0),0,i===3.5?.28:.87+R()*.40);
    panel(V(x+w*(i/5-.5),h+1.52,z-d/2-.114),V(.964,0,0),V(0,1.123,0),0,i===1.5?.24:.62+R()*.64);
  }
  const pos=root.localToWorld(V(-2.42,0,-2.47)), floor=g.data.height(pos.x,pos.z)-pos.y+.404;
  for(let i=0;i<30;i++){
    const k=b.p.length/3;
    for (const j of [-1,i,i+1]) {
      const t=j*Math.PI/15, a=j<0?0:.315*Math.cos(t), d=j<0?0:.315*Math.sin(t);
      b.v(V(-2.42+a,floor,-2.47+d),up,[a/.63+.5,d/.63+.5,1],1);
    }
    b.ix.push(k,k+1,k+2);
  }
  for(let i=0;i<155;i++) {
    const a=i*2.3999,r=.024+R()*.039;
    panel(V(-2.42+Math.cos(a)*r,2.43,-2.47+Math.sin(a)*r),V(.009+R()*.006,0,.007),V(0,.06+.26*R(),0),2,R());
    panel(V(-2.42,floor,-2.47),V(.008,0,.003),V(0,.009+.022*R(),0),3,R());
  }
  // 水多才溢過排水槽，三、四塊較低的接縫會在屋簷前連成一排水線。
  for(let i=0;i<420;i++) {
    const z=[-2.35,-1.69,-1.45,.18,2.02,2.25,3.81][i%7]+.11*(R()-.5);
    panel(V(-2.35,2.51,z),V(.008,0,.007),V(0,.055+.19*R(),0),4,R());
  }
  const mat=returning(), o=new THREE.Mesh(b.geo(),mat);
  o.visible=false; root.add(o);
  const door=root.localToWorld(V(-3.72,2.42,.14));
  return (s,rain) => {
    const night=s?.kind==='rain', k=night ? smooth(.69,1.4,s.t) : 0;
    o.visible=night && k>0;
    // 天剛亮時屋簷下還開著燈。木地板的暖色反射在粗麻繩和衣袖上。
    const dawn=s?.kind==='opening'?.35:0;
    roomUniforms.uPorch.value.set(door.x,door.y,door.z,k+dawn);
    if(o.visible) mat.uniforms.uRunoff.value.set(rain,Math.min(1,s.res.rain*.62)*smooth(1,5.5,s.t),k);
  };
}
