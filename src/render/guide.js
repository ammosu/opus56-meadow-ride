// 三片導流環共用同一套里程。收緊時整片向內，過環釋放，再讓滑塊回到中間。
import * as THREE from 'three';
import { roomUniforms } from './room-light.js';
import { smooth } from '../core/noise.js';

// 每片的支撐方向與局部座標只算一次。保留現成的環、銅箍與端蓋網格。
export function guideParts(builder) {
  const axes=[],coords=[];
  function mark(center,frame,r,angle) {
    const ca=Math.cos(angle),sa=Math.sin(angle);
    const axis=frame.R.clone().multiplyScalar(ca).addScaledVector(frame.N,sa);
    const p=new THREE.Vector3();
    for(let i=axes.length;i<builder.p.length;i+=3){
      p.fromArray(builder.p,i).sub(center);
      const x=p.dot(frame.R),y=p.dot(frame.N);
      axes.push(axis.x,axis.y,axis.z);
      coords.push(r*Math.atan2(y*ca-x*sa,x*ca+y*sa),Math.hypot(x,y)-r,p.dot(frame.T));
    }
  }
  function finish() {
    const g=builder.geo(),n=g.attributes.position.count*3;
    // 末端收流門固定在島上，不隨空中的三瓣移動。
    while(axes.length<n){axes.push(0,0,0);coords.push(0,0,0);}
    g.setAttribute('aSlide',new THREE.Float32BufferAttribute(axes,3));
    g.setAttribute('aArc',new THREE.Float32BufferAttribute(coords,3));
    return g;
  }
  return {mark,finish};
}

export function guidePressure(value,W,still) {
  let at=-100;
  if(W.zone==='way'){
    for(const s of W.hoops){
      if(Math.abs(W.s-s)<32){at=s;break;}
    }
  }
  if(at<0){value.set(at,0,0,0);return;}
  const delta=W.s-at;
  const load=smooth(-19,-3.6,delta),release=smooth(-.35,2.45,delta);
  const ready=load*(1-release),out=release*(1-smooth(2.45,10,delta));
  const settle=smooth(6,10,delta)*(1-smooth(10,15,delta));
  value.set(at,still ? 0 : -.245*ready+.195*out-.028*settle,
    load*(1-smooth(1.5,13,delta)),smooth(-3,.2,delta)*(1-smooth(1.2,10,delta)));
}

// 照在輪框與騎士底側的反射光，離開水膜後關掉。
export function waterBounce(W,p,pressure,contact,still) {
  const spot=roomUniforms.uWayLight.value;
  if(W.zone!=='way'||contact<=.001){spot.w=0;return;}
  const flow=.30+.34*(W.flowK||0);
  const pulse=(.27*pressure.z+.63*pressure.w)*(still ? .23 : 1);
  spot.set(p.x,p.y-.86,p.z,contact*(flow+pulse));
}

export const slideVS = /* glsl */ `
#ifdef GUIDE
  in vec3 aSlide,aArc;
  out vec3 vArc;
  uniform vec4 uPull;
#endif
`;
export const travelVS = /* glsl */ `
#ifdef GUIDE
  vArc=aArc;
  if(abs(abs(aE)-100.-uPull.x)<.5) q+=aSlide*uPull.y;
#endif
`;

export const housingFS = /* glsl */ `
#ifdef GUIDE
  in vec3 vArc;
  uniform vec4 uPull;
  void housing(inout Surf s,float dist) {
    float station=abs(vE)-100.;
    if(station<=0.||station>uLen-150.)return;
    float live=1.-step(.5,abs(station-uPull.x));
    float pressure=live*uPull.z,pass=live*uPull.w;
    float x=vArc.x,y=vArc.y,z=abs(vArc.z);
    float lod=1.-smoothstep(27.,86.,dist);
    float gap=abs(fract(x/2.10)*2.10-1.05);
    float joint=abs(fract(x/1.05+.5)*1.05-.525);
    float pad=1.-smoothstep(.18,.37,gap);
    float endK=smoothstep(6.14,6.46,abs(x));
    float lens=exp(-sq((y+.30)*4.4));
    vec3 tint=mix(vec3(.43,.84,1.),vec3(.86,.96,1.),pass);
    if(vE>99.) {
      // 內圈分段的陶瓷燈槽，外側噴口用同一股壓力。
      float aperture=y>.7 ? .73 : 1.-smoothstep(.062,.144,z);
      float seam=1.-smoothstep(.02,.052,joint);
      float k=mix(.37,1.,aperture)*(1.-lod*.80*seam);
      float charge=smoothstep(.12,.88,pressure-abs(x)*.058+.27);
      s.alb=vec3(.023,.065,.081);
      s.rough=.29;
      s.emi=tint*k*(.54+.30*pressure+charge*.72+pass*.66)/uExposure;
    } else {
      // 原本的外殼、端帽與銅箍。靠近燈管的一面接住反光。
      bool copper=vC.r>.48&&vC.b<.20;
      bool shell=vC.r>.56;
      float groove=(1.-smoothstep(.012,.038,joint))*lod;
      float belt=(1.-smoothstep(.015,.038,abs(y-.27)))*lod;
      float shade=1.-.44*endK;
      if(shell){
        s.alb=mix(s.alb,vec3(.52,.492,.422),.4);
        s.alb*=1.-.43*groove-.23*belt;
        s.rough=.36+.12*groove;
        shade*=1.-.57*pad;
      } else if(copper){
        s.alb=mix(s.alb,vec3(.51,.211,.072),.53);
        s.rough=.27;
        s.metal=.73;
        s.alb*=1.-.48*lod*(1.-smoothstep(.012,.035,abs(gap-.119)));
      }
      s.ao*=shade;
      float halo=lens*(.074+.13*pressure)+.014*pressure;
      s.emi+=(tint*halo+vec3(.66,.29,.10)*(copper ? .048+.115*pass : 0.))/uExposure;
    }
  }
#endif
`;
