import assert from 'node:assert/strict';
import { Delivery, fare } from '../src/game/delivery.js';
import { rating, readSkill } from '../src/game/ride-skill.js';
import { receipt } from '../src/game/extras/records.js';
import { fastTrail, trailSigns } from '../src/game/trail-guide.js';
import { nodeTerrain } from './node-terrain.mjs';
import { SkyWorld } from '../src/world/skyway.js';
import { BikePhysics, DT } from '../src/bike/physics.js';
import { Journey } from '../src/game/journey.js';
const terrain=nodeTerrain(), W=new SkyWorld(terrain);
const length=t=>t.slice(1).reduce((s,q,i)=>s+Math.hypot(q[0]-t[i][0],q[1]-t[i][1]),0);
for (const [name,road] of Object.entries(terrain.routes)) {
  const quick=fastTrail(road,terrain.world.cuts);
  assert(length(quick)<length(road)-5);
  for(const pad of [true,false]){
    const a=trailSigns(quick,pad),b=trailSigns(road,pad);
    assert(a.length<b.length && a.every(s=>Number.isFinite(s.x+s.z)));
    assert(Math.hypot(a.at(-1).x-b.at(-1).x,a.at(-1).z-b.at(-1).z)<6);
  }
  console.log(name,Math.round(length(road)-length(quick)),'m saved');
}
function delivery(n){
  const events=[],p={x:0,z:0,onF:true,onR:true,speed:9,vf:9,vx:9,vz:0,inp:{}};
  const j={p,st:'down',T:Array.from({length:1001},(_,i)=>[i,0]),i:10,off:0,falls:0,save:()=>({st:'down'})};
  const d=new Delivery(j,k=>events.push(k));
  d.n=n;d.setup();d.go();return {d,j,p,events,step:(s=1)=>{for(let i=0;i<60*s;i++)d.update(1/60)}};
}
const clean=delivery(0);
clean.p.yawV=.53;clean.step();clean.j.i=16;clean.p.yawV=0;clean.step();
assert.equal(clean.d.skill.stats.turns,1);assert(clean.p.boost>0);
clean.p.yawV=.53;clean.j.i=10;clean.step();clean.j.i=16;clean.p.yawV=0;clean.step();
assert.equal(clean.d.skill.stats.turns,1);
clean.p.vf=0;const before=clean.d.skill.stats.metres;clean.step();assert.equal(before,clean.d.skill.stats.metres);
for(const n of [0,1,2,3]){
  const good=delivery(n),bad=delivery(n);
  good.step(35);bad.p.sw=.55;bad.p.inp.brake=1;bad.p.acc=-7;bad.step(35);
  good.d.settle();bad.d.settle();
  assert(rating(good.d.res.skill).steady>rating(bad.d.res.skill).steady);
  assert(fare(good.d.res)>fare(bad.d.res));
  assert.equal(bad.events.includes('cargoBell'),n===3);
  if(n===3)assert(bad.d.skill.stats.rings<14);
  const copy=delivery(n).d;
  assert(copy.load(JSON.parse(JSON.stringify(good.d.save(12)))));
  assert.deepEqual(copy.skill.stats,good.d.skill.stats);
  const saved=receipt({...good.d.res,id:'test'},n);
  assert.equal(fare(saved),fare(good.d.res));
  assert.equal(fare({...saved,skill:null}),10+Math.round(saved.rain*40)+(saved.early?5:0));
}
assert.equal(readSkill({metres:Infinity}),null);
assert.equal(readSkill({metres:3,steps:18}).steps,1);
const draft=delivery(1);
draft.j.i=195;draft.step();assert.equal(draft.p.vz,0);
draft.j.i=230;draft.p.z=.82;draft.step();assert(draft.p.vz>0&&draft.d.skill.stats.wind>0&&draft.p.boost>0);
for(const action of ['coast','brake','slow','hop']){
  const {d,j,p,events,step}=delivery(2);
  j.i=880;step(3);assert(events.includes('footstep')&&!d.skill.stats.steps);
  if(action==='brake')p.inp.brake=1;
  if(action==='slow')p.vf=4;
  if(action==='hop')p.onF=p.onR=false;
  step(1);assert.equal(d.skill.stats.steps,+(action!=='coast'));
  if(action==='hop')assert(p.boost>0);
  step(4);assert.equal(events.filter(e=>e==='footstep').length,1);
}
// Ride the actual current to the floating island.
const bike=new BikePhysics(W), j=new Journey(W,bike), d=new Delivery(j);
W.story=true;d.n=4;d.setup();j.start();j.st='cross';W.zone='way';W.open=W.ramp=1;W.s=20;
const [x,,z]=W.way[20],q=W.near(x,z);
bike.reset(x,z,Math.atan2(q.dx,-q.dz),9);d.go();
for(let k=0;k<60*250&&j.st==='cross';k++){
  const input=j.auto('normal');
  for(let i=0;i<4;i++){j.pre();bike.step(input)}
  j.update(4*DT,bike.ev);d.update(4*DT,bike.ev);
  W.tideClock=d.t;bike.ev.length=0;
}
console.log('current',Math.round(d.skill.stats.tide),'m',j.st,j.falls,j.catches);
assert(j.st==='isle'&&d.skill.stats.tide>100&&!j.catches&&!j.falls);
