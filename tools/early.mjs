// 四種交割、收據重播、隔趟生效與真實物理。node tools/early.mjs
import assert from 'node:assert/strict';
import { Delivery, PAD, TRIPS, TIPS, waitTime } from '../src/game/delivery.js';
import { BikePhysics, DT } from '../src/bike/physics.js';
import { Worn } from '../src/world/worn.js';
import { home } from '../src/game/words.js';
const newOrder = () => new Delivery({ p: { ...PAD.stop, speed: 0, onF: true }, st: 'pad', falls: 0, save: () => ({ i: 3 }) });
let reads = 0, drops = 0, paid = 0;
function read(d) {
  const v = newOrder(), s = JSON.parse(JSON.stringify(d.save(6.3)));
  assert(v.load(s)); reads++;
  for (const k of ['st','n','t','dmg','wait','earlyCount','requested','upgrades','pick']) assert.equal(v[k], d[k], k);
  assert.equal(v.p.upgrades, d.p.upgrades);
  assert.deepEqual(v.log, d.log);
  return v;
}
function deliver(d, advance, dmg, yes) {
  const n = d.n, before = d.earlyCount, old = d.p.upgrades;
  assert.equal(old, Math.min(3,before)); assert.equal(d.requested,before >= 2);
  d.go(); d.t = d.trip.par - advance - .75; d.dmg = dmg;
  d = read(d); d.update(.75); drops++; assert.equal(d.st,'leave');
  const r = d.res; assert.equal(r.early,yes); assert.equal(r.late,advance < 0);
  assert.equal(r.tip,yes ? TIPS[before] || null : null); assert.equal(r.clue,yes ? n + 1 : 0);
  assert.equal(r.requested,before >= 2); assert.equal(d.p.upgrades,old);
  const lines = home({...r, before:r.t < d.trip.par});
  assert.equal(lines.some(w => w[2] === '來得及，貨也顧住了。今晚多接幾桶吧。'),yes);
  assert.equal(lines.some(w => w[2] === '你人是早到了。貨沒保住七成，這趟沒加碼。'),dmg > .30);
  assert.equal(lines.some(w => w[2] === '晚了一點。貨有收，今晚的雨少一些。'),advance < 0);
  assert.equal(lines.some(w => w[2] === '剛剛好。你看，雨都算在這張上了。'),advance === 0);
  d = read(d); d.settle(); assert.deepEqual(d.res,r);
  d.p.z += PAD.line + 1; d.update(.1); d.update(2);
  assert.equal(d.st,'paid'); d = read(d); assert.equal(d.p.load,null);
  const events = []; d.on = k => events.push(k);
  for (let i = 0; i < 2; i++) d.update(waitTime(r));
  assert.deepEqual(events,['paid']); paid++; assert.equal(d.p.upgrades,old);
  d.next(); d = read(d);
  assert.equal(d.earlyCount,before + +yes); assert.equal(d.p.upgrades,Math.min(3,before + +yes)); assert.equal(d.requested,before + +yes >= 2);
  return d;
}
for (const [name,t,dmg,ok] of [['早到且完好',45,.04,true],['提早但貨壞',60,.300001,false],['準時壓線',0,0,false],['遲到',35 * -1,.06,false]]) {
  let d = newOrder();
  for (let n = 0; n < 4; n++) d = deliver(d,t,dmg,ok);
  assert.equal(d.n,4); assert.equal(d.requested,ok);
  const log = d.log;
  console.log('通過',name,'四張收據',log.map(r=>r.tip || '無').join('、'),'線索',log.map(r=>r.clue).join('/'),'指名',d.requested,'雨',log[0].rain.toFixed(3));
  d.go(); d.t = 10; d.settle(); assert(!d.res.early && !d.res.tip && !d.res.clue);
}
let d = deliver(newOrder(),.0001,.3,true);
d = deliver(d,.0001,.300001,false);
d = deliver(d,60,.06,true); assert(d.canMore); d.setPick(1); d = read(d);
d = deliver(d,25,0,true); assert.equal(d.log[3].tip,'草地胎');
for (const dmg of [0,.3,.30001,.65]) {
  const x = newOrder(); x.dmg = dmg; x.t = x.trip.par; const r = x.rain(); x.t -= 60;
  assert.equal(x.rain() > r, dmg <= .30);
}
// 高速反覆急傾只影響加載獎勵，短暫修線和低速過彎不扣，讀檔也不能洗掉累計。
{
  const x=newOrder(); x.n=2; x.lush=.8; x.setup(); x.setPick(1); x.go();
  x.t=250;const full=x.rain();
  Object.assign(x.p,{speed:6,leanV:1});x.jn.st='down';
  const tick=n=>{for(let k=0;k<n;k++)x.update(1/60);x.t=250;};
  tick(180);assert.equal(x.unsteady,0);
  x.p.speed=10;tick(90);assert.equal(x.rain(),full);
  tick(240);assert(x.rain()<full);const y=read(x);assert.equal(y.rain(),x.rain());
  tick(300);const minimum=x.rain();x.more=0;assert.equal(x.rain(),minimum);
}
const old = JSON.parse(JSON.stringify(d.save(8)));
for (const r of old.log) for (const k of ['early','tip','clue','requested']) delete r[k];
const v = newOrder(); assert(v.load(old)); assert(!v.requested && !v.upgrades); assert.equal(v.log[2].q,d.log[2].q);
for (const bad of [1, null, [null,[1],{},'x'], [{early:true,t:-1,q:.8},{early:true,t:'2',q:.89},{early:true,q:0,t:20},{early:true,q:1,t:300}]]) {
  assert(v.load({...old,log:bad})); assert.equal(v.upgrades,0);
}
const broken = [...[null,0,-5,'21',1e400].map(t=>({t,dmg:0})),
  ...[null,-.1,2,{},true].map(dmg=>({t:190,dmg}))];
for (const data of broken) {
  assert(v.load({v:1,n:0,st:'paid',lush:.52,j:{},...data}));
  assert(!v.res.early&&!v.res.tip&&!v.res.clue);
}
const w=new Worn({x0:-15,z0:-15,S:1,w:30,h:30});
const path=[[[0,0],[1,0],[2,1],[3,1],[4,1]]];
const good=Worn.pack(path);
w.load([[],[5,null,...good,[12,0,'a'],['0',0,'duty'],[9,2,'FQ==']],null,{},good]);
assert.deepEqual(w.rides,[path,path]);assert(w.at(2,1)>0);
console.log('壞收據',broken.length,'筆不誤領，車轍混雜壞資料仍保留',w.rides.length,'條');
console.log('通過',drops,'次放妥、',paid,'次單次交割、',reads,'次存讀，含七成邊界、跨趟、舊檔與壞檔');
const plane = grass => ({
  height: () => 0, normal: (x,z,n) => Object.assign(n,{x:0,y:1,z:0}),
  coverAt: (x,z,c) => Object.assign(c,{pathDist:grass ? 9 : 0,moist:.4,grass,flower:0}),
  water: () => -Infinity, obstacles: () => {}
});
function stop(grass,k,v) {
  const p = new BikePhysics(plane(grass)); p.upgrades = k; p.reset(0,0,0,v/3.6);
  let n = 0;
  while (p.speed > .25 && n++ < 5/DT) p.step({pedal:0,brake:1,rear:0,steer:0,hop:false,sprint:false,pitch:0});
  assert(!p.crash && p.speed <= .25 && p.dist > .5);
  return [p.dist, p.grip];
}
for (const grass of [0,1]) for (const v of [20,30,40]) {
  const [a,g] = stop(grass,0,v), [b] = stop(grass,1,v), [,h] = stop(grass,3,v);
  const cut = 1 - b / a;
  console.log(grass ? '草地' : '路面',v,'km/h',a.toFixed(2),'→',b.toFixed(2),'m，縮短',(100 * cut).toFixed(2)+'%，抓地', (h / g).toFixed(3));
  assert(cut > .067 && cut < .094); assert(Math.abs(h / g - (1 + .06 * grass)) < 1e-6);
}
function sway(n) {
  const p = new BikePhysics(plane(0)), d = new Delivery({p});
  d.n = 2; d.log = Array.from({length:n},()=>({early:true})); d.setup(); d.go(); d.hurt(.20,'落地');
  p.reset(0,0,0,6); p.leanV = .9;
  p.step({pedal:0,brake:0,rear:0,steer:.7,hop:false,sprint:false,pitch:0});
  return [d.dmg,Math.abs(p.sw)];
}
const a = sway(1), b = sway(2); assert(a.every((v,i)=>v > 0 && Math.abs(b[i]/v-.88)<1e-8));
assert(drops && reads && paid && TRIPS.length === 5);
console.log('通過 綁帶同次衝擊 貨損、擺幅倍率',b.map((v,i)=>(v/a[i]).toFixed(3)).join('、'));
