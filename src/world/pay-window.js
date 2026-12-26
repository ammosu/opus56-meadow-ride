// 交割台仰望錨島。收貨間的燈在船殼前緣，窗簾上映到的是放大的影子。
import * as THREE from 'three';
import { U, worldMat } from '../render/glsl.js';
import { Build, V } from './build.js';
import { smooth } from '../core/noise.js';
const shell=[.61,.55,.415], edge=[.097,.119,.127], rail=[.045,.047,.041], copper=[.51,.25,.08];
function casework() {
  const b=new Build(), box=(x,y,z,w,h,d,c,k=0)=>b.box(V(x,y,z),V(w/2,0,0),V(0,h/2,0),V(0,0,d/2),c,k);
  box(0,0,-16.1,34.8,18.3,31.1,edge);
  box(0,0,-.36,32,14.45,.46,rail);
  for(let i=-2;i<=2;i++){
    const x=i*6.67;
    for(const s of [-1,1]){
      box(x,s*8.14,-1.58,6.56,2.32,7.1,s===1?shell:edge);
      box(x,s*7.07,1.63,6.12,.28,.55,copper);
      box(x,s*9.34,-4.08,6.6,.43,11.7,rail);
    }
    box(x,9.9,-.13,6.49,.82,6.5,shell);
  }
  for(const s of [-1,1]){
    box(15.88*s,.22,-.47,2.11,15.39,4.14,edge);
    box(17.03*s,.15,-1,1.38,17.61,4.1,shell);
    box(8.95*s,0,.48,.82,14.46,1.4,rail);
    box(8.95*s,0,1.17,.22,14.14,.22,copper);
    for(let i=0;i<6;i++)box(15.82*s,i*2.38-5.96,1.79,1.69,2.18,.65,i%3===1?edge:shell);
    box(11.97*s,0,-.04,5.05,13.64,.08,[.11,.17,.18],s<0?2:3);
    box(11.97*s,3.41,.09,5.54,.34,.36,rail);
    b.tube([V(s*12,-8.26,.74),V(s*12,-10.9,-1.53),V(s*12,-12.1,-17.88)],1,rail);
  }
  box(0,0,-.04,17.0,13.6,.08,[.082,.116,.123],1);
  for(const x of [-7.83,7.83]) box(x,0,.06,.33,13.6,.38,rail);
  for(const y of [-5.12,5.62])box(0,y,.12,17,.21,.32,edge);
  box(0,-6.63,1.54,33,.46,3.31,shell);
  box(0,-6.39,3.15,32.6,.26,.38,edge);
  return b.geo();
}
function shade() {
  return worldMat({
    uniforms:{uVisit:{value:new THREE.Vector3()},uExposure:U.uExposure},
    vs: /* glsl */`in vec3 aCol;in float aE;out vec3 vW,vC,vP,vN;flat out float vE;
      void main(){vec4 w=modelMatrix*vec4(position,1.);
      vW=w.xyz;vP=position;vC=aCol;vN=mat3(modelMatrix)*normal;vE=aE;
      gl_Position=projectionMatrix*viewMatrix*w;}`,
    fs: /* glsl */`uniform float uExposure;uniform vec3 uVisit;
    in vec3 vW,vC,vP,vN;flat in float vE;
    float stick(vec2 p,vec2 a,vec2 b,float r) {
      vec2 v=b-a;return length(p-a-v*sat(dot(p-a,v)/dot(v,v)))-r;
    }
    float shade(vec2 p,float wave) {
      float d=length((p-vec2(.08,3.38))*vec2(1.,.78))-.71;
      d=min(d,stick(p,vec2(.03,2.49),vec2(-.32,-3.30),.97));
      d=min(d,stick(p,vec2(-.22,1.61),vec2(-1.62,-.91),.34));
      d=min(d,stick(p,vec2(-1.62,-.91),vec2(-2.14,-.35),.29));
      d=min(d,stick(p,vec2(-2.16,.06),vec2(-2.62,-6.1),.155));
      d=min(d,stick(p,vec2(-2.55,.04),vec2(-1.77,.12),.17));
      d=min(d,stick(p,vec2(.45,1.93),vec2(1.92,.08),.36));
      d=min(d,stick(p,vec2(1.92,.08),mix(vec2(2.01,-2.26),vec2(2.69,2.58),wave),.28));
      d=min(d,stick(p,vec2(-.51,-2.38),vec2(-.91,-6.7),.43));
      d=min(d,stick(p,vec2(.28,-2.),vec2(.41,-6.7),.45));
      return 1.-smoothstep(-.11,.26,d);
    }
    void main(){
      vec3 n=normalize(vN), p=vP;
      float t=uVisit.x, level=uVisit.y, a=uVisit.z;
      float windowK=0.;
      if(vE==1.){
        vec2 q=p.xy;
        float slide=level>3.5?7.7:level>2.5?5.35:1.21;
        float curtain=smoothstep(slide-.6,slide+.4,abs(q.x)+.64*sin(q.y*.29)-.59*sin(t*.7));
        float linens=(.64+.27*sin(2.6*q.x+.08*q.y))*(1.-.20*abs(q.y/7.));
        windowK=level>=2.?mix(1.66,linens,curtain):0.;
        if(level>=3.){
          float walk=smoothstep(2.35,4.94,t);
          q.x-=mix(7.4,-.24,walk)+.42*sin(t*2.1)*(1.-walk);
          q.y+=.16*sin(t*4.75)*(1.-walk);
          float hand=level>3.5?smoothstep(4.65,5.62,t)*(1.-smoothstep(6.33,7.33,t)):0.;
          windowK*=1.-.984*shade(q,hand)*(1.-curtain);
        }
      }else if(vE==2. || vE==3.){
        float l=length(vec2(abs(p.x)-11.97,p.y-1.35));
        if((level==1.&&vE==2.)||(level==2.&&vE==3.)||level==4.){
          windowK=.29+1.84*exp(-l*l*.18)+1.2*(1.-smoothstep(1.07,1.23,l));
          if(p.y>1.37&&abs(abs(p.x)-11.97)<.13)windowK*=.06;
        }
      }
      float grime=.57+.29*nz(vP.xy*.028).g;
      vec3 albedo=vC*grime;
      vec3 c=albedo*(ambient(n)*.93+uSunCol*sat(dot(n,uSunDir))*.23);
      vec3 glow=mix(vec3(1.,.467,.116),vec3(1.,.66,.29),smoothstep(-5.,4.,p.y));
      float spill=.22*(1.-smoothstep(0.,4.8,abs(p.y)-6.5))*sat(n.z+.68);
      if(level<2.)spill*=1.-smoothstep(2.,9.5,abs(p.x+12.));
      c+=a*glow*(2.54*windowK+spill*albedo)/uExposure;
      oC=vec4(aerial(c,vW),1.);
    }`
  });
}
export class PayWindow {
  constructor(root) {
    const o=this.o=new THREE.Mesh(casework(),shade());
    o.position.set(-529,477,-199);o.rotation.set(.225,.68,0,'YXZ');
    this.target=o.position;root.add(o);this.light=o.material.uniforms.uVisit.value;
    this.aim=new THREE.Quaternion();this.frame=new THREE.Matrix4();
  }
  update(n,t) {
    const k=n ? smooth(2.19,3.19,t)*(1-smooth(6.96,7.84,t)) : 0;
    this.light.set(t,n,k);
  }
  // 看窗必須按住，放掉就回到原視角。鏡頭位置、騎士的方向與滑鼠偏角完全不改。
  look(camera,k) {
    if(k<=.001)return;
    this.frame.lookAt(camera.position,this.target,camera.up);
    camera.quaternion.slerp(this.aim.setFromRotationMatrix(this.frame),k);
    camera.fov+=((camera.aspect<1?16:10)-camera.fov)*k;
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
  }
}
