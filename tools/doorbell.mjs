// 送進城的車鈴。量指尖到撥桿的垂直間隔，另測速度、煞停等候與響鈴前後的存檔。
import * as T from 'three';
import assert from 'node:assert/strict';
import { nodeTerrain } from './node-terrain.mjs';
import { citySky } from './city-sky.mjs';
import { SkyWorld } from '../src/world/skyway.js';
import { CityWorld } from '../src/world/city-world.js';
import { BikePhysics, DT } from '../src/bike/physics.js';
import { TAP } from '../src/game/city-ride.js';
import { Journey } from '../src/game/journey.js';
const W=new SkyWorld(nodeTerrain()), c=W.city, tap=[];
const p=new BikePhysics(W), j=new Journey(W,p,k=>{if(k==='tap')tap.push(c.chime-c.s);});
const C=new CityWorld({W3:W,scene:new T.Scene(),sky3:citySky()}); C.prepare(true);
const {m,center,f}=C.chime, hand=f.sides[1].hand, V=new T.Vector3(), h=hand.geometry.attributes.position;
const actors=C.actors.filter(a=>a.m===m||a.m===f.root);
let counts=0,saves=0,range=[Infinity,-Infinity], pause=0;
W.story=true;
for(const speed of [.62,1.45,3,5,7.4,11.5,14.9,17.6]) {
  for(const wait of [0,4.5]){
    j.start();j.city.enter(c.chime-54);tap.length=0;
    let s=c.s,rest=wait,mark=1;
    while(s<c.chime+16) {
      let d=c.chime-s,v=speed;
      if(d<4+speed*1.4 && rest>0) { v=0;rest-=DT;pause++; }
      c.s=s+=v*DT;
      const a=c.at(s);
      Object.assign(p,{x:a.x,z:a.z,y:a.y+.8,yaw:a.yaw,speed:v});
      j.city.passing(DT); counts++;
      if(j.city.visit>=mark && mark<=5) {
        const last=j.city.visit;
        assert(j.resume(JSON.parse(JSON.stringify(j.save()))));
        assert.equal(j.city.visit,last);assert(Math.abs(c.s-s)<1e-4);
        saves++; mark++;
      }
    }
    assert.equal(tap.length,1,[speed,wait,tap]);
    range[0]=Math.min(range[0],...tap);range[1]=Math.max(range[1],...tap);
  }
}
assert(counts>0 && pause>0 && saves>0);
console.log('16 次經過，鈴聲領先距離',range.map(v=>v.toFixed(3)),'m，總格數',counts,'暫停',pause,'接續',saves);
const pad=m.geometry.attributes.position;
let worst=Infinity, touch=0, at=0,count=0;
for(let k=-90;k<=90;k++) {
  j.city.visit=TAP+k/240;
  for(const a of actors)a.draw(k/240,j.city);
  hand.updateWorldMatrix(true,false);
  m.updateWorldMatrix(true,false);
  const bb=new T.Box3();
  for(let i=0;i<pad.count;i++){
    V.fromBufferAttribute(pad,i).applyMatrix4(m.matrixWorld);
    if(Math.abs(V.x-center.x+.491-m.position.x)<.051)bb.expandByPoint(V);
  }
  assert(!bb.isEmpty());
  let delta=Infinity;
  for(let i=0;i<h.count;i++) {
    V.fromBufferAttribute(h,i).applyMatrix4(hand.matrixWorld);count++;
    if(V.x>bb.min.x && V.x<bb.max.x && V.z>bb.min.z && V.z<bb.max.z) delta=Math.min(delta,V.y-bb.max.y);
  }
  if(k===0)at=delta;
  if(Math.abs(delta)<.008)touch++;
  worst=Math.min(worst,delta);
  if(process.env.VERBOSE && k%8===0)console.log(k,delta,bb.max.y.toFixed(4));
}
console.log('181 格指尖取樣',count,'接觸幀',touch,'發聲間距',at.toFixed(5),'下緣',worst.toFixed(5));
assert(count && touch>0 && Math.abs(at)<.008 && worst>-.012);
