// 手感差別：每種貨在同一片平草徑／下坡上的煞車距離、起步、過彎半徑、跳多高、終速　node tools/loads.mjs
import { BikePhysics, DT } from '../src/bike/physics.js'; import { GOODS } from '../src/game/delivery.js';
const world = (slope, o = {}) => ({ height: (x, z) => z * slope, normal: (x, z, n) => { const l = Math.hypot(slope, 1); n.x = 0; n.y = 1 / l; n.z = -slope / l; return n; }, water: () => -99, coverAt: (x, z, c) => Object.assign(c, { pathDist: 0, grass: .05, moist: 0, loose: 0, wet: 0, worn: 0 }, o), obstacles: () => [], near: () => [], lat: () => 0 });
const I = { pedal: 0, brake: 0, rear: 0, steer: 0, sprint: false, hop: false, pitch: 0 }; const mk = (load, slope, v, o) => { const t = world(slope, o), p = new BikePhysics(t); p.hard = true; p.load = load; p.reset(0, 0, 0, v); return p; };
const out = []; for (const [k, m] of [['空車', null], ['seed', 0], ['glass', 0], ['earth', 0], ['earth', 1], ['bell', 0], ['bell', 1], ['box', 0]]) { const g = GOODS[k], load = g ? { m: g.m + (g.xm || 0) * m, sway: Math.min(1.5, g.sway + .5 * m) } : null; const r = [];
  { const p = mk(load, .15, 40 / 3.6); let d0 = p.dist, T = 0; while (p.speed > .4 && T < 20) { p.step({ ...I, brake: .8 }); T += DT; } r.push(T < 20 ? (p.dist - d0).toFixed(1) + (p.crash ? '摔' : '') : '停不住'); }
  { const p = mk(load, 0, 0); let T = 0; while (p.speed < 25 / 3.6 && T < 30) { p.step({ ...I, pedal: 1 }); T += DT; } r.push(T.toFixed(1)); }
  { const p = mk(load, 0, 30 / 3.6); let T = 0, a = 0, d = 0; while (T < 2.5 && !p.crash) { p.step({ ...I, pedal: .5, steer: .8 }); T += DT; if (T > 1) { a += Math.abs(p.yawV) * DT; d += p.speed * DT; } } r.push(p.crash ? '摔' : (d / a).toFixed(1)); }
  { const p = mk(load, 0, 25 / 3.6); let T = 0, l = 0, t9 = 0; while (T < 1.4) { p.step({ ...I, steer: .7 }); T += DT; l = Math.max(l, Math.abs(p.lean)); if (!t9 && Math.abs(p.lean) > .28) t9 = T; } r.push(t9 ? t9.toFixed(2) : '—'); }
  { const p = mk(load, 0, 20 / 3.6); let T = 0, top = 0; const y0 = p.y; while (T < 1.6) { p.step({ ...I, hop: T < .5 }); T += DT; top = Math.max(top, p.y - y0); } r.push(top.toFixed(2)); }
  { const p = mk(load, .16, 8); for (let T = 0; T < 14; T += DT) p.step(I); r.push((p.speed * 3.6).toFixed(0)); }
  out.push(`| ${g ? g.name + (m ? '＋多載' : '') : k} | ${load?.m ?? 0} | ` + r.join(' | ') + ' |'); }
console.log('| 貨 | 公斤 | 15% 下坡 40 km/h 煞停（公尺） | 起步到 25 km/h（秒） | 30 km/h 過彎半徑（公尺） | 傾到 16°（秒） | 跳高（公尺） | 16% 滑 14 秒（km/h） |\n|---|---|---|---|---|---|---|---|\n' + out.join('\n'));
