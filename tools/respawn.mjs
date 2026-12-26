// node tools/respawn.mjs　用和 Game 相同的物理、旅程、貨物順序模擬，每次都從草徑重新騎下山。
import { nodeTerrain } from './node-terrain.mjs';
import { SkyWorld } from '../src/world/skyway.js';
import { DOCK, SUMMIT } from '../src/world/layout.js';
import { BikePhysics, DT } from '../src/bike/physics.js';
import { Journey } from '../src/game/journey.js';
import { Delivery, TRIPS, PAD } from '../src/game/delivery.js';
const t = nodeTerrain(), W = new SkyWorld(t), dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const pos = ({ x, z }) => ({ x, z, h: W.height(x, z) });
const starts = {
  A: [[190, -.6], [370, 0], [430, 1]], W: [[10, -.6], [400, .4], [550, .4]],
  E: [[250, .2], [370, -.2], [460, -.4]], D: [[310, .6], [340, 0], [490, .2]]
};
const rest = { pedal: 0, steer: 0, brake: 0, rear: 0, hop: false, pitch: 0 };
function ride(n, i, yaw, length = 220) {
  const p = new BikePhysics(W), j = new Journey(W, p), d = n < 5 ? new Delivery(j) : null;
  if (d) { d.n = n; d.setup(); d.go(); } else j.setRoute();
  t.tk = d ? t.tkOn : 1; j.pad = n < 4;
  j.resume({ st: 'down', i, t: 30, s: 0 });
  const [x, z] = j.T[i]; p.reset(x, z, yaw);
  const frame = o => {
    for (let k = 0; k < 4; k++) { j.pre(); p.step(o); }
    j.update(4 * DT, p.ev); d?.update(4 * DT, p.ev); const ev = p.ev; p.ev = []; return ev;
  };
  const start = pos(p);
  frame(rest);
  for (let f = 0; f < 60 * 75 && dist(p, start) < length && !j.falls && j.st === 'down'; f++) {
    const e = yaw - p.yaw;
    frame({ ...rest, steer: Math.atan2(Math.sin(e), Math.cos(e)) * 3, pedal: +(p.speed < 5.8), brake: Math.min(1, Math.max(0, p.speed - 6)) });
  }
  return { p, d, j, frame, start };
}
// 後山的路會先遠離錨座，沿下山方向用落差除以山頂到谷底的平均坡度換算水平公尺。
// 另外列到錨座的直線距離變化，正數表示更遠。距離一律用地面座標，不計摔車時車架離地高度。
const grade = (pos(SUMMIT).h - pos(DOCK).h) / dist(SUMMIT, DOCK);
const kinds = ['摔車', 'R', '停車', '接續', '落水'], rows = [], errors = [];
const check = (v, msg) => { if (!v) errors.push(msg); };
const near = (T, p) => Math.min(...T.map(([x, z]) => dist({ x, z }, p)));
console.log('趟/起點 事件 騎乘m i 離徑m 位移m 倒退m 前跳m 高差m 到錨座增減m');
for (let n = 0; n <= 5; n++) {
  const id = TRIPS[n]?.route || 'A', name = n < 5 ? n + 1 + id : '自由';
  for (const [i, yaw] of starts[id]) for (const kind of kinds) {
    const { p, d, j, frame, start } = ride(n, i, yaw), tag = name + '/' + i + ' ' + kind;
    let a = pos(p), b, actual = false;
    const travel = dist(start, a), index = j.i, off = near(j.T, p);
    if (j.falls || j.st !== 'down' || travel < 200 || start.h - a.h < 20 || off < 20) { errors.push(tag + ' 沒騎到測點'); continue; }
    const damage = d?.dmg, falls = j.falls;
    if (kind === '摔車') {
      p.fall(6, '測試側摔', 'side', i % 3 ? 1 : -1);
      for (let f = 0; f < 360 && p.crash; f++) if (frame(rest).some(e => e.type === 'up')) actual = true;
      check(j.falls === falls + 1 && (!d || d.hits.filter(q => q[1] === '摔車').length === 1 && d.dmg > damage), tag + ' 摔車計數或貨損不對');
    } else if (kind === 'R') {
      j.respawn(); actual = true; const once = pos(p), onRoad = near(j.T, p) < .01;
      check(dist(a, once) <= 40, tag + ' 按一次就被送遠'); b = once;
      j.respawn(); check(near(j.T, p) < .01, tag + ' 再按一次沒回草徑'); check(W.height(p.x, p.z) > a.h - 5, tag + ' 再按一次跳到太低的地方');
      const two = pos(p); j.respawn(); check(dist(p, two) < .01, tag + ' 連按會前進'); if (onRoad) check(dist(once, two) < .01, tag + ' 在路上還會移動');
    } else if (kind === '停車') {
      for (let f = 0; f < 600 && p.speed > .15; f++) frame({ ...rest, brake: 1 });
      a = pos(p); let slow = 0;
      for (let f = 0; f < 600; f++) { frame(rest); if (p.speed < .5) slow++; }
      actual = slow > 590 && j.falls === falls && !j.resp;
    } else if (kind === '接續') {
      const o = JSON.parse(JSON.stringify(d ? d.save(d.trip.hour) : j.save()));
      const J = new Journey(W, new BikePhysics(W)), D = d && new Delivery(J);
      actual = d ? D.load(o) && J.resume(D.j) : J.resume(o);
      check(J.T === j.T && (!d || D.n === n && Math.abs(D.dmg - damage) < .001 && D.p.load.m === p.load.m), tag + ' 路線或貨物錯誤');
      b = pos(J.p);
    } else {
      // 下山區沒有深湖，沿騎行方向在前方 3 m 加一段測試水面。車繼續騎，必須真的收到 sink。
      const angle = p.yaw, wet = (x, z) => (x - a.x) * Math.sin(angle) - (z - a.z) * Math.cos(angle) >= 3;
      W.water = (x, z) => wet(x, z) ? W.height(x, z) + 1.5 : -Infinity;
      let bank = a;
      for (let f = 0; f < 180 && !actual; f++) {
        if (!wet(p.x, p.z)) bank = pos(p);
        actual = frame({ ...rest, pedal: 1 }).some(e => e.type === 'sink');
      }
      delete W.water; a = bank;
    }
    if (!actual) { errors.push(tag + ' 未實際測到'); continue; }
    b ??= pos(p);
    const r = dist(a, b), dh = b.h - a.h, back = Math.max(0, dh / grade), jump = Math.max(0, -dh / grade);
    rows.push({ n, kind, r, back, jump });
    console.log(tag, travel.toFixed(0), index, ...[off, r, back, jump, dh, dist(b, DOCK) - dist(a, DOCK)].map(v => v.toFixed(2)));
    check(Number.isFinite(r + dh) && (kind === 'R' ? Math.abs(dh) <= 4 : r <= (kind === '摔車' ? 10 : 2)), tag + ' 移動太遠');
  }
}
for (const kind of kinds) {
  const q = rows.filter(r => r.kind === kind), count = Array.from({ length: 6 }, (_, n) => q.filter(r => r.n === n).length);
  console.log(kind, q.length, '次（五趟＋自由騎', count.join('/'), '）最大位移／倒退／前跳 m', ...['r', 'back', 'jump'].map(k => Math.max(0, ...q.map(r => r[k])).toFixed(2)));
  check(count.every(v => v > 0), kind + ' 有路線 0 次');
}
// 地圖上的真湖，從不同方向騎進去。比對最後一格乾地，不拿沉下去的深水區當岸。
const lake = W.lake, banks = [];
for (let k = 1; k <= 11; k++) {
  const a = k * Math.PI / 6, x = Math.sin(a), z = Math.cos(a), { p, frame } = ride(5, 0, 0, 0);
  let r = 420;
  while (r > 10 && t.height(lake.x + r * x, lake.z + r * z) > lake.level) r--;
  p.reset(lake.x + (r + 35) * x, lake.z + (r + 35) * z, -a, 6);
  let bank;
  for (let f = 0; f < 60 * 35 && !p.crash; f++) {
    if (pos(p).h > W.water(p.x, p.z)) bank = pos(p);
    if (frame({ ...rest, pedal: 1, sprint: true }).some(e => e.type === 'sink')) {
      banks.push(dist(bank, p)); check(pos(p).h > W.water(p.x, p.z), '湖岸仍在水裡'); break;
    }
  }
}
console.log('真湖落水', banks.length, '次，最遠離岸', Math.max(...banks).toFixed(2), 'm');
check(banks.length === 11 && Math.max(...banks) <= 2, '湖岸');
// 直接往谷底切，四趟要停車卸貨，再退出白線。第五趟與自由騎接上錨座。
for (let n = 0; n <= 5; n++) {
  const id = TRIPS[n]?.route || 'A', i = { A: 577, W: 617, E: 524, D: 523 }[id];
  const [x, z] = t.routes[id][i], S = PAD.stop;
  const { p, j, d, frame, start } = ride(n, i, Math.atan2(S.x - x, z - S.z));
  for (let f = 0; f < 60 * 90 && j.st === 'down' && !p.crash; f++) {
    const e = Math.atan2(S.x - p.x, p.z - S.z) - p.yaw;
    frame({ ...rest, pedal: +(p.speed < 5), brake: Math.min(1, Math.max(0, p.speed - 5)), steer: 3 * Math.atan2(Math.sin(e), Math.cos(e)) });
  }
  const tag = n < 5 ? n + 1 + id : '自由', entry = j.st, sec = j.sec, left = j.T.length - j.i;
  check(dist(p, start) >= 200 && entry === (n < 4 ? 'pad' : 'dock') && sec === 6 && left <= 24, tag + ' 谷底進度');
  for (let k = 0; k < 3600 && !(n < 4 ? d.sent : j.st === 'launch'); k++) {
    j.gone = d?.st === 'leave'; frame(j.auto());
  }
  console.log(tag, entry, '剩', left, '點，sec', sec, '→', n < 4 ? d.st : j.st);
  check(n < 4 ? d.sent && d.res.q === 1 - d.dmg : j.st === 'launch', tag + ' 後續流程');
}
if (errors.length) { console.error('失敗', errors.length, errors.join('、')); process.exitCode = 1; }
