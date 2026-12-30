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

export function skyline(land){
  const R=land.rand,detail=rng(3042),lot=streets();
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
    // 高樓退縮，部分矮樓只在屋面留機房。屋頂均落在本棟的輪廓內。
    if(h>=35&&detail()<.55){
      block(x,depth,h,w*.8,5,d*.84,tint);
      block(x,depth,h+5,w*.53,2.5,d*.62,0x777c7d);
    }else if(detail()<.67){
      const top=1.5+detail()*3.5;
      block(x+w*(detail()-.5)*.42,depth,h,w*(.22+detail()*.34),top,d*.56,0x777771);
    }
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
