import { tr } from '../locale.js';
// 主線的上半場：錨座、重力流（往上走的路）、錨島的可騎表面。純資料，不依賴 three，Node 測試也能用。
// 工程邏輯：錨島靠核心浮著，靠錨索拴在谷底的錨座上。錨座的飛輪環轉起來後，沿錨索放出一條「重力流」——
// 在流裡「下」永遠朝著路面，所以再陡也像騎在平地；光帶兩側和島緣會讓車順著邊界滑行。
import { markLawn } from './lawn-plan.js';
import { yardBlocks } from './yard.js';
import { CityRoute } from './city.js';
import { DOCK, SUMMIT, spline } from './layout.js'; import { sampleBS } from './terrain-data.js'; import { fbm, gnoise, ridged, smooth, lerp, clamp, sat } from '../core/noise.js';
const TAU = Math.PI * 2, G = 9.81;
const seed = 97, ol = th => { const x = Math.cos(th), z = Math.sin(th); let r = 1 / Math.pow(Math.pow(Math.abs(x), 2.4) + Math.pow(Math.abs(z), 2.4), 1 / 2.4); return r * (1 + .12 * gnoise(x * 1.7 + seed, z * 1.7, 1) + .07 * gnoise(x * 4.5, z * 4.5 + seed, 2) + .03 * gnoise(x * 13, z * 13 + seed, 3)); };
export const ANCHOR = { id: 'anchor', x: -600, y: 640, z: -350, A: 370, B: 270, D: 250, yaw: .25, seed, mt: 80, falls: 1, moored: true, plates: [[0, 0, 0, 1, 1, 1]], secs: [[-.45, 0, .18, .46, .55], [-.05, 0, .20, .56, 1.0], [.36, 0, .16, .46, .62], [.64, 0, .09, .30, .34]], rings: [[-.616, 1.26, 1.45, .52, .8, 1, .143]], boom: [1.0, 1.4, -.25], teth: 3, outline: () => ol,
  H: (u, v) => { const r = Math.hypot(u, v), ed = smooth(1, .86, r), n = fbm(u * 2.2 + 9, v * 2.2, 4, 7), hill = Math.exp(-((u + .18) ** 2 + (v + .46) ** 2) / .055); return (9 + 17 * (1 - r ** 3) * (.75 + 1.1 * n) + hill * (34 + 40 * ridged(u * 3 + 4, v * 3, 5, 11))) * (.45 + .55 * ed); } };
/* 跳板在繞圈路線的外側三公尺：升起來時不會擋到正在繞的人，要上去得自己切出去 */
export const RAMP = { x: DOCK.x + DOCK.r + 3.4, z0: DOCK.z - 6, z1: DOCK.z - 18, h: 2.7, w: 2.6 }, GATE = { z: RAMP.z1 - 10, r: 6.6 };
/* 核心井：島的正中央一口貫穿岩盤的豎井，核心懸在井底，六根巨肋把浮力傳到岩盤。核心的寒氣讓水氣凝在井壁，由導水槽流出來，就是瀑布的源頭 */
export const WELL = { x: -604, z: -338, r: 23, ro: 27.5, rib: 46, ribs: [0, 1, 2, 3, 4, 5].map(i => -.26 + i * TAU / 6), out: 2.36 }, LIP = 2.12;
const HALFW = 512, IN = 512, WAY_W = 3.6;
export class SkyWorld {
  constructor(t) {
    this.yard = yardBlocks(); this.t = t; this.world = t.world; this.lake = t.lake; this.y0 = t.height(DOCK.x + DOCK.r, DOCK.z); this.zone = 'ground'; this.open = 0; this.ramp = 0; this.s = 0;
    // 錨座的石環與錨柱：撞得到
    this.dob = []; for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; this.dob.push({ x: DOCK.x + Math.cos(a) * (DOCK.r - 6.5), z: DOCK.z + Math.sin(a) * (DOCK.r - 6.5), r: 1.15, h: 1.3, kind: 'rock', why: tr("撞石環") }); } for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .4; this.dob.push({ x: DOCK.x + Math.cos(a) * 5.6, z: DOCK.z + Math.sin(a) * 5.6, r: .9, h: 5, kind: 'tree' }); } this.dob.push({ x: DOCK.x, z: DOCK.z, r: 7.2, h: 1.1, kind: 'rock' }); this.gob = [-1, 1].map(s => ({ x: RAMP.x + s * 6.3, z: GATE.z, r: 1.0, why: tr("撞門柱"), h: 6, kind: 'tree' })); /* 門柱：完全升起、而且人不在旁邊，才算實體 */
    // 島面高度格：井邊整平、溪床下切（溪流從井的導水槽出來，順坡流到島緣）
    const raw = (x, z) => { const q = this.local(x, z), k = q.r > 1 ? 1 / q.r : 1; return ANCHOR.y + ANCHOR.H(q.u * k, q.v * k); }, hw = this.wellY = raw(WELL.x, WELL.z), wd = (x, z) => Math.hypot(x - WELL.x, z - WELL.z), flat = (x, z) => { const d = wd(x, z); if (d > 84) return raw(x, z); /* 繞井的那段路墊高成一道土堤，騎過去低頭就看得到井裡 */ const a = Math.atan2(z - WELL.z, x - WELL.x), k = smooth(-3.15, -2.75, a) * (1 - smooth(-.85, -.45, a)); return lerp(hw, raw(x, z), smooth(40, 84, d)) + 3.3 * k * smooth(28.4, 32.6, d) * (1 - smooth(36, 50, d)); };
    { const c = Math.cos(WELL.out), s = Math.sin(WELL.out), S = r => [WELL.x + c * r, WELL.z + s * r], P = spline([S(WELL.ro - .5), S(40), [-655, -272], [-668, -232], [-692, -196], [-700, -152], this.rim(LIP, .84), this.rim(LIP, .955), this.rim(LIP, 1.03)], 2), hl = this.lipY = raw(...this.rim(LIP, .99)) + 1.35; let run = 0, y = hw - .30; const B = this.brook = P.map((q, i) => { if (i) run += Math.hypot(q[0] - P[i - 1][0], q[1] - P[i - 1][1]); return [q[0], q[1], 0, 0, run]; }), T = run; B.forEach(q => { const u = q[4] / T; y = Math.min(y - .0012, Math.max(hl + .0035 * (T - q[4]), flat(q[0], q[1]) - .55)); q[2] = u > .93 ? Math.max(y, hl) : y; q[3] = 1.5 + 3.6 * Math.exp(-(((q[4] - 9) / 7) ** 2)) + .55 + .45 * gnoise(q[4] / 14, 3, 5) + 2.9 * smooth(T - 34, T - 12, q[4]); }); for (let k = 0; k < 3; k++) { const c = B.map(q => q[2]); B.forEach((q, i) => { let s = 0, n = 0; for (let j = Math.max(0, i - 4); j <= Math.min(B.length - 1, i + 4); j++) { s += c[j]; n++; } q[2] = s / n; }); } t.world.brook = B.slice(0, -1).map(q => [q[0], q[1], q[2], q[3] * .62]); this.bb = B.reduce((b, q) => [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[0]), Math.max(b[3], q[1])], [1e9, 1e9, -1e9, -1e9]); }
    const top = (x, z, r) => { if (wd(x, z) < WELL.r + 1.6) return hw; const h = flat(x, z), q = this.brookAt(x, z, 14); if (!q) return h; const bed = q.y - .62 * (1 - smooth(q.w * .25, q.w, q.d)) + .22 * smooth(q.w, q.w + 2.4, q.d); return lerp(bed, h, smooth(q.w + 1.6, q.w + 11, q.d)); };
    const I = ANCHOR, a = this.ih = new Float32Array(IN * IN), m = this.im = new Float32Array(IN * IN); for (let j = 0; j < IN; j++) for (let i = 0; i < IN; i++) { const q = this.local(I.x + (i + .5) / IN * 2 * HALFW - HALFW, I.z + (j + .5) / IN * 2 * HALFW - HALFW); const x = I.x + (i + .5) / IN * 2 * HALFW - HALFW, z = I.z + (j + .5) / IN * 2 * HALFW - HALFW; m[j * IN + i] = wd(x, z) < WELL.r + 1.6 ? 1.6 : q.r; a[j * IN + i] = (q.r < 1.02 ? top(x, z) : raw(x, z)) - Math.max(0, (q.r - .97) / .03) ** 2 * 12 * (q.r < 1 ? 1 : 0) - (q.r > 1 ? 12 : 0); }
    this.IN = IN; this.HALFW = HALFW;
    // 重力流：在錨索周圍盤旋一圈半，再沿著弧線甩向島緣
    const y = this.y0, L = this.landing = this.rim(1.02, .80), E = this.rim(1.02, .955), O = this.rim(1.02, 1.12), peak = 36, hL = this.isleH(L[0], L[1]), hE = this.isleH(E[0], E[1]); const P = [[RAMP.x, RAMP.z1 - 7], [RAMP.x, RAMP.z1 - 45], [18, 246], [-50, 200], [-130, 232], [-160, 320], [-110, 402], [-10, 424], [76, 368], [96, 268], [44, 166], [-64, 104], [-180, 84], [-280, 60], [O[0] + (O[0] - E[0]) * .9, O[1] + (O[1] - E[1]) * .9], [E[0], E[1]], [L[0], L[1]]];
    const q = spline(P, 3), cum = [0]; for (let i = 1; i < q.length; i++) cum.push(cum[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); const T = cum[cum.length - 1], tP = T - Math.hypot(E[0] - L[0], E[1] - L[1]) - 175, y1 = y + 3.8, y2 = hE + .7; /* 高度依路程分配：起點與島緣放緩，中間坡度一致 */ q.forEach((p, i) => { const u = clamp(cum[i] / tP, 0, 1), A = .14, B = .10, k = 1 / (1 - (A + B) / 2), f = u < A ? k * u * u / (2 * A) : u > 1 - B ? 1 - k * (1 - u) ** 2 / (2 * B) : k * (u - A / 2); /* 先升到比島面高三十幾公尺，越過轉動的承環，看得到整座島頂，再滑下來 */ const z = cum[i] > tP ? lerp(y2 + peak, hL + .05, smooth(0, 1, (cum[i] - tP) / (T - tP))) : lerp(y1, y2 + peak, f); q[i] = [p[0], z, p[1]]; });
    // 等距重取樣，1 m 一點
    const W = this.way = []; let acc = 0; W.push(q[0].slice()); for (let i = 1; i < q.length; i++) { let a = q[i - 1], b = q[i], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), u = 0; while (acc + (l - u) >= 1) { u += 1 - acc; acc = 0; W.push([0, 1, 2].map(j => lerp(a[j], b[j], u / l))); } acc += l - u; } this.len = W.length - 1;
    // 側傾：轉彎越急，內側壓得越低（只影響畫面：車、鏡頭與光帶一起傾，物理仍當平路算）
    { const n = this.len + 1, yw = i => { const a = W[clamp(i - 4, 0, n - 1)], b = W[clamp(i + 4, 0, n - 1)]; return Math.atan2(b[0] - a[0], -(b[2] - a[2])); }, k = new Float32Array(n), B = this.bank = new Float32Array(n); for (let i = 0; i < n; i++) { const d = yw(i + 6) - yw(i - 6); k[i] = clamp(Math.atan2(Math.sin(d), Math.cos(d)) / 12 * 42, -.46, .46) * smooth(12, 70, i) * smooth(this.len - 60, this.len - 150, i); } let c = 0; const w = 22, S = new Float32Array(n + 1); for (let i = 0; i < n; i++) S[i + 1] = S[i] + k[i]; const box = (A, i) => { const a = Math.max(0, i - w), b = Math.min(n, i + w + 1); return (A[b] - A[a]) / (b - a); }; for (let i = 0; i < n; i++) B[i] = box(S, i); }
    // 導流環：起點附近一個，之後每隔一百三十公尺左右
    this.hoops = []; for (let s = 96; s < this.len - 190; s += 132) this.hoops.push(s);
    // 錨島上的草徑：登島點 → 瀑布源頭 → 露出的結構 → 回望台
    this.look = this.rim(1.575, .955); { /* 結局往山頂看的那條視線穿過承環的方位；登島後承環慢慢轉到節點不擋山的位置 */ const I = ANCHOR, L = this.look, a = Math.atan2(SUMMIT.x + 60 - L[0], -(SUMMIT.z - 330 - L[1])), R = I.A * I.rings[0][1]; let k = 0, x = 0, z = 0; do { k += 2; const dx = L[0] + Math.sin(a) * k - I.x, dz = L[1] - Math.cos(a) * k - I.z; x = dx * Math.cos(I.yaw) - dz * Math.sin(I.yaw); z = dx * Math.sin(I.yaw) + dz * Math.cos(I.yaw); } while (Math.hypot(x, z) < R && k < 900); this.ringAt = Math.atan2(z, x); } this.isle = spline([[this.way[this.len][0], this.way[this.len][2]], this.rim(.75, .62), this.rim(.2, .66), this.rim(-.35, .55), ...[-.80, -1.25, -1.75, -2.2, -2.6].map((a, i) => { const r = [46, 36, 34, 34, 37][i]; return [WELL.x + Math.cos(a) * r, WELL.z + Math.sin(a) * r]; }), /* 沿著溪的右岸往下游走，到溢流口前轉過去涉水 */ this.rim(2.9, .34), [-684, -262], [-682, -233], [-701, -203], [-707, -171], [-713, -142], [-735, -122], [-737, -103], [-720, -92], [-698, -88], this.look], 5);
    this.city = new CityRoute(this, WELL);
    // 升降台四周整地，草路與平台的交界仍用島面的連續高度圖。
    for(let j=0;j<IN;j++){
      const z=I.z+((j+.5)/IN*2-1)*HALFW;
      if(Math.abs(z-this.city.port.z)>16)continue;
      for(let i=0;i<IN;i++){
        const x=I.x+((i+.5)/IN*2-1)*HALFW, d=this.city.portDist(x,z), k=j*IN+i;
        if(d<7.5)a[k]=lerp(this.city.top-.061,a[k],smooth(1.31,7.5,d));
      }
    }
    // 岩盤主樑：把巨肋的力傳到島緣，大半埋在土裡，有三段拱出草皮，草徑從底下過
    this.girders = [[0, 231, 33, 7.5], [3, 97, 34, 7], [2, 257, 31, 15]].map(([k, r, hs, H]) => { const a = WELL.ribs[k], c = Math.cos(a), s = Math.sin(a), at = q => [WELL.x + c * q, WELL.z + s * q], A = at(r - hs), B = at(r + hs), gA = this.isleH(A[0], A[1]), gB = this.isleH(B[0], B[1]), P = []; for (let i = 0; i <= 28; i++) { const u = i / 28, [x, z] = at(lerp(r - hs, r + hs, u)); P.push([x, lerp(gA, gB, u) - 3 + (H + 3) * Math.pow(Math.sin(Math.PI * u), .72), z]); } if (this.isleR(B[0], B[1]) > .97) { /* 翻進岩壁。南側的腳改接觀景台頂樑，留出看山頂的角度。 */ const y = P[28][1]; for (const [dr, dy] of k===2 ? [[1.4,-5],[0,-10],[-7,-13],[-23,-13]] : [[2.5, -8], [1.5, -17], [-5, -25], [-17, -30]]) { const [x, z] = at(r + hs + dr); P.push([x, y + dy, z]); } } return { a, P }; }); const gd = (x, z) => { let d = 1e9; for (const g of this.girders) for (const q of g.P) d = Math.min(d, Math.hypot(q[0] - x, q[2] - z)); return d; };
    // 島上的樹與石頭：跟谷底用同一套模型，第六個數是高度
    if (!t.world.isle) { let sd = 9157; const R = () => { sd = sd + 0x6D2B79F5 | 0; let q = Math.imul(sd ^ sd >>> 15, 1 | sd); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; }, T = [], K = [], far = (x, z) => { let d = 1e9; for (const q of this.isle) d = Math.min(d, Math.hypot(q[0] - x, q[1] - z)); return d; }, sl = (x, z) => Math.hypot(this.isleH(x + 3, z) - this.isleH(x - 3, z), this.isleH(x, z + 3) - this.isleH(x, z - 3)) / 6, LK = this.look, LD = this.landing;
      for (let k = 0; k < 9000 && T.length < 95; k++) { const [x, z] = this.rim(R() * TAU, Math.sqrt(R()) * .93), g = gnoise(x / 75, z / 75, 77); if (R() > sat(g * 2.2) + .02 || sl(x, z) > .5 || far(x, z) < 6 || wd(x, z) < 60 || gd(x, z) < 7 || this.brookAt(x, z, 7) || Math.hypot(x - LK[0], z - LK[1]) < 48 || Math.hypot(x - LD[0], z - LD[1]) < 40 || T.some(q => Math.hypot(q[0] - x, q[1] - z) < 5)) continue; T.push([x, z, .65 + .8 * R(), R() < .5 ? 1 : 0, R(), this.isleH(x, z)]); }
      for (let k = 0; k < 9000 && K.length < 150; k++) { const [x, z] = this.rim(R() * TAU, Math.sqrt(R()) * .97), s = sl(x, z), q = this.isleR(x, z); if (R() > smooth(.18, .5, s) * .8 + smooth(.80, .95, q) * .3 + .02) continue; const r = .35 + Math.pow(R(), 2.6) * 2.6; if (far(x, z) < r + 2.6 || wd(x, z) < 52 || gd(x, z) < 3 + r || this.brookAt(x, z, 3 + r) || Math.hypot(x - LK[0], z - LK[1]) < 14) continue; K.push([x, z, r, R(), R(), this.isleH(x, z)]); }
      /* 溪邊的石頭：靠水的兩岸與水裡都有，草徑過溪的地方留空 */ for (let k = 0; k < 90; k++) { const q = this.brook[4 + Math.floor(R() * (this.brook.length - 16))], n = this.brook[this.brook.indexOf(q) + 1], l = Math.hypot(n[0] - q[0], n[1] - q[1]) || 1, r = .22 + 1.1 * R() ** 3, o = (q[3] * (.55 + .75 * R()) + r * .3) * (R() < .5 ? -1 : 1), x = q[0] - (n[1] - q[1]) / l * o, z = q[1] + (n[0] - q[0]) / l * o; if (far(x, z) < r + 2.4 || K.some(e => Math.hypot(e[0] - x, e[1] - z) < (e[2] + r) * .7)) continue; K.push([x, z, r, R(), R(), this.isleH(x, z)]); }
      t.world.isle = { T, K }; t.world.trees.push(...T); t.world.rocks.push(...K); }
    { const { T, K } = t.world.isle; this.iob = [...T.map(q => ({ x: q[0], z: q[1], r: .26 * q[2] + .05, h: 5, kind: 'tree' })), ...K.filter(q => q[2] > .42).map(q => ({ x: q[0], z: q[1], r: q[2] * .8, h: q[2] * 1.1, kind: 'rock' }))]; /* 井欄與巨肋的基座 */ for (let i = 0; i < 44; i++) { const a = i / 44 * TAU; this.iob.push({ x: WELL.x + Math.cos(a) * 25.6, z: WELL.z + Math.sin(a) * 25.6, r: 2.0, h: 1.5, kind: 'rock', why: tr("撞井欄") }); } for (const a of WELL.ribs) this.iob.push({ x: WELL.x + Math.cos(a) * WELL.rib, z: WELL.z + Math.sin(a) * WELL.rib, r: 3.5, h: 40, kind: 'tree', why: tr("撞巨肋") }); for (const g of this.girders) for (const q of g.P) { const e = q[1] - this.isleH(q[0], q[2]); if (e > -1.2 && e < 3.6) this.iob.push({ x: q[0], z: q[2], r: 1.75, h: 3, kind: 'tree', why: tr("撞主樑") }); } /* 收流門的兩支腳 */ const e = this.way[this.len - 13], d = this.way[this.len - 11], l = Math.hypot(d[0] - e[0], d[2] - e[2]) || 1; for (const s of [-1, 1]) this.iob.push({ x: e[0] - (d[2] - e[2]) / l * 6.5 * s, z: e[2] + (d[0] - e[0]) / l * 6.5 * s, r: 1.2, h: 6, kind: 'tree' }); }
    this.city.jambs(this.iob);
    this.lawnAt=markLawn(this);
  }
  rim(th, k) { const I = ANCHOR, q = ol(th) * k, x = Math.cos(th) * q * I.A, z = Math.sin(th) * q * I.B, c = Math.cos(I.yaw), s = Math.sin(I.yaw); return [I.x + x * c + z * s, I.z - x * s + z * c]; }
  local(x, z) { const I = ANCHOR, dx = x - I.x, dz = z - I.z, c = Math.cos(I.yaw), s = Math.sin(I.yaw), u = (dx * c - dz * s) / I.A, v = (dx * s + dz * c) / I.B, q = ol(Math.atan2(v, u)); return { u: u / q, v: v / q, r: Math.hypot(u, v) / q }; }
  // 離溪中線多遠、水面多高、半寬多少（只在島上）
  brookAt(x, z, m) { const b = this.bb, B = this.brook; if (x < b[0] - m || z < b[1] - m || x > b[2] + m || z > b[3] + m) return null; let d = 1e9, k = 0; for (let i = 0; i < B.length; i++) { const e = (B[i][0] - x) ** 2 + (B[i][1] - z) ** 2; if (e < d) { d = e; k = i; } } const q = B[k], n = B[Math.min(B.length - 1, k + 1)], p = B[Math.max(0, k - 1)], l = Math.hypot(n[0] - p[0], n[1] - p[1]) || 1; d = Math.sqrt(d); if (k > 0 && k < B.length - 1) d = Math.abs((x - q[0]) * (n[1] - p[1]) - (z - q[1]) * (n[0] - p[0])) / l; return d > m + q[3] ? null : { d, y: q[2], w: q[3], s: q[4] }; }
  isleH(x, z) { const I = ANCHOR; return sampleBS(this.ih, IN, (x - I.x + HALFW) / (2 * HALFW) * IN - .5, (z - I.z + HALFW) / (2 * HALFW) * IN - .5); }
  isleAt(x, z) { const I = ANCHOR, i = Math.floor((x - I.x + HALFW) / (2 * HALFW) * IN), j = Math.floor((z - I.z + HALFW) / (2 * HALFW) * IN); return i < 0 || j < 0 || i >= IN || j >= IN || this.im[j * IN + i] > .985 ? null : this.ih[j * IN + i]; }
  isleR(x, z) { const I = ANCHOR, a = (x - I.x + HALFW) / (2 * HALFW) * IN - .5, b = (z - I.z + HALFW) / (2 * HALFW) * IN - .5; if (a < 1 || b < 1 || a > IN - 3 || b > IN - 3) return 9; return sampleBS(this.im, IN, a, b); }
  // 離路中線多遠、路面多高。只在上次位置附近找，上下層交疊也不會跳層
  near(x, z, s = this.s, w = 26) { const W = this.way; let bd = 1e9, b = s; for (let i = Math.max(0, Math.floor(s - w)); i <= Math.min(this.len, s + w); i++) { const d = (W[i][0] - x) ** 2 + (W[i][2] - z) ** 2; if (d < bd) { bd = d; b = i; } } const i = Math.min(this.len - 1, b), A = W[Math.max(0, i - 1)], B = W[i + 1], dx = B[0] - A[0], dz = B[2] - A[2], l = Math.hypot(dx, dz) || 1, C = W[i], f = ((x - C[0]) * dx + (z - C[2]) * dz) / l, lat = (-(x - C[0]) * dz + (z - C[2]) * dx) / l, sl = (B[1] - A[1]) / l; return { s: b + (Math.abs(f) < 2 ? f * l / Math.hypot(l, B[1] - A[1]) : 0), lat, y: C[1] + sl * f, sl, dx: dx / l, dz: dz / l, out: b >= this.len - 1 && f > 1.5 || b <= 0 && f < -1.2 }; }
  bankAt(s) { const i = clamp(Math.floor(s), 0, this.len - 1), f = clamp(s - i, 0, 1); return this.bank[i] * (1 - f) + this.bank[i + 1] * f; }
  // 主流的橫向位置（右為正）：彎道貼內側，等於把順的走線畫出來；直線段才左右遊走
  get tide() { return .5+.5*Math.cos(this.s*.15-(this.tideClock||0)*2.1); }
  lane(s) { const b = this.bankAt(clamp(s, 0, this.len - 1)) / .46; return (1.9 * b + 1.3 * Math.sin(s / 37) * (1 - Math.min(1, Math.abs(b) * 1.3))) * smooth(50, 130, s) * smooth(this.len - 90, this.len - 170, s); }
  rampH(x, z) { const R = RAMP; if (!this.ramp || Math.abs(x - R.x) > R.w || z > R.z0 || z < R.z1) return -1e9; const u = (R.z0 - z) / (R.z0 - R.z1); return this.y0 + R.h * this.ramp * Math.pow(u, 1.55); }
  height(x, z) {
    if (this.zone === 'city') return this.city.near(x, z).y;
    if (this.zone === 'ground') { const h = this.t.height(x, z); return this.ramp ? Math.max(h, this.rampH(x, z)) : h; }
    if (this.zone === 'way') { const q = this.near(x, z); if (Math.abs(q.lat) < WAY_W && !q.out) return q.y; }
    if (this.isleR(x, z) < .985) return this.city.bridge(x, z, this.isleH(x, z) + this.t.det(x, z)); return this.t.height(x, z);
  }
  normal(x, z, o = { x: 0, y: 1, z: 0 }, e = .5) {
    if (this.zone === 'city' || this.zone === 'way') { const q = this.zone === 'city' ? this.city.near(x, z) : this.near(x, z); if (this.zone === 'city' || Math.abs(q.lat) < WAY_W && !q.out) { const l = 1 / Math.hypot(1, q.sl); o.x = -q.sl * q.dx * l; o.y = l; o.z = -q.sl * q.dz * l; return o; } }
    if (this.zone === 'ground' && !(this.ramp && this.rampH(x, z) > -1e8)) return this.t.normal(x, z, o, e);
    const a = (this.height(x - e, z) - this.height(x + e, z)) / (2 * e), b = (this.height(x, z - e) - this.height(x, z + e)) / (2 * e), l = 1 / Math.hypot(a, 1, b); o.x = a * l; o.y = l; o.z = b * l; return o;
  }
  coverAt(x, z, o = {}) { if (this.zone === 'city') return this.city.cover(x, z, o); if (this.zone === 'ground') { this.t.coverAt(x, z, o); if (this.ramp && this.rampH(x, z) > -1e8) { o.pathDist = 0; o.grass = 0; } return o; } o.moist = .45; o.flower = 0; o.loose = o.wet = 0; if (this.zone === 'way') { const q = this.near(x, z); if (Math.abs(q.lat) < WAY_W && !q.out) { o.pathDist = 0; o.grass = 0; return o; } } let d = 12; for (const q of this.isle) d = Math.min(d, Math.hypot(q[0] - x, q[1] - z)); o.pathDist = Math.max(0, d - 1.5); o.grass = .5; const q = this.brookAt(x, z, 5); if (q) { o.grass *= smooth(q.w + .3, q.w + 1.6, q.d); o.moist = lerp(1, .45, smooth(q.w, q.w + 5, q.d)); } const e = Math.hypot(x - WELL.x, z - WELL.z); if (e < 34) o.grass *= smooth(27, 33, e);
    const k=smooth(.33,2.43,this.city.portDist(x,z));
    o.grass*=k; o.pathDist*=k; return o; }
  water(x, z) { if (this.zone === 'ground') return this.t.water(x, z); if (this.zone === 'isle') { const q = this.brookAt(x, z, 0); if (q) return q.y; } return -Infinity; }
  obstacles(x, z, r, cb, p) { if (this.zone === 'city') return this.city.obstacles(x, z, r, cb, p); if (this.zone === 'ground') { this.t.obstacles(x, z, r, cb); if (this.story && Math.abs(x - SUMMIT.x) < 26 && Math.abs(z - SUMMIT.z) < 26) for (const o of this.yard) if (Math.hypot(o.x-x, o.z-z) < r + o.r) cb(o); if (Math.abs(x - DOCK.x) < 30 && Math.abs(z - DOCK.z) < 30) for (const o of this.dob) if (Math.hypot(o.x - x, o.z - z) < o.r + r) cb(o); if (this.gobOn) for (const o of this.gob) if (Math.hypot(o.x - x, o.z - z) < o.r + r) cb(o); } else if (this.zone === 'isle') for (const o of this.iob) if ((!o.story || this.story) && Math.hypot(o.x - x, o.z - z) < o.r + r) cb(o); }
  macro(x, z) { return this.height(x, z); } det() { return 0; }
  // 邊界外法線和剩餘距離（公尺）。島緣用地形取樣的梯度，凹灣也能沿岸滑行。
  skyEdge(x, z) {
    if (this.zone === 'way') {
      const q = this.near(x,z), side = Math.sign(q.lat) || 1;
      return { x:-q.dz*side, z:q.dx*side, gap:WAY_W-Math.abs(q.lat) };
    }
    return this.zone === 'isle' ? this.islandEdge(x,z) : null;
  }
  islandEdge(x,z) {
    const r = this.isleR(x,z);
    if (r < .94) return null;
    const dx = this.isleR(x+.5,z)-this.isleR(x-.5,z);
    const dz = this.isleR(x,z+.5)-this.isleR(x,z-.5);
    const length = Math.hypot(dx,dz);
    if (!length) return null;
    return { x:dx/length, z:dz/length, gap:(.985-r)/length };
  }
  // 倒車也不能從光帶起點退出去。另一端與島面重疊，可以直接騎過去。
  wayStart(x,z) {
    if (this.zone !== 'way' || this.s > 8) return null;
    const [ax,,az] = this.way[0], [bx,,bz] = this.way[1];
    const len = Math.hypot(ax-bx,az-bz), nx = (ax-bx)/len, nz = (az-bz)/len;
    return { x:nx, z:nz, gap:(ax-x)*nx+(az-z)*nz+1.2 };
  }
  guardBike(p,dt) {
    if (this.zone !== 'way' && this.zone !== 'isle') return;
    const clearance = p.crash ? 1.3 : 1.05;
    this.slideEdge(p,dt,this.skyEdge(p.x,p.z),this.zone==='way' ? clearance : 2.4);
    if (this.s < 8) this.slideEdge(p,dt,this.wayStart(p.x,p.z),clearance);
  }
  slideEdge(p,dt,edge,margin) {
    if (!edge) return;
    const { x,z,gap } = edge, room = gap-margin;
    if (room < 0) { p.x += x*room; p.z += z*room; }
    // 只限制向外的速度，不反彈。車頭頂住邊緣還在踩時才幫忙轉向。
    const excess = p.vx*x+p.vz*z - Math.max(0,room)*5;
    if (excess>0) { p.vx -= x*excess; p.vz -= z*excess; }
    if (room>.7 || p.crash || !p.inp?.pedal || p.inp.back) return;
    const facing = Math.sin(p.yaw)*x-Math.cos(p.yaw)*z;
    if (facing <= 0) return;
    const side = Math.cos(p.yaw)*x+Math.sin(p.yaw)*z;
    const turn = Math.abs(side)<.1 ? Math.sign(p.inp.steer) || 1 : -Math.sign(side);
    p.yaw += turn * dt * 2.5 * smooth(.7,0,room) * Math.min(1,4*facing);
  }
  guardPoint(P,i,r,hit) {
    for (const edge of [this.skyEdge(P[i],P[i+2]),this.wayStart(P[i],P[i+2])]) {
      if (!edge) continue;
      const d = edge.gap-r-.12;
      if (d<0) { P[i]+=d*edge.x; P[i+2]+=d*edge.z; hit(-edge.x,0,-edge.z); }
    }
  }
  // 每步更新：現在在哪一層。回傳需要的重力（null = 一般重力）
  track(p) {
    if (this.zone === 'city') return this.city.track(p);
    const w = p.y - .79; if (this.zone === 'ground') { if (this.open >= 1) { const q = this.near(p.x, p.z, 4, 14); if (!q.out && q.s < 16 && Math.abs(q.lat) < WAY_W + .4 && w > q.y - .35) { this.zone = 'way'; this.s = q.s; this.guardBike(p,0); } } }
    else if (this.zone === 'way') { const q = this.near(p.x, p.z); this.s = clamp(q.s, 0, this.len); if (this.s > this.len - 70 && this.isleR(p.x, p.z) < .985 && (q.out || Math.abs(q.lat) > WAY_W || w - this.isleH(p.x, p.z) < 1.2 && q.s > this.len - 6)) this.zone = 'isle'; }
    if (this.zone === 'way') { const q = this.near(p.x, p.z); if (Math.abs(q.lat) < WAY_W + 1.5 && !q.out && w > q.y - 2) { const l = 1 / Math.hypot(1, q.sl), on = this.flowK = sat(1.75 - Math.abs(q.lat - this.lane(q.s)) * 1.05), push = G * (.060 + .075 * on); return { x: q.sl * q.dx * l * G + q.dx * l * push, y: -l * G + q.sl * l * push, z: q.sl * q.dz * l * G + q.dz * l * push }; } return { x: 0, y: -G * .30, z: 0 }; }
    if (this.zone === 'ground' && this.open >= 1 && Math.abs(p.x - RAMP.x) < 6 && p.z < RAMP.z1 + 3 && p.z > RAMP.z1 - 26 && w > this.y0 + .9) return { x: 0, y: -G * .16, z: 0 }; // 低重力帶
    return null;
  }
}
