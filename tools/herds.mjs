import assert from 'node:assert/strict';
import {extendHerds, followFlock, avoidBike,listenForBell,hearBell,hearLake,lakeAttention} from '../src/world/herds.js';
import {glance} from '../src/world/sheep.js';

const flat={world:{},water:()=>-1,height:()=>0,normal:()=>({y:1}),
  coverAt:()=>({pathDist:10}),obstacles(){}};
const group=['graze','walk','run','follow','return'].map(st=>({st,x:5,z:4,sc:1}));
hearLake(group,{x:0,z:0},{x:-40,z:0},12);
assert(!lakeAttention(group[0],12));
assert(lakeAttention(group[0],13));
assert(lakeAttention(group[1],13));
assert(group.slice(2).every(s=>!lakeAttention(s,13)));
avoidBike(group[0],0,12,3,3,0);
assert(!lakeAttention(group[0],13.1) && group[0].st==='run');
assert(!lakeAttention(group[1],18));
const sheep=[];
const homes=extendHerds(flat,{x:0,z:0},sheep);
const young=sheep.filter(s=>s.sc<.84);
{
  const flock=['graze','graze','graze','run','follow','return','walk'].map((st,i)=>({x:9,z:3,st,ph:i}));
  flock.push({x:60,z:0,st:'graze'});
  listenForBell(flock,{x:0,z:0,R:52});
  const delayed=flock.filter(s=>s.hearIn>0);
  assert.equal(delayed.length,3);
  assert(new Set(delayed.map(s=>s.hearIn)).size>1);
  delayed[0].st='run';
  for(const s of flock)hearBell(s,.8,10);
  assert.deepEqual(flock.map(s=>s.st),['run','look','look','run','follow','return','walk','graze']);
}
assert(young.length>0);
for(const s of young){
  assert.equal(s.adult.home,s.home);
  assert(s.adult.sc>=.84);
}
const lamb=young[0], adult=lamb.adult;
const at=d=>{
  lamb.x=adult.x+d;lamb.z=adult.z;
  followFlock(lamb);
  return lamb.st;
};
assert.equal(at(7),'follow');
assert.equal(at(4),'follow');
assert.equal(at(2),'graze');
assert.equal(at(4),'graze');
lamb.st='run';
assert.equal(at(9),'run');
lamb.st='walk';
assert.equal(at(50),'return');
assert.equal(lamb.tx,lamb.home.x);
lamb.detour=1;
lamb.st='walk';
assert.equal(at(8),'walk');
console.log(homes.length,'pastures,',young.length,'lambs. Pairing, spacing, escape and return OK');

const watcher={st:'graze'};
avoidBike(watcher,1,0,6,0,6);
assert.equal(watcher.st,'graze');
avoidBike(watcher,1,2,6,0,6);
assert.equal(watcher.st,'look');
avoidBike(watcher,1,12,6,0,6);
assert.equal(watcher.st,'run');
watcher.t=0;
avoidBike(watcher,1,12,18,18,0);
assert.equal(watcher.st,'run');
avoidBike(watcher,1,0,8,-8,0);
assert.equal(watcher.st,'look');
for(const hz of [15,30,60,120]){
  const s={st:'look',yaw:0};
  for(let i=0;i<hz;i++)glance(s,3,8,Math.hypot(3,8),1/hz);
  assert(s.yaw===0&&s.look>.35&&s.look<.36&&s.pivot===0);
  for(let i=0;i<hz;i++)glance(s,-8,-3,Math.hypot(3,8),1/hz);
  assert(s.yaw<-.9&&s.look>-.79&&s.pivot>.2);
  s.st='graze';
  for(let i=0;i<hz;i++)glance(s,-8,-3,Math.hypot(3,8),1/hz);
  assert(Math.abs(s.look)<.01&&s.pivot<.01);
}
watcher.st='graze';
avoidBike(watcher,1,4,8,8,0);
assert.equal(watcher.st,'run');
console.log('停車、慢騎觀望、衝刺、前方讓路通過');
