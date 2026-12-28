import {FX} from '../src/world/fx.js';
import {FX as IslandFX} from '../src/island/world/fx.js';
import {Vector3} from 'three';
import assert from 'node:assert/strict';

const stats=[];
for(const C of [FX,IslandFX])for(const shift of [0,-4]){
  let queries=0;
  const ground=(x,z)=>x*.46+Math.sin(z*.29)*1.7;
  const data={height:(x,z)=>{queries++;return ground(x,z)},water:()=>-Infinity,coverAt:()=>({flower:1,grass:1})};
  const g=new C(data),p={x:120+shift,z:700,y:57,yaw:Math.PI/2,speed:0,vx:5,vz:0};
  let flush=0,lowest=Infinity,maxJump=0,finite=true;
  const cam={position:new Vector3(120,57,700)},core=new Vector3();
  g.onFlush=()=>flush++;
  const prev=g.birds.map(()=>new Vector3());
  const flyers=[];
  for(let i=0;i<420;i++){
    if(i===10)p.speed=5;
    g.update(i/60,1/60,p,cam,core,480);
    if(i===16||i===60)flyers.push(g.birds.filter(b=>b.fl).length);
    g.birds.forEach((b,j)=>{
      if(i)maxJump=Math.max(maxJump,b.p.distanceTo(prev[j]));
      prev[j].copy(b.p);
      lowest=Math.min(lowest,b.p.y-ground(b.p.x,b.p.z));
    });
    finite&&=g.fA.array.every(Number.isFinite)&&g.fB.array.every(Number.isFinite);
    if(!finite)break;
  }
  const sample={chapter:C===FX?1:2,shift,finite,flush,lowest,maxJump,flyers,queries};
  stats.push(sample);
  console.log(sample);
}
for(const s of stats){
  assert(s.finite&&s.flush===1);
  assert(s.lowest>=.1&&s.maxJump<.4);
  assert(s.flyers[0]>0&&s.flyers[0]<42&&s.flyers[1]===42);
}

// 第二章的巨像會帶鳥群盤旋。切換到遠處的下一座後仍應在新位置上方。
const fx=new IslandFX({height:()=>3,water:()=>-Infinity,coverAt:()=>({flower:0,grass:1})});
const cam={position:new Vector3()},core=new Vector3();
const player={x:0,y:4,z:0,vx:0,vz:0,speed:0,yaw:0};
let elapsed=0;
for(const x of [120,-905]){
  fx.roost={x,y:38,z:x>0?700:-800,k:.65};
  for(let i=0;i<210;i++){
    fx.update(elapsed+=1/60,1/60,player,cam,core,480);
    for(const b of fx.birds){
      assert(Math.hypot(b.p.x-x,b.p.z-fx.roost.z)<82&&b.p.y>24);
      assert(b.fl&&b.spread>0);
    }
  }
}
fx.roost=null;
for(let i=0;i<10;i++)fx.update(elapsed+=1/60,1/60,player,cam,core,480);
assert.equal(fx.fl.st,'ground');
assert(fx.birds.every(b=>b.fl===0&&b.spread===0));
console.log('盤旋、切換兩座巨像、離開後收翼通過');
