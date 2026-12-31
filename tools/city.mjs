// node tools/city.mjs [ride|guard|road]　不開瀏覽器，和遊戲走同一套 Journey、BikePhysics、Delivery。
// 自動從井邊前 65 m 騎到崖頂。另從每隔 20 m 的每個樓層按 R、撞兩邊、摔、重讀存檔。
import assert from 'node:assert/strict';
import { rng } from '../src/core/noise.js';
import { nodeTerrain } from './node-terrain.mjs';
import { makeHand } from './hand.mjs';
import { SkyWorld } from '../src/world/skyway.js';
import { ROAD } from '../src/world/city.js';
import { BikePhysics, DT } from '../src/bike/physics.js';
import { Journey } from '../src/game/journey.js';
import { Delivery } from '../src/game/delivery.js';
import { LIFT_SECONDS, MEET } from '../src/game/city-ride.js';
const W = new SkyWorld(nodeTerrain()), c = W.city, p = new BikePhysics(W), events = [];
const j = new Journey(W, p, (k, a) => events.push({ k, t: j.t, a })), d = new Delivery(j);
const rest = { pedal: 0, steer: 0, brake: 0, rear: 0, hop: false, sprint: false, pitch: 0 };
const go = { ...rest, pedal: 1 }, dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), fmt = n => n.toFixed(2);
function reset(story = true) {
  events.length = 0; W.story = story; d.fresh(); d.n = 4; d.setup(); d.go(); j.start(); j.pad = false;
  W.open = W.ramp = 1; W.gobOn = true; j.ch = 1; p.ev.length = 0; if (!story) p.load = null;
}
function frame(o) {
  const u = j.input(o);
  for (let i = 0; i < 4; i++) { j.pre(); p.step(u); }
  j.update(DT * 4, p.ev); if (W.story) d.update(4 * DT, p.ev);
  p.ev.length = 0;
}
function startAt(i = 77, lat = 0, yaw = 0) {
  j.st = W.zone = 'isle'; j.ii = i;
  const [x, z] = W.isle[i], [u, v] = W.isle[i + 1], a = Math.atan2(u - x, z - v);
  p.reset(x + Math.cos(a) * lat, z + Math.sin(a) * lat, a + yaw, 4.5);
}
function ride(style, k, free = '') {
  reset(!free); startAt(77, [0, .38, -.35][k], [0, -.08, .09][k]);
  const H = k ? makeHand(j, p, { key: k === 1 ? 1 : 0, delay: k === 1 ? 2 : 1 }) : null;
  let worst = 0, stops = 0, last = 0, stay = 0, ticks = 0, sample = 0, slope = 0, gap = Infinity;
  for (let f = 0; f < 60 * 420 && j.st !== 'end'; f++) {
    const o = H ? H.next(style) || go : j.auto(style);
    // 自由騎選擇進門時，直騎過門檻。其餘保持自動騎原來的路線。
    if (free === 'visit' && j.st === 'isle' && !j.city.exited && j.ii >= 86) {
      const a = c.at(11), e = Math.atan2(a.x - p.x, p.z - a.z) - p.yaw;
      o.steer = Math.max(-1, Math.min(1, Math.atan2(Math.sin(e), Math.cos(e)) * 3));
    }
    frame(o);
    if (j.st !== 'city') continue;
    ticks++;
    const q = c.near(p.x, p.z); worst = Math.max(worst, Math.abs(q.lat)); gap = Math.min(gap, ROAD - Math.abs(q.lat));
    slope = Math.max(slope, Math.abs(q.sl));
    assert.ok(gap >= -.001 && p.y - q.y > .2, '穿牆或跌穿地板 ' + JSON.stringify(q));
    if (j.city.locked || Math.abs(c.s - last) > 1) { last = c.s; stay = 0; }
    else if (++stay === 300) stops++;
    if (c.s >= sample) sample += 20;
  }
  assert.equal(j.st, 'end', '未到崖頂 ' + [j.st, c.s, p.x, p.z]);
  if (free === 'bypass') { assert(!ticks); console.log('自由騎沿島徑略過城，抵達崖頂', fmt(j.t), '秒'); return; }
  const event = k => events.find(e => e.k === k);
  assert.ok(ticks > 0 && sample > c.len && event('city') && event('exit') && event('lift') && j.city.exited, '城市流程不完整');
  assert.equal(!!event('meet'), !free); assert.equal(j.city.received, !free);
  assert.equal(j.catches + j.resp + stops, 0, '不應靠接住或救援抵達');
  assert.equal(new Set(events.filter(e => e.k === 'room').map(e => e.a)).size, 7);
  console.log(free ? '自由騎進門' : style, ['連續','鍵盤','搖桿'][k], fmt(event('exit').t - event('city').t), '秒，摔車', j.falls, '碰撞', j.city.collisions, '卡住', stops, '接住', j.catches,
    '最陡', fmt(100 * slope) + '%', '最小側距', fmt(gap), 'm，', ticks, '格，抵達崖頂');
}
function road() {
  reset(); W.zone='isle';
  const yard=W.iob.filter(o=>o.story);
  let margin=Infinity;
  for(const o of yard){
    let blocked=false;
    W.obstacles(o.x,o.z,.1,q=>{if(q===o)blocked=true;});
    assert(blocked); W.story=false;
    W.obstacles(o.x,o.z,.1,q=>assert(q!==o)); W.story=true;
    for(let i=1;i<W.isle.length;i++){
      const [x,z]=W.isle[i-1],[a,b]=W.isle[i],dx=a-x,dz=b-z;
      const t=Math.min(1,Math.max(0,((o.x-x)*dx+(o.z-z)*dz)/(dx*dx+dz*dz||1)));
      margin=Math.min(margin,Math.hypot(o.x-x-t*dx,o.z-z-t*dz)-o.r);
    }
  }
  console.log('小草地碰撞物',yard.length,'個，離草徑中心線至少',fmt(margin),'m，自由騎不啟用');
  assert(yard.length>0&&margin>3);
  let radius = Infinity, slope = 0, w = Infinity, ticks = 0, h = Infinity, turns = 0, minShell = Infinity;
  reset(); j.city.enter(1);
  for (let s = 2; s < c.len - .5; s += .5) {
    c.s = s; ticks++;
    const a = c.at(s);
    if (a.r) radius = Math.min(radius, Math.abs(a.r) - ROAD);
    if (c.stage(s) === 'well' && a.r) turns += .5 / Math.abs(a.r) / (Math.PI * 2);
    let width = 0;
    for (const dir of [-1, 1]) {
      let lo = 0, hi = 5;
      for (let i = 0; i < 11; i++) {
        const l = (lo + hi) / 2, q = c.at(s, dir * l);
        if (j.blocked(q.x, q.z, .01)) hi = l; else lo = l;
      }
      width += lo + .01;
      for (const lat of [0, dir * 2, dir * lo]) {
        const q = c.at(s, lat), n = W.normal(q.x, q.z);
        assert(Math.abs(W.height(q.x, q.z) - q.y) < .001, '查錯樓層');
        assert(Math.abs(Math.hypot(n.x,n.y,n.z) - 1) < .00001 && n.y > 0);
        slope = Math.max(slope, Math.hypot(n.x, n.z) / n.y);
        assert(W.water(q.x, q.z) < q.y && W.coverAt(q.x, q.z).material, '地面或水錯誤');
        if (s > c.hall + 3) minShell = Math.min(minShell, 1 - W.local(q.x, q.z).r);
      }
    }
    w = Math.min(w, width);
    if (s > c.tangent + 2 * Math.PI * c.r && s < c.turn) h = Math.min(h, c.at(s - 2 * Math.PI * c.r).y - a.y - .42);
  }
  console.log('里程', fmt(c.len), 'm，螺旋', fmt(turns), '圈，最陡含內側', fmt(slope * 100) + '%，最小淨寬', fmt(w), 'm，內彎半徑', fmt(radius), 'm，上下板淨高', fmt(h), 'm，島內餘裕', fmt(100 * minShell) + '%，', ticks, '站');
  assert(ticks > 1800 && turns >= 1.5 && w >= 4 && slope < .12 && radius >= 7 && h >= 4.5 && minShell > 0 && c.len >= 600 && c.len <= 1000);
}
function guard() {
  let saves = 0, crashes = 0, bumps = 0, resets = 0, worst = 0, dx = 0, db = 0, dr = 0, falls = 0;
  for (let s = 2; s < c.len; s += 20) {
    for (const dir of [-1, 1]) {
      reset(); j.city.enter(s, dir * 1.83); j.city.received = s > c.desk;
      const a = { x:p.x, z:p.z, y:p.y };
      const data = JSON.parse(JSON.stringify(d.save(18)));
      j.start(); d.fresh(); assert(d.load(data)); assert(j.resume(d.j));
      assert(W.zone === 'city' && j.city.received === (s > c.desk));
      const er = Math.hypot(dist(p, a), p.y - a.y); worst = Math.max(worst, er);
      assert(er < .02, '讀檔偏移 ' + [s, er]); saves++;
      for (let i = 0; i < 2; i++) {
        j.respawn(!!i); dr = Math.max(dr, dist(p, a)); resets++;
        assert(Math.abs(c.s - s) < .05 && dr < 3 && Math.abs(wrap(p.yaw - c.at(c.s).yaw)) < .02);
      }
      // 全速正撞欄杆，實際經過摔車、布娃娃與扶車，再試低速擦撞。
      for (const speed of [10.5, 3.2]) {
        const q = c.at(s, dir * 1.8);
        c.s = s; p.reset(q.x, q.z, q.yaw + dir * 1.37, speed);
        const f0 = j.falls, b0 = j.city.collisions;
        for (let k = 0; k < 330; k++) {
          frame(rest);
          assert(W.zone === 'city' && Math.abs(c.near(p.x,p.z).lat) <= ROAD && !j.catches, '穿欄 ' + [s, speed]);
          if (j.city.collisions > b0 && !p.crash) break;
        }
        assert(j.city.collisions > b0 && !p.crash, '撞擊沒生效或無法起身 ' + [s,speed]);
        if (speed < 4) { bumps++; continue; }
        assert.equal(j.falls, f0 + 1); crashes++;
        db = Math.max(db, s - c.s); dx = Math.max(dx, dist(p, q)); assert(dx <= 10 && db <= 10);
      }
      // 物理之外故意跌穿地板，測保險。
      j.city.stand(s); j.city.lastSafe = s; p.y -= 3; j.update(1 / 60, []);
      assert.equal(j.catches, 1); assert(Math.abs(c.s - s) < 1); falls++;
    }
  }
  for (const kind of ['meet', 'lift']) {
    reset(); const lift = kind === 'lift'; j.city.enter(lift ? c.len - .56 : c.desk - .55); j.city.received = lift;
    for (let k = 0; k < 60 * (lift ? LIFT_SECONDS : MEET); k++) {
      frame(rest);
      if (k % 60 !== 24) continue;
      const y = p.y, x = j.city[kind], o = JSON.parse(JSON.stringify(d.save(18)));
      j.start(); d.fresh(); assert(d.load(o)); assert(j.resume(d.j));
      assert(Math.abs(y - p.y) < .06 && x > 0 && Math.abs(j.city[kind] - x) < .01); saves++;
      j.respawn(); resets++; assert(Math.abs(j.city[kind] - x) < .01 && Math.abs(p.y - y) < .06);
    }
    frame(rest);
    assert(lift ? j.city.exited && j.st === 'isle' : j.city.received);
  }
  assert(crashes > 90 && bumps > 90 && resets > 180 && saves > 110 && falls > 90);
  console.log('按 R', resets, '次，最大位移', fmt(dr), 'm，讀檔', saves, '次，路面最大誤差', worst.toFixed(4), 'm，撞倒起身', crashes, '次，最遠', fmt(dx), 'm，最多退', fmt(db), 'm，擦撞', bumps, '次，跌穿保險', falls, '次');
}
function approach() {
  let openings=0, moving=0, clear=0, saved=0;
  for (const story of [false,true]) for (const v of [1.6,3,6,9,12]) for (const lat of [-1.9,-1.2,0,1.2,1.9]) {
    reset(story); j.st=W.zone='isle';
    const a=c.at(-12,lat); p.reset(a.x,a.z,a.yaw,v);
    for(let i=0;i<1300 && c.s<9;i++) {
      const q=c.entry(p.x,p.z), was=c.door;
      const steer=Math.max(-1,Math.min(1,(a.yaw-p.yaw)*5+(lat-q.lat)*.2));
      frame({...rest, pedal:+(p.speed<v), sprint:v>8, steer, brake:p.speed>v+.2?.64:0});
      assert(c.door>=was && c.door<=1);
      if (!story) assert.equal(c.door,1);
      if (c.door>0&&c.door<1) moving++;
      if (q.s>=5.8) {assert.equal(c.door,1);clear++;}
      assert(!p.crash && !j.catches, '橋頭摔車 '+[story,v,lat]);
    }
    assert(j.st==='city' && c.s>=9 && c.door===1,'未能進門 '+[story,v,lat]);
    openings++;
  }
  // 同一段路在地面和橋面各存數次。跨區時推門不能退回去，也不能忽然全開。
  for(const s of [-13,-10,-6,-3,0,1.5,3,5]) {
    reset();
    const a=c.at(s);j.st=W.zone='isle';j.isleSafe=[a.x,a.z,a.yaw];p.reset(a.x,a.z,a.yaw,7);
    j.city.approach(.12);
    const o=JSON.parse(JSON.stringify(j.save())), old=c.door;
    assert(old>0&&old<1);
    assert(j.resume(o) && Math.abs(c.door-old)<.0001,'讀回門位 '+[s,old,c.door]);saved++;
  }
  assert(moving>100 && clear>100 && saved===8);
  console.log('故事／自由騎，進門',openings,'次，速度 1.6～12 m/s，推門',moving,'格，確認淨空',clear,'格，半開讀回',saved,'次。');
}
function stress() {
  const R = rng(206);
  let bike = 0, body = 0, count = 0, errors = 0, back = 0, shift = 0, checked = 0;
  for (let run = 0; run < 140; run++) {
    reset();
    const s = 4 + R() * (c.len - 14), l = R() * 5 - 2.5, v = 10 + R() * 22, a = c.at(s,l);
    j.city.enter(s, l, a.yaw + (R() - .5) * 6.28, v); j.city.received = s > c.desk;
    p.fall(11, '測試', 'over', R() < .5 ? -1 : 1);
    for (let i = 0; i < 280 && p.crash; i++) {
      frame(rest); assert.equal(W.zone, 'city');
      const B = p.bikePts(p.crashT), P = p.rag?.P;
      for (let k = 0; k < B.length; k += 3) bike = Math.max(bike, Math.abs(c.near(B[k], B[k + 2]).lat));
      if (P && p.crashT < 1.3) for (let k = 0; k < P.length; k += 3) body = Math.max(body, Math.abs(c.near(P[k], P[k + 2]).lat));
      checked++;
    }
    assert(!p.crash && !j.catches);
    shift = Math.max(shift, dist(p, a)); back = Math.max(back, s - c.s); count++;
  }
  reset(); j.city.enter(37);
  const o = j.save();
  for (const city of [null, 2, '舊檔', [], { s: Infinity, lat: -9, yaw: 1e33, lift: -8 }, { s: -10, lat: -Infinity, meet: {} }, {s: 1e30, lift: 1, received: '是'}]) {
    assert(j.resume({ ...o, city })); frame(rest);
    assert(W.zone === 'city' && Number.isFinite(p.x + p.y + p.z + p.yaw) && !j.city.received && c.s <= c.desk + .1); errors++;
  }
  console.log('高速斜摔', count, '次，檢查', checked, '格，車輪或把手最外側', fmt(bike), 'm，手腳', fmt(body), 'm，最遠起身', fmt(shift), 'm，最多退', fmt(back), 'm，城內壞資料', errors, '份');
  assert(checked > count && bike < ROAD && body < ROAD && back <= 10 && shift <= 10 && errors > 0);
}
const wrap = x => Math.atan2(Math.sin(x), Math.cos(x));
const test = process.argv[2] || 'all';
if (test === 'all' || test === 'road') road();
if (test === 'all' || test === 'ride') {
  for (const style of ['careful', 'normal', 'pro']) for (let k = 0; k < 3; k++) ride(style, k);
  for (const free of ['bypass', 'visit']) ride('normal', 0, free);
}
if (test === 'all' || test === 'guard') guard();
if (test === 'all' || test === 'approach') approach();
if (test === 'all' || test === 'stress') stress();
assert(['all', 'road', 'ride', 'guard', 'approach', 'stress'].includes(test));
