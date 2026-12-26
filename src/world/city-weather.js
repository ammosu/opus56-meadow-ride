// 井裡與溫室的水氣。只有細雨跟著車手移動，光束、滴水、霧氣各自固定在水源附近。
import * as THREE from 'three';
import { U, worldMat } from '../render/glsl.js';
import { V, TAU } from './build.js';
import { K, Kit, Y } from './city-kit.js';
import { rng } from '../core/noise.js';
import { jets } from './city-sluice.js';
import { WELL } from './skyway.js';

function veil(b,p,X,Z,l,h,kind,seed) {
  const k=b.p.length/3;
  for(const [i,j] of [[-1,0],[1,0],[1,1],[-1,1]]) {
    const q=p.clone().addScaledVector(X,i*l).addScaledVector(Z,j*h);
    b.v(q,Y(1),[i,j,seed],kind);
  }
  b.ix.push(k,k+1,k+2,k,k+2,k+3);
}
export function mistMat(u) {
  return worldMat({
    side:THREE.DoubleSide,transparent:true,depthWrite:false,
    uniforms:{...u,uExposure:U.uExposure},
    vs: /* glsl */`in vec3 aCol;in float aE;out vec3 vW,vP; flat out float vE;
      void main(){
        vP=aCol;vE=aE;vW=position;
        if(aE==25.){
          float t=fract(uTime*(.78+.35*fract(aCol.z*57.))+aCol.z);
          vec2 X=normalize(uCam.zx-position.zx+.0001)*vec2(-1.,1.);
          vW.xz+=X*aCol.x*(.0039+.0043*fract(aCol.b*71.)) + vec2(.12,-.132)*sin(t+21.*aCol.b);
          vW.y+=5.94*(1.-t*(.47+.53*t))+(.061+.096*t)*aCol.y;
          vP.z=smoothstep(0.,.126,t)*(1.-smoothstep(.817,1.,t));
        }else if(aE==18.){
          float t=fract((uTime*(.53+.18*fract(aCol.b*29.))+aCol.b));
          vec2 X=normalize(uCam.zx-position.zx+.0001)*vec2(-1.,1.);
          vW.xz+=X*aCol.x*(.009+.006*fract(aCol.b*111.)) + vec2(.24,-.35)*sin(t+14.*aCol.b);
          vW.y+=10.*(.5-t)+.31*aCol.y;
          vP.z=smoothstep(0.,.12,t)*(1.-smoothstep(.87,1.,t));
        }
        gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);
      }`,
    fs: /* glsl */`in vec3 vW,vP;flat in float vE;uniform float uExposure;
      void main() {
        float x=vP.x,t=vP.y,f=vP.z;
        float d=length(uCam-vW),m=1.-abs(x);
        vec3 C=vec3(.65,.90,1.);float a=0.;
        if(vE==27.) {
          float u=x/6.28318;
          vec2 p=vec2(u*3.+f*1.527,t*t*1.366+t*.306-uTime*1.219);
          float ripple=nz(p*.25).r*.58+nz(p*.81).g*.42;
          float spark=sin(x*5.+ripple*3.7+.43*sin(t*11.-uTime*5.));
          float edge=smoothstep(.43,.86,ripple+.238*spark);
          float mist=smoothstep(.73,.937,t);
          a=.57+.31*edge+.121*mist;
          C=mix(vec3(.13,.388,.442),vec3(1.67,1.94,2.04),.071+.77*edge+.37*mist);
        }else if(vE==25.) {
          a=f*m*(1.-abs(t*2.-1.))*.47*smoothstep(.7,1.9,d)*(1.-smoothstep(12.,31.,d));
          C=vec3(1.8,2.,1.87);
        }else if (vE==18.){
          a=f*m*(1.-abs(t*2.-1.))*.61*smoothstep(.54,1.56,d);
          C=vec3(1.49,1.68,1.9);
        }else if (vE==26.) {
          float noise=nz(vec2(x*.81+f*.71+uTime*.019,t*1.08+uTime*.019)).b;
          float w=nz(vec2(x*.31+uTime*.003+f*.13,t*.12)).g;
          float med=pow(m,1.4)*smoothstep(.02,.7,t)*(1.-smoothstep(.871,1.,t));
          a=med*(.46+.51*noise+.74*w)*.164;
          C=vec3(1.64,1.75,1.37);
        }else if (vE==16.) {
          float w=nz(vec2(x*.25+f*.096+uTime*.009,t*.13)).r;
          float v=nz(vec2(x*1.43+uTime*.006,f+uTime*.004+t*.31)).r;
          float q=exp(-2.77*x*x)*m;
          a=q*smoothstep(.04,.52,t)*(1.-smoothstep(.76,1.,t))*(.43+.45*w+.59*v)*.109;
          C=vec3(1.31,1.69,1.94)*(.75+.53*v);
        }else {
          vec2 p=vec2(x*.8,t*.73);
          float u=nz(p+f+vec2(.032,-.061)*uTime).r;
          float w=nz(p*1.72+vec2(.024,-.058)*uTime+u*.14).b;
          a=smoothstep(.27,.92,u*.63+w*.37)*m*smoothstep(.0,.27,t)*(1.-smoothstep(.43,1.,t))*.34;
          C=vec3(.65,.84,.91);
        }
        oC=vec4(C/uExposure,a*smoothstep(.16,1.62,d));
      }`
  });
}
export function wellMist(world) {
  const R=rng(990), c=world.c, b=new Kit(c), H=world.g.W3.wellY;
  for(let j=0;j<11;j++){
    const a=j/11*TAU, N=V(Math.cos(a),0,Math.sin(a)), T=V(-N.z,0,N.x);
    const p=V(WELL.x,H-36,WELL.z).addScaledVector(N,9.4+R()*1.5);
    const ray=V(.014,.999,-.046);
    veil(b,p,T,ray,1.83+R()*3.16,52, K.shaft,j*.37);
    if(j%3) veil(b,p.clone().addScaledVector(T,1.78),T,ray,.65+R()*.79,52,K.shaft,j*.49);
    for(let i=0;i<3;i++) {
      const q=p.clone().addScaledVector(N,1.74+.63*R()).add(Y(i*10+R()*4));
      veil(b,q,T,Y(1),4.4+R()*4.56,11+R()*3,K.vapour,R()*7);
    }
  }
  for(let i=0;i<1220;i++) {
    const a=i*2.4, r=10.3+R()*2.83;
    const p=V(WELL.x+r*Math.cos(a),H+4-R()*39,WELL.z+r*Math.sin(a));
    veil(b,p,Y(0),Y(0),0,0,K.rain,R());
  }
  jets(b);
  const m=world.add(b,17,c.hall,world.mist);
  m.name='井裡的凝水'; m.renderOrder=834; m.userData.nonBlocking=true;
}

// 吊在灌水管下的細雨。鋪面中間只有少量飄過來的雨，大片靠苗床，霧留在葉子上。
export function plantRain(world,l,r,seed){
  const b=new Kit(world.c), R=rng(71*seed+311), c=world.c;
  for(let i=0;i<(r-l)*49;i++){
    const s=l+(r-l)*R(), dir=R()>.5?1:-1, x=R()<.81?3.08+R()*4:R()*3.08;
    const p=b.set(s).pt(s,dir*x,x>4?.89:.07);
    veil(b,p,Y(0),Y(0),0,0,25,R());
  }
  for (const dir of [-1,1]) for(let i=0;i<6;i++) {
    const s=l+(r-l)*R(), q=c.at(s), p=b.set(s).pt(s,dir*(4.92+R()*4.6),R()*1.5);
    veil(b,p,V(q.dx,0,q.dz),Y(1),3.2+4.6*R(),2+R()*2.73,K.vapour,R()*9);
  }
  for(const q of c.lights) if(q.s>=l&&q.s<r) {
    for(let i=0;i<13;i++){
      const a=TAU*R(),w=R()*6.4,p=V(q.x+Math.cos(a)*w,q.y-.57,q.z+Math.sin(a)*w);
      veil(b,p,V(-Math.sin(a),0,Math.cos(a)),V(-.157,1,-.11),1.61+R()*3.12,13.81,26,R()*12);
    }
  }
  const m=world.add(b,l,r,world.mist);m.name='澆灌';m.renderOrder=835;m.userData.nonBlocking=true;
  m.geometry.boundingSphere.radius+=6;
}
