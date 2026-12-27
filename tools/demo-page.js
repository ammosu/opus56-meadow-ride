// 精華片的分鏡（在頁面裡跑，由 tools/demo.mjs 載入）。每段：sec 秒數、warm 先跑幾秒不錄、set 佈置、input 每格輸入、cam 自訂鏡位（不給就用遊戲的追車鏡頭）
import { U } from '../src/render/glsl.js'; import { runView } from '../src/game/views.js'; import { RAMP } from '../src/world/skyway.js'; import { PAD } from '../src/game/delivery.js';
const N = { pedal: 0, brake: 0, rear: 0, steer: 0, sprint: false, hop: false, pitch: 0 }, sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;
// 佈置：借用固定鏡位的起點（views.js），前一段留下的閃光、光環、淡出都歸零，否則會混進別段
const at = (g, name, o = {}) => { g.fx.flare = 0; U.uPulse.value.w = 0; g.pul = null; g.fade = 1; g.finSide = g.finGo = null; g.finGo2 = g.finaleAt = 0; g.blend = g.look = null; g.jn.log.length = 0; g.ui.toast.classList.remove('show'); runView(g, name, { sim: .02, ...o }); if (o.time) g.time = o.time; };
const ride = style => (t, g) => g.jn.auto(style);
// 以車為原點的座標：右、上（離車底）、後
const rel = (g, a) => { const p = g.pv || g.phys, c = Math.cos(p.yaw), s = Math.sin(p.yaw); return [p.x + a[0] * c - a[2] * s, p.y - .79 + a[1], p.z + a[0] * s + a[2] * c]; };
const aim = (g, pos, look, fov, roll = 0) => { const c = g.camera; c.position.set(pos[0], Math.max(pos[1], g.data.height(pos[0], pos[2]) + .22), pos[2]); c.up.set(0, 1, 0); c.lookAt(...look); if (roll) c.rotateZ(roll); c.fov = fov; c.updateProjectionMatrix(); c.updateMatrixWorld(); };
const gy = (g, x, z, h) => [x, g.data.height(x, z) + h, z];
// 升降鏡頭：從後上方慢慢降下來，轉向比車慢半拍
const crane = (o, g, t) => { const p = g.pv, k = sm(-.6, 4.4, t); if (o.y == null) o.y = p.yaw; o.y += Math.atan2(Math.sin(p.yaw - o.y), Math.cos(p.yaw - o.y)) * .055; const q = { pv: { x: p.x, y: p.y, z: p.z, yaw: o.y } }; aim(g, rel(q, [mix(4.5, 2, k), mix(8.5, 4.2, k), mix(12, 7, k)]), rel(q, [0, -2.5, -13]), 58); };
// 《順風行》的現場：先借故事鏡位（views.js 的 storyView）擺好，再改到要的那一刻。ui 只在接單與收據時打開；結局那句話永遠不顯示
const tale = (g, name, o = {}, ui = false) => { at(g, name, o); g.hideUI = !ui; g.ui.ln.style.display = 'none'; g.ui.hint.style.display = 'none'; g.ui.menuBtn.style.display = 'none'; g.fade = 1; };
// 第五趟過島：貨架上綁著空箱
const cross = (g, st, o) => { const J = g.jn, W = g.W3; tale(g, 'rA1', { rt: ['A', 0], n: 4 }); g.story.dl.go(); g.ui.slip(null); W.open = W.ramp = 1; J.ch = 1; J.st = st; g.hour = o.hour; if (st === 'launch') g.phys.reset(RAMP.x, RAMP.z0 + 26, 0, 7); else { W.zone = 'way'; W.s = o.way; const a = W.way[o.way], b = W.way[o.way + 3]; g.phys.reset(a[0], a[2], Math.atan2(b[0] - a[0], -(b[2] - a[2])), 12); } g.cam.snap(); };
const lawn = (g, x, y, z) => { const A = g.story.world.lawnAt; return [A.x + Math.cos(A.yaw) * x + Math.sin(A.yaw) * z, A.y + y, A.z - Math.sin(A.yaw) * x + Math.cos(A.yaw) * z]; };
const still = { pedal: 0, brake: 1 };
export const SHOTS = {
  // 鏡頭從貨架旁繞到車後；多載的那袋在第 1.3 秒綁上去，W 出發
  接單: { sec: 3.9, warm: .4, set(g) { tale(g, 'rE1', { rt: ['E', 0] }, true); g.story.dl.lush = .8; g.story.show(); this.p = 0; }, input: t => t > 3.1 ? { pedal: 1 } : still, tick(g, t) { if (t > 1.3 && !this.p) { this.p = 1; g.story.pick(1); } }, cam(g, t) { const k = sm(-.2, 3.9, t); aim(g, rel(g, [mix(1.75, .9, k), mix(1.15, 1.75, k), mix(1.5, 3.3, k)]), rel(g, [mix(-.35, -.25, k), mix(.95, 1.05, k), mix(.2, -1.2, k)]), mix(46, 54, k)); } },
  載貨: { sec: 3.2, warm: .6, set(g) { tale(g, 'rW2', { rt: ['W', .405] }); }, input: ride('normal') },
  按鈴: { sec: 3.6, warm: .2, set(g) { tale(g, 'sBell0'); this.p = 0; }, input: () => still, tick(g, t) { if (t > .5 && !this.p) { this.p = 1; g.story.ring(); } }, cam(g, t) { const q = rel(g, [-.6, 0, 6 + t * .35]); aim(g, gy(g, q[0], q[2], 4.2 + t * .15), rel(g, [1, .2, -22]), 58); } },
  /* 鏡頭拉高，看得到草徑留在旁邊 */ 捷徑: { sec: 3, warm: 2.7, set(g) { tale(g, 'rA1', { rt: ['A', .225], n: 0 }); }, input: ride('cut'), cam(g, t) { aim(g, rel(g, [1.6, 4.6, 7.4]), rel(g, [-.3, -.6, -9]), 58); } },
  /* 摔倒後鏡頭靠過去看破掉的燈罩 */ 摔車: { sec: 3.7, warm: 3.3, set(g) { /* 先試騎兩次：同一個起點連兩次都在空曠處摔、燈罩也破了，才錄第三次 */ const go = q => { tale(g, 'rA1', { rt: ['A', q], n: 1 }); for (let i = 0; i < 600; i++) { g.simInput = { ...N, ...g.jn.auto('flat') }; g.update(1 / 60); if (g.phys.crash) { for (let k = 0; k < 40; k++) g.update(1 / 60); const p = g.phys; return g.story.dl.dmg > .3 && i > 110 && ![...g.W3.t.obst.values()].flat().some(o => o.kind !== 'rock' && Math.hypot(o.x - p.x, o.z - p.z) < 14) ? i / 60 : 0; } } return 0; }; for (const q of [.32, .44, .31, .33, .43, .45, .08, .14, .2]) { go(q); const a = go(q); if (a) { this.warm = a - 1.35; this.q = q; break; } } console.log('crash', this.q, this.warm); tale(g, 'rA1', { rt: ['A', this.q], n: 1 }); this.c = 0; this.f0 = null; }, input: ride('flat'), cam(g, t) { if (!g.phys.crash && !this.c) return; this.c += 1 / 60; const c = g.camera, q = g.story.cargo.load.getWorldPosition(c.position.clone()), k = sm(.35, 1.7, this.c); this.a ??= 0; const f = this.f0 && this.c > .03 ? this.f0 : (this.f0 = [c.position.x - q.x, c.position.z - q.z]), l = Math.hypot(...f), y = g.data.height(q.x, q.z); const P = c.position.clone(), w = [q.x + f[0] / l * 2.5, Math.max(y + 1.25, q.y + .9), q.z + f[1] / l * 2.5]; const d = c.getWorldDirection(P.clone()).multiplyScalar(6).add(P); aim(g, [mix(P.x, w[0], k), mix(P.y, w[1], k), mix(P.z, w[2], k)], [mix(d.x, q.x, k), mix(d.y, q.y, k), mix(d.z, q.z, k)], mix(c.fov, 46, k)); } },
  /* 從騎士前方回頭看：光把貨接走 */ 交割: { sec: 3.1, warm: 0, set(g) { tale(g, 'sLift', { at: .25 }); this.q = rel(g, [-2.0, 1.5, -6.6]); }, input: () => ({}), cam(g, t) { const f = g.story.fly?.o, y = f ? f.position.y : .7; aim(g, this.q, [PAD.x, g.data.height(PAD.x, PAD.z) + 1.7 + Math.min(3.4, y * .3), PAD.z], 36); } },
  下雨: { sec: 4.6, warm: 0, set(g) { tale(g, 'sRain1', { rain: 1.3, at: 2.2 }, true); } },
  起跳: { sec: 3, warm: 2.6, set(g) { cross(g, 'launch', { hour: 9 }); }, input: ride('normal') },
  光帶: { sec: 3.2, warm: 1, set(g) { cross(g, 'cross', { way: 330, hour: 10.6 }); }, input: ride('pro') },
  島上: { sec: 2.8, warm: .3, set(g) { tale(g, 'sLawnR', { li: 172 }); }, input: ride('normal') },
  草地: { sec: 2.8, warm: .3, set(g) { tale(g, 'sLawnC'); }, input: () => still, cam(g, t) { const k = t / 2.8, w = lawn(g, mix(3.9, 2.7, k), 1.7, mix(5, 3.9, k)), c = g.camera; c.position.set(w[0], Math.max(w[1], g.W3.isleH(w[0], w[2]) + 1.4), w[2]); c.up.set(0, 1, 0); c.lookAt(...lawn(g, -.4, .95, -1.6)); c.fov = 46; c.updateProjectionMatrix(); c.updateMatrixWorld(); } },
  回望: { sec: 3.9, warm: 0, set(g) { tale(g, 'sEnd', { end: 3 }); } },
  車鈴: { sec: 3.8, warm: 0, set(g) { tale(g, 'sEnd', { end: 20 }); } },
};
// 假的聲音模組：把每一格餵進去的狀態記下來，之後離線重算成音軌，畫面與聲音才會對齊
const rec = log => ({ ctx: {}, on: true, music: true, prep() { }, start() { }, sleep() { }, event(e) { log.at(-1)?.ev.push({ ...e }); }, update(dt, p, v) { log.push({ ev: [], p: { speed: p.speed, ground: p.ground, surf: p.surf, grass: p.grass, bush: p.bush, cad: p.cad, crank: p.crank, skid: p.skid, wash: p.wash, loose: p.loose, wetK: p.wetK, use: p.use, inp: {brake:p.inp?.brake,rear:p.inp?.rear}, back:p.back, flow: p.flow }, rain: this.rain || 0, v: { ...v, t: undefined, sheep: v.sheep ? { ...v.sheep } : null } }); } });
let S, g, t, log;
export function begin(name) { g = window.__game.game; g.manual = true; S = SHOTS[name]; g.rig.root.visible = true; S.set(g); g.sound = rec(log = []); g.dotT = 0; t = -S.warm; const n = Math.round(S.warm * 60); for (let i = 0; i < n; i++) frame(i > n - 40); log.length = 0; return Math.round(S.sec * 60); }
export function frame(draw = true) { g.simInput = { ...N, ...(S.input?.(t, g) || {}) }; S.tick?.(g, t); g.update(1 / 60); S.cam?.(g, t); if (draw) g.draw(1 / 60); t += 1 / 60; /* 介面的淡入淡出也照影格走，不照真實時間 */ for (const a of document.getAnimations()) { a.pause(); const e = a.effect.getComputedTiming().endTime, c = (+a.currentTime || 0) + 1000 / 60; if (c >= e) a.finish(); else a.currentTime = c; } const p = g.phys; return { kmh: Math.round(p.speed * 3.6), lean: +p.lean.toFixed(2), air: p.ground < .5, crash: !!p.crash }; }
export function finish() { S.end?.(g); return log; }
