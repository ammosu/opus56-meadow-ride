// 主線的意外情況：重力流和島緣防墜；選單切換漫遊／計時／主線不能壞；按鍵開始。node tools/catch.mjs
import { SUMMIT } from '../src/world/layout.js';
import { nodeTerrain } from './node-terrain.mjs';
const summitY=nodeTerrain().height(SUMMIT.x,SUMMIT.z);
const atStart=a=>Math.hypot(a[4]-SUMMIT.x,a[6]-SUMMIT.z)<2 && Math.abs(a[5]-summitY)<2;
import { open } from './lib.mjs'; let bad = 0; const ok = (n, c, v = '') => { if (!c) bad++; console.log((c ? '通過 ' : '失敗 ') + n + '：' + v); };
const { b, p, errs } = await open('?manual=1&mode=journey', 960, 540); try {
  const off = (view, steer) => p.evaluate(([view, steer]) => { const G = __game, g = G.game, j = g.jn; G.view(view, { sim: .2 }); if (view === 'jLook') { /* 從回望台正對島外騎出去 */ const I = g.W3.isle, q = I[I.length - 4]; g.state = 'ride'; g.look = null; j.st = 'isle'; j.done = false; g.phys.reset(q[0], q[1], Math.PI, 6); } const c0 = j.catches, s0 = g.W3.s; g.auto = false; g.simInput = { pedal: 1, brake: 0, rear: 0, steer, sprint: true, hop: false, pitch: 0 }; let minY = 1e9, t = 0, clearance = Infinity; for (let i = 0; i < 60 * 30; i++) { g.update(1 / 60); minY = Math.min(minY, g.phys.y); t += 1 / 60; const w=g.W3, p=g.phys;
      const gap=w.zone==='way' ? 3.6-Math.abs(w.near(p.x,p.z).lat) : .985-w.isleR(p.x,p.z);
      clearance=Math.min(clearance,gap,p.y-w.height(p.x,p.z));
     } return { caught: j.catches - c0, clearance, t: +t.toFixed(1), zone: g.W3.zone, ds: +(g.W3.s - s0).toFixed(0), y: +g.phys.y.toFixed(0), minY: +minY.toFixed(0), v: +g.phys.speed.toFixed(1) }; }, [view, steer]);
  for (const [n, v, s] of [['重力流持續右轉', 'jWay1', 1], ['重力流持續左轉', 'jWay2', -1], ['直衝島緣', 'jLook', 0]]) { const r = await off(v, s); ok(n + '始終留在路面內', r.caught === 0 && r.clearance > 0 && (v[1] === 'W' ? r.zone === 'way' : r.zone === 'isle'), JSON.stringify(r)); }
  const m = await p.evaluate(() => { const g = __game.game, o = []; const st = n => { for (let i = 0; i < 30; i++) g.update(1 / 60); const q = g.phys; o.push([n, g.mode, g.state, g.W3.zone, Math.round(q.x), Math.round(q.y), Math.round(q.z), !!q.gv]); }; g.simInput = null; g.auto = false; g.look = null; g.state = 'ride'; g.setMode('roam'); st('漫遊'); g.setMode('t1'); st('計時'); g.setMode('journey'); st('主線'); g.setMode('t2'); st('計時2'); g.setMode('roam'); st('漫遊2'); g.setMode('journey'); g.restart(); st('從頭'); g.toggleMenu(true); g.toggleMenu(false); g.togglePhoto(); st('相片'); g.togglePhoto(); st('回來'); return o; }); m.forEach(a => console.log('  ', a.join(' '))); const by = Object.fromEntries(m.map(a => [a[0], a]));
  ok('切換後位置正確', by['漫遊'][5] > 90 && by['漫遊'][5] < 160 && atStart(by['主線']) && atStart(by['從頭']) && m.every(a => a[3] === 'ground' && !a[7])); ok('相片模式進出', by['相片'][2] === 'photo' && by['回來'][2] === 'ride');
  ok('console 無錯誤', !errs.length, errs.length); } finally { await b.close(); }
{ const { b, p, errs } = await open('?mode=journey', 960, 540); try { await p.waitForTimeout(600); const a = await p.evaluate(() => __game.game.state); await p.keyboard.down('KeyW'); await p.waitForTimeout(4500); await p.keyboard.up('KeyW'); const r = await p.evaluate(() => ({ st: __game.game.state, mode: __game.game.mode, d: __game.game.phys.dist, y: __game.game.phys.y })); ok('真人流程：按 W 從山頂出發', a === 'title' && r.st === 'ride' && r.d > 8 && Math.abs(r.y-summitY)<25, JSON.stringify(r)); ok('console 無錯誤', !errs.length, errs.length); } finally { await b.close(); } }
process.exit(bad ? 1 : 0);
