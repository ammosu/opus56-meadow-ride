// 走一個完整往返週期，追蹤行走輪的輪緣、托盤的最低點與前後間隔。共用遊戲真正的幾何與動畫。
import * as THREE from 'three';
import assert from 'node:assert/strict';
import { nodeTerrain } from './node-terrain.mjs';
import { SkyWorld } from '../src/world/skyway.js';
import { CityWorld } from '../src/world/city-world.js';
const W=new SkyWorld(nodeTerrain()), c=W.city, root=()=>({group:new THREE.Group()});
const g={W3:W,scene:new THREE.Scene(),jn:{city:{bell:0}},phys:{x:0,z:0,yaw:0},
  grass:root(),props:root(),life:root(),terrain:root(),islands:root(),
  story:{on:true,world:root(),dl:{log:[{}, {q:1}]}},time:0};
const C=new CityWorld(g);C.prepare(true);
W.story=true;W.zone='city';c.s=409;
const lamps=[];
for(let n=0;n<=8;n++) {
  g.story.dl.log[1].q=n/8; C.update();
  const actual=C.u.uShades.value.filter(x=>x.w).length;
  lamps.push(actual); assert.equal(actual,n);
}
g.story.on=false;g.story.dl.log[1].q=0; C.update(); assert(C.u.uShades.value.every(x=>x.w));
const cars=C.actors.filter(({m})=>m.name.startsWith('吊軌')).map(({m})=>{
  const {position:P,aWalk:Q}=m.geometry.attributes, s0=Q.getX(0)+.57;
  const wheels=[];
  for(let i=0;i<P.count;i++){
    const t=Q.getX(i), h=Q.getZ(i), l=Math.abs(Q.getY(i))-1.15;
    if(Math.abs(t-s0)<.505 && Math.abs(l)>.09 && Math.abs(l)<.18 && h>6.13 && h<6.16) wheels.push(i);
  }
  assert(wheels.length>=4);
  return {m,P,Q,wheels};
});
assert.equal(cars.length,7);
let min=Infinity,err=0, gap=Infinity, count=0, edges=0;
for(let k=0;k<360;k++) {
  g.time=k*Math.PI/180/.193; C.update();
  let prev=-Infinity;
  for(const {m,P,Q,wheels} of cars){
    const d=m.position, h=i=>P.getY(i)+d.y-c.level(Q.getX(i)-d.x).y;
    let lo=Infinity,hi=-Infinity;
    for(let i=0;i<P.count;i++){
      const t=Q.getX(i)-d.x;
      lo=Math.min(lo,t); hi=Math.max(hi,t); min=Math.min(min,h(i)); count++;
    }
    gap=Math.min(gap,lo-prev);prev=hi;
    err=Math.max(err, Math.abs(Math.min(...wheels.map(h))-6.14)); edges+=wheels.length;
  }
}
console.log('燈罩',lamps.join(' '),'輛數',cars.length,'車頂下淨高',min.toFixed(3),'前後淨距',gap.toFixed(3),'輪緣偏差',err.toFixed(5),'m');
console.log('360 幀，托盤與貨物頂點',count,'輪緣',edges);
assert(count>0 && edges>0 && min>4.5 && gap>5 && err<.002);
