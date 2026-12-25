// 精華片的分鏡（在頁面裡跑，由 tools/demo.mjs 載入）。每段：sec 秒數、warm 先跑幾秒不錄、set 佈置、input 每格輸入、cam 自訂鏡位（不給就用遊戲的追車鏡頭）
import { U } from '../src/render/glsl.js';
const N = { pedal: 0, brake: 0, rear: 0, steer: 0, sprint: false, hop: false, pitch: 0 }, sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;
const put = (g, x, z, yaw, v, hour, stage = 0) => { g.reset(hour); /* 前一段可能是結局：閃光、光環、淡出都要歸零，否則會混進別段 */ g.fx.flare = 0; U.uPulse.value.w = 0; g.pul = null; g.fade = 1; g.finSide = null; g.finGo = null; g.finGo2 = 0; g.finaleAt = 0; g.blend = null; g.ui.toast.classList.remove('show'); g.time = 100; g.setStage(stage, true); g.state = 'ride'; g.hideUI = true; g.phys.reset(x, z, yaw, v); g.cam.mode = 'chase'; g.cam.ox = 0; g.cam.oy = .1; g.cam.dist = 4; g.cam.snap(); g.islands.wx = 1500; g.islands.wz = -1500; };
// 以車為原點的座標：右、上（離車底）、後
const rel = (g, a) => { const p = g.pv || g.phys, c = Math.cos(p.yaw), s = Math.sin(p.yaw); return [p.x + a[0] * c - a[2] * s, p.y - .79 + a[1], p.z + a[0] * s + a[2] * c]; };
const aim = (g, pos, look, fov, roll = 0) => { const c = g.camera; c.position.set(pos[0], Math.max(pos[1], g.data.height(pos[0], pos[2]) + .22), pos[2]); c.up.set(0, 1, 0); c.lookAt(...look); if (roll) c.rotateZ(roll); c.fov = fov; c.updateProjectionMatrix(); c.updateMatrixWorld(); };
const gy = (g, x, z, h) => [x, g.data.height(x, z) + h, z];
export const SHOTS = {
  開場: { sec: 5.2, warm: 1, set(g) { put(g, 0, 0, 0, 0, 5.3); g.reset(5.3); g.state = 'title'; g.hideUI = false; g.auto = false; }, tick(g, t) { if (t > 2.5 && g.state === 'title') { g.auto = true; g.begin(); } }, end(g) { g.auto = false; } },
  長草: { sec: 4.2, warm: 1.2, set(g) { put(g, 62.6, 664, .02, 6, 7.6); }, input: (t, g) => ({ pedal: g.phys.speed < 6.6 ? 1 : 0 }), /* 先埋在草裡看草尖，再抬起來迎接車手從旁邊騎過 */ cam(g, t) { const k = sm(.2, 2.4, t), q = sm(1, 2.4, t), p = gy(g, 66.8, 635, mix(.36, 1.0, k)); aim(g, p, [mix(62.5, g.pv.x, q), mix(g.data.height(62, 650) + .7, g.pv.y + .25, q), mix(652, g.pv.z, q)], 44); } },
  下坡壓彎: { sec: 5, warm: 1, set(g) { put(g, 1273, -205, -.08, 11, 9.4, 2); }, input: (t) => ({ pedal: 1, steer: Math.sin((t + 1) * 1.9) * .85 }) },
  跳躍: { sec: 3.6, warm: .4, set(g) { put(g, 174, 920, -.14, 12, 9, 3); g.time = 610; }, input: t => ({ pedal: 1, sprint: true, hop: t > .3 && t < .75 }), cam(g, t) { aim(g, rel(g, [-4.9, 1.35, 1.2 - t * .5]), rel(g, [0, 1.0, -.4]), 52); } },
  島影: { sec: 4.6, warm: 1, set(g) { put(g, -430, 952, 0, 9, 10.2, 4); g.islands.wx = -389; g.islands.wz = 204; }, input: () => ({ pedal: 1, sprint: true }), cam(g, t) { aim(g, rel(g, [1.9, mix(2.7, 5.4, sm(0, 4.6, t)), 6.6]), rel(g, [0, .8, -9]), 60); } },
  主島: { sec: 4.2, warm: .5, set(g) { put(g, 0, 700, 0, 0, 8.2, 4); g.rig.root.visible = false; }, cam(g, t) { const k = sm(0, 4.2, t); aim(g, gy(g, 20, 860, 40), [mix(1500, 900, k), mix(2450, 2380, k), -9200], mix(21, 13, k)); } },
  黃昏: { sec: 4.6, warm: 1, set(g) { put(g, -20, 800, -.95, 7, 18.95, 5); }, input: t => ({ pedal: 1, steer: .12 * Math.sin(t) }), tick(g, t) { g.hour += .02 / 60; } },
  星夜: { sec: 4.8, warm: 1, set(g) { put(g, -20, 800, .08, 6.5, 23.4, 7); g.time = 610; /* 雲量最少的時候 */ }, input: () => ({ pedal: 1 }), cam(g, t) { const c = g.camera; c.rotateX(mix(.10, .17, sm(0, 4.8, t))); c.updateMatrixWorld(); } },
  結局: { sec: 8.4, warm: 8.6, set(g) { put(g, 400, 212, .3, 0, 17.6, 7); g.finSide = null; g._said = 0; for (let i = 0; i < 60; i++) g.update(1 / 60); g.hideUI = false; g.state = 'finale'; g.finT = .001; g.finH = g.hour; } },
};
// 假的聲音模組：把每一格餵進去的狀態記下來，之後離線重算成音軌，畫面與聲音才會對齊
const rec = log => ({ ctx: {}, on: true, music: true, prep() { }, start() { }, sleep() { }, event(e) { log.at(-1)?.ev.push({ ...e }); }, update(dt, p, v) { log.push({ ev: [], p: { speed: p.speed, ground: p.ground, surf: p.surf, grass: p.grass, bush: p.bush, cad: p.cad, crank: p.crank, skid: p.skid }, v: { ...v, t: undefined, sheep: v.sheep ? { ...v.sheep } : null } }); } });
let S, g, t, log;
export function begin(name) { g = window.__game.game; g.manual = true; S = SHOTS[name]; g.rig.root.visible = true; S.set(g); g.sound = rec(log = []); g.dotT = 0; t = -S.warm; const n = Math.round(S.warm * 60); for (let i = 0; i < n; i++) frame(i > n - 40); log.length = 0; return Math.round(S.sec * 60); }
export function frame(draw = true) { g.simInput = { ...N, ...(S.input?.(t, g) || {}) }; S.tick?.(g, t); g.update(1 / 60); S.cam?.(g, t); if (draw) g.draw(1 / 60); t += 1 / 60; /* 介面的淡入淡出也照影格走，不照真實時間 */ for (const a of document.getAnimations()) { a.pause(); const e = a.effect.getComputedTiming().endTime, c = (+a.currentTime || 0) + 1000 / 60; if (c >= e) a.finish(); else a.currentTime = c; } const p = g.phys; return { kmh: Math.round(p.speed * 3.6), lean: +p.lean.toFixed(2), air: p.ground < .5, crash: !!p.crash }; }
export function finish() { S.end?.(g); return log; }
