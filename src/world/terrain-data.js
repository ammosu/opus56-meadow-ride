import { clearShoulders } from './mountain-verge.js';
import { shapeMountain } from './mountain.js';
import { terrainFiles } from './terrain-files.js';
// 高度與覆蓋資料：物理、草、樹、地形網格都從這裡取。瀏覽器與 Node 共用，不依賴 three。
import { hillsideTrees, PointGrid } from './hillside.js';
import { SIZE, N, CELL, FAR_SIZE, FAR_N, FAR_CELL, DRIFTS, PLACES, TRIALS, START } from './layout.js';
import { gnoise, smooth } from '../core/noise.js';
import { makeStrata, strata } from './crags.js';
import { PAD } from '../game/delivery.js';
// 均勻三次 B-spline 取樣（C2 連續，車輪不會感到格子邊界）；GLSL 端是同一個公式
export function sampleBS(a, n, u, v) {
  let i = Math.floor(u), j = Math.floor(v); const x = u - i, y = v - j, x2 = x * x, x3 = x2 * x, y2 = y * y, y3 = y2 * y;
  const w0 = (1 - 3 * x + 3 * x2 - x3) / 6, w1 = (4 - 6 * x2 + 3 * x3) / 6, w2 = (1 + 3 * x + 3 * x2 - 3 * x3) / 6, w3 = x3 / 6;
  const v0 = (1 - 3 * y + 3 * y2 - y3) / 6, v1 = (4 - 6 * y2 + 3 * y3) / 6, v2 = (1 + 3 * y + 3 * y2 - 3 * y3) / 6, v3 = y3 / 6;
  const m = n - 1, c = k => k < 0 ? 0 : k > m ? m : k, i0 = c(i - 1), i1 = c(i), i2 = c(i + 1), i3 = c(i + 2);
  const row = k => { const o = c(k) * n; return a[o + i0] * w0 + a[o + i1] * w1 + a[o + i2] * w2 + a[o + i3] * w3; };
  return row(j - 1) * v0 + row(j) * v1 + row(j + 1) * v2 + row(j + 2) * v3;
}
export const DET_N = 256, DET_SIZE = 32; // 微地形：0.125 m 一格、32 m 循環，振幅幾公分
export function makeDetail() {
  const d = new Float32Array(DET_N * DET_N); const per = (x, y, f, s) => { // 可無縫循環的雜訊：四角混合
    const u = x / DET_N, v = y / DET_N, g = (a, b) => gnoise(a * f, b * f, s); return g(u, v) * (1 - u) * (1 - v) + g(u - 1, v) * u * (1 - v) + g(u, v - 1) * (1 - u) * v + g(u - 1, v - 1) * u * v; };
  for (let j = 0; j < DET_N; j++) for (let i = 0; i < DET_N; i++) d[j * DET_N + i] = per(i, j, 9, 1) * .030 + per(i, j, 23, 2) * .014 + per(i, j, 51, 3) * .005;
  return d;
}
function decode(b, n, lo, hi) { const L = n * n, q = new Uint16Array(L), a = new Float32Array(L), s = (hi - lo) / 65535; for (let k = 0; k < L; k++) { const i = k % n, d = b[k] | b[L + k] << 8, l = i ? q[k - 1] : 0, u = k >= n ? q[k - n] : 0, ul = i && k >= n ? q[k - n - 1] : 0; q[k] = d + l + u - ul; a[k] = lo + q[k] * s; } return a; }
const lerp1 = (a, b, t) => a + (b - a) * t;
export class TerrainData {
  // buffers: 已解壓的 Uint8Array
  constructor({ height, far, cover, shore, world }) {
    this.world = world; this.h = decode(height, N, world.lo, world.hi); this.f = decode(far, FAR_N, world.flo, world.fhi); this.detail = makeDetail();
    const M = this.coverN = world.coverN, L = M * M, c = this.cover = new Uint8Array(L * 4); for (let ch = 0; ch < 4; ch++) for (let k = 0; k < L; k++) c[k * 4 + ch] = (cover[ch * L + k] + (k % M ? c[(k - 1) * 4 + ch] : 0)) & 255;
    if (world.alts) {
      this.world = world = shapeMountain(world, this.h, c);
      clearShoulders(world);
    }
    const yl = this.yellow = new Uint8Array(L); /* 黃花的範圍另存一張：用濃度的等高線判斷，花海外圍會多一圈黃邊 */
    // 野花帶：邊緣用幾個波長的起伏咬碎，草也矮一點，花才冒得出頭
    const cw = SIZE / M; for (const [X, Z, A, B, r, k] of DRIFTS) { const R = Math.max(A, B) * 1.5, ca = Math.cos(r), sa = Math.sin(r), i0 = Math.max(0, Math.floor((X - R + SIZE / 2) / cw)), i1 = Math.min(M - 1, Math.ceil((X + R + SIZE / 2) / cw)), j0 = Math.max(0, Math.floor((Z - R + SIZE / 2) / cw)), j1 = Math.min(M - 1, Math.ceil((Z + R + SIZE / 2) / cw));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = (i + .5) * cw - SIZE / 2, z = (j + .5) * cw - SIZE / 2, u = ((x - X) * sa - (z - Z) * ca) / A, v = ((x - X) * ca + (z - Z) * sa) / B + .30 * Math.sin(u * 2.6 + X); const e = Math.hypot(u, v) + .20 * Math.sin(x * .071 + Z) * Math.cos(z * .063 + X) + .13 * Math.sin(x * .19 + z * .13 + X), w = Math.min(1, Math.max(0, (1.02 - e) / .42)), o = (j * M + i) * 4; if (w <= 0) continue;
        c[o + 3] = Math.max(c[o + 3], Math.round(255 * k * Math.min(1, w * 1.7))); c[o + 2] = Math.round(c[o + 2] + (Math.min(c[o + 2], k < .45 ? 78 : 96) - c[o + 2]) * .85 * w); if (k < .45) yl[j * M + i] = Math.max(yl[j * M + i], Math.round(255 * Math.min(1, w * 1.7))); } }
    // 碎石（0）與濕草（1）：路面抓地力變差的地方，畫面與物理讀同一張
    const zo = this.loose = new Uint8Array(L), we = this.wet = new Uint8Array(L); for (const [X, Z, r, t] of world.zones || []) { const A = t ? we : zo, i0 = Math.floor((X - r * 1.6 + SIZE / 2) / cw), j0 = Math.floor((Z - r * 1.6 + SIZE / 2) / cw), k = Math.ceil(r * 3.2 / cw) + 1; for (let j = Math.max(0, j0); j <= Math.min(M - 1, j0 + k); j++) for (let i = Math.max(0, i0); i <= Math.min(M - 1, i0 + k); i++) { const d = Math.hypot((i + .5) * cw - SIZE / 2 - X, (j + .5) * cw - SIZE / 2 - Z), w = Math.min(1, Math.max(0, (r * 1.6 - d) / (r * .9))), o = j * M + i; if (w * 255 > A[o]) A[o] = w * 255; } }
    for (let k = 0; k < L; k++) if (zo[k]) c[k * 4 + 2] *= 1 - .8 * zo[k] / 255;
    const sh = this.shore = new Uint8Array(L); for (let k = 0; k < L; k++) sh[k] = (shore[k] + (k % M ? sh[k - 1] : 0)) & 255;
    { /* 四條下山路：A 原本的、W 繞到後山的西線、E 東側長坡、D 走髮夾彎再斜切到西線。每趟送貨換一條，只有當趟的那條畫得出淡淡的草徑 */ const T = world.trail || [], a = world.alts, r = world.route; this.route = 'A'; this.routes = a ? { A: T, W: [...a.W, ...T.slice(r.W + 1)], E: [...a.E, ...T.slice(r.E + 1)], D: [...T.slice(0, r.L), ...a.L, ...a.W.slice(r.K + 1), ...T.slice(r.W + 1)] } : { A: T }; } this.trk = this.makeTrack(world); this.st = world.trail ? makeStrata(this.h, N, CELL, world.trail, [...(world.cuts || []), ...Object.values(world.alts || {})]) : null;
    this.lake = world.lake; this.creekGrid = new Map(); const g = this.creekGrid, cr = world.creek;
    for (let i = 0; i < cr.length - 1; i++) { const [x, z] = cr[i]; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const k = (Math.floor(x / 16) + a) + ',' + (Math.floor(z / 16) + b); if (!g.has(k)) g.set(k, []); g.get(k).push(i); } }
    this.obst = new Map(); const add = (x, z, r, h, kind) => { const k = Math.floor(x / 16) + ',' + Math.floor(z / 16); if (!this.obst.has(k)) this.obst.set(k, []); this.obst.get(k).push({ x, z, r, h, kind }); };
    for (const t of world.trees) add(t[0], t[1], .26 * t[2] + .05, 5, 'tree'); // 倒木：兩端擱在地上，中間被地面頂起來就整根抬高；碰撞高度照實際露出多少算
    this.logs = (world.logs || []).map(([x, z, yw, len, r, k]) => { const cx = Math.cos(yw), cz = Math.sin(yw), H = s => this.height(x + cx * s, z + cz * s), a = H(-len / 2), b = H(len / 2); let up = -9; for (let s = -len / 2; s <= len / 2; s += .25) up = Math.max(up, H(s) - lerp1(a, b, s / len + .5)); const y0 = a + up - .10 + r * .85, y1 = b + up - .10 + r * .85; for (let s = -len / 2; s <= len / 2; s += .4) add(x + cx * s, z + cz * s, r, Math.max(.1, lerp1(y0, y1, s / len + .5) + r - H(s)), 'log'); return { x, z, cx, cz, len, r, k, y0, y1 }; }); for (const r of world.rocks) if (r[2] > .42) add(r[0], r[1], r[2] * .8, r[2] * 1.1, 'rock');
    const shrubs = this.makeShrubs();
    const grove = hillsideTrees(this);
    this.world = { ...world, trees: world.trees.concat(grove) };
    for (const [x,z,size,kind] of grove) add(x,z,.26*size+.05,kind===2?9*size:5,'tree');
    const canopy=new PointGrid(grove,8);
    this.shrubs=shrubs.filter(([x,z])=>!canopy.near(x,z,5.5));
    for (const s of this.shrubs) add(s[0], s[1], .95 * s[2], 1.9 * s[2], 'bush');
  }
  // 草徑的細貼圖（.75 公尺一格）：r 離草徑中心幾公尺（×32），g 寬度倍率（×64），b 離捷徑幾公尺（×32）。先用樣條細分，髮夾彎才圓
  // 換路：同一塊記憶體重畫，物理與畫面一起變
  get tkOn() { return this.route === 'A' ? .45 : .66; } // 送貨時推薦草徑畫多濃：新的三條在烘焙時草沒有先壓短，要濃一點才看得出來
  setRoute(id) { if (!this.routes[id]) id = 'A'; if (id === this.route) return false; this.route = id; this.trk.a.set(this.makeTrack(this.world).a); this.onRoute?.(); return true; }
  // 這條路上有哪幾條捷徑（入口與出口都在路上）
  cutsOn(T) { const near = q => T.some(p => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 < 36); return (this.world.cuts || []).filter(c => near(c[0]) && near(c[c.length - 1])); }
  makeTrack(world) { const T = this.routes[this.route], C = this.cutsOn(T), S = .75, all = [...Object.values(this.routes).flat(), ...(world.cuts || []).flat()]; if (!T.length) return null; let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (const p of all) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); } x0 -= 12; z0 -= 12; const w = Math.ceil((x1 + 12 - x0) / S), h = Math.ceil((z1 + 12 - z0) / S), a = new Uint8Array(w * h * 4); for (let k = 0; k < w * h; k++) { a[k * 4] = a[k * 4 + 2] = a[k * 4 + 3] = 255; a[k * 4 + 1] = 64; }
    const cr = (p, q, r, s, t) => .5 * (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - s) * t * t + (3 * q - p - 3 * r + s) * t * t * t), R = 8.3; const draw = (L, ch, W) => { const at = i => L[Math.max(0, Math.min(L.length - 1, i))], P = []; for (let i = 0; i < L.length - 1; i++) for (let k = 0; k < 3; k++) { const t = k / 3; P.push([cr(at(i - 1)[0], at(i)[0], at(i + 1)[0], at(i + 2)[0], t), cr(at(i - 1)[1], at(i)[1], at(i + 1)[1], at(i + 2)[1], t), W ? lerp1(at(i)[3], at(i + 1)[3], t) : 1]); } P.push([at(1e9)[0], at(1e9)[1], W ? at(1e9)[3] : 1]);
      for (let n = 0; n < P.length - 1; n++) { const A = P[n], B = P[n + 1], ex = B[0] - A[0], ez = B[1] - A[1], l2 = ex * ex + ez * ez || 1e-6, i0 = Math.max(0, Math.floor((Math.min(A[0], B[0]) - R - x0) / S)), i1 = Math.min(w - 1, Math.ceil((Math.max(A[0], B[0]) + R - x0) / S)), j0 = Math.max(0, Math.floor((Math.min(A[1], B[1]) - R - z0) / S)), j1 = Math.min(h - 1, Math.ceil((Math.max(A[1], B[1]) + R - z0) / S)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = x0 + (i + .5) * S - A[0], z = z0 + (j + .5) * S - A[1], t = Math.max(0, Math.min(1, (x * ex + z * ez) / l2)), d = Math.max(0, Math.hypot(x - ex * t, z - ez * t) - (W ? 0 : 1.9 * Math.max(0, 1 - n / 9))) * 32, /* 捷徑入口踩開成喇叭口，騎過來才看得到有岔路 */ o = (j * w + i) * 4; if (d < a[o + ch]) { a[o + ch] = d; if (W) { a[o + 1] = Math.min(255, lerp1(A[2], B[2], t) * 64); /* 有號的橫向距離：直線內插過零才準，露土的細線靠它 */ a[o + 3] = Math.max(1, Math.min(254, 128 + (ex * z - ez * x > 0 ? 1 : -1) * d / 32 * 30)); } } } } };
    draw(T, 0, true); if (Math.hypot(T[T.length - 1][0] - PAD.x, T[T.length - 1][1] - PAD.z) < 60) { /* 交割台：桌子四周與白石線那一圈，被歷任送貨員踩出來 */ const O = (x, z, a, b, y, k) => draw(Array.from({ length: 33 }, (_, i) => { const t = i / 32 * Math.PI * 2, u = Math.cos(t) * a, v = Math.sin(t) * b; return [x + u * Math.cos(y) - v * Math.sin(y), z + u * Math.sin(y) + v * Math.cos(y), 0, k]; }), 0, true); O(PAD.stop.x, PAD.stop.z, PAD.line - .6, PAD.line - .6, 0, .5); O(PAD.x, PAD.z, 1.3, 1.0, PAD.yaw, .7); O(PAD.stop.x, PAD.stop.z, 1.2, 1.2, 0, 1); } for (const c of C) if (c.length > 1) draw(c, 2, false);
    /* 溪溝的石床：借捷徑那一格放「離溝邊多遠」，只在 ditch 這個框裡這樣讀（那一帶沒有捷徑）。4 公尺一格的岸距圖畫不出兩公尺寬的溝 */ const DT = world.ditches || [], q = DT.flat(), db = q.length ? [Math.min(...q.map(p => p[0])) - 8, Math.min(...q.map(p => p[1])) - 8, Math.max(...q.map(p => p[0])) + 8, Math.max(...q.map(p => p[1])) + 8] : [0, 0, -1, -1];
    for (const L of DT) for (let n = 0; n < L.length - 1; n++) { const A = L[n], B = L[n + 1], ex = B[0] - A[0], ez = B[1] - A[1], l2 = ex * ex + ez * ez || 1e-6, r = 8.5; for (let j = Math.max(0, Math.floor((Math.min(A[1], B[1]) - r - z0) / S)); j <= Math.min(h - 1, (Math.max(A[1], B[1]) + r - z0) / S); j++) for (let i = Math.max(0, Math.floor((Math.min(A[0], B[0]) - r - x0) / S)); i <= Math.min(w - 1, (Math.max(A[0], B[0]) + r - x0) / S); i++) { const x = x0 + (i + .5) * S - A[0], z = z0 + (j + .5) * S - A[1], t = Math.max(0, Math.min(1, (x * ex + z * ez) / l2)), v = (Math.hypot(x - ex * t, z - ez * t) - lerp1(A[2], B[2], t) + 2) * 25, o = (j * w + i) * 4 + 2; if (v < a[o]) a[o] = Math.max(0, v); } }
    return { a, w, h, x0, z0, S, db }; }
  // 灌叢：比草大、比樹小，遠看才有尺度。三五成群，避開水、小徑、花、地點中心、起點與計時直線。[x, z, 大小, 轉角, 品種]
  makeShrubs() {
    let sd = 4711; const R = () => { sd = sd + 0x6D2B79F5 | 0; let t = Math.imul(sd ^ sd >>> 15, 1 | sd); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, out = [], c = {};
    const solid = [...this.world.trees.map(t => [t[0], t[1], 5.5]), ...this.world.rocks.filter(r => r[2] > .8).map(r => [r[0], r[1], r[2] + 3])]; const line = (x, z) => TRIALS.some(({ from: [a, b], to: [e, f] }) => { const ex = e - a, ez = f - b, t = Math.max(0, Math.min(1, ((x - a) * ex + (z - b) * ez) / (ex * ex + ez * ez))); return Math.hypot(x - a - ex * t, z - b - ez * t) < 8; });
    const ok = (x, z, m) => { if (Math.abs(x) > 1960 || Math.abs(z) > 1960 || this.water(x, z) > this.height(x, z) - .35) return false; this.coverAt(x, z, c); if (c.pathDist < m || c.flower > .45) return false; const n = this.normal(x, z); return n.y > .93 && !line(x, z) && !solid.some(q => Math.abs(q[0] - x) < q[2] && Math.hypot(q[0] - x, q[1] - z) < q[2]) && Math.hypot(x - START.x, z - START.z) > 90 && !PLACES.some(p => Math.hypot(x - p.x, z - p.z) < (p.id === 'creek' ? 30 : p.r * .5)); };
    /* 一半隨處長，一半長在地點之間 160 公尺內，騎的時候才遇得到 */ const LEG = [START, START, ...[0, 4, 5, 2, 6, 3, 1].map(i => PLACES[i])];
    for (let k = 0; k < 60000 && out.length < 2400; k++) { let x = (R() - .5) * 3900, z = (R() - .5) * 3900; if (k & 1) { const i = R() * 8 | 0, u = R(), s = (R() - .5) * (i < 2 ? 700 : 320), A = LEG[i], B = LEG[Math.max(2, i + 1)], l = Math.hypot(B.x - A.x, B.z - A.z); x = A.x + (B.x - A.x) * u - (B.z - A.z) / l * s; z = A.z + (B.z - A.z) * u + (B.x - A.x) / l * s; } const g = gnoise(x / 170, z / 170, 91) * .65 + gnoise(x / 60, z / 60, 92) * .35; if (R() > (g + .20) * 1.1 || !ok(x, z, 7)) continue;
      const n = 1 + Math.floor(R() * R() * 8), kd = R(); for (let i = 0; i < n; i++) { const a = R() * 6.283, d = i ? 1.6 + 2.2 * Math.sqrt(i) * (.6 + R()) : 0, X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d; if (i && (!ok(X, Z, 5) || out.some(s => Math.hypot(s[0] - X, s[1] - Z) < 1.5 * s[2]))) continue; out.push([X, Z, (i ? .78 : .95) + .60 * R() * R(), R() * 6.283, kd]); } }
    return out;
  }
  macro(x, z) { const u = (x + SIZE / 2) / CELL - .5, v = (z + SIZE / 2) / CELL - .5; if (u > 2 && v > 2 && u < N - 3 && v < N - 3) return sampleBS(this.h, N, u, v); return sampleBS(this.f, FAR_N, (x + FAR_SIZE / 2) / FAR_CELL - .5, (z + FAR_SIZE / 2) / FAR_CELL - .5); }
  det(x, z) { const n = DET_N, u = x / DET_SIZE * n - .5, v = z / DET_SIZE * n - .5, i = Math.floor(u), j = Math.floor(v), fx = u - i, fy = v - j, m = n - 1, d = this.detail; const a = d[(j & m) * n + (i & m)], b = d[(j & m) * n + (i + 1 & m)], c = d[(j + 1 & m) * n + (i & m)], e = d[(j + 1 & m) * n + (i + 1 & m)]; return a + (b - a) * fx + (c - a) * fy + (a - b - c + e) * fx * fy; }
  // 陡坡的地層階梯要加多少高度；草徑、捷徑與緩坡都是 0
  crag(x, z, h) { const T = this.st; if (!T) return 0; const u = (x + T.O) / T.S - .5 - T.i0, v = (z + T.O) / T.S - .5 - T.j0, i = Math.floor(u), j = Math.floor(v); if (i < 0 || j < 0 || i >= T.w - 1 || j >= T.h - 1) return 0; const A = T.a, k = (j * T.w + i) * 2, q = T.w * 2; if (!(A[k] | A[k + 2] | A[k + q] | A[k + q + 2])) return 0; const fx = u - i, fy = v - j, g = c => ((A[k + c] * (1 - fx) + A[k + 2 + c] * fx) * (1 - fy) + (A[k + q + c] * (1 - fx) + A[k + q + 2 + c] * fx) * fy) / 255; return strata(x, z, h, g(0), g(1)); }
  ground(x, z) { const h = this.macro(x, z); return h + this.crag(x, z, h); }
  height(x, z) { return this.ground(x, z) + this.det(x, z); }
  normal(x, z, o = { x: 0, y: 1, z: 0 }, e = .5) { const a = (this.ground(x - e, z) - this.ground(x + e, z)) / (2 * e), b = (this.ground(x, z - e) - this.ground(x, z + e)) / (2 * e), l = 1 / Math.hypot(a, 1, b); o.x = a * l; o.y = l; o.z = b * l; return o; }
  // {path 0..1, moist, grass, flower}
  coverAt(x, z, o = {}) { const M = this.coverN, u = (x + SIZE / 2) / SIZE * M - .5, v = (z + SIZE / 2) / SIZE * M - .5, i = Math.floor(u), j = Math.floor(v), fx = u - i, fy = v - j, c = k => k < 0 ? 0 : k >= M ? M - 1 : k, C = this.cover; const g = ch => { const a = C[(c(j) * M + c(i)) * 4 + ch], b = C[(c(j) * M + c(i + 1)) * 4 + ch], d = C[(c(j + 1) * M + c(i)) * 4 + ch], e = C[(c(j + 1) * M + c(i + 1)) * 4 + ch]; return (a + (b - a) * fx + (d - a) * fy + (a - b - d + e) * fx * fy) / 255; }; o.pathDist = g(0) * 12; o.moist = g(1); o.grass = g(2); o.flower = g(3);
    { const T = this.trk; if (T) { const u = (x - T.x0) / T.S - .5, v = (z - T.z0) / T.S - .5, i = Math.floor(u), j = Math.floor(v); if (i >= 0 && j >= 0 && i < T.w - 1 && j < T.h - 1) { const fx = u - i, fy = v - j, k = (j * T.w + i) * 4, q = T.w * 4, A = T.a, b = c => (A[k + c] * (1 - fx) + A[k + 4 + c] * fx) * (1 - fy) + (A[k + q + c] * (1 - fx) + A[k + q + 4 + c] * fx) * fy, d = b(0) / 32, cu = x > T.db[0] && x < T.db[2] && z > T.db[1] && z < T.db[3] ? 9 : b(2) / 32, K = Math.max(1, b(1) / 64); /* 與 glsl.js 的 cover() 同一條式子 */ const g0 = o.grass, p0 = o.pathDist, tk = this.tk ?? 1; if (d < 7.9) { o.pathDist = Math.min(o.pathDist, d / (K * 1.25)); const e = d - K * .95, m = 1 - Math.min(1, Math.max(0, (e + .15) / .85)); o.grass = lerp1(o.grass, .05, m * m * (3 - 2 * m)); } if (cu < 7.9) { o.pathDist = Math.min(o.pathDist, .28 + cu * .85); const m = 1 - Math.min(1, Math.max(0, (cu - .5) / 1.6)); o.grass = lerp1(o.grass, .15, .8 * m); } if (tk < 1) { o.pathDist = lerp1(p0, o.pathDist, tk); o.grass = lerp1(g0, o.grass, tk); } } } } o.worn = 0; if (this.worn) { const w = o.worn = this.worn.at(x, z); if (w > .02) { o.pathDist = Math.min(o.pathDist, 12 * lerp1(.30, .012, smooth(.15, .85, w))); o.grass = lerp1(o.grass, .09, .9 * smooth(0, .50, w)); } } const q = c(Math.round(v)) * M + c(Math.round(u)); if (this.loose[q] || this.wet[q]) { const b = A => { const f = (a, b) => A[c(b) * M + c(a)]; const a = f(i, j), e = f(i + 1, j), d = f(i, j + 1), h = f(i + 1, j + 1); return (a + (e - a) * fx + (d - a) * fy + (a - e - d + h) * fx * fy) / 255; }; o.loose = b(this.loose); o.wet = b(this.wet); } else o.loose = o.wet = 0; if (o.worn) { /* 騎多了，碎石被撥到兩邊、濕草壓實 */ const k = 1 - .65 * o.worn; o.loose *= k; o.wet *= k; } return o; }
  // 水面高度，沒有水時回傳 -Infinity
  water(x, z) { const L = this.lake; let w = -Infinity; if (Math.hypot(x - L.x, z - L.z) < L.r + 150) w = L.level; const l = this.creekGrid.get(Math.floor(x / 16) + ',' + Math.floor(z / 16)); if (l) { const cr = this.world.creek; let bd = 1e9; for (const i of l) { const a = cr[i], b = cr[i + 1], ex = b[0] - a[0], ez = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez))), d = Math.hypot(x - a[0] - ex * t, z - a[1] - ez * t), hw = a[3] * 1.35; if (d < bd && d < hw) { bd = d; w = Math.max(w, a[2] + (b[2] - a[2]) * t); } } } return w; }
  obstacles(x, z, r, cb) { const a = Math.floor(x / 16), b = Math.floor(z / 16); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const l = this.obst.get((a + i) + ',' + (b + j)); if (l) for (const o of l) if (Math.hypot(o.x - x, o.z - z) < o.r + r) cb(o); } }
}
export async function loadTerrain(base = './world/') {
  return new TerrainData(await terrainFiles(base, N, FAR_N));
}
