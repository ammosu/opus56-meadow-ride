import assert from 'node:assert/strict';
import {nodeTerrain} from './node-terrain.mjs';
import {TRIALS,PLACES,placeEntry,ROAM_STARTS} from '../src/world/layout.js';

const t=nodeTerrain();
const {trees,trail,alts,cuts}=t.world;
const firs=trees.filter(tree=>tree[3]===2);
const rides=[trail,...Object.values(alts),...cuts];
const timed=TRIALS.map(({from,to})=>[from,to]);
const entry=[...PLACES.map(placeEntry),...ROAM_STARTS].map(({x,z,yaw})=>
  [[x,z],[x+110*Math.sin(yaw),z-110*Math.cos(yaw)]]);
function gap(x,z,routes){
  let low=Infinity;
  for(const path of routes)for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[c,d]=path[i],u=c-a,v=d-b;
    const f=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v||1)));
    low=Math.min(low,(x-a-u*f)**2+(z-b-v*f)**2);
  }
  return Math.sqrt(low);
}
let main=Infinity,trial=Infinity,start=Infinity;
for(const [x,z,size] of firs){
  main=Math.min(main,gap(x,z,rides));
  trial=Math.min(trial,gap(x,z,timed));
  start=Math.min(start,gap(x,z,entry));
  assert(t.normal(x,z).y>=.82);
  assert(t.height(x,z)>t.water(x,z));
  let collider=false;
  t.obstacles(x,z,.5,o=>{
    if(o.x===x&&o.z===z&&o.kind==='tree'&&o.r>=.26*size)collider=true;
  });
  assert(collider);
}
console.log(firs.length,{main,trial,start});
assert(firs.length>700&&main>20&&trial>=14&&start>3);
