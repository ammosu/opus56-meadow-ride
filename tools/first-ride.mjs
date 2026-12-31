import assert from 'node:assert/strict';
import {nodeTerrain} from './node-terrain.mjs';
import {SkyWorld} from '../src/world/skyway.js';
import {BikePhysics, DT} from '../src/bike/physics.js';
import {LakeBoundary} from '../src/game/lake-boundary.js';
import {firstDeliveryTips} from '../src/game/first-delivery.js';

const t=nodeTerrain(),w=new SkyWorld(t),p=new BikePhysics(w),lake=t.lake;
const game={state:'ride',phys:p,W3:w,cam:{snap(){}}};
const input=Object.freeze({pedal:1,brake:0,rear:0,steer:0,sprint:true,hop:false,pitch:0});
w.zone='ground';
let nearest=Infinity,assisted=0;
for(let i=0;i<32;i++){
  const guard=new LakeBoundary(t),a=i*Math.PI/16,nx=Math.sin(a),nz=-Math.cos(a);
  const at=r=>[lake.x+nx*r,lake.z+nz*r];
  let bank=lake.r+100;
  while(bank>0&&t.height(...at(bank-1))>lake.level)bank--;
  p.reset(...at(bank+45),a+Math.PI,12);
  assert.equal(guard.ride(game,input,.016),input);
  assert.match(guard.message,/巨像/);
  p.reset(...at(bank+12),a,12);
  assert.equal(guard.ride(game,input,.016),input);
  assert.equal(guard.message,'');
  p.reset(...at(bank+12),a+Math.PI/2,12);
  assert.equal(guard.ride(game,input,.016),input);
  p.reset(...at(bank+18),a+Math.PI,19);
  for(let frame=0;frame<130;frame++){
    const act=guard.ride(game,input,DT*2);
    if(act.brake>0)assisted++;
    p.step(act);p.step(act);
    nearest=Math.min(nearest,Math.hypot(p.x-lake.x,p.z-lake.z));
  }
  // 水中存檔也要能復原，回岸後繼續往外騎不會再被攔。
  p.reset(...at(100),a);p.dist=537;p.peak=20;
  guard.ride(game,input,.016);
  assert(t.height(p.x,p.z)>lake.level);
  assert.equal(p.dist,537);assert.equal(p.peak,20);
  assert.match(guard.message,/回到岸上/);
  assert.equal(guard.ride(game,input,.016),input);
  game.state='photo';
  guard.ride(game,input,.016);
  assert.equal(guard.message,'');
  game.state='ride';
}
assert(nearest>225&&assisted>0);
console.log('32 個方向的湖岸提醒、轉向離開、高速入水、讀檔復位通過',nearest.toFixed(2));
const u={hq:[],info:{},seen:{},tip(id,...args){assert(!this.seen[id]);this.seen[id]=true;this.hq.push([id,...args])}};
const delivery={st:'ride',n:0,t:6},j={st:'down',T:t.routes.A,i:5,off:0};
const bike={speed:7};
const run=()=>firstDeliveryTips(u,bike,j,delivery);
for(const patch of [{job:true},{n:1},{st:'order'}])firstDeliveryTips(u,bike,j,{...delivery,...patch});
u.info.msg='打滑';run();u.info.msg='';
assert.equal(u.hq.length,0);
run();run();
assert.equal(u.hq.length,1);
const [id,key,touch,,pad]=u.hq.shift();
assert.equal(id,'coastDown');assert.match(key,/S/);assert.match(touch,/下拉/);assert.match(pad,/LT/);
delivery.t=12;run();assert.equal(u.hq.shift()[0],'bell');
delivery.t=22;run();assert.equal(u.hq.shift()[0],'keepLoad');
delivery.t=27;run();const guide=u.hq.shift();assert.equal(guide[0],'routeGuide');
assert.match(guide[1],/F/);assert.match(guide[2],/路線/);assert.match(guide[4],/十字鍵上/);
j.i=j.T.length-24;run();assert.equal(u.hq.shift()[0],'table-stop');
run();assert.equal(u.hq.length,0);
console.log('第一趟提示時序、鍵鼠、觸控、手把與警告優先順序通過');
