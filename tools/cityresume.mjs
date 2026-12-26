// node tools/cityresume.mjs　舊檔可能早就過了井邊。玩家在原地讀回來，自動騎沿草徑迴轉。
import assert from 'node:assert/strict';
import { nodeTerrain } from './node-terrain.mjs';
import { SkyWorld } from '../src/world/skyway.js';
import { BikePhysics,DT } from '../src/bike/physics.js';
import { Journey } from '../src/game/journey.js';
import { Delivery } from '../src/game/delivery.js';
import { EXIT_I } from '../src/world/city.js';
const W=new SkyWorld(nodeTerrain()), c=W.city, p=new BikePhysics(W), j=new Journey(W,p), d=new Delivery(j);
W.story=true;
function tick(){
  const o=j.input(j.auto('normal'));
  for(let n=0;n<4;n++){j.pre();p.step(o);}
  j.update(4*DT,p.ev);d.update(4*DT,p.ev);p.ev.length=0;
}
const base={st:'isle',i:j.T.length-2,t:655,s:W.len};
function load(i,visited=false) {
  const [x,z]=W.isle[i],[a,b]=W.isle[i+1];
  const o={...base,q:[x,z,Math.atan2(a-x,z-b)]};
  if(visited)o.visited=true;
  d.fresh();j.pad=false;
  assert(d.load({n:4,v:1,lush:.5,st:'ride',t:655,dmg:.2,j:o}));
  assert(j.resume(d.j));
  assert.equal(j.city.exited,visited);
  assert.equal(j.city.received,visited);
  assert(Math.hypot(p.x-x,p.z-z)<.01);
}
let old=0,south=0,frames=0,max=0,turns=0;
for(let i=84;i<W.isle.length-1;i++){
  load(i);turns+=+j.city.returning;
  let f=0;
  while(j.st==='isle'&&f++<60*155)tick();
  assert.equal(j.st,'city','未回到井邊 '+i);assert(!j.falls&&!j.catches,'摔車或落崖 '+i);
  assert(!j.city.received&&!j.city.exited&&p.load?.m===5);
  frames+=f;max=Math.max(max,f);old++;
}
console.log('未交貨舊檔',old,'處原地起步，折返',turns,'次，全數進城，最慢',(max/60).toFixed(1),'秒，無摔無接住');
for(let i=EXIT_I;i<W.isle.length-1;i++){
  load(i,true);
  let f=0;
  while(j.st==='isle'&&f++<60*75)tick();
  assert.equal(j.st,'end','南口未到崖頂 '+i);assert(!j.falls&&!j.catches);
  assert.equal(p.load,null);
  const saved=JSON.parse(JSON.stringify(d.save(18)));
  assert.equal(saved.j.st,'isle');
  assert(saved.j.visited);
  for (const st of ['isle','end']) {
    assert(j.resume({...saved.j,st}));tick();
    assert(j.st==='end'&&j.city.exited&&j.city.received);
  }
  frames+=f+2;south++;
}
assert(j.resume({...base,q:['壞',0,0],visited:true}));
assert.equal(j.ii,EXIT_I);
console.log('南口到崖頂',south,'處，回望存檔重開',south*2,'次，座標缺損回南口，總計',frames,'格');
assert(old>100&&south>=40&&turns>80&&frames>100000);
