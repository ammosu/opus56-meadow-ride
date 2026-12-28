import {Vector3,Quaternion} from 'three';
import {rng} from '../core/noise.js';

// 白浪岬。高窗和欄杆繞塔排列，入口朝向自行車道。
export function lighthouse(land){
  const base=land.at(1499,17);
  const P=(x,y,z)=>new Vector3(x,y,z).add(base);
  const white=0xe4e3d4,slate=0x28333a,red=0xbc462c;
  const ring=(y,d,h,c)=>land.place('pole','CONCRETE',P(0,y,0),d,h,d,c);
  ring(0,9,1,0x989280);
  ring(.78,6,.62,slate);
  land.place('beacon','CONCRETE',P(0,8.8,0),5.3,16,5.3,white);
  for(let j=0;j<4;j++){
    const height=3.4+3.3*j;
    land.place('box','CONCRETE',P(2.48-.053*height,height,0),.3,1.23,.67,slate);
    land.place('box','CONCRETE',P(0,height+1.6,2.44-.053*height),.67,1.23,.3,slate);
  }
  land.place('box','CONCRETE',P(0,1.61,2.57),1.26,2.32,.23,red);
  ring(16.8,5.42,.55,slate);
  ring(17.2,4.9,.25,white);
  ring(18.58,2.8,2.5,slate);
  ring(18.7,2.97,1.52,0xffdb83);
  const radial=(i,r,y)=>P(Math.sin(i*Math.PI/8)*r,y,Math.cos(i*Math.PI/8)*r);
  for(let i=0;i<16;i++){
    land.beam(radial(i,2.5,17),radial(i,2.5,18.36),.082,slate);
    land.beam(radial(i,2.5,18.36),radial(i+1,2.5,18.36),.092,slate);
    if(i%2===0)land.beam(radial(i,1.5,17.8),radial(i,1.5,19.6),.135,slate);
  }
  ring(19.79,3.68,.35,red);
  land.place('cone','CONCRETE',P(0,20.5,0),3.66,1.4,3.66,red);
  ring(21.7,.146,2,slate);
  // 岬角邊緣的低灌木和露出的岩層。
  const random=rng(968);
  for(let j=0;j<146;j++){
    const s=1450+random()*68,u=7+random()*23;
    const p=land.at(s,u);
    if(p.y<0 || p.distanceTo(base)<5)continue;
    const size=1.15+random()*3;
    if(p.y<6)land.place('reef','ROCK',p,size*1.8,size,size,0x665e4d,random()*6);
    else land.place('sprig','CROWN',p,size,size*.72,size,random()>.5?0x546927:0x79923c,random()*6);
  }
}

// 供林場人員步行的棧道，從騎乘終點以外開始，不侵入車道。
export function walkOffset(s){
  const t=Math.min(1,Math.max(0,(s-964)/9));
  return 1.6+5.4*t*t*(3-2*t);
}
// 林場值班小屋和堆在枕木上的原木。正面朝向來車。
export function forestStation(land){
  const base=land.at(978,-7);
  const P=(x,y,z)=>new Vector3(x,y,z).add(base);
  const box=(x,y,z,w,h,d,color,angle=0,kind='WOOD')=>{
    const rot=new Quaternion().setFromAxisAngle(new Vector3(1,0,0),angle);
    land.place('box',kind,P(x,y,z),w,h,d,color,rot);
  };
  const timber=0x93633d,edge=0x523824,roof=0x334740;
  box(0,.18,0,7,.62,7.4,0x767268,0,'ROCK');
  box(-.5,2,0,5.6,3.2,7,timber);
  for(let i=0;i<11;i++){
    box(-.5,.61+.295*i,0,5.7,.258,7.1,i%3?0x986443:0xae7b51);
  }
  for(const side of [-1,1]){
    for(let j=0;j<10;j++)box(-.5,3.6+j*.144,side*(1.7-j*.17),5.6,.155,3.5-j*.34,timber);
    box(0,4.31,side*2,8.5,.23,4.44,roof,side*.383,'CONCRETE');
    box(4.24,4.28,side*2,.15,.28,4.5,edge,side*.383);
    box(3.97,1.96,side*3.35,.21,3.67,.21,edge);
    box(2.38,2.04,side*2,.1,1.34,1.62,edge);
    for(const i of [-1,1])for(const j of [-1,1]){
      box(2.45,2.04+j*.291,side*2+i*.35,.06,.51,.63,0xffbd68,0,'WINDOW');
    }
    box(2.45,1.32,side*2,.34,.14,1.86,edge);
  }
  box(0,5.16,0,8.7,.16,.36,edge);
  box(2.4,1.59,0,.12,2.21,1.22,edge);
  box(2.47,1.62,0,.05,2.08,1.03,0x4a6857);
  box(3.27,.39,0,2.35,.22,7.44,edge);
  box(4.79,.13,0,.83,.32,2.6,timber);
  box(3.95,3.58,0,.25,.23,7.39,edge);
  const step=s=>{
    const p=land.at(s,-walkOffset(s));
    p.y=38.69-.55*Math.max(0,(966.5-s)/2.5);
    return p;
  };
  const cross=new Vector3(1,0,0);
  for(let j=0;j<42;j++){
    const a=step(964+j*.22),b=step(964+(j+1)*.22);
    const v=a.clone().sub(b),w=v.length();
    const rotation=new Quaternion().setFromUnitVectors(cross,v.normalize());
    const p=a.lerp(b,.5);
    land.place('box','WOOD',p,w+.024,.134,1.21,j%3?0x956439:0xa77a4c,rotation);
    if(j%4===0){
      for(const side of [-1,1]){
        const post=new Vector3(0,-.36,side*.46).applyQuaternion(rotation).add(p);
        land.place('pole','WOOD',post,.132,.67,.132,edge);
      }
    }
  }
  for(const x of [9,12])box(x,.115,.12,.28,.23,3.36,edge);
  for(let layer=0;layer<3;layer++){
    for(let j=0;j<5-layer;j++){
      const y=.51+layer*.476,z=-1.03+j*.56+layer*.28;
      const start=P(7.8,y,z),end=P(13+.14*Math.cos(j*5+layer),y,z);
      land.beam(start,end,.545,edge,'pole','BARK');
      land.beam(end,end.clone().add(new Vector3(.019,0,0)),.46,0xd8a86b);
    }
  }
}
