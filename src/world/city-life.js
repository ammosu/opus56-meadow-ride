// 小地方也有人用。花盆、扶杖、布巾與桌上的茶杯以公尺為單位，基準面取底部。
import { V, TAU } from './build.js';
import { K, METAL, DARK, WHITE, LIGHT, COPPER, tint, Y } from './city-kit.js';
import { lerp, rng } from '../core/noise.js';
export const WEAVE = [[.73,.41,.21],[.16,.35,.34],[.52,.65,.59],[.71,.62,.42],[.38,.21,.13],[.74,.70,.57]];
export const WOOD = [.36,.175,.069];
const greens = [[.095,.24,.039],[.255,.36,.075],[.039,.185,.082],[.19,.32,.102]];
const potColors = [[.41,.128,.054], [.115,.232,.23], [.64,.55,.4], [.44,.263,.143]];

// 葉子沿中脈拱起，兩側微微扭轉。葉柄埋入土，葉尖隨品種往下垂。
export function blade(b, p, a, len, height, droop, width, color, n = 5, twist = .25, mat = K.leaf) {
  const x = Math.cos(a), z = Math.sin(a), k = b.p.length / 3;
  for (let i=0;i<=n;i++) {
    const t=i/n, u=.17*t+.83*t*t, fold=width*(.028+.97*Math.sin(t*Math.PI)**.76);
    const q=p.clone().add(V(x*len*u,t*(height-droop*t*t),z*len*u));
    const N=V(-x*(height-3*droop*t*t),len*(.17+1.66*t),-z*(height-3*droop*t*t)).normalize();
    for (const j of [-1,0,1]) {
      const f=q.clone().addScaledVector(V(-z,twist*t,x),fold*j);
      if (j) f.y-=.29*fold;
      const col=tint(color,(.42+1.04*t-.32*t*t)*(j===1?.82:j===0?1.14:1));
      b.v(f,N,col,mat);
    }
    if (i) for (let j=0;j<2;j++) {
      const a=k+i*3+j;
      b.ix.push(a-3,a-2,a,a-2,a+1,a);
    }
  }
}
// 矮盆的蕨類。一片羽葉由一條彎曲的葉軸與左右錯開的小葉組成。
function frond(b,p,size,a,e,R) {
  const length=size*(.36+.316*e), height=size*(.74-.28*e)*(.94+R()*.41);
  const drop=size*e*(.254+R()*.224), path=[];
  for(let i=0;i<=6;i++){
    const t=i/6,d=length*t*(.52+.48*t), angle=a+.16*t*t;
    const q=p.clone().add(V(Math.cos(angle)*d,t*(height-drop*t*t),Math.sin(angle)*d));
    path.push(q);
    if(i>=2 && i<=5)for(const k of [-1,1]) {
      const r=size*(.216+.047*R())*(1.28-.879*t);
      const o=k>0?q:q.clone().lerp(path[i-1],.19);
      blade(b,o,angle+k*(1.127-.363*t),r,.10*size,r*.661,r*.174,tint(greens[i%4],.81+.24*R()),3,.26*k);
    }
  }
  b.tube(path,.005*size,greens[1],K.leaf,4);
  blade(b,path[5],a,length*.376,height*.213,drop*.536,.023*size,greens[1],3);
}
export function pot(b,s,l,h,size,R,type=0) {
  // 用位置另外決定盆型，添葉不會改到下一件家具的亂數。
  const fresh=rng(Math.round(s*859+l*41+h*71)), style=Math.floor(fresh()*3);
  const p=b.set(s).pt(s,l,h), r=size*.34, y=size*(.49+R()*.31)*[1,.88,.771][style];
  b.contact(s,l,h,r*1.58,r*1.46,.92);
  const color=potColors[Math.floor(4*R())];
  const clay=(line,col,e=K.solid)=>b.lathe(p,line.map(([x,z])=>[x*r,z*y]),col,e,14);
  const shape=[
    [[.56,0],[.62,.08],[.93,.84],[1,.85],[1,1]],
    [[.59,0],[.64,.08],[.88,.24],[.985,.58],[.977,.744],[.831,.894],[.899,.927],[.89,1]],
    [[.711,0],[.714,.064],[.776,.154],[.84,.402],[.90,.595],[.951,.819],[.995,.867],[1,1]]
  ][style], mouth=shape.at(-1)[0];
  clay([...shape,[mouth-.081,1],[mouth-.113,.88]],tint(color,.75+R()*.37));
  clay([[mouth-.093,.916],[0,.916]],DARK,K.soil);
  clay([[mouth+.005,.939],[mouth+.008,.963]],style===2?LIGHT:COPPER,K.trim);
  clay([shape[0],[shape[1][0]+.016,.078]],tint(color,.562),K.trim);
  if(style===2)clay([[.905,.576],[.937,.715]],tint(color,.548),K.trim);
  const a=R()*TAU;
  for (let i=0;i<11;i++) {
    const j=a+i*2.4, e=.43+.57*i/11;
    const q=p.clone().add(V(.058*size*Math.cos(j),y*.902,.058*size*Math.sin(j)));
    const len=size*e*(.47+R()*.42), d=size*(.26+R()*.71)*e, w=size*(.05+R()*.11),twist=R()-.5;
    if(style===2 && type%3!==1){
      if(i%2===0)frond(b,q,size,j,e,fresh);
    }else {
      const z=style===1?.86:1, u=type%3===1?.924:type?1.256:1.023;
      const c=tint(greens[(i+type)%4],.724+.331*fresh());
      blade(b,q,j,len*1.026,size*u*(1.244-e*.53)*z,d*.893,w*(style===1?.441:.834),c,6,twist);
      if(i%2)blade(b,q,j+.917,len*.753,size*(.38+.381*fresh()),d*.774,w*.616,tint(c,.883),4,-twist);
    }
  }
  if (type%3===1) {
    for (let j=-1;j<2;j++) {
      const q=p.clone().add(V(size*j*.24,y+(.94+R()*.39)*size,(fresh()-.46)*.41*size));
      b.tube([p.clone().add(Y(y*.83)),q],.012*size,greens[2],K.leaf,4);
      for (let i=0;i<5;i++) blade(b,q,i*TAU/5,.105*size,.093*size,(.042+R()*.05)*size,.044*size,i&1?LIGHT:[.99,.51,.11],2);
    }
  }
}
export function cane(b,s,l,h,y=2.18,dir=1,lean=.34) {
  b.contact(s,l-dir*lean,h,.128,.112);
  const a=[s,l-dir*lean,h+.035], end=[s+.21,l,h+y];
  b.bar(a,end,.029,COPPER);
  b.bar(a,[s+.014,l-dir*lean*.934,h+.18],.044,DARK);
  b.cable([end,[s+.24,l,h+y+.1],[s+.34,l,h+y+.15],[s+.46,l,h+y+.086],[s+.47,l,h+y-.029]],.04,WOOD,K.wood);
  b.bar([s+.18,l-dir*lean*.145,h+y*.855],[s+.19,l-dir*lean*.096,h+y*.905],.04,WHITE);
}
export function table(b,s,l,h,ds,dl,y,R) {
  const col=tint(WOOD,.8+R()*.55), a=b.set(s).f;
  b.contact(s,l,h,ds*.79,dl, .54);
  const unit=(x,z,t,w,d,u,c,e)=> {
    const p=b.pt(s,l,h+t).add(V(a.dx*x-a.dz*z,0,a.dz*x+a.dx*z));
    b.box(p,V(-a.dz,0,a.dx).multiplyScalar(d/2),Y(u/2),V(-a.dx,0,-a.dz).multiplyScalar(w/2),c,e);
  };
  for (const i of [-1,1]) {
    unit(0,i*dl*.25,y-.045,ds,dl*.5-.005,.09,col,K.wood);
    for (const j of [-1,1]) unit(j*(ds/2-.14),i*(dl/2-.1),(y-.08)*.5,.084,.084,y-.08,METAL,K.trim);
    unit(i*(ds/2-.14),0,y*.28,.08,dl-.19,.07,DARK,K.trim);
  }
  unit(0,0,y-.18,ds-.14,.11,.16,DARK,K.trim);
}
export function tea(b,s,l,h,R) {
  const p=b.set(s).pt(s,l,h), C=R()>.45?WHITE:[.15,.29,.28];
  b.contact(s,l,h,.135,.124,.92);
  b.lathe(p,[[.056,0],[.065,.01],[.092,.119],[.08,.119],[.071,.057]],C,0,10);
  b.lathe(p,[[.072,.08],[0,.08]],WOOD,K.wood,10);
  b.tube([V(.08,.095,0),V(.121,.09,0),V(.136,.064,0),V(.12,.032,0),V(.07,.025,0)].map(q=>q.add(p)),.013,C,0,5);
}
// 隨繩子和門框定上緣，底下長短、皺褶與捲邊各異。
export function linen(b,s0,s1,l,top,len,col,R,drape=false) {
  const freq=Math.ceil((s1-s0)*(drape?3.8:2.23)), phase=R()*TAU;
  const n=freq*6, k=b.p.length/3;
  for (let i=0;i<=n;i++) {
    const t=i/n, s=lerp(s0,s1,t), y=top(s), wave=phase+freq*TAU*t;
    const a=b.c0.at(s), q=Math.sin(wave), tilt=.05*Math.cos(wave);
    for (const u of [0,.1,.53,.914,.966,1]) {
      const x=drape?s+(t-.5)*.17*Math.sin(Math.PI*u):s;
      const d=(drape?.053:.037)*q*(.53+.8*u)+u*(.049*Math.sin(phase+5*t)-.054);
      const h=y-len*u+u*(tilt*.39+.031*Math.sin(phase+9*t));
      const p=b.pt(x,l+d,h), N=V(a.dz-a.dx*Math.cos(wave)*.92,.055,-a.dx-a.dz*Math.cos(wave)*.92).normalize();
      const c=tint(col,(u===.966?.45:1)*(.76-.206*q+.13*u));
      b.v(p,N,c,K.cloth);
    }
    if(i) for (let j=0;j<5;j++) {
      const a=k+i*6+j; b.ix.push(a-6,a-5,a,a-5,a+1,a);
    }
  }
}
