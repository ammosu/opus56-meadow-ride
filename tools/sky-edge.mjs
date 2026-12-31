import assert from 'node:assert/strict';
import { nodeTerrain } from './node-terrain.mjs';
import { SkyWorld } from '../src/world/skyway.js';
import { BikePhysics, DT } from '../src/bike/physics.js';
import { Journey } from '../src/game/journey.js';

const w = new SkyWorld(nodeTerrain()), p = new BikePhysics(w);
const j = new Journey(w,p,()=>{});
const keys = {pedal:1,sprint:true,brake:0,rear:0,steer:0,pitch:0,hop:false};
let runs=0, frames=0;
function check(x,z) {
  if (w.zone==='way') {
    const q=w.near(x,z);
    assert(!q.out && Math.abs(q.lat)<3.6, JSON.stringify(q));
  } else assert(w.isleR(x,z)<.985);
}
function ride(x,z,yaw,crash,reverse=false) {
  runs++;
  p.reset(x,z,yaw,reverse ? 0 : 19);
  if (crash) p.fall(15,'test','side',runs%2?1:-1);
  for(let i=0;i<3/DT;i++) {
    j.pre();
    p.step(reverse ? {...keys,back:true,brake:1,pedal:0,sprint:false}
      : {...keys, hop:i===1 && runs%3===0});
    if (i%4===3) { j.update(4*DT,p.ev); p.ev.length=0; }
    frames++;
    check(p.x,p.z);
    assert(p.y>w.height(p.x,p.z));
    if (p.crash && i%4===3) {
      for (const pts of [p.bikePts(p.crashT),p.rag.P])
        for (let k=0;k<pts.length;k+=3) check(pts[k],pts[k+2]);
    }
  }
  assert.equal(j.catches,0);
}
j.st='cross'; w.zone='way'; w.s=1;
ride(w.way[1][0],w.way[1][2],0,false,true);
assert(w.s<.5);
for (const s of [2,120,550,900,1300,w.len-56]) {
  for (const side of [-1,1]) for (const crash of [false,true]) {
    j.st='cross'; w.zone='way'; w.s=s;
    const [x,,z]=w.way[s], q=w.near(x,z);
    ride(x,z,Math.atan2(q.dx,-q.dz)+(s===2?Math.PI:side*1.3),crash);
  }
}
for(let i=0;i<48;i++) {
  j.st=w.zone='isle';
  const [x,z]=w.rim(i*Math.PI/24,.966), e=w.skyEdge(x,z);
  ride(x,z,Math.atan2(e.x,-e.z),i%4===0);
}
console.log({runs,frames,catches:j.catches});
