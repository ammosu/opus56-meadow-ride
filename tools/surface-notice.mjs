import assert from 'node:assert/strict';
import {nodeTerrain} from './node-terrain.mjs';
import {makeHand} from './hand.mjs';
import {Journey} from '../src/game/journey.js';
import {Delivery} from '../src/game/delivery.js';
import {SkyWorld} from '../src/world/skyway.js';
import {BikePhysics,DT} from '../src/bike/physics.js';
import {SurfaceNotice} from '../src/ui/surface.js';

const terrain=nodeTerrain();
const world=new SkyWorld(terrain);
world.story=true;
let count=0,valid=0,bends=0,correct=0,bumps=0;
for(const n of [0,1,2,3]){
  const p=new BikePhysics(world),j=new Journey(world,p);
  const d=new Delivery(j);
  d.n=n;d.lush=.7;d.setup();terrain.tk=terrain.tkOn;
  if(n>=2)d.setPick(1);
  j.pad=true;j.start();d.go();
  const hand=makeHand(j,p),notice=new SurfaceNotice();
  const samples=[],positions=[];
  let previous='';
  while(d.t<780&&j.st==='down'){
    const o=hand.next('normal')||j.auto('normal');
    for(let i=0;i<4;i++){j.pre();p.step(o)}
    j.update(4*DT,p.ev);d.update(4*DT,p.ev);p.ev.length=0;
    const text=notice.read(terrain,p,4*DT,j,d);
    positions.push([p.x,p.z]);
    if(text&&!previous){
      const kind=notice.ahead?text.includes('起伏')?'起伏':text.slice(2,4):text.includes('濕')?'wet':'loose';
      samples.push({t:d.t,kind,k:notice.ahead,pos:[p.x,p.z,p.yaw,p.vf]});
    }
    previous=text;
    const last=samples.at(-1);
    if(last?.k&&!last.lead&&j.i>=last.k){
      last.lead=+(d.t-last.t).toFixed(2);
      last.index=positions.length-1;
    }
    if(last&&!last.k&&!last.lead&&d.t-last.t<3&&(last.kind==='wet'?p.wetK:p.loose)>.38)
      last.lead=+(d.t-last.t).toFixed(2);
  }
  console.log(n+1,j.st,samples.length,samples.map(s=>s.lead||'-'));
  assert.equal(j.st,'pad');
  for(let i=1;i<samples.length;i++)assert(samples[i].t-samples[i-1].t>=22-.001);
  for(const s of samples){
    if(!s.k){count++;valid+=+(s.lead>=.6);continue}
    assert(n!==0&&s.lead>1.3&&s.lead<5);
    if(s.kind==='起伏'){
      bumps++;assert.equal(n,1);
      console.log('坡折',s.pos);
      continue;
    }
    // 以實際車跡的兩段位移向量驗證預告方向，不再讀草徑資料。
    const [x,z]=positions[s.index-56],[u,v]=positions[s.index],[a,b]=positions[s.index+56];
    const cross=(u-x)*(b-v)-(v-z)*(a-u);
    const direction=cross>0?'右彎':'左彎';
    console.log(s.kind,'實際',direction,s.pos);
    bends++;correct+=+(direction===s.kind);
  }
  if(n===2)assert(['wet','loose'].every(k=>samples.some(s=>s.lead&&s.kind===k)));
}
assert(count>0&&valid/count>=.8);
console.log({count,valid,bends,correct,bumps});
assert(bends>=6&&correct/bends>=.85&&bumps);
const warning=new SurfaceNotice(),flat={coverAt:x=>({wet:0,loose:x>12?.86:0})};
const rider={vf:12,vx:12,vz:0,x:0,z:0,onR:true};
assert.equal(warning.read(flat,rider,.15),'');
assert.match(warning.read(flat,rider,.15),/碎石/);
assert.equal(warning.read(flat,{...rider,vx:0,vz:12},.15),'');
warning.clear();
for(let n=0;n<8;n++)assert.equal(warning.read(flat,{...rider,vf:5},.15),'');
