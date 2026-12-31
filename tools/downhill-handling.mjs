// 與 loads.mjs 同一起速、同一停車門檻；另測貼坡起速、駐坡與貨損。
import assert from 'node:assert/strict';
import { BikePhysics, DT } from '../src/bike/physics.js';
import { Delivery } from '../src/game/delivery.js';

const input = {pedal:0, brake:0, rear:0, steer:0, sprint:false, hop:false, pitch:0};
function rig(n, more, grade, cover = {}) {
  const length = Math.hypot(1, grade);
  const p = new BikePhysics({
    zone:'ground', height:(x,z) => grade*z,
    normal:(x,z,v) => Object.assign(v,{x:0,y:1/length,z:-grade/length}),
    water:() => -Infinity, obstacles() {},
    coverAt:(x,z,c) => Object.assign(c,{grass:.05,pathDist:0},cover)
  });
  const d = new Delivery({p});
  d.n = n;
  d.setup();
  d.setMore(more);
  d.go();
  p.hard = true;
  p.reset(0,0,0,40/3.6);
  return {p,d};
}
function tangent(p, grade) {
  p.vy = p.vz * grade;
  const scale = (40/3.6)/Math.hypot(p.vx,p.vy,p.vz);
  p.vx *= scale;
  p.vy *= scale;
  p.vz *= scale;
}
function stop(n, more, grade, brake, cover, aligned=false) {
  const {p} = rig(n, more, grade, cover);
  if (aligned) tangent(p,grade);
  const controls = {...input, brake};
  for (let i=0; i<20/DT && p.speed>.4; i++) p.step(controls);
  assert(!p.crash);
  if (p.speed > .4) return Infinity;
  return p.dist;
}
for (const [n,m] of [[0,0],[1,0],[2,0],[2,1],[3,0],[3,1],[4,0]]) {
  const {p} = rig(n,m,0);
  p.reset(0,0);
  for(let i=0; i<20/DT; i++) p.step({...input,pedal:1});
  const stops = [.5,.8,1].map(b => stop(n,m,.15,b));
  const full = stop(n,m,.15,1,{},true);
  assert(full > 8 && full < 10);
  console.log(p.load.m, 'kg', stops.map(v=>v.toFixed(2)), '15% tangent full',full.toFixed(2),'20s km/h',(3.6*p.speed).toFixed(1));
  assert(stops[0]>stops[1] && stops[1]>stops[2]);
  assert(stops[1]<17 && stops[2]<14 && p.speed*3.6>30);
}
// 空載、自由騎與空中軌道都保留原本的出力與雙煞。
for (const mode of ['empty','free','way']) {
  const {p} = rig(2,1,0);
  if (mode==='empty') p.load=null;
  if (mode==='free') p.hard=false;
  if (mode==='way') p.t.zone='way';
  p.step({...input,brake:1});
  assert.equal(p.pressure,0);
  assert(p.skid>0);
}
{
  const {p} = rig(2,1,.15);
  p.step({...input,brake:1});
  assert(p.pressure>0 && p.pressure<.15);
  for(let i=0;i<30;i++) p.step({...input,brake:1});
  assert(p.pressure>.9);
  p.step(input);
  assert.equal(p.pressure,0);
}
for (const yaw of [0,.55]) {
  const {p} = rig(2,1,.35,{wet:1,loose:1,pathDist:4,grass:1});
  const brake = {...input, brake:1, back:true};
  p.reset(0,0,yaw,40/3.6);
  tangent(p,.35);
  for(let i=0;i<10/DT;i++) p.step(brake);
  const {x,z} = p;
  for(let i=0;i<5/DT;i++) p.step(brake);
  const drift = Math.hypot(p.x-x,p.z-z);
  console.log({yaw,drift,dist:p.dist,speed:p.speed});
  assert(!p.crash && p.speed<.01 && drift<.01 && p.dist<45);
  p.step(input);
  p.step(brake);
  assert.equal(p.back,1);
}
for (const rear of [0,1]) {
  const {p} = rig(2,1,.15,{loose:.65});
  let skid=0, wash=0;
  for (let i=0; i<.8/DT; i++) {
    p.step({...input,brake:1-rear,rear,steer:1});
    skid=Math.max(skid,p.skid);
    wash=Math.max(wash,p.wash);
  }
  console.log({rear,skid,wash,crash:p.crash});
  assert(!p.crash && wash<.2 && (rear ? skid>.9 : skid<.05));
}
function damage(speed, roughSeconds, events=[], steer=0, hz=60) {
  const {p,d} = rig(1,0,0);
  p.cv = {grass:1,loose:.8};
  p.speed = speed;
  p.steerIn = steer;
  for(let i=0; i<roughSeconds*hz; i++) d.update(1/hz);
  p.speed = 0;
  d.update(1/hz,events);
  for(let i=0; i<hz; i++) d.update(1/hz);
  return +(100*d.dmg).toFixed(3);
}
const land = clean => damage(0,0,[{type:'land',imp:5,clean}]);
console.log({brief:damage(14,.5),slow:damage(6,4),fast:damage(14,4),bend:damage(14,4,[],1),
  clean:land(true),hard:land(false),crash:damage(0,0,[{type:'crash',v:9}])});
for (const hz of [30,60,120]) {
  const fast = damage(14,4,[],0,hz);
  assert.equal(damage(14,.5,[],0,hz),0);
  assert.equal(damage(6,4,[],1,hz),0);
  assert(fast>0 && fast<25 && damage(14,4,[],1,hz)>fast);
}
assert.equal(land(true),0);
assert.equal(land(false),7.7);
assert.equal(damage(0,0,[{type:'crash',v:9}]),25.2);
{
  const {p,d}=rig(1,0,0);
  p.cv={grass:1,loose:.8};
  p.speed=14;
  for(let i=0;i<60;i++) d.update(1/60);
  assert(d.rat>.88 && d.dmg===0);
  p.pathK=1;
  p.cv.loose=0;
  for(let i=0;i<240;i++) d.update(1/60);
  assert(d.rat<.6 && d.dmg===0);
  p.pathK=0;
  p.cv.loose=.8;
  for(let i=0;i<60;i++) d.update(1/60);
  assert.equal(d.dmg,0);
}
