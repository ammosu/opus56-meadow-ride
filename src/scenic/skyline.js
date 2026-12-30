import {Color,Vector3} from 'three';
import {fbm,rng,smooth} from '../core/noise.js';

// 從河灣向西看的三排丘陵。共用原本 34 排頂點，低谷沉到水面以下。
const foothills=[
  [1740,300,69,0x465f40],
  [2090,485,149,0x4a6359],
  [2660,740,258,0x566c70]
];
export function basin(s,i,random){
  const layer=Math.min(2,Math.floor(i/11));
  const [base,depth,height,tint]=foothills[layer];
  const t=i/11-layer;
  const spine=smooth(0,.64,t)*smooth(1,.64,t);
  const fold=fbm(s*.0048,t*.67,4,785+layer);
  const ridges=.81+.39*fold+.17*Math.sin(s*.012+layer*2.35)+.11*Math.cos(s*.023-layer*1.49);
  const x=base+depth*t+41*fold+32*Math.sin(s*.008+layer*.69);
  const y=-9+spine*(height*ridges+random()*4.5);
  return [new Vector3(-x,y,s),new Color(tint).multiplyScalar(.85+random()*.27)];
}
import {crossings} from './bridges.js';

// 前排住宅、中層街廓、後排辦公樓。深度同水面的三層剪影。
export const cityDepths=[224,268,316];
export const cityLayer=z=>z<246?0:z<292?1:2;

function streets(){
  const rows=cityDepths.map(()=>crossings.map(s=>[s-8,s+8]));
  rows[0].push([383,409]); // 竹節塔基座
  for(const row of rows)row.sort((a,b)=>a[0]-b[0]);
  return (s,z,width)=>{
    let best,score=Infinity;
    const r=width*.5+1.45;
    for(const [i,row] of rows.entries()){
      let left=0;
      for(let j=0;j<=row.length;j++){
        const right=row[j]?.[0]??2100;
        if(right-left>=2*r){
          const x=Math.max(left+r,Math.min(right-r,s));
          const cost=Math.abs(s-x)+.7*Math.abs(z-cityDepths[i]);
          if(cost<score){
            score=cost;
            best={i,j,x};
          }
        }
        left=row[j]?.[1];
      }
    }
    if(score>125)return null;
    const {i,j,x}=best;
    rows[i].splice(j,0,[x-r,x+r]);
    return {x,i};
  };
}

// 對岸堤頂的步道燈。水面著色器用相同的數列找出燈的位置，光柱才會落在燈下。
export const quayLamp={gap:17,z:201,skip:.27};
export function quayLamps(){
  const lamps=[],f=x=>x-Math.floor(x);
  for(let id=-150;id<30;id++){
    const rnd=f(id*.618034+.137);
    if(f(rnd*7.31)<quayLamp.skip)continue;
    lamps.push({x:(id+.24+.52*rnd)*quayLamp.gap,cool:rnd>=.72});
  }
  return lamps;
}

// 街廓後方的摩天輪。輪面略轉向上游，水面著色器用同一組尺寸畫出燈環倒影。
export const wheel={s:560,z:376,y:52,r:33,turn:.5};
function ferrisWheel(land){
  const {s,z,y,r,turn}=wheel,c=Math.cos(turn),n=Math.sin(turn),iron=0xb9b4ac;
  // 輪面座標：a 沿輪面水平、h 向上、d 垂直輪面。
  const at=(a,h,d)=>new Vector3(-s+a*c-d*n,y+h,-z+a*n+d*c);
  const rod=(a,b,w,hex=iron)=>land.beam(a,b,w,hex,'pole','IRON');
  const rim=(k,q,d)=>at(q*Math.cos(k*Math.PI/18),q*Math.sin(k*Math.PI/18),d);
  for(let k=0;k<36;k++){
    for(const d of [-1.5,1.5]){
      rod(rim(k,r,d),rim(k+1,r,d),.5);
      if(k%2===0)rod(at(0,0,d*1.4),rim(k,r,d),.2);
    }
    rod(rim(k,r,-1.5),rim(k,r,1.5),.26);
    const p=rim(k,r+.3,1.9);
    land.place('box','RIVER_LAMP',p,.95,.95,.95,k%3?0xffd7a0:0xff8e6a);
    const g=rim(k+.5,r+2.1,0);
    land.place('box','IRON',g,2,2.3,2,[0xa8483c,0xd8d2c2,0x3f6c80][k%3]);
  }
  rod(at(0,0,-4.6),at(0,0,4.6),2.6);
  for(const d of [-1,1])for(const a of [-1,1])rod(at(0,0,d*3.6),at(a*17,-y,d*7),1.5);
}

function rooftops(land,roofs){
  const R=rng(9034);
  const place=(shape,kind,x,y,z,w,h,d,tint)=>land.place(shape,kind,new Vector3(-x,y+h*.5,-z),w,h,d,tint);
  for(const {x,z,w,d,h} of roofs){
    // 女兒牆收住屋頂，近看不再是單一方盒。
    place('box','TOWER',x,h,z,w+.5,.9,d+.5,0x7e7a72);
    // 不鏽鋼水塔成對放在屋角。
    if(R()<.72){
      const sx=R()<.5?-1:1,n=1+(R()*2.6|0);
      for(let i=0;i<n;i++)place('pole','TOWER',x+sx*(w*.33-i*2.4),h+.8,z-d*.26,1.9,2.3+R()*.5,1.9,0xa9b2b3);
    }
    if(h>24&&R()<.5)place('pole','TOWER',x+(R()-.5)*w*.4,h,z,.36,6+R()*6,.36,0x5c6366);
    if(h>45)place('box','RIVER_LAMP',x+w*.3,h+3,z-d*.3,.8,.7,.8,0xff3b22);
  }
}

export function skyline(land){
  const R=land.rand,detail=rng(3042),lot=streets(),roofs=[];
  const block=(s,z,y,w,h,d,tint)=>land.place('box','TOWER',new Vector3(-s,y+h*.5,-z),w,h,d,tint);
  for(let i=0;i<220;i++){
    // 保持原有的五次取樣，其餘細部獨立，避免移動步道的樹。
    const s=R()*2100,z=224+R()*114,height=R()**2;
    const w=12+R()*18,d=12+R()*16;
    const site=lot(s,z,w);
    if(!site)continue;
    const {x,i:layer}=site;
    const depth=cityDepths[layer]+d*.5+detail()*6-3;
    const hub=.5+.32*Math.cos((x-390)*.023)+.18*Math.cos((x-380)*.048);
    const h=10+2.5*Math.round((2*layer+height*(14+7*layer+24*hub))/2.5);
    const tint=[0x9c9990,0x918473,0x889192,0x6c787e,0xb4a290][i%5];
    block(x,depth,0,w,h,d,tint);
    roofs.push({x,z:depth,w,d,h});
    // 高樓退縮，部分矮樓只在屋面留機房。屋頂均落在本棟的輪廓內。
    if(h>=35&&detail()<.55){
      block(x,depth,h,w*.8,5,d*.84,tint);
      block(x,depth,h+5,w*.53,2.5,d*.62,0x777c7d);
    }else if(detail()<.67){
      const top=1.5+detail()*3.5;
      block(x+w*(detail()-.5)*.42,depth,h,w*(.22+detail()*.34),top,d*.56,0x777771);
    }
  }
  rooftops(land,roofs);
  ferrisWheel(land);
  for(const {x,cool} of quayLamps()){
    if(crossings.some(c=>Math.abs(c+x)<9))continue;
    land.place('box','IRON',new Vector3(x,5.6,-quayLamp.z),.16,5.2,.16,0x343b3d);
    land.place('box','RIVER_LAMP',new Vector3(x,8.3,-quayLamp.z),.62,.5,.62,cool?0xfff0cf:0xffc98a);
  }
  const tower=(y,w,h,c)=>block(396,224,y,w,h,w,c);
  tower(0,22,24,0x557674);
  for(let i=0;i<8;i++){
    const y=24+i*9;
    land.place('flare','TOWER',new Vector3(-396,y+4.1,-224),14.9,8.2,14.9,0x538184);
    tower(y+8.2,15.2,.8,0x96b0a3);
  }
  tower(96,8,8,0x527071);
  tower(104,5,4,0x516661);
  land.place('pole','TOWER',new Vector3(-396,114,-224),1.4,12,1.4,0x455053);
}
