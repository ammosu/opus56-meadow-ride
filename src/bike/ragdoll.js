// 摔車時的人：15 個質點加距離限制的布娃娃，撞得到地面、石頭與樹。不依賴 three，物理每一步推進，Node 也能測。
// 0 髖 1 頸 2 頭 3/4 肩 5/6 肘 7/8 腕 9/10 髖關節 11/12 膝 13/14 踝（單數左、雙數右；9 起左為單）
import { bodyFrame, dot, limitPole, limitSwing, restPole } from './anatomy.js';
export const TL = .50, UA = .285, FA = .262, TH = .425, SH = .415;
const R = [.13, .10, .135, .09, .09, .05, .05, .045, .045, .11, .11, .065, .065, .075, .075], N = 15, IT = 7;
// 騎姿（離地高、往前、往右），摔出去的起點
const RIDE = [[1.15, -.30, 0], [1.46, .10, 0], [1.60, .17, 0], [1.42, .06, -.166], [1.42, .06, .166], [1.16, .20, -.40], [1.16, .20, .40], [1.03, .40, -.35], [1.03, .40, .35], [1.10, -.29, -.09], [1.10, -.29, .09], [.80, .06, -.14], [.86, .10, .14], [.42, -.12, -.125], [.46, .12, .125]];
const D = (a, b, l, k = 1) => [a, b, l, k];
const STICK = [D(0, 1, TL), D(3, 4, .332), D(1, 3, .172), D(1, 4, .172), D(9, 10, .18), D(0, 9, .105), D(0, 10, .105), D(3, 9, .465), D(4, 10, .465), D(3, 10, .53), D(4, 9, .53), D(1, 2, .155), D(3, 5, UA), D(4, 6, UA), D(5, 7, FA), D(6, 8, FA), D(9, 11, TH), D(10, 12, TH), D(11, 13, SH), D(12, 14, SH)];
// 只限制最近距離：手腳不會折穿自己，頭不會埋進胸口
const APART = [D(2, 0, .60), D(2, 3, .215), D(2, 4, .215), D(9, 13, .34), D(10, 14, .34), D(3, 7, .26), D(4, 8, .26), D(11, 12, .15), D(13, 14, .15), D(7, 1, .20), D(8, 1, .20), D(7, 0, .20), D(8, 0, .20), D(5, 0, .22), D(6, 0, .22)];
// 手腳與軀幹的膠囊 [端點, 端點, 半徑]：用來跟倒下的車互相擋
const LIMB = [[0, 1, .12], [2, 2, .12], [3, 5, .045], [4, 6, .045], [5, 7, .04], [6, 8, .04], [9, 11, .07], [10, 12, .07], [11, 13, .05], [12, 14, .05]];
export class Ragdoll {
  // kind：over 往前翻、side 側滑倒地、slam 落地摔；s 往哪側倒；v 撞之前的速度
  constructor(t, p, v, kind, s) {
    const fx = Math.sin(p.yaw), fz = -Math.cos(p.yaw), rx = -fz, rz = fx, g = p.y - .79, sp = Math.hypot(v.x, v.z), cap = Math.min(1, 8.6 / Math.max(sp, .1)); this.t = t; this.kind = kind; this.s = s; this.T = 0; this.thud = 0; this.last = -1; this.P = new Float64Array(N * 3); this.V = new Float64Array(N * 3); this.Q = new Float64Array(N * 3); this.ob = []; this.vx = v.x * cap; this.vz = v.z * cap;
    const cl = Math.cos(p.lean || 0), sl = Math.sin(p.lean || 0), k = { over: [.84, .7 + .06 * Math.min(sp, 12), 4.4 + .24 * Math.min(sp, 11), .6], side: [.92, -.3, .5, 3.4], slam: [.84, .5, 3.8, 1.6] }[kind];
    for (let i = 0; i < N; i++) { const [h0, f, r0] = RIDE[i], h = h0 * cl - r0 * sl, r = r0 * cl + h0 * sl, u = h - 1.1; const o = i * 3; this.P[o] = p.x + fx * f + rx * r; this.P[o + 1] = g + h + f * Math.tan(p.pitch || 0) * .8; this.P[o + 2] = p.z + fz * f + rz * r; const fw = k[2] * u, up = k[1] - k[2] * f - s * k[3] * r0, sd = s * (k[3] * u + .5); this.V[o] = v.x * cap * k[0] + fx * fw + rx * sd; this.V[o + 1] = Math.min(v.y || 0, 0) * .3 + up; this.V[o + 2] = v.z * cap * k[0] + fz * fw + rz * sd; }
  }
  link(a, b, l, k, min) { const P = this.P, i = a * 3, j = b * 3, x = P[j] - P[i], y = P[j + 1] - P[i + 1], z = P[j + 2] - P[i + 2], d = Math.hypot(x, y, z) || 1e-6; if (min && d >= l) return; const m = (d - l) / d * .5 * k; P[i] += x * m; P[i + 1] += y * m; P[i + 2] += z * m; P[j] -= x * m; P[j + 1] -= y * m; P[j + 2] -= z * m; }
  // 車架、車輪、把手是實心的（B：車上取樣點的世界座標）。每一步最多推開一點點，不會把人彈飛；已經落地的部位也只會往外、往上讓
  bump(B, cap) { const P = this.P, m = this.C; for (const [a, b, r] of LIMB) for (const e of a === b ? [0] : [0, .33, .67, 1]) { const i = a * 3, j = b * 3, x = P[i] + (P[j] - P[i]) * e, y = P[i + 1] + (P[j + 1] - P[i + 1]) * e, z = P[i + 2] + (P[j + 2] - P[i + 2]) * e; let bd = r + .035, bx = 0, by = 0, bz = 0; for (let q = 0; q < B.length; q += 3) { const dx = x - B[q], dy = y - B[q + 1], dz = z - B[q + 2]; if (Math.abs(dx) > bd || Math.abs(dy) > bd || Math.abs(dz) > bd) continue; const d = Math.hypot(dx, dy, dz); if (d < bd) { bd = d; bx = dx; by = dy; bz = dz; } } const pen = r + .035 - bd; if (pen < .002) continue; this.bp = 1; by = this.kind === 'side' ? Math.max(by, 0) * .25 : Math.max(by, -.02) + .02; /* 側滑：往旁邊讓，不往上抬，不然會被車頂成側翻 */ const l = Math.hypot(bx, by, bz) || 1, c = Math.min(cap, pen * .5) / l, w = (1 - e) * (1 - e) + e * e || 1; for (const [o, k] of a === b ? [[i, 1]] : [[i, (1 - e) / w], [j, e / w]]) { P[o] += bx * c * k; P[o + 1] += by * c * k; P[o + 2] += bz * c * k; } } }
  // 髖、肩的擺動範圍，與膝、肘的彎曲方向（anatomy.js）。a 根、m 中、b 末；三點一起動，動量才守恆
  joint(a, m, b, B, leg, S) {
    const P = this.P, A = a * 3, M = m * 3, E = b * 3, push = (i, x, y, z, k) => { P[i] += x * k; P[i + 1] += y * k; P[i + 2] += z * k; };
    { const u = [P[M] - P[A], P[M + 1] - P[A + 1], P[M + 2] - P[A + 2]], n = Math.hypot(...u) || 1e-6, w = limitSwing([u[0] / n, u[1] / n, u[2] / n], B, leg, S), x = w[0] * n - u[0], y = w[1] * n - u[1], z = w[2] * n - u[2], e = Math.hypot(x, y, z); if (e > 1e-4) { const k = Math.min(.3, .03 / e); push(M, x, y, z, k * .5); push(E, x, y, z, k * .25); push(A, x, y, z, -k * .75); } }
    const d = [P[E] - P[A], P[E + 1] - P[A + 1], P[E + 2] - P[A + 2]], n = Math.hypot(...d); if (n < .05) return; for (let i = 0; i < 3; i++) d[i] /= n;
    const o = [P[M] - P[A], P[M + 1] - P[A + 1], P[M + 2] - P[A + 2]], s = dot(o, d), h = [o[0] - d[0] * s, o[1] - d[1] * s, o[2] - d[2] * s], r = Math.max(.02, Math.hypot(...h)), ca = s / (Math.hypot(...o) || 1); /* 幾乎伸直時也留一點彎，才不會被推過頭折到另一邊 */
    const g = limitPole(d, dot(h, h) > 1e-6 ? h : restPole(d, B, leg, ca), B, leg, S, ca), x = g[0] * r - h[0], y = g[1] * r - h[1], z = g[2] * r - h[2], e = Math.hypot(x, y, z); if (e < 1e-4) return; const k = Math.min(.3, .03 / e); push(M, x, y, z, k); push(A, x, y, z, -k * .5); push(E, x, y, z, -k * .5);
  }
  step(dt, B = null) {
    const { P, V, Q, t } = this, T = this.T += dt; if ((this.n = (this.n || 0) + 1) % 12 === 1) { this.ob.length = 0; t.obstacles(P[0], P[2], 2.6, o => { if (o.kind !== 'bush') this.ob.push([o.x, o.z, o.r * .92, t.height(o.x, o.z) + o.h]); }); }
    const damp = 1 - (T > 1.0 ? 5 : .12) * dt; for (let i = 0; i < N * 3; i++) { Q[i] = P[i]; V[i] *= damp; } for (let i = 0; i < N; i++) { V[i * 3 + 1] -= 9.81 * dt; for (let k = 0; k < 3; k++) P[i * 3 + k] += V[i * 3 + k] * dt; }
    // 滾完之後放鬆攤平：腳踝被地面卡住時，腿會像撐竿一樣把屁股架在半空
    const lax = this.gnd ? Math.min(1, Math.max(0, (T - .55) / .25)) : 0; if (lax) for (let i = 0; i < N; i++) V[i * 3 + 1] -= (i === 0 || i === 9 || i === 10 ? 45 : 22) * lax * dt;
    // 往前翻時本能地縮起來護頭；側滑時手往外撐
    const tuck = this.kind === 'side' ? (this.rl ? Math.max(0, Math.min(1, (this.rl + .55 - T) / .2)) * .08 : 0) : Math.min(1, Math.max(0, (T - .10) / .15)) * Math.min(1, Math.max(0, (.95 - T) / .3)) * .10;
    for (let q = 0; q < IT; q++) { if (tuck) { for (const [a, b, l] of [[11, 1, .50], [12, 1, .50], [7, 2, .34], [8, 2, .34], [13, 0, .46], [14, 0, .46]]) { const i = a * 3, j = b * 3; if (Math.hypot(P[i] - P[j], P[i + 1] - P[j + 1], P[i + 2] - P[j + 2]) > l) this.link(a, b, l, tuck); } }
      if (lax) for (const i of [0, 1]) { this.link(9 + i, 13 + i, .72, .035 * lax, 1); this.link(0, 11 + i, .40, .02 * lax, 1); }
      for (const c of APART) this.link(c[0], c[1], c[2], c[3], 1); for (const c of STICK) this.link(c[0], c[1], c[2], c[3]);
      { const v = (a, b) => [P[b * 3] - P[a * 3], P[b * 3 + 1] - P[a * 3 + 1], P[b * 3 + 2] - P[a * 3 + 2]], up = v(0, 1), leg = bodyFrame(up, v(9, 10)), arm = bodyFrame(up, v(3, 4)); for (const i of [0, 1]) { const S = i ? 1 : -1; this.joint(9 + i, 11 + i, 13 + i, leg, true, S); this.joint(3 + i, 5 + i, 7 + i, arm, false, S); } }
      if (B && q > 1) this.bump(B, .004 * Math.min(1, T / .12)); if (q >= IT - 2) for (let i = 0; i < N; i++) this.hit(i); }
    let imp = 0; for (let i = 0; i < N; i++) { const o = i * 3, was = V[o + 1]; for (let k = 0; k < 3; k++) V[o + k] = (P[o + k] - Q[o + k]) / dt; const c = this.C?.[i]; if (c) { const [nx, ny, nz] = c, vn = V[o] * nx + V[o + 1] * ny + V[o + 2] * nz, inn = Math.max(0, -was); if (i < 5 || i === 9 || i === 10) imp = Math.max(imp, inn); let tx = V[o] - vn * nx, ty = V[o + 1] - vn * ny, tz = V[o + 2] - vn * nz; const tv = Math.hypot(tx, ty, tz), loss = Math.min(1, (i > 4 && i !== 9 && i !== 10 ? .36 - .30 * lax : .36) * (Math.min(inn, 4) * .35 + 9.81 * dt * 2) / Math.max(tv, 1e-4)); const b = Math.min(vn, .8); V[o] = tx * (1 - loss) + nx * b; V[o + 1] = ty * (1 - loss) + ny * b; V[o + 2] = tz * (1 - loss) + nz * b; } }
    /* 著地後只准小小彈起：翻滾中的手腳會像撐竿一樣把整個人頂到半空，草地沒有那麼彈 */
    if (this.C) this.gnd = 1; if (this.C && !this.rl && this.kind === 'side') { const B = this.C; if (B[0] || B[1] || B[3] || B[4] || B[9] || B[10]) { this.rl = T; /* 側身著地：草絆住貼地那一側，人就順著前進方向滾起來 */ let cx = 0, cy = 0, cz = 0, mx = 0, mz = 0; for (let i = 0; i < N; i++) { cx += P[i * 3] / N; cy += P[i * 3 + 1] / N; cz += P[i * 3 + 2] / N; mx += V[i * 3] / N; mz += V[i * 3 + 2] / N; } const h = Math.hypot(mx, mz) || 1; let ax = P[3] - P[0], ay = P[4] - P[1], az = P[5] - P[2]; const l = Math.hypot(ax, ay, az) || 1; ax /= l; ay /= l; az /= l; const w = (mz * ax - mx * az) / h * Math.min(10, h * 1.35); for (let i = 0; i < N; i++) { const x = P[i * 3] - cx, y = P[i * 3 + 1] - cy, z = P[i * 3 + 2] - cz; V[i * 3] += w * (ay * z - az * y); V[i * 3 + 1] += w * (az * x - ax * z); V[i * 3 + 2] += w * (ax * y - ay * x); } } }
    { let mx = 0, my = 0, mz = 0; for (let i = 0; i < N; i++) { mx += V[i * 3] / N; my += V[i * 3 + 1] / N; mz += V[i * 3 + 2] / N; } if (this.gnd) { const s = (t.height(P[0] + mx * .05, P[2] + mz * .05) - t.height(P[0] - mx * .05, P[2] - mz * .05)) / .1, over = my - (s < 0 ? s * .6 : s) - .55, c = Math.min(over, .35); if (c > 0) { for (let i = 0; i < N; i++) V[i * 3 + 1] -= c; my -= c; } }
      /* 重心不會無故變快 */ const h = Math.hypot(mx, mz), m0 = (this.mh ?? h) + (this.bp ? 1 : 6) * dt; this.bp = 0; if (h > m0) { const k = 1 - m0 / h; for (let i = 0; i < N; i++) { V[i * 3] -= mx * k; V[i * 3 + 2] -= mz * k; } } this.mh = Math.min(h, m0); }
    if (imp > 1.9 && T - this.last > .16) { this.last = T; this.thud = imp; } this.C = null;
  }
  hit(i) { const { P, t } = this, o = i * 3, r = R[i]; /* 草是軟的，陷進去一點 */ const put = (x, y, z) => { (this.C ??= [])[i] = [x, y, z]; }; if (t.zone === 'way' || t.zone === 'isle') t.guardPoint(P,o,r,put);
    const h = t.height(P[o], P[o + 2]) + r * .82;
    if (P[o + 1] < h) { P[o + 1] = h; put(0, 1, 0); } if (t.zone === 'city') return t.city.railPoint(P, o, r, put); for (const [x, z, R0, top] of this.ob) { const dx = P[o] - x, dz = P[o + 2] - z, d = Math.hypot(dx, dz) || 1e-4; if (d > R0 + r || P[o + 1] > top + r) continue; const side = R0 + r - d, up = top + r - P[o + 1]; if (up < side) { P[o + 1] = top + r; put(0, 1, 0); } else { P[o] += dx / d * side; P[o + 2] += dz / d * side; put(dx / d, 0, dz / d); } } }
}
