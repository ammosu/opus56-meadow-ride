// 第二章的摔車：這章的物理只有車，人由這裡補上，用第一章的布娃娃與起身姿勢（src/bike）。
// 物理的摔車只有 2.1 秒，落地後的時間走快一點對上第一章的時間表。
import { clamp, damp, sat, smooth } from '../core/noise.js'; import { Ragdoll } from '../../bike/ragdoll.js'; import { crashPose } from '../../bike/crashpose.js'; import { BikePhysics, CT, layAt } from '../../bike/physics.js';
const STEP = 1 / 120, DOWN = 1.05, END = 2.1, RATE = (CT.end - CT.lie) / (END - DOWN);
export class Fall {
  constructor(p) {
    const side = p.crashSide || 1; this.kind = Math.abs(p.lean) > .12 ? 'side' : 'slam'; this.side = side; this.rag = new Ragdoll(p.t, p, { x: p.vx, y: p.vy, z: p.vz }, this.kind, side); this.done = 0; this.T = 0; this.real = 0; this.lieR = 0; this.x = p.x; this.z = p.z; this.view = {};
  }
  // 每格呼叫一次。回傳給姿勢用的狀態；演完或被移到別處時回傳 null
  step(p, dt) {
    if (Math.hypot(p.x - this.x, p.z - this.z) > 1.5) return null; const mx = p.x - this.x, mz = p.z - this.z; this.x = p.x; this.z = p.z;
    if (p.crash) { this.real = p.crashT; this.T = this.real < DOWN ? this.real : CT.lie + (this.real - DOWN) * RATE; }
    else { if (this.T < CT.lie) this.T = CT.lie; this.T += dt * 3; } /* 提早踩踏時物理立刻放行：人快轉起身，不會一格跳回車上 */
    if (this.T >= CT.end) return null;
    if (this.T >= CT.lie) { /* 下坡時車倒了還會滑，布娃娃已經停了：人跟著車移，起身時才不用追車 */ const P = this.rag.P, h = p.t.height(P[0], P[2]), dy = p.t.height(P[0] + mx, P[2] + mz) - h; for (let i = 0; i < 45; i += 3) { P[i] += mx; P[i + 1] += dy; P[i + 2] += mz; } }
    const v = this.view; Object.setPrototypeOf(v, p); v.crash = 1; v.crashT = this.T; v.kind = this.kind; v.crashSide = this.side; v.rag = this.rag;
    { const e = .45, c = Math.cos(p.yaw), s = Math.sin(p.yaw), h = p.t.height.bind(p.t); this.lieR = damp(this.lieR, Math.atan2(h(p.x + c * e, p.z + s * e) - h(p.x - c * e, p.z - s * e), 2 * e) * layAt(this.kind, this.T), 14, dt); v.lieR = this.lieR; v.lieY = 0; }
    const to = Math.min(this.real, DOWN); while (this.done + STEP <= to) { this.done += STEP; this.rag.step(STEP, BikePhysics.prototype.bikePts.call(v, this.done)); this.beside(p, this.done); } return v;
  }
  // 車只管自己滑，這裡讓人落在車倒下那一側的外面，跟著車一起慢下來，不壓在車上、也不滑到伸手搆不到的地方
  beside(p, T) {
    const r = this.rag, P = r.P, V = r.V, hx = Math.sin(p.yaw), hz = -Math.cos(p.yaw), S = this.side; let a0 = 9, b = 0, mx = 0, mz = 0; for (let i = 0; i < 15; i++) { const X = P[i * 3] - p.x, Z = P[i * 3 + 2] - p.z; a0 = Math.min(a0, S * (Z * hx - X * hz) - (i < 5 ? .13 : .08)); b += (X * hx + Z * hz) / 15; mx += V[i * 3] / 15; mz += V[i * 3 + 2] / 15; }
    const k = smooth(.04, .28, T), da = clamp((.10 + layAt(this.kind, T) + .08 - a0) * 4.5, -2.5, 4), db = clamp((clamp(b, -.45, .45) - b) * 4, -3.5, 3.5), q = sat(10 * k * STEP), ax = (p.vx - S * hz * da + hx * db - mx) * q, az = (p.vz + S * hx * da + hz * db - mz) * q;
    for (let i = 0; i < 15; i++) { V[i * 3] += ax; V[i * 3 + 2] += az; } r.mh = Math.hypot(mx + ax, mz + az);
  }
}
export { crashPose, layAt };
