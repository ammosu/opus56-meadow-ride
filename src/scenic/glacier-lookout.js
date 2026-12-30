import {Color,Matrix4,Quaternion,Vector3} from 'three';
import {rng} from '../core/noise.js';
import {floorY} from './ground.js';
import {boulder,grounded} from './glacier-rocks.js';
import {lookoutSpots} from './glacier-layout.js';

// 觀景台周邊的小物，全部放在車道之外。看板與紀念照由 glacier.js 處理，這裡不遮住它們的取景。
const up=new Vector3(0,1,0);

export const flag=boulder(1487,3,true);
flag.userData.roots=true;
const cobble=grounded(boulder(2911,2),-.4);

function frame(land,s,u,turn=0,rocks=null){
  const r=land.route,yaw=-Math.atan((r.bend(s+1)-r.bend(s-1))/2)+turn;
  const origin=land.at(s,u);
  origin.y=floorY(r,origin.x,origin.z);
  const q=new Quaternion().setFromAxisAngle(up,yaw);
  // x 朝騎士來向，z 朝山側，單位皆為公尺。
  return (shape,kind,x,y,z,w,h,d,color,tilt)=>{
    const p=new Vector3(x,y,z).applyQuaternion(q).add(origin);
    const turned=tilt?q.clone().multiply(tilt):q.clone();
    // 石塊另外收集，和冰磧石共用岩石材質，才有相同的節理與地衣。
    if(shape==='stone')rocks.push([new Matrix4().compose(p,turned,new Vector3(w,h,d)),new Color(color)]);
    else land.place(shape,kind,p,w,h,d,color,turned);
  };
}
const roll=(x,y,z,a)=>new Quaternion().setFromAxisAngle(new Vector3(x,y,z).normalize(),a);

// 兩截原木剖面作椅座，靠背略往後倒，正對冰舌。
function bench(land,s,u){
  const put=frame(land,s,u);
  for(const x of [-.72,.72]){
    put('plank','TIMBER',x,.2,.02,.13,.46,.34,0x4d3f33);
    put('plank','TIMBER',x,.62,.2,.085,.62,.075,0x574739,roll(1,0,0,.17));
  }
  for(const [z,c] of [[-.15,0x806146],[0,0x8b6c4e],[.15,0x78593f]])
    put('plank','TIMBER',0,.455,z,1.94,.052,.135,c);
  for(const [y,z,c] of [[.67,.205,0x846549],[.85,.236,0x795b41]])
    put('plank','TIMBER',0,y,z,1.94,.125,.04,c,roll(1,0,0,.17));
}

// 旅人疊起的石堆，扁石由大到小，每層略為錯開。
function cairn(land,s,u,seed){
  const rocks=[],put=frame(land,s,u,0,rocks),R=rng(seed);
  let y=-.03,w=.56;
  for(let i=0;i<7;i++){
    const h=(.1+R()*.07)*(1-.05*i);
    const c=[0x6d6a66,0x7d766c,0x5b5a5d,0x877c6e][Math.floor(R()*4)];
    put('stone','ROCK',(R()-.5)*.05,y+h*.42,(R()-.5)*.05,w,h*1.12,w*(.76+R()*.2),c,
      roll(0,1,0,R()*6.28).multiply(roll(1,0,R()-.5,(R()-.5)*.16)));
    y+=h*.83;
    w*=.8+R()*.07;
  }
  land.glacier.stones(flag,'BOULDER',rocks);
}

// 低矮的雙筒望遠鏡，立在鋼索外側，頂端不到扶手的一倍高。
function telescope(land,s,u){
  const put=frame(land,s,u);
  put('pole','STEEL',0,.05,0,.36,.1,.36,0x4d5254);
  put('pole','STEEL',0,.56,0,.085,1.02,.085,0x575d5f);
  put('pole','STEEL',0,1.08,0,.17,.05,.17,0x3f4547);
  const tilt=roll(1,0,0,Math.PI/2-.05);
  for(const x of [-.075,.075]){
    put('pole','STEEL',x,1.24,-.03,.125,.42,.125,0x47665f,tilt);
    put('pole','STEEL',x,1.25,-.25,.15,.06,.15,0x292f31,tilt);
    put('pole','STEEL',x,1.23,.2,.085,.09,.085,0x1f2324,tilt);
  }
  put('plank','IRON',0,1.24,-.03,.06,.09,.27,0x3a5550);
}

// 冰川退縮的年代標。木樁頂面刻牌朝向道路，記號只用反光色條，不放文字。
function markers(land,length){
  const rocks=[];
  for(const [back,h] of [[34,.62],[58,.56],[86,.5]]){
    const put=frame(land,length-back,-(land.route.width+1.32),.12,rocks);
    put('plank','TIMBER',0,h*.42,0,.13,h,.13,0x64513f);
    put('plank','IRON',.071,h*.72,0,.012,.1,.105,0x9fc6d2);
    put('plank','IRON',.071,h*.55,0,.012,.028,.105,0xd8d4c4);
    for(let i=0;i<5;i++){
      const a=i*1.26+back;
      put('stone','ROCK',.2*Math.cos(a),.03,.2*Math.sin(a),.23,.17,.19,i%2?0x7d7568:0x5f5e62,roll(0,1,0,a*2.3));
    }
  }
  land.glacier.scatter(cobble,land.glacier.materials.stone,rocks,90,length-58);
}

export function lookout(land){
  const at=lookoutSpots(land.route);
  bench(land,at.bench[0],at.bench[1]);
  cairn(land,at.cairn[0],at.cairn[1],88);
  cairn(land,at.farCairn[0],at.farCairn[1],131);
  telescope(land,at.telescope[0],at.telescope[1]);
  markers(land,land.route.length);
}
