// node tools/mountain-check.mjs，原始路線基準取自 47819ca。
import {readTrace} from '../src/game/extras/trace.js';
import {mountainEast} from '../src/world/mountain.js';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { nodeTerrain } from './node-terrain.mjs';
import { SkyWorld } from '../src/world/skyway.js';
import { Journey } from '../src/game/journey.js';
import { BikePhysics, DT } from '../src/bike/physics.js';
import { Delivery, TRIPS, PAD } from '../src/game/delivery.js';
import { Worn } from '../src/world/worn.js';
import { SUMMIT } from '../src/world/layout.js';

const t = nodeTerrain(), W = new SkyWorld(t), p = new BikePhysics(W), j = new Journey(W,p), d = new Delivery(j);
W.story = true;
const round = x => +x.toFixed(3);
function measure(T) {
  let x = SUMMIT.x, z = SUMMIT.z, y = t.height(x,z), length = 0, horizontal = 0;
  const samples = [[0,y]], grades = [];
  // 第五趟進錨座，五趟比里程時仍統一量到最接近石桌停車點的路點。
  const stop=T.reduce((best,[x,z],i)=>Math.hypot(x-PAD.stop.x,z-PAD.stop.z)<Math.hypot(T[best][0]-PAD.stop.x,T[best][1]-PAD.stop.z)?i:best,0);
  for (const [a,b] of [...T.slice(0,stop),[PAD.stop.x,PAD.stop.z]]) {
    const l = Math.hypot(a-x,b-z), n = Math.ceil(l/.5);
    for (let k=1;k<=n;k++) {
      const h = t.height(x+(a-x)*k/n,z+(b-z)*k/n);
      length += Math.hypot(l/n,h-y);
      horizontal += l/n;
      samples.push([horizontal,h]);
      y = h;
    }
    x=a; z=b;
  }
  let i=0;
  for (const [s,h] of samples) {
    if(s<10) continue;
    while(samples[i+1][0]<=s-10) i++;
    const [u,v]=samples[i], [a,b]=samples[i+1];
    grades.push(10*(v+(b-v)*(s-10-u)/(a-u)-h));
  }
  grades.sort((a,b)=>a-b);
  return {length:round(length),horizontal:round(horizontal),p95:round(grades[Math.floor(.95*grades.length)]),peak:round(grades.at(-1)),cuts:t.cutsOn(T).length};
}
const results=[], saves=[];
for (const [n,{route}] of TRIPS.entries()){
  d.fresh(); d.n=n; d.setup(); t.tk=t.tkOn; j.pad=n<4; j.start(); d.go();
  const metrics=measure(j.T);
  let distance=0, next=20;
  for(let k=0;k<780/(4*DT)&&!d.sent&&j.st!=='dock';k++){
    const riding=d.st==='ride',x=p.x,z=p.z,o=j.auto('careful');
    for(let i=0;i<4;i++){j.pre();p.step(o)}
    j.gone=d.st!=='ride'; j.update(4*DT,p.ev); d.update(4*DT,p.ev);p.ev.length=0;
    if(riding)distance+=Math.hypot(p.x-x,p.z-z);
    if(j.st==='down'&&j.i>=next&&!p.crash){saves.push([n,j.save()]);next+=30}
  }
  const result={route,clearance:round(Math.min(...j.line.c)),...metrics,seconds:round(d.t),rideXZ:round(distance),falls:j.falls,resp:j.resp,damage:round(d.dmg),ok:!!(n===4?j.st==='dock':d.sent)};
  console.log(result,j.log.slice(0,2));results.push(result);
}
fs.mkdirSync('out',{recursive:true});
fs.writeFileSync('out/mountain-after.json',JSON.stringify({results,saves},null,2));
{
  const raw=JSON.parse(fs.readFileSync('public/world/world.json'));
  const E=raw.alts.E;
  for(let i=577;i<=602;i++)assert.deepEqual(t.routes.E[i],E[i]);
  const worn=new Worn(t.trk);
  const line=raw.trail.slice(60,100).map(([x,z])=>[x,z]);
  worn.load([Worn.pack([line])]);
  for(let pass=0;pass<2;pass++){
    for(const [x,z] of t.routes.A.slice(60,100))assert(worn.at(x,z)>0);
    worn.load(JSON.parse(JSON.stringify(worn.save())));
  }
  const old = { results: [
    [2793.014,2764.707,26.009,28.344,4],
    [3059.287,3029.707,29.158,40.606,1],
    [2803.427,2769.101,29.109,33.312,1],
    [2675.851,2638.183,26.408,38.476,3],
    [2793.014,2759.247,26.009,28.344,4],
  ].map(([length,rideXZ,p95,peak,cuts])=>({length,rideXZ,p95,peak,cuts})), saves:[] };
  for(const [n,{route}] of TRIPS.entries()){
    const {trail:A,alts:a,route:r}=raw;
    const T={A,W:[...a.W,...A.slice(r.W+1)],E:[...a.E,...A.slice(r.E+1)],
      D:[...A.slice(0,r.L),...a.L,...a.W.slice(r.K+1),...A.slice(r.W+1)]}[route];
    const stop=T.reduce((best,[x,z],i)=>Math.hypot(x-PAD.stop.x,z-PAD.stop.z)<Math.hypot(T[best][0]-PAD.stop.x,T[best][1]-PAD.stop.z)?i:best,0);
    for(let i=20;i<stop;i+=30){
      const [x,z]=T[i], [a,b]=T[i+1];
      old.saves.push([n,{st:'down',i,t:i/2,falls:0,catches:0,down:0,s:0,q:null,visited:false,pos:[x,z,Math.atan2(a-x,z-b)]}]);
    }
  }
  assert(old.saves.length>=100);
  const x=70,z=1100, expected=mountainEast(x,z);
  const marks=Array.from({length:8},(_,t)=>({x,z,t,loss:.03,why:1}));
  const migrated=readTrace({path:[[x,z,0]],marks,pending:{...marks[7],t:8}},9,true);
  assert.notEqual(expected,x);
  assert.equal(migrated.path[0][0],expected);
  assert.equal(migrated.pending.x,expected);
  assert(migrated.marks.every(m=>m.x===expected));
  assert.deepEqual(readTrace(migrated,9,true),migrated);
  let max=0;
  for(const [n,o] of old.saves){
    j.setRoute(TRIPS[n].route);j.pad=n<4;
    for(const pos of [o.pos,undefined]){
      assert(j.resume({...o,pos}));
      max=Math.max(max,Math.abs(j.i-o.i));
      const q=j.save();
      assert(j.resume(q));assert(j.save().pos.every((v,i)=>Math.abs(v-q.pos[i])<1e-9));
    }
  }
  console.log('legacy saves',old.saves.length,'max index error',max);
  assert(max<=3);
  results.forEach((r,i)=>{
    const a=old.results[i];
    const reduction=1-r.length/a.length;
    assert(r.ok&&!r.falls&&!r.resp&&r.cuts===a.cuts&&r.clearance>0);
    assert(reduction>=.08&&reduction<=.15&&r.rideXZ<a.rideXZ&&r.p95<a.p95&&r.peak<a.peak);
  });
}
