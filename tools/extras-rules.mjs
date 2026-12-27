// 四條試送路的規則、重開與難度抽樣。只測物理和資料，完整操作另見 extras-jobs.mjs。
import assert from 'node:assert/strict';
import { nodeTerrain } from './node-terrain.mjs';
import { SkyWorld } from '../src/world/skyway.js';
import { BikePhysics, DT } from '../src/bike/physics.js';
import { Journey } from '../src/game/journey.js';
import { JOBS, PracticeDelivery, BENDS, kg, ringCount, soil } from '../src/game/extras/jobs.js';
import { Slot } from '../src/game/extras/slots.js';
import { Trace } from '../src/game/extras/trace.js';
import { makeHand } from './hand.mjs';

const T = nodeTerrain();
const values=new Map([['ride.story','main'],['ride.paths','tracks'],['ride.book','book']]);
let readOnly=false;
Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
  getItem(k){return values.get(k)||null;},
  setItem(k,v){if(readOnly)throw Error('滿了');values.set(k,v);}
}});
function start(job) {
  const W=new SkyWorld(T),p=new BikePhysics(W),j=new Journey(W,p);
  const d=new PracticeDelivery(j,()=>{},job);
  W.story=true;
  T.tk=T.tkOn;
  p.hard=true;
  j.pad=true;j.start();
  assert.equal(j.T,T.routes[job.route]);
  assert(d.p.upgrades===0&&!d.canFelt&&!d.over&&d.opened);
  return {d,p,j};
}
const [seed,glass,earth,bell]=JOBS;
assert(seed.passed({t:250,q:.70})&&!seed.passed({t:250.0001,q:.9})&&!seed.passed({t:249,q:.69999}));
assert(glass.passed({t:1000,q:.90})&&!glass.passed({t:120,q:.89999}));
assert(glass.better({t:410,q:.97},{t:240,q:.90})&&!glass.better({t:200,q:.98},{t:390,q:.98}));
assert(earth.passed({more:1,q:46/72})&&earth.passed({more:0,q:46/48}));
assert(!earth.passed({more:1,q:45.999/72})&&!earth.passed({more:0,q:45.999/48}));
assert.equal(kg({more:1,q:.8}),'57.6 公斤');
assert(bell.passed({rings:7})&&!bell.passed({rings:5})&&ringCount(6)===2);
console.log('通過　限時、九成、46 公斤、三個彎的邊界');
for(const job of JOBS) {
  const {d,p,j}=start(job),s=new Slot(job,true);
  assert.equal(d.picks.length,job===earth?2:1);
  d.setPick(1);
  if(job===earth)assert.equal(p.load.m,72);
  else assert(!d.more);
  s.save(d,job.trip.hour,null,0);
  assert.equal(new Slot(job,true).run.st,'order');
  d.go();d.t=20.6;d.dmg=.08;
  if(job===bell){
    for(const i of [2,0,2,1]){
      const [x,z]=j.T[BENDS[i]];
      p.x=x;p.z=z;
      p.crash=true;assert.equal(d.ring(),-1);p.crash=false;
      d.ring();assert.equal(d.ring(),-1);
    }
    assert.equal(d.rings,7);
  }
  const trace=new Trace(d);
  s.save(d,job.trip.hour,trace,4.5);
  const mid=new Slot(job,true);
  const missing=JSON.parse(values.get(s.key));
  delete missing.run.j.i;
  values.set(s.key,JSON.stringify(missing));
  assert.equal(new Slot(job,true).run,null,'損壞的行程不能當成完整續單');
  s.write();
  const {d:q}=start(job);
  assert(q.load(mid.run));
  assert(q.job===job&&q.t===d.t&&q.trip===job.trip&&q.dmg===d.dmg&&q.rings===d.rings&&mid.run.cool===4.5);
  d.t=240;d.settle();d.st='leave';
  s.save(d,job.trip.hour,trace,0);
  const table=new Slot(job,true);
  assert.equal(table.run.st,'leave');
  d.st='paid';s.save(d,job.trip.hour,trace,0);
  s.finish(d.res,trace);s.finish(d.res,trace);
  const done=new Slot(job,true);
  assert(done.last&&done.best&&done.best.t===240&&!done.run&&done.count===1);
  assert(!('rain' in done.last)&&!('tip' in done.last)&&!d.res.early);
  done.save(d,job.trip.hour,trace,0);
  done.finish({...d.res,t:300,q:.2,rings:2},trace);
  const retry=new Slot(job,true);
  assert(retry.last.t===300&&retry.best.t===240&&retry.count===2);
  readOnly=true;
  retry.save(d,job.trip.hour,trace,0);
  assert(retry.unsaved&&retry.run);readOnly=false;
  retry.write();
  assert(!retry.unsaved);
  const corrupt=JSON.parse(values.get(done.key));
  corrupt.run.j.st='city';corrupt.best.q=-1;corrupt.last.good='bogus';
  values.set(done.key,JSON.stringify(corrupt));
  const bad=new Slot(job,true);
  assert(!bad.run&&!bad.last&&!bad.best);
  values.set(done.key,'{');
  assert.equal(new Slot(job,true).count,0);
  console.log('通過',job.good,'接單、續騎、桌邊、重開、再試、壞檔和空間不足');
}
assert.equal(values.get('ride.story'),'main');assert.equal(values.get('ride.paths'),'tracks');assert.equal(values.get('ride.book'),'book');
if(!process.argv.includes('--ride'))process.exit(0);

const totals=[];
for (const job of JOBS) for(const more of job===earth?[0,1]:[0]) {
  const event={good:job.good,more,delivered:0,passed:0};
  const slow={S:[2.2,1.8,8,3.6,2.5]};
  for(const [style,key] of [[slow,1],['careful',1],['normal',1],[slow,0],['careful',0],['normal',0],['pro',0]]) {
    const {d,p,j}=start(job);
    d.setPick(more);
    const H=makeHand(j,p,{key});
    function frame(o){
      for(let i=0;i<4;i++){j.pre();p.step(o);}
      j.update(4*DT,p.ev);d.update(4*DT,p.ev);p.ev.length=0;
    }
    const stay={pedal:0,brake:1,steer:0,rear:0,sprint:false,hop:false,pitch:0,back:false};
    for(let n=0;n<120;n++)frame(stay);
    const hits=[];
    let range=0,cmd;
    for(let f=0;f<60*600&&d.st!=='leave';f++){
      cmd=H.next(style);
      if(d.st==='order'&&cmd?.pedal>.3)d.go();
      const o=d.st==='order'?stay:{...cmd,sprint:false,pitch:cmd.brake ? .6 : 0,back:cmd.brake>.5};
      frame(o);
      if(job===bell) {
        if(d.bellSpot()>=0){
          if(++range===45){const k=d.ring();assert(k>=0);hits.push([k,+d.t.toFixed(1)]);}
        }else range=0;
      }
    }
    if (d.st!=='leave') {
      console.log('未送到',job.good,more,style,key,j.st,j.i,'路外',j.off,'摔',j.falls,'完好',1-d.dmg);
      continue;
    }
    event.delivered++;
    const r=d.res;
    if(job.passed(r))event.passed++;
    console.log('試送',job.good,more?'加載':'照單',style===slow?'慢速':style,key?'鍵盤':'類比',
      r.t.toFixed(2),r.q.toFixed(4),r.falls,job.passed(r)?'達成':'再試',job===earth?soil(r).toFixed(1):job===bell?JSON.stringify(hits):'');
  }
  totals.push(event);
}
console.table(totals);
for(const a of totals)assert(a.passed>0,a.good+' 沒有任何一次達標');
