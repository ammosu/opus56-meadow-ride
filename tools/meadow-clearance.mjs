import {nodeTerrain} from './node-terrain.mjs';
import {PLACES,TRIALS,placeEntry} from '../src/world/layout.js';
import {Life} from '../src/world/life.js';
import {Group} from 'three';
import assert from 'node:assert/strict';

const d=nodeTerrain();
const life=new Life(d,{landShadows:new Group()});
const grooves=d.world.trees.filter(([x,z])=>PLACES.some(p=>Math.hypot(x-p.x,z-p.z)<140));
const clearance=(x,z)=>{
  let space=Infinity;
  for(const [a,b,r] of grooves)space=Math.min(space,Math.hypot(a-x,b-z)-.26*r-.05);
  return space;
};
for(const place of PLACES){
  const p=placeEntry(place);
  let nearest=Infinity;
  for(let i=0;i<=110;i+=.5){
    nearest=Math.min(nearest,clearance(p.x+Math.sin(p.yaw)*i,p.z-Math.cos(p.yaw)*i));
  }
  console.log(place.name,nearest.toFixed(2),'m');
  assert(nearest>5);
}
for(const {from:[x,z],to:[a,b],name} of TRIALS){
  let nearest=Infinity;
  const steps=Math.ceil(Math.hypot(x-a,z-b));
  for(let i=0;i<=steps;i++)nearest=Math.min(nearest,clearance(x+(a-x)*i/steps,z+(b-z)*i/steps));
  console.log(name,nearest.toFixed(2),'m');
  assert(nearest>10);
}
for(const h of life.homes.slice(-3)){
  const flock=life.sheep.filter(s=>s.home===h);
  assert(flock.length>=5);
  for(const s of flock)assert(d.coverAt(s.x,s.z,{}).pathDist>=2.4);
}
console.log(d.world.trees.length,'trees',life.homes.length,'pastures',life.sheep.length,'sheep');
