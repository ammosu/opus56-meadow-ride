// 溫室用的草、花與菜。彎曲的葉片、根部深色、迎光的葉脈與風吹的方向沿用草坡的做法。
// 在育苗盤裡播種，根的位置隨托盤走。整叢做成實例，遠處的草不用每株重建幾何。
import * as THREE from 'three';
import { Build, V, TAU } from './build.js';
import { Y, tint } from './city-kit.js';
import { blade } from './city-life.js';
import { rng, lerp } from '../core/noise.js';
import { U, worldMat } from '../render/glsl.js';
const stem=[.089,.208,.022], leaf=[.127,.301,.048], fresh=[.228,.416,.046], deep=[.026,.121,.057];
const golden=[.85,.47,.084], peach=[.925,.334,.149], white=[.92,.861,.679];
const dir=(a,r,y=0)=>V(Math.cos(a)*r,y,Math.sin(a)*r);
const turn=(p,a,r,y)=>p.clone().add(dir(a,r,y));

function spike(b,p,a,h,w,bend,col,n=4){
  const d=dir(a,1), ux=dir(a+1.21,1), k=b.p.length/3;
  for(let j=0;j<=n;j++){
    const t=j/n, w0=w*(1.02-.997*t**1.49);
    const q=p.clone().addScaledVector(d,bend*t*t).add(Y(h*(t-.124*t*t*t)));
    const N=d.clone().negate().add(Y(1.98*t*bend/h)).normalize();
    const c=tint(col,.28+.41*t+.47*t*t);
    b.v(q.clone().addScaledVector(ux,-w0),N,c,0);
    b.v(q.clone().addScaledVector(ux,w0),N,tint(c,1.19),0);
    const m=k+j*2;
    if(j)b.ix.push(m-2,m-1,m,m-1,m+1,m);
  }
}
function clump(b,R) {
  // 窄葉高低交錯，一叢裡混一兩片已乾的老葉。
  for(let j=0;j<17;j++) {
    const a=R()*TAU, p=dir(a,R()*.178), h=(.44+.66*R())*(j%7===1?.54:1);
    spike(b,p,a+.61*R(),h,.011+.018*R(),(.14+.33*R())*h,tint(j===0?[.312,.28,.07]:j%3?leaf:fresh,.58+.5*R()),4);
  }
}
// 葉片先從細長的柄伸出，葉尖會垂下來，葉緣有緩緩捲起的缺口。
function lamina(b,p,a,L,H,W,bow,color,R,large) {
  const X=dir(a,1), Z=dir(a+Math.PI*.5,1), f=R()*TAU, twist=R()-.5;
  const m=large?7:5,n=large?4:2, k=b.p.length/3;
  for(let j=0;j<=m;j++) {
    const t=j/m, v=1-t, curve=H*(1.43*t-.43*t*t)-bow*t**3;
    const radial=L*(.4*t+.60*t*t), corr=Math.cos(f+t*12.3);
    const x=p.clone().addScaledVector(X,radial).add(Y(curve)).addScaledVector(Z,W*twist*t*t);
    const w=W*(.026+Math.sin(t*Math.PI)**.742)*(.97+.122*corr);
    const dy=H*(1.43-.86*t)-3*bow*t*t, dx=L*(.4+1.2*t);
    for(let i=0;i<=n;i++) {
      const u=i/n*2-1, e=Math.abs(u);
      const q=x.clone().addScaledVector(Z,w*u);
      q.y+=w*(twist*t*u+e*(.31+.17*corr)-.47*e*e*e);
      q.addScaledVector(X,-w*e*(.25-.22*t));
      const N=X.clone().multiplyScalar(-dy).add(Y(dx)).normalize().addScaledVector(Z,u*(.72*e-.39)-.26*corr).normalize();
      const c=tint(color,(.43+.65*t+.18*t*t)*(.91+.19*e));
      const j0=b.v(q,N,c,3);
      b.uv??=[];b.uv[2*j0]=u;b.uv[2*j0+1]=t;
      if(j&&i)b.ix.push(j0-n-2,j0-n-1,j0-1,j0-1,j0-n-1,j0);
    }
  }
}
function rosette(b,R,large=false) {
  const count=large?8:9;
  for(let j=0;j<count;j++){
    const a=j*2.398+R()*.211, u=.064+.936*j/(count-1), root=dir(a,.054);
    const tall=(1.07-u*.51)*(.73+.49*R()), width=(.103+.116*R())*(large?1.07:.67);
    const yp=large?.164+.254*R():.064;
    const col=tint(large?j%3?deep:leaf:j%2?fresh:leaf,.62+.57*R());
    const p=turn(root,a,.048+u*.078,yp);
    b.tube([root,p],.012,tint(stem,1.48),0,4);
    lamina(b,p,a,.17+.49*u,tall,width,(.35+.38*R())*u,col,R,large);
  }
}
function bloom(b,o,R,kind,scale=1) {
  // 不是面向鏡頭的紙片。花梗斜長，花冠的方向留給種子決定。
  const a=R()*TAU, N=dir(a,.27+.73*R(),.5+.59*R()).normalize(), X=dir(a+Math.PI/2,1), Z=X.clone().cross(N);
  const P=(x,y,z)=>o.clone().addScaledVector(X,x*scale).addScaledVector(N,y*scale).addScaledVector(Z,z*scale);
  const n=kind===1?9:kind===0?7:5;
  for (let j=0;j<n;j++) {
    const t=j*TAU/n, c=Math.cos(t), s=Math.sin(t), R1=.063+.021*R();
    const color=tint([white,golden,peach][kind],.71+.39*R()), k=b.p.length/3;
    for (const [u,y,w] of [[.014,0,0],[R1*.86,.021,.021],[R1*1.23,.027,.014],[R1*1.34,.033,0]]) {
      const f=N.clone().addScaledVector(X,-c*.38).addScaledVector(Z,-s*.38).normalize();
      for(const side of [-1,1])b.v(P(c*u-side*s*w,y,s*u+side*c*w),f,tint(color,u<.03?.56:side>0?1:.92),1);
    }
    for(let m=k;m<k+6;m+=2) b.ix.push(m,m+1,m+2,m+1,m+3,m+2);
  }
  b.tube([P(0,0,0),P(0,.034,0),P(0,.042,0)],t=>.036*(1-t*t),kind===1?[.146,.059,.012]:golden,1,8);
}
function wild(b,R,kind) {
  const a=R()*TAU;
  const h=.86+R()*.28, p=V(0,0,0), q=dir(a,.071,h*.49), o=dir(a,.16,h);
  b.tube([p,q,o],.0097,stem,0,4);
  for(let j=0;j<5;j++) {
    const u=j*.132+.063;
    blade(b,dir(a,u*.143,h*u),a+j*2.4,.178+R()*.066,.29,.13,.036+R()*.028,j%2?leaf:fresh,3,R()-.5);
  }
  bloom(b,o,R,kind,kind===2?1.113:1);
}
function cereal(b,R) {
  for(let i=0;i<4;i++){
    const a=i*2.34, root=dir(a,.109), h=.66+R()*.35, tip=turn(root,a,.13,h);
    b.tube([root,tip],.0067,stem,0,3);
    spike(b,root,a,.62,.026,.281,fresh);
    const high=turn(tip,a,.064,.23);
    b.tube([tip,turn(tip,a,.014,.109),high],t=>.019*(.2+Math.sin(t*Math.PI)),[.64,.417,.096],2,6);
    for(let j=0;j<6;j++){
      const x=tip.clone().lerp(high,j/6);
      spike(b,x,j*2.43,.102,.007,.033,j%2?golden:[.68,.52,.192],2);
    }
  }
}
function fern(b,R) {
  for(let i=0;i<6;i++){
    const a=i*TAU/6, h=.71+R()*.57, w=.57+R()*.335;
    const ps=Array.from({length:11},(_,j)=>{const t=j*.1;return dir(a,w*t*t,h*(1.6*t-1.1*t*t));});
    b.tube(ps,.0112,stem,0,3);
    for(let j=3;j<=9;j++) for (const d of [-1,1]) {
      const t=j/10;
      spike(b,ps[j],a+d*.94,.063+.23*(1-t),.044*(1.4-t),.28*(1-t*.49),tint(i%2?leaf:deep,.56+.82*t),3);
    }
  }
}
function fruit(b,R) {
  const p=[.92,.159,.042], root=Y(0);
  b.tube([root,Y(.52),V(.12,1,0)],.016,stem,0,4);
  for(let i=0;i<10;i++) {
    const a=i*2.34,y=.118+i*.078,q=V(.119*y,y,0);
    blade(b,q,a,.307+R()*.099,.18,.17,.099,i%3?deep:fresh,4,.32);
    if(i%2){
      const f=turn(q,a,.182,-.093);
      b.tube([q,f],.008,stem,0,4);
      b.lathe(f,[[0,-.105],[.064,-.072],[.079,-.029],[.059,.01],[0,.017]],i%3?p:golden,1,7);
    }
  }
}
export function* specimens() {
  const plants=[],R=rng(1928);
  for(const make of [clump,rosette,(b,R)=>rosette(b,R,true),(b,R)=>wild(b,R,0),(b,R)=>wild(b,R,1),(b,R)=>wild(b,R,2),cereal,fern,fruit]){
    const b=new Build(); make(b,R);const g=b.geo();
    const uv=new Float32Array(b.p.length/3*2);
    b.uv?.forEach((x,j)=>{uv[j]=x;});
    g.setAttribute('aVein',new THREE.BufferAttribute(uv,2));plants.push(g);yield;
  }
  return plants;
}
export function plantMat(u) {
  return worldMat({
    side:THREE.DoubleSide,uniforms:{...u,uExposure:U.uExposure},
    vs: /* glsl */`in vec3 aCol;in vec2 aVein;in float aE;in vec4 iRoot,iTint,iField;
      out vec3 vW,vN,vC;out vec2 vF,vB;flat out float vE;uniform vec3 uLightwell[4];uniform vec4 uLoad;
      void main(){
        float h=position.y,ss=iField.x;
        vec2 X=iTint.xy;
        mat2 R=mat2(X,-X.y,X.x);
        vec3 q=position*iRoot.w;
        q.xz=R*q.xz;
        q.y*=iField.w;
        vec3 N=normal; N.xz=R*N.xz;
        float e=iField.z; // 補上的表土和花苗
        float on=e<.5?1.:uLoad.y;
        vW=iRoot.xyz+q;
        float wind=.026*sin(uTime*1.7+dot(iRoot.xz,vec2(.39,.21)))+.013*sin(uTime*2.16+1.941*vW.z+4.284*h);
        vW.xz+=vec2(.73,.84)*wind*h*(.43+h)*min(1.8,iRoot.w);
        if(on<.5){ gl_Position=vec4(0.,0.,-2.,1.); return; }
        float full=.0;
        for(int i=0;i<4;i++)full=max(full,exp(-max(0.,length(iRoot.xz-uLightwell[i].xy)-7.)*.086));
        float beam=mix(.63,1.,smoothstep(.0,1.2,abs(mod(ss+4.52+q.z*.45,8.772)-4.386)));
        float ao=mix(.192,1.,smoothstep(.04,.81,h));
        float light=(.62+1.05*full)*beam*(.76+.24*sin(.317*iRoot.x+.714*iRoot.z))*iTint.z;
        vN=N;vC=aCol;
        vC.rb*=vec2(iTint.w,1.31-.50*iTint.w);
        vF=vec2(light,ao);
        vE=aE; vB=aVein;
        gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);
      }`,
    fs: /* glsl */`in vec3 vW,vN,vC;in vec2 vF,vB;flat in float vE;uniform float uExposure;
      void main() {
        vec3 V=normalize(uCam-vW),N=normalize(vN);
        if(dot(N,V)<0.) N=-N;
        vec3 L=normalize(vec3(.36,.918,.26));
        float nl=dot(N,L),sh=vF.x,ao=vF.y;
        float d=distance(vW,uCam),vein=nz((vW.xz+.27*vW.y)*2.72).b;
        vec3 paper=vC*vec3(1.12,1.,.94);
        if(vE==3.){
          float u=abs(vB.x);
          float w=1.-smoothstep(.009,.053+fwidth(u),u);
          float q=vB.y*6.7-u*.66-u*u*.48;
          float r=1.-smoothstep(.0,.066+fwidth(q),abs(fract(q)-.5));
          float ribs=(.59*w+.19*r*(1.-u))*sat(.11/max(.005,fwidth(vB.y)));
          paper=paper*(.83+.31*vein)+vec3(.167,.19,.063)*ribs;
          N=normalize(N+vec3(.024,.051,.036)*(w+vein));
        }
        vec3 base=paper*(.69+.41*vein)*ao;
        vec3 C=base*(vec3(.44,.62,.499)+vec3(1.47,1.34,.98)*sh*(.22+max(nl,0.)));
        C+=base*vec3(1.2,1.43,.53)*sh*(.8*max(0.,-nl)+.37*pow(sat(dot(V,-L)),3.));
        C+=vec3(.58,.70,.38)*ao*sh*.074*pow(sat(dot(N,normalize(L+V))),22.)*smoothstep(.47,.92,vein);
        C=mix(C,vec3(.42,.53,.34),.42*(1.-exp(-d*.023)));
        oC=vec4(C/uExposure,1.);
      }`
  });
}

// 靠近門的是剛發芽的小苗。中段是結果的藤蔓與長穗，最後才是長到欄杆外的花。
export function sow(world,stamps,plan,lo,hi) {
  const R=rng(3222+plan[0].i*73);
  const lists=stamps.map(()=>({ roots:[], tints:[], field:[] }));
  for(const b of plan) {
    const {a,z,x,w,h,k,i,dir,extra}=b;
    const length=z-a;
    function put(kind,u,v,r,y=0,stretch=1) {
      const s=lerp(a,z,u),l=dir*(x+w*v), f=world.c.at(s,l), t=R()*TAU;
      const data=lists[kind], mix=.50+.48*R()+.41*(Math.sin(s*.75+l*1.5)*.5+.5);
      data.roots.push(f.x,f.y+h+y-.033,f.z,r);
      data.tints.push(Math.cos(t),Math.sin(t),.78+R()*.52,mix);
      data.field.push(s,l,extra?1:0,stretch);
    }
    // 長葉蔓草成叢分佈，種子床留出畦溝。
    const patch=k>0 || i>4;
    const n=length*w*(k===0?12.24:k===1?5.6:2.86);
    for(let q=0;q<n;q++){
      const u=R(),v=R(), t=R(), g=.48+.24*Math.sin(i+u*10+v)+.17*Math.sin(21*v-7*u);
      if(!patch && (q%4 || u<.27))continue;
      put(0,u,v,(.22+g*.25+.27*t)*(k===2?1.54:1)*(patch?1:.41),0,.81+.49*R());
    }
    if(k===0){
      if(i<6){
        for(let m=0;m<13;m++)for(let j=0;j<4;j++)put(1,(m+.5+R()*.1)/13,(j+.5+R()*.15)/4,.23+.21*R()+.041*i);
      }else if(i<13||i%6===3){
        for(let m=0;m<10;m++)for(let j=0;j<3;j++)put(1,(m+.43+R()*.26)/10,(j+.42+R()*.25)/3,.62+.41*R());
      }else if(i<21 && dir<0){
        for(let m=0;m<78;m++)put(6,R(),R(),.72+.58*R());
      }else {
        for(let m=0;m<76;m++){
          const u=R();
          put(3+((i+Math.floor(u*2)+dir+(R()<.24?2:0))%3),u,R(),.55+.66*R(),0,.89+.28*R());
        }
        for(let m=0;m<14;m++)put(1,R(),R(),.47+.45*R());
      }
    }else if(k===1){
      if(i<6 || i>27) {
        for(let m=0;m<39;m++)put(2,R(),R(),.83+R()*1.24);
        for(let m=0;m<17;m++)put(3+((i+1+dir)%3),R(),R(),1.5+R()*.62);
      }else if (i%3===1){
        for(let m=0;m<67;m++)put(6,R(),R(),1.04+.84*R());
      }else{
        for(let m=0;m<9;m++)for(let j=0;j<2;j++)put(8,(m+.33+R()*.23)/9,(j+.47)/2,1.28+R()*.66);
      }
    }else {
      for(let m=0;m<22;m++)put(2,R(),R(),(1.19+1.81*R())*(i%4===0?.62:1));
      for(let m=0;m<7;m++)put(7,R(),R(),1.4+R()*1.56);
      if(i%3)for(let m=0;m<13;m++)put(3+(i%3),R(),R(),2.45+R()*1.17);
    }
  }
  const e=new THREE.Group(), p=world.c.at((lo+hi)/2);
  e.name='育苗 '+lo.toFixed(1); e.userData.nonBlocking=true;
  let count=0;
  for(const [i,g] of stamps.entries()) {
    const {roots,tints,field}=lists[i];
    if(!roots.length)continue;
    const G=new THREE.InstancedBufferGeometry(); G.setIndex(g.index);
    for(const name in g.attributes) G.setAttribute(name,g.attributes[name]);
    for(const [key,v] of [['iRoot',roots],['iTint',tints],['iField',field]]) {
      G.setAttribute(key,new THREE.InstancedBufferAttribute(new Float32Array(v),4));
    }
    G.instanceCount=roots.length/4;count+=G.instanceCount;
    G.boundingSphere=new THREE.Sphere(V(p.x,p.y+3.1,p.z),Math.hypot((hi-lo)*.5,18)+4);
    const m=new THREE.Mesh(G,world.plant);
    m.renderOrder=33;m.userData.nonBlocking=true;e.add(m);world.sample(m);
  }
  e.userData.plants=count;
  world.chunks.push({m:e,l:lo,r:hi});world.group.add(e);
}
