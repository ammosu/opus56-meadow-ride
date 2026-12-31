// 南口的幾何、換層、移動中續騎。檢查車道連同三種鏡頭的空間，從底層直到島面上方。
import * as T from 'three';
import assert from 'node:assert/strict';
import { nodeTerrain } from './node-terrain.mjs';
import { cityLayers } from './city-sky.mjs';
import { SkyWorld } from '../src/world/skyway.js';
import { CityWorld } from '../src/world/city-world.js';
import { BikePhysics, DT } from '../src/bike/physics.js';
import { Journey } from '../src/game/journey.js';
import { LIFT, LIFT_SECONDS, LIFT_RATE } from '../src/game/city-ride.js';
const W=new SkyWorld(nodeTerrain()), c=W.city, a=c.at(c.len), p=new BikePhysics(W), j=new Journey(W,p);
const g={...cityLayers(),W3:W,scene:new T.Scene(),jn:j,phys:p,time:0};
const C=new CityWorld(g);C.prepare(true);
const B=new T.Box3(new T.Vector3(a.x-2.918,c.bottom+.095,a.z-7.193),new T.Vector3(a.x+2.918,c.top+4.586,a.z+5.091));
const swept=new T.Box3(new T.Vector3(a.x-3.854,c.bottom-.687,a.z-7.994),new T.Vector3(a.x+3.854,c.top-.034,a.z+5.99));
const box=new T.Box3(), tri=new T.Triangle();
W.story=true;j.start();j.city.enter(c.len-.84);j.city.received=true;C.update();
let buried=Infinity,panels=0;
let count=0,frames=0,vis=0,loaded=0,rise=0,top=0,port=0,maxDelta=0,height=0,walk=0;
C.group.updateMatrixWorld(true);
C.group.traverse(m=>{
  if(!m.geometry||m.userData.nonBlocking)return;
  const G=m.geometry, P=G.attributes.position, I=G.index;
  if(!G.boundingBox)G.computeBoundingBox();
  box.copy(G.boundingBox).applyMatrix4(m.matrixWorld);
  if(m.name.startsWith('升降機層門')||m.name==='升降機導軌'){
    const q=new T.Vector3();
    for(let k=0;k<P.count;k++){
      q.fromBufferAttribute(P,k).applyMatrix4(m.matrixWorld);
      if(q.y<c.top-1.24 || c.portDist(q.x,q.z)<0)continue;
      buried=Math.min(buried,W.isleH(q.x,q.z)+W.t.det(q.x,q.z)-q.y);
      panels++;
    }
  }
  const isCar=m===C.lift||C.rails.includes(m)||['升降機鋼纜','纜座','接觸影'].includes(m.name);
  if(!box.intersectsBox(B) && (isCar||!box.intersectsBox(swept)))return;
  const pt=(i,v)=>v.fromBufferAttribute(P,I?I.getX(i):i).applyMatrix4(m.matrixWorld);
  for(let i=0;i<(I?I.count:P.count);i+=3) {
    pt(i,tri.a);pt(i+1,tri.b);pt(i+2,tri.c);count++;
    if(!isCar)assert(!swept.intersectsTriangle(tri),'車台掃到 '+[m.name,tri.a.x,tri.a.y,tri.a.z]);
    assert(!B.intersectsTriangle(tri),'井道有突出物 '+[m.name,tri.a.x,tri.a.y,tri.a.z]);
  }
});
console.log('井壁外沿取樣',panels,'表土最薄',buried.toFixed(4),'m');
assert(panels>0 && buried>0,'井壁露出地面');
const rope=C.chunks.filter(({m})=>m.name==='升降機鋼纜').map(({m})=>m);
const floor=C.lift, gates=C.rails;
assert(gates.length===3 && rope.length===2);
const bounds=m=>{m.updateWorldMatrix(true,false);if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();return box.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld);};
for(const lat of [-2.56,-1.24,0,1.95,2.57]) for(const story of [false,true]) {
  W.story=g.story.on=story;j.start();j.city.enter(c.len-.812,lat);j.city.received=story;
  const o={pedal:1,brake:0,rear:0,steer:0,pitch:0,sprint:false,hop:false};
  let save=1,prev=0,elapsed=0;
  for(let k=0;k<60*(LIFT_SECONDS+1)&&W.zone==='city';k++){
    const u=j.input(o), x=p.x, z=p.z;
    for(let i=0;i<4;i++){j.pre();p.step(u);}
    j.update(4*DT,p.ev);p.ev.length=0;
    g.time+=4*DT;frames++;elapsed+=4*DT;
    const d=W.zone==='city'?c.dy:c.rise;
    if(W.zone==='isle')maxDelta=Math.max(maxDelta,Math.hypot(p.x-x,p.z-z));
    if(j.city.lift>=save && save<LIFT){
      const data=j.save();assert(j.resume(JSON.parse(JSON.stringify(data))));
      assert(Math.abs(c.dy-d)<.0001);save++;loaded++;
    }
    assert(!p.crash && !j.catches);
    assert(d>=prev && d-prev<=c.rise*1.5*LIFT_RATE/10/60+1e-6);prev=d;
    height=Math.max(height,Math.abs(p.y-W.height(p.x,p.z)-.79));
    if(k%3===0 || W.zone==='isle'){
      C.update();vis++;
      assert(Math.abs(bounds(floor).max.y-c.bottom-d)<.048);
      for(const m of rope) {
        const lo=bounds(m).min.y;
        assert(Math.abs(lo-c.bottom-d-.313)<.002);
      }
      for(const m of gates) {
        const h=bounds(m).max.y-c.bottom-d;
        if(d>.01 && d<c.rise-.1) {assert(h>1.12&&h<1.25);rise++;}
        if(W.zone==='isle') {assert(h<-.02);top++;}
      }
    }
  }
  assert(Math.abs(elapsed-LIFT_SECONDS)<.04, '升降台全程 '+elapsed);
  assert(W.zone==='isle' && j.city.exited && Math.abs(p.x-a.x+lat)<.008);
}
assert(maxDelta<.002 && height<.11);
assert(count&&frames&&vis&&loaded&&rise&&top);
console.log('井道檢查',count,'三角形。10 次升降，物理',frames,'格，取樣',vis,'次，還原',loaded,'次，護欄',rise,'到頂收欄',top);
console.log('最後一格水平位移',maxDelta.toFixed(5),'m，車身垂直偏差含避震',height.toFixed(4),'m');
let slope=0,seam=0;
for(let l=-3.55;l<=3.55;l+=.093) {
  let prev=c.top;
  for(let z=-7.99;z<=12.5;z+=.05) {
    const x=a.x-l, y=W.height(x,a.z+z);
    if(z<=6) {seam=Math.max(seam,Math.abs(y-c.top));port++;}
    else walk++;
    slope=Math.max(slope,Math.abs(y-prev)/.05);prev=y;
  }
}
console.log('平台',port,'點，邊緣誤差',seam.toFixed(5),'m，上岸',walk,'點含地表細節最大坡度',(slope*100).toFixed(2),'%');
assert(walk>0 && port>0 && seam<.002 && slope<.12);
