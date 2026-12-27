// 井裡與溫室的水氣。光束、滴水和霧氣各自固定在井口、灑水管及苗床。
import * as THREE from 'three';
import { U, worldMat } from '../render/glsl.js';
import { V, TAU } from './build.js';
import { K, Kit, Y } from './city-kit.js';
import { rng } from '../core/noise.js';
import { jets } from './city-sluice.js';
import { WELL } from './skyway.js';

export const nozzles=[[3.74,6.67],[6.32,7.43]];
function veil(b,p,X,Z,l,h,kind,seed,velocity=Y(1)) {
  const k=b.p.length/3;
  for(const [i,j] of [[-1,0],[1,0],[1,1],[-1,1]]) {
    const q=p.clone().addScaledVector(X,i*l).addScaledVector(Z,j*h);
    b.v(q,velocity,[i,j,seed],kind);
  }
  b.ix.push(k,k+1,k+2,k,k+2,k+3);
}
export function mistMat(u) {
  return worldMat({
    side:THREE.DoubleSide,transparent:true,depthWrite:false,
    uniforms:{...u,uExposure:U.uExposure},
    vs: /* glsl */`in vec3 aCol;in float aE;out vec3 vW,vP; flat out float vE;
      uniform vec2 uMistSize;uniform float uStill;
      void main(){
        vP=aCol;vE=aE;vW=position;
        if(aE==29.){
          // 霧錐頂端鎖在噴頭，往下展寬，濃度隨距離衰減。
          vec2 X=normalize(uCam.zx-position.zx+.0001)*vec2(-1.,1.);
          // 先插值實際寬度，到像素端才除回半徑，避免兩片三角形中間折一道。
          vP.x=aCol.x*(.122+1.71*aCol.y);
          vW.xz+=X*vP.x+normal.xz*aCol.y;
          vW.y-=aCol.y*4.77;
        }else if(aE==25.){
          if(uStill>.5||distance(uCam,position)>29.){gl_Position=vec4(2,2,2,1);return;}
          float t=fract(uTime*(.78+.35*fract(aCol.z*57.))+aCol.z);
          float fall=t*(.29+.71*t);
          vW+=vec3(normal.x*t,normal.y*fall,normal.z*t);
          float d=distance(uCam,vW);
          vP.z=smoothstep(.07,.24,t)*(1.-smoothstep(.72,.99,t))*(1.-smoothstep(9.,24.,d));
          vec3 tail=vec3(normal.x,normal.y*(.29+1.42*t),normal.z);
          vW-=tail*.015*aCol.y;
          gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);
          vec4 dv=projectionMatrix*vec4(mat3(viewMatrix)*tail,0.);
          vec2 slope=(dv.xy*gl_Position.w-dv.w*gl_Position.xy)*uMistSize;
          vec2 across=vec2(-slope.y,slope.x)/max(.001,length(slope));
          gl_Position.xy+=across*aCol.x*clamp(1.53+.75/d,1.53,2.1)/uMistSize*gl_Position.w;
          return;
        }else if(aE==18.){
          if(uStill>.5){gl_Position=vec4(2,2,2,1);return;}
          float t=fract((uTime*(.53+.18*fract(aCol.b*29.))+aCol.b));
          vec2 X=normalize(uCam.zx-position.zx+.0001)*vec2(-1.,1.);
          vW.xz+=X*aCol.x*(.009+.006*fract(aCol.b*111.)) + vec2(.24,-.35)*sin(t+14.*aCol.b);
          vW.y+=10.*(.5-t)+.31*aCol.y;
          vP.z=smoothstep(0.,.12,t)*(1.-smoothstep(.87,1.,t));
        }
        gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);
      }`,
    fs: /* glsl */`in vec3 vW,vP;flat in float vE;uniform float uExposure,uStill;uniform vec3 uHeart;
      void main() {
        float x=vP.x,t=vP.y,f=vP.z;
        float d=length(uCam-vW),m=1.-abs(x);
        vec3 C=vec3(.65,.90,1.);float a=0.;
        if(vE==29.){
          float tick=uTime*(1.-uStill);
          x/=.122+1.71*t;
          vec2 p=vec2(x*(.28+t)+f,t*1.43-.53*tick);
          float jet=nz(p+f).g*.61+nz(p*2.5+vec2(0.,.18*tick)).b*.39;
          float plume=smoothstep(.0,.025,t)*(1.-smoothstep(.19,.98,t));
          float throat=exp(-sq(t/.25));
          float band=abs(x+.16*t*(jet-.5));
          a=(1.-smoothstep(.08,.93,band))*plume*(.061+.26*jet+.18*throat)*(1.-.54*t);
          a*=smoothstep(.74,2.03,d)*(1.-smoothstep(15.,48.,d));
          a*=.67+.33*fract(f*1.42);
          C=mix(vec3(.34,.58,.55),vec3(1.48,1.68,1.42),jet+.24*throat);
        }else if(vE==27.) {
          float u=x/6.28318;
          vec2 p=vec2(u*3.+f*1.527,t*t*1.366+t*.306-uTime*1.219);
          float ripple=nz(p*.25).r*.58+nz(p*.81).g*.42;
          float spark=sin(x*5.+ripple*3.7+.43*sin(t*11.-uTime*5.));
          float edge=smoothstep(.43,.86,ripple+.238*spark);
          float mist=smoothstep(.73,.937,t);
          a=.57+.31*edge+.121*mist;
          C=mix(vec3(.13,.388,.442),vec3(1.67,1.94,2.04),.071+.77*edge+.37*mist);
        }else if(vE==25.) {
          a=f*m*(1.-smoothstep(.04,1.,t))*.19*smoothstep(.89,2.68,d)*min(1.,6.8/d);
          C=vec3(1.34,1.54,1.42);
        }else if (vE==18.){
          a=f*m*(1.-abs(t*2.-1.))*.61*smoothstep(.54,1.56,d);
          C=vec3(1.49,1.68,1.9);
        }else if (vE==26.) {
          float noise=nz(vec2(x*.81+f*.71+uTime*.019,t*1.08+uTime*.019)).b;
          float w=nz(vec2(x*.31+uTime*.003+f*.13,t*.12)).g;
          float med=pow(m,1.4)*smoothstep(.02,.7,t)*(1.-smoothstep(.871,1.,t));
          a=med*(.46+.51*noise+.74*w)*.138*smoothstep(.42,5.2,d)*(.56+.44*smoothstep(.16,.57,t));
          C=vec3(1.64,1.75,1.37);
        }else if (vE==16.) {
          float w=nz(vec2(x*.25+f*.096+uTime*.009,t*.13)).r;
          float v=nz(vec2(x*1.43+uTime*.006,f+uTime*.004+t*.31)).r;
          float q=exp(-2.77*x*x)*m;
          a=q*smoothstep(.04,.52,t)*(1.-smoothstep(.76,1.,t))*(.43+.45*w+.59*v)*.109;
          C=vec3(1.31,1.69,1.94)*(.75+.53*v);
        }else {
          float tick=uTime*(1.-uStill);
          vec2 p=vec2(x*.87,t*.53);
          float u=nz(p+f+vec2(.015,-.048)*tick).r;
          float w=nz(p*1.72+vec2(.022,-.032)*tick+u*.14).b;
          a=smoothstep(.23,.85,u*.63+w*.37)*m*smoothstep(.0,.32,t)*(1.-smoothstep(.44,.94,t))*.198;
          C=mix(vec3(.46,.72,.77),vec3(.88,1.02,.74),w);
        }
        if(vE==16.||vE==17.){
          float beam=exp(-sq((vW.y-uHeart.y)/12.));
          a*=.66-.32*beam;
          C=mix(C,vec3(.41,1.26,1.37),beam*.66);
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

// 每三跨有一組灑水管，第一跨入口沒有。霧錐和水滴從同一個銅噴頭出發。
export function plantRain(world,l,r,seed){
  const b=new Kit(world.c), R=rng(71*seed+311), c=world.c;
  if(seed>0)for(const dir of [-1,1])for(const [x,h] of nozzles){
    const q=c.at(l),p=b.set(l).pt(l,x*dir,h-.585);
    const drift=V(-q.dz*dir,0,q.dx*dir).multiplyScalar(x<5?.63:.24);
    veil(b,p,Y(0),Y(0),0,0,29,R()*8,drift);
    for(let i=0;i<93;i++){
      const angle=TAU*R(),spread=.21+Math.sqrt(R())*1.94;
      const velocity=V(Math.cos(angle)*spread,1.02-h,Math.sin(angle)*spread).add(drift);
      veil(b,p,Y(0),Y(0),0,0,25,R(),velocity);
    }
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
