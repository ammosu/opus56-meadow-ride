import { tr } from '../locale.js';
// 主線流程：山頂 → 草徑下山 → 錨座充能 → 衝上重力流 → 錨島 → 城內 → 南崖回望。不依賴畫面，Node 模擬用同一份。
import { mountainPosition } from '../world/mountain.js';
import { CityRide } from './city-ride.js';
import { GATE_I, EXIT_I } from '../world/city.js';
import { SUMMIT, DOCK, TRAIL_SECS, SIZE } from '../world/layout.js'; import { RAMP, GATE } from '../world/skyway.js'; import { PAD } from './delivery.js'; import { clamp, damp, sat, smooth, lerp } from '../core/noise.js';
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), TAU = Math.PI * 2;
export class Journey {
  constructor(W, phys, on = () => { }) { this.pad = false; /* true＝這一趟停在交割台，不進錨座 */ this.W = W; this.p = phys; this.on = on; this.T = W.world.trail; this.city = new CityRide(this); this.start(); }
  // 換一條下山的路（TerrainData.routes）
  setRoute(id = 'A') { const t = this.W.t; if (!t.routes) return; t.setRoute(id); if (this.T !== t.routes[t.route]) { this.T = t.routes[t.route]; this.line = null; } }
  start() { const W = this.W; this.city.reset(); this.ii = 0; this.isleSafe = null; W.zone = 'ground'; W.open = W.ramp = 0; W.gobOn = false; W.s = 0; Object.assign(this, { st: 'down', t: 0, falls: 0, i: 0, sec: -1, ch: 0, spin: 0, gone: false, catchT: 0, k: 0, catches: 0, endT: 0, done: false, log: [], lap: 0, rs: null, last: null, lost: 0, off: 0, near: 0, resp: 0, hk: 0 }); this.p.gv = null; const T = this.T, y = T === W.world.trail ? SUMMIT.yaw : Math.atan2(T[3][0] - T[0][0], -(T[3][1] - T[0][1])); this.p.reset(SUMMIT.x, SUMMIT.z, y); }
  // 地面存實際位置。入水還沒被救起時存入水的岸，舊檔仍用 i 接續。
  save() {
    const p = this.p, W = this.W, q = W.zone === 'ground' && W.water(p.x, p.z) >= W.height(p.x, p.z) ? p.safe : p;
    return { st: this.st, i: this.i, t: +this.t.toFixed(1), falls: this.falls, catches: this.catches, down: this.tDown || 0,
      s: Math.round(W.s), q: this.isleSafe || null, visited: this.city.exited, door: W.city.door || undefined,
      city: W.zone === 'city' ? this.city.save() : undefined, mountain: 1, pos: W.zone === 'ground' ? [q.x, q.z, wrap(q.yaw)] : undefined };
  }
  resume(o) {
    // 回望開頭自動存的舊檔會有 end。仍從崖邊起身，交過貨才會再進回望。
    if (o?.st === 'end') o = { ...o, st:'isle' };
    const N = Number.isFinite, S = ['down', 'dock', 'launch', 'cross', 'isle', 'city'], k = S.indexOf(o?.st);
    if (k < 0 || k > 0 && this.pad || !N(o.i) || !N(o.t) || !N(o.s)) return false;
    this.start(); const W = this.W, T = this.T, p = this.p, valid = q => Array.isArray(q) && q.length === 3 && q.every(N) && Math.max(Math.abs(q[0]), Math.abs(q[1])) < SIZE / 2;
    const face = a => [a[0],a[1],wrap(a[2])];
    this.isleSafe = valid(o.q) && W.isleR(o.q[0], o.q[1]) < .982 ? face(o.q) : null;
    Object.assign(this, { st: o.st, t: Math.max(0, o.t), falls: Math.max(0,o.falls | 0), catches: Math.max(0,o.catches | 0), tDown: N(o.down) ? Math.max(0,o.down) : 0, i: clamp(Math.round(o.i), 0, T.length - 2) });
    if (k > 1) { W.ramp = W.open = 1; W.gobOn = true; this.ch = 1; }
    if (k < 3) {
      const i = k ? T.length - 3 : this.i, a = T[i], b = T[i + (k ? 2 : 1)];
      const [x, z, yaw] = valid(o.pos) ? face(o.mountain || !W.world.alts ? o.pos : mountainPosition(o.pos)) : [a[0], a[1], Math.atan2(b[0] - a[0], -(b[1] - a[1]))];
      const q = this.clear(x, z) ? { x, z, yaw } : this.spot(x, z);
      p.reset(q.x, q.z, q.yaw); this.locate();
    } else {
      if (k === 3) { W.zone = 'way'; W.s = clamp(o.s, 12, W.len - 80); this.hk = W.hoops.filter(h => h < W.s).length; }
      else if (k === 5) this.city.load(o.city);
      else {
        W.zone = 'isle'; this.city.exited = o.visited === true;
        this.city.received = !!W.story && this.city.exited;
        if (this.city.exited && !this.isleSafe) this.isleSafe = [...W.isle[EXIT_I],W.city.at(W.city.len).yaw];
        this.ii = this.isleNearest(this.isleSafe || W.isle[1]);
        if (W.story && !this.city.exited && this.ii>GATE_I+1) this.city.returning=true;
      }
      if (k !== 5) this.respawn();
      if (k >= 4 && W.story) {
        const c = W.city, q = c.entry(p.x,p.z);
        if (N(o.door)) c.door = clamp(o.door,0,1);
        if (this.city.exited || k === 5 && c.s >= 5.8) c.door = 1;
        else if (Math.abs(q.lat) < 13 && q.s < 13) this.city.slide(0,q.s);
      }
    }
    this.sec = T[this.i][4]; return true;
  }
  isleNearest([x, z]) {
    let best = Infinity, b = 0;
    this.W.isle.forEach(([X, Z], i) => { const d = (x - X) ** 2 + (z - Z) ** 2; if (d < best) { best = d; b = i; } });
    return b;
  }
  input(o) { return this.st === 'city' ? this.city.input(o) : o; }
  // 物理每一步都呼叫；ev 是這一步新增的事件
  pre() { const p = this.p; p.hard = true; p.gv = this.W.track(p); if (this.catchT) p.gv = { x: 0, y: 0, z: 0 }; }
  update(dt, ev = []) {
    const p = this.p, W = this.W; if (!this.done) this.t += dt; for (const e of ev) if (e.type === 'crash') { this.falls++; this.log.push({ t: +this.t.toFixed(1), st: this.st, sec: TRAIL_SECS[this.sec]?.name, x: +p.x.toFixed(1), z: +p.z.toFixed(1), v: +(e.v * 3.6).toFixed(0), kmh: +((e.sp ?? p.speed) * 3.6).toFixed(0), off: +(this.off ?? 0).toFixed(1), why: (this.st === 'down' && this.off > this.T[this.i][3] + .7 ? tr("衝出路外，") : '') + e.why }); }
    // 扶車時就朝能騎走的方向轉，讓原本的起身動作帶到附近的落腳點。
    if (this.st === 'down' && p.crash && p.crashT > 1.3 && !this.rs) {
      // 高速滑過十公尺時改從摔倒處找，滾進水裡則從岸邊找。
      const wet = W.water(p.x, p.z) >= W.height(p.x, p.z);
      const dx = p.x - p.crashX, dz = p.z - p.crashZ, d = Math.hypot(dx, dz);
      let q = wet ? this.spot(p.safe.x, p.safe.z) : d > 10 ? this.spot(p.crashX + 9 * dx / d, p.crashZ + 9 * dz / d) : this.spot();
      if (!wet && Math.hypot(q.x - p.crashX, q.z - p.crashZ) > 10) q = this.spot(p.crashX, p.crashZ);
      this.rs = q; if (q.far <= 6) p.resume = q;
    }
    for (const e of ev) if (e.type === 'up' && this.st === 'down' && this.rs) {
      const q = this.rs; p.reset(q.x, q.z, q.yaw); this.on('up', q.far);
    }
    if (!p.crash) this.rs = null;
    this.k = 0; /* 充能中的比例，給聲音與畫面 */
    if (W.zone === 'ground') {
      this.locate();
      // 用實際輸入和位移計時。放開踏板、煞車、慢慢騎得動都不算卡住。
      const o = p.inp, stuck = this.st === 'down' && !p.crash && (p.onF || p.onR) && p.speed < .5 &&
        (o?.pedal > .1 && !o.back && (o.brake || 0) < .05 && (o.rear || 0) < .05 || this.blocked(p.x, p.z, .35));
      if (!stuck || !this.lost || Math.hypot(p.x - this.lx, p.z - this.lz) > .8) { this.lost = 0; this.lx = p.x; this.lz = p.z; }
      if (stuck && (this.lost += dt) >= 4) { this.resp = (this.resp || 0) + 1; this.respawn(); }
      // W、E、D 的章節編號不一定遞增。
      const s = this.T[this.i][4]; if (this.st === 'down' && s !== this.sec) { this.sec = s; this.on('sec', TRAIL_SECS[s]); }
    }
    const dx = p.x - DOCK.x, dz = p.z - DOCK.z, D = Math.hypot(dx, dz);
    if (this.st === 'down' && this.pad && D < 78) { this.st = 'pad'; this.tDown = this.t; this.on('pad'); }
    if (this.st === 'down' && D < 62) { this.st = 'dock'; this.tDown = this.t; this.on('dock'); }
    if (this.st === 'dock') { // 繞著環騎：速度越快充得越快，停下來會慢慢掉
      const a = Math.atan2(dz, dx), da = this.pa == null ? 0 : wrap(a - this.pa); this.pa = a; const in1 = D > 14 && D < 42, w = Math.abs(da) / dt * D; if (in1 && w > 3.2 && !p.crash) { if (this.ch < .004) { /* 記下從哪一段開始、往哪邊騎 */ this.segD = Math.sign(da) || 1; this.seg0 = ((Math.floor(a / TAU * 8 + 16) + this.segD) % 8 + 8) % 8 + 1; } this.ch = Math.min(1, this.ch + dt * (w - 2.2) * .0125); this.k = 1; this.spin = damp(this.spin, w / 8 * Math.sign(da), 1.2, dt); this.lap += Math.abs(da) / TAU; } else { this.ch = Math.max(0, this.ch - dt * .012); this.spin = damp(this.spin, this.ch * .4, .5, dt); }
      const seg = Math.floor(this.ch * 8 + 1e-6); if (seg > (this.seg || 0)) this.on('charge', seg); this.seg = seg; if (this.ch >= 1) { this.st = 'launch'; this.on('open'); }
    }
    if (this.st !== 'down' && this.st !== 'dock' && this.st !== 'pad') { W.ramp = Math.min(1, W.ramp + dt / 2.2); W.open = Math.min(1, W.open + dt / 4); if (!W.gobOn && W.ramp >= 1 && W.gob.every(o => Math.hypot(o.x - p.x, o.z - p.z) > 12)) W.gobOn = true; this.spin = damp(this.spin, 1.6, .6, dt); }
    if (this.st === 'launch' && W.zone === 'way') { this.st = 'cross'; this.on('cross'); }
    // 穿過導流環：流束在環裡最快，推一把
    if (W.zone === 'way' && !this.catchT) { while (this.hk < W.hoops.length && W.hoops[this.hk] < W.s) { this.hk++; if (W.s - W.hoops[this.hk - 1] < 12) { if (p.speed > 1 && p.speed < 14.5) { const f = 1 + 1.6 / Math.max(p.speed, 4); p.vx *= f; p.vy *= f; p.vz *= f; } this.on('hoop', this.hk); } } }
    if (this.st === 'cross' && W.zone === 'isle') { this.st = 'isle'; this.on('isle'); }
    if (this.st === 'isle' || this.st === 'end' && !W.story) this.city.approach(dt);
    if (this.st === 'city') { this.city.update(dt, ev); return; }
    if (this.st === 'isle' && (!W.story || this.city.exited)) { const L = W.look; if (Math.hypot(p.x - L[0], p.z - L[1]) < 11 && Math.abs(p.y - W.isleH(L[0], L[1])) < 5) { this.st = 'end'; this.done = true; this.endT = 0; this.on('end'); } }
    if (this.st === 'end') this.endT += dt;
    // 接住：離開重力流或島緣往下掉時，光把人托回不遠處
    if (!this.catchT && !p.crash || p.crash) { let fall = false; if (W.zone === 'way') { const q = W.near(p.x, p.z); fall = p.y - .79 < q.y - 2.4 || Math.abs(q.lat) > 7; } else if (W.zone === 'isle') { const r = W.isleR(p.x, p.z); fall = r > 1.0 && p.y - .79 < W.isleH(p.x, p.z) - 1 || r > 1.12; if (r < .982 && p.onF && p.onR && !p.crash) this.isleSafe = [p.x, p.z, p.yaw]; } if (fall && !this.catchT) { this.catchT = 1e-3; this.catches++; const s = Math.max(4, W.s - 14); let to; if (W.zone === 'way') { const q = W.way[Math.round(s)], n = W.way[Math.min(W.len, Math.round(s) + 3)]; W.s = s; to = [q[0], q[1] + .8, q[2], Math.atan2(n[0] - q[0], -(n[2] - q[2]))]; } else { const q = this.isleSafe || [...W.isle[2], 0]; to = [q[0], W.isleH(q[0], q[1]) + .8, q[1], q[2]]; } this.cf = { a: [p.x, p.y, p.z], v: [p.vx, p.vy, p.vz], b: to, yaw: p.yaw, zone: W.zone, s }; this.on('catch'); } }
    if (this.catchT) { const c = this.cf, T = 1.9; this.catchT += dt; const u = this.catchT / T, k = smooth(.15, 1, u), t = Math.min(this.catchT, .9), d = t - t * t / 1.8, sag = Math.sin(Math.min(1, u) * Math.PI) * 1.5; p.crash = 0; [p.x, p.y, p.z] = [0, 1, 2].map(i => lerp(c.a[i] + c.v[i] * d, c.b[i], k) + (i === 1 ? sag : 0)); p.vx = p.vy = p.vz = 0; p.yaw = c.yaw + wrap(c.b[3] - c.yaw) * k; p.lean *= .9; W.zone = c.zone; if (c.zone === 'way') W.s = c.s; if (u >= 1) { this.catchT = 0; if (c.zone === 'way') W.s = c.s; p.gv = null; p.reset(c.b[0], c.b[2], c.b[3], 5); this.on('caught'); } }
  }
  blocked(x, z, r) { let hit = false; this.W.obstacles(x, z, r, o => { if (o.kind !== 'bush') hit = true; }); return hit; }
  // 回到草徑也得留出起步的空間，否則會反覆撞上同一根倒木。
  openRoad(i) {
    const T = this.T, a = T[i], k = Math.min(i, T.length - 2), dx = T[k + 1][0] - T[k][0], dz = T[k + 1][1] - T[k][1];
    if (!this.clear(a[0], a[1])) return false;
    for (let u = .15; u <= 1.35; u += .15) if (this.blocked(a[0] + u * dx, a[1] + u * dz, .52)) return false;
    return true;
  }
  clear(x, z) { const W = this.W; return W.water(x, z) < W.height(x, z) && W.normal(x, z).y > .87 && !this.blocked(x, z, .52); }
  // 全線約七百點。off 與自動轉向看真正最近的路段，遠離草徑才改用落差推估下山進度。
  locate(road = false) {
    const { p, T, W } = this, D = Math.hypot(p.x - DOCK.x, p.z - DOCK.z);
    const dist2 = a => (a[0] - p.x) ** 2 + (a[1] - p.z) ** 2;
    if (!road) {
      let nd = Infinity;
      for (let i = 0; i < T.length; i++) { const d = dist2(T[i]); if (d < nd) { nd = d; this.near = i; } }
      this.off = Math.sqrt(nd); this.i = this.near;
      if (this.off < 12 || D < 90 || this.st !== 'down') return;
    }
    // R 從當趟整條草徑選。後山路會先遠離錨座，所以用已下降的高度衡量進度：
    // 容許往上 1 m、往下 2 m 的取樣誤差；車旁 8 m 內放寬到 4 m，免得小坡把人送遠。
    // 同範圍只比平面距離，不能跳到下層髮夾彎，連按也只會選到原點。超出路線高度時取最接近的一層。
    // 谷底趨平，用最後緩坡的 8% 和到交割區的距離補下限，避免從遠處低地直接跳到終點。
    const h = Math.max(W.height(p.x, p.z), T.at(-1)[2] + .08 * Math.max(0, D - 78));
    let bd = Infinity, gap = Infinity;
    for (let i = 0; i < T.length; i++) {
      const a = T[i], d = dist2(a), dh = (a[2] || W.height(a[0], a[1])) - h;
      const g = d <= 64 && Math.abs(dh) <= 4 ? 0 : Math.max(0, dh - 1, -dh - 2);
      if (g > gap || g === gap && d >= bd || road && !this.openRoad(i)) continue;
      gap = g; bd = d; this.i = i;
    }
  }
  // 原地優先。坡度超過物理可撐住的 30°、有水或樹石，才一圈圈往外找。
  spot(x = this.p.x, z = this.p.z) {
    const W = this.W, p = this.p, T = this.T, i = Math.min(this.near, T.length - 2), a = T[i], b = T[i + 1];
    const find = (X, Z) => {
      if (!this.clear(X, Z)) return;
      // 在路上就順著草徑。離路後，從原來的車頭開始找轉向最少的可騎下坡。
      const h = W.height(X, Z), f = this.off < 5 ? Math.atan2(b[0] - a[0], a[1] - b[1]) : p.crash ? p.crashYaw : p.yaw;
      for (const k of [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 7, -7, 8]) {
        const yaw = f + k * TAU / 16, dx = Math.sin(yaw), dz = -Math.cos(yaw);
        if (W.height(X + dx * 2, Z + dz * 2) > h + .03) continue;
        if ([.6, 1.3, 2].every(d => this.clear(X + dx * d, Z + dz * d)))
          return { x: X, z: Z, yaw, far: Math.hypot(X - p.x, Z - p.z) };
      }
    };
    for (let r = 0; r <= 48; r += r < 10 ? .5 : 2) {
      const m = r ? 16 : 1;
      for (let k = 0; k < m; k++) { const q = find(x + r * Math.cos(k * TAU / m), z + r * Math.sin(k * TAU / m)); if (q) return q; }
    }
    return { x: a[0], z: a[1], yaw: Math.atan2(b[0] - a[0], a[1] - b[1]), far: Math.hypot(a[0] - p.x, a[1] - p.z) };
  }
  // 就近站好或回到路上（按 R 或踩不動）；road＝指定要回草徑
  respawn(road = false) {
    const p = this.p, W = this.W, { x, z } = p, face = (a, b, i = 0, k = 1) => Math.atan2(b[i] - a[i], -(b[k] - a[k]));
    if (W.zone === 'city') this.city.stand();
    else if (W.zone === 'way') { const i = Math.round(clamp(W.s - 8, 3, W.len - 4)), a = W.way[i], b = W.way[i + 3]; W.s = i; p.gv = null; p.reset(a[0], a[2], face(a, b, 0, 2)); }
    else if (W.zone === 'isle') { const q = this.isleSafe || [...W.isle[1], 0]; p.reset(q[0], q[1], q[2]); }
    else if (this.st === 'down') {
      // 40 m 內有高度相當的草徑就回去；沒有就地站好，不把人丟到山的另一側。
      // 還在同一處又按一次（或又卡住），才回遠處的草徑。
      const l = this.last, again = road || l && this.t - l.t < 12 && Math.hypot(x - l.x, z - l.z) < 8;
      this.locate(true); const T = this.T, i = this.i, k = Math.min(i, T.length - 2);
      if (again || Math.hypot(T[i][0] - x, T[i][1] - z) <= 40) { p.reset(T[i][0], T[i][1], face(T[k], T[k + 1])); this.off = 0; this.near = i; this.last = null; }
      else { this.locate(); const q = this.spot(); p.reset(q.x, q.z, q.yaw); this.locate(); this.last = { x: q.x, z: q.z, t: this.t }; }
    }
    else p.reset(p.safe.x, p.safe.z, p.safe.yaw);
    this.rs = null; this.lost = 0; this.on('up', Math.hypot(p.x - x, p.z - z));
  }
  // ---- 自動騎：style 決定進彎速度與煞車。normal 用在自動展示，careful／flat 給模擬 ----
  // 整條草徑的走線：每個路點一格、左右各 2.7 公尺，動態規劃找出離石頭、樹、倒木最遠又最順的線。
  // o：離路中心的偏移；c：那一格到最近障礙的淨空（扣掉車身半徑），也是「每一處都過得去」的證據
  plan() { const T = this.T, n = T.length, M = 19, O = m => (m - 9) * .3, cost = new Float32Array(n * M), clr = new Float32Array(n * M).fill(9), from = new Uint8Array(n * M); const at = i => T[clamp(i, 0, n - 1)], gap = (i, oa, ob) => { const A = at(i), B = at(i + 1), Z = at(i - 1), C = at(i + 2), l = Math.hypot(B[0] - Z[0], B[1] - Z[1]) || 1, l2 = Math.hypot(C[0] - A[0], C[1] - A[1]) || 1, ax = A[0] - (B[1] - Z[1]) / l * oa, az = A[1] + (B[0] - Z[0]) / l * oa, bx = B[0] - (C[1] - A[1]) / l2 * ob, bz = B[1] + (C[0] - A[0]) / l2 * ob; let g = 9; for (let u = 0; u < 1; u += .25) { const X = lerp(ax, bx, u), Z2 = lerp(az, bz, u); this.W.t.obstacles(X, Z2, 1.6, q => { if (q.kind !== 'bush' && q.h > .16) g = Math.min(g, Math.hypot(q.x - X, q.z - Z2) - q.r - .38); }); } return g; };
    for (let i = 1; i < n; i++) for (let m = 0; m < M; m++) { let best = 1e9; for (let d = -4; d <= 4; d++) { const e = m + d; if (e < 0 || e >= M) continue; const g = gap(i - 1, O(e), O(m)), c = cost[(i - 1) * M + e] + d * d * .22 + (g < .12 ? 60 : g < .9 ? (.9 - g) * 5 : 0); if (c < best) { best = c; from[i * M + m] = e; clr[i * M + m] = g; } } cost[i * M + m] = best + O(m) ** 2 * .16; }
    const o = new Float32Array(n), c = new Float32Array(n); let m = 9; for (let i = n - 1; i >= 0; i--) { o[i] = O(m); c[i] = clr[i * M + m]; m = i ? from[i * M + m] : m; }
    // 路點保留劇情編號，間距隨地形而變。轉向、估坡、進彎煞車共用實際里程。
    const metres = new Float64Array(n);
    for (let i = 1; i < n; i++) metres[i] = metres[i-1] + Math.hypot(T[i][0]-T[i-1][0], T[i][1]-T[i-1][1]);
    return { o, c, metres }; }
  // 自動騎改走捷徑（模擬用）：把草徑中間那幾段換成捷徑的點
  useCuts(only = null) { let T = this.T; const nr = (q, L) => L.reduce((b, p, i) => { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); return d < b[0] ? [d, i] : b; }, [1e9, 0])[1]; (this.W.world.cuts || []).forEach((c, k) => { if (only && !only.includes(k)) return; const a = nr(c[0], T), b = nr(c.at(-1), T); if (b < a + 5 || Math.hypot(T[a][0] - c[0][0], T[a][1] - c[0][1]) > 8 || Math.hypot(T[b][0] - c.at(-1)[0], T[b][1] - c.at(-1)[1]) > 8) return; T = [...T.slice(0, a), ...c.map(p => [p[0], p[1], 0, 1, T[a][4]]), ...T.slice(b + 1)]; }); this.T = T; this.line = null; }
  auto(style = 'careful') {
    const p = this.p, W = this.W, o = { pedal: 1, brake: 0, rear: 0, steer: 0, sprint: false, hop: false, pitch: 0 }; const go = (tx, tz, g = 2.4) => { const e = wrap(Math.atan2(tx - p.x, -(tz - p.z)) - p.yaw); o.steer = clamp(e * g, -1, 1); return Math.abs(e); }; const ldK = sat((p.load?.m || 0) / 48); const cap = v => { if (p.speed > v) { o.pedal = 0; o.brake = clamp((p.speed - v) / (1.3 - .6 * ldK), 0, 1); } else if (p.speed > v - .6) o.pedal = 0; };
    if (this.catchT) return { ...o, pedal: 0 };
    if (this.st === 'down') { /* 迷路先朝最近的草徑騎，不能瞄準遠在另一側的等高路段 */ const i0 = this.off >= 12 ? this.near : this.i, T = this.T, n = T.length, at = i => T[clamp(i, 0, n - 1)], S = { careful: [3.2, 2.6, 11, 4.5, 3], normal: [4.2, 3.2, 14, 6, 3.6], pro: [3.6, 4.4, 19, 5.4, 3.6], late: [4.2, 15, 14, 6, 3.6] /* 進彎了才煞 */ }[style] || (typeof style === 'object' ? style.S : undefined),
        line = S ? (this.line ??= this.plan()) : null,
        distance = (a,b) => line ? line.metres[clamp(b,0,n-1)] - line.metres[clamp(a,0,n-1)] : (b-a)*4,
        la = 3.5 + p.speed * .5;
      let target = i0;
      while (target < n-2 && distance(i0,target+1) < la) target++;
      const f = target + sat((la-distance(i0,target))/Math.max(.01,distance(target,target+1))), a = at(Math.floor(f)), b = at(Math.floor(f) + 1), k = f % 1, hx = b[0] - a[0], hz = b[1] - a[1], hl = Math.hypot(hx, hz) || 1;
      const L = line?.o, ln = i => L ? L[clamp(i, 0, n - 1)] : 0, lp = i => { const A = at(i - 1), B = at(i + 1), C = at(i), l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, o = ln(i); return [C[0] - (B[1] - A[1]) / l * o, C[1] + (B[0] - A[0]) / l * o]; }; this.laneS = lerp(ln(Math.floor(f)), ln(Math.floor(f) + 1), k); const err = go(lerp(a[0], b[0], k) - hz / hl * this.laneS, lerp(a[1], b[1], k) + hx / hl * this.laneS, 2.6);
      if (!S) o.sprint = true; else {
        const ld = p.load, MR = 1 + (ld ? ld.m / 89 : 0), h0 = at(i0), h1 = at(i0 + 10), dn = (W.t.height(h0[0], h0[1]) - W.t.height(h1[0], h1[1])) / Math.max(1,distance(i0,i0+10)), /* 煞得住多少：腳力與煞車不變，越重、越陡越少 */
          D = !ld ? S[1] : clamp(Math.min(690 / (89 * MR) - 9.8 * Math.max(0, dn), 4.6 - 9.8 * Math.max(0, dn)) * (.62 - .14 * ldK), .6, S[1] / Math.sqrt(MR)),
          tk = W.t.tk ?? 1, GR = c => (tk < 1 ? lerp(.84, 1, 1 - smooth(.5, 1.6, c.pathDist)) : 1) * (ld ? 1 - .30 * ld.sway * ldK : 1); /* 送貨：草上抓地差、載重難煞，騎手自己會早點放慢 */
        let v = S[2];
        for (let j = 0; j < 16; j++) {
          const A = lp(i0 + j - 1), B = lp(i0 + j + 1), C = lp(i0 + j + 3), t1 = Math.atan2(B[0] - A[0], -(B[1] - A[1])), t2 = Math.atan2(C[0] - B[0], -(C[1] - B[1])), R = (Math.hypot(B[0]-A[0],B[1]-A[1])+Math.hypot(C[0]-B[0],C[1]-B[1]))*.5 / Math.max(.02, Math.abs(wrap(t2 - t1)));
          const cv = W.coverAt(B[0], B[1], this.cv ??= {}), mu = S[0] * (1 - .38 * (cv.loose || 0) - .32 * (cv.wet || 0)) * GR(cv), vc = Math.sqrt(mu * R);
          v = Math.min(v, Math.sqrt(vc * vc + 2 * D * Math.max(0, distance(i0,i0+j) - 3)));
        }
        for (let j = 1; j < 8; j++) {
          const g = this.line.c[clamp(i0 + j, 0, n - 1)], sw = Math.abs(ln(i0 + j + 1) - ln(i0 + j - 1)) / Math.max(1,distance(i0+j-1,i0+j+1));
          if (g < 1.6) {
            const vg = S[3] + S[4] * Math.max(0, g);
            v = Math.min(v, Math.sqrt(vg * vg + 2 * D * Math.max(0, distance(i0,i0+j) - 3)));
          }
          if (g < .5 || sw > .12) v = Math.min(v, Math.sqrt((S[1] * 11 * (g < .25 ? .6 : 1)) + 2 * D * Math.max(0, distance(i0,i0+j) - 4)));
        }
        // 衝刺時若偏出兩公尺且車頭還沒對準，先收速修線。不要等到整台車上了路肩才急煞。
        if (S[2] > 15 && err > .2 && this.off > 2) v = Math.min(v, Math.max(5, 12 - 4 * (this.off - 2)));
        if (this.off > 4 || err > .7) v = Math.min(v, 4.5); if (ld && dn > .32) v = Math.min(v, 8.5 - 3.4 * sat(this.off - .4)); /* 陡坡：先對準再放 */ cap(Math.max(v, 3)); if (S[2] > 15 && o.pedal) o.sprint = true; }
      if (p.speed < 1.5 && this.off > 6) { /* 摔到路外：先回路上 */ const q = at(i0 + 2); go(q[0], q[1]); o.pedal = 1; o.brake = 0; } }
    else if (this.st === 'pad') { /* 停到交割台旁，貨卸下就往前退到線外 */ const S = PAD.stop, d = Math.hypot(S.x - p.x, S.z - p.z); if (this.gone) { go(S.x + 26, S.z - 8); cap(6); } else { go(S.x, S.z, 3); cap(Math.max(1.1, Math.min(8, Math.sqrt(2 * 1.6 * Math.max(0, d - 1.2))))); if (d < 2.6) { o.pedal = 0; o.brake = 1; } } }
    else if (this.st === 'dock') { const a = Math.atan2(p.z - DOCK.z, p.x - DOCK.x) - .34, R = DOCK.r - .5; go(DOCK.x + Math.cos(a) * R, DOCK.z + Math.sin(a) * R); cap(9); }
    else if (this.st === 'launch') { /* 繼續繞，繞到東側時車頭正好朝北，直接切上跳板 */ const X = RAMP.x, a0 = Math.atan2(p.z - DOCK.z, p.x - DOCK.x), D = Math.hypot(p.x - DOCK.x, p.z - DOCK.z); if (W.open >= 1 && Math.abs(wrap(p.yaw)) < .75 && p.x > X - 3.5 && p.x < X + 5 && p.z > RAMP.z1 - 14 && p.z < DOCK.z + 16) { go(X, p.z - 8, 3); o.sprint = true; } else if (D < DOCK.r + 14 && Math.sin(p.yaw) * Math.sin(a0) + Math.cos(p.yaw) * Math.cos(a0) < -.15) { /* 反方向繞的要掉頭：往外側轉，往內會撞石環；正好在門旁邊就先騎過去再掉頭 */ if (Math.hypot(p.x - X, p.z - GATE.z) < 24) go(DOCK.x + Math.cos(a0 + .34) * (DOCK.r + 1), DOCK.z + Math.sin(a0 + .34) * (DOCK.r + 1)); else go(DOCK.x + Math.cos(a0) * (D + 20), DOCK.z + Math.sin(a0) * (D + 20)); cap(6); } else { const a = a0 - (D > DOCK.r + 9 ? .9 : .34), R = DOCK.r + 1; go(DOCK.x + Math.cos(a) * R, DOCK.z + Math.sin(a) * R); cap(8.5); } }
    else if (this.st === 'cross') { const i = Math.min(W.len, Math.round(W.s + 5 + p.speed * .5)), q = W.way[i], a = W.way[i - 2], l = Math.hypot(q[0] - a[0], q[2] - a[2]) || 1, o = W.lane(i); go(q[0] - (q[2] - a[2]) / l * o, q[2] + (q[0] - a[0]) / l * o, 2.6); cap(14); }
    else if (this.st === 'city') return this.city.auto(style, go, cap, o);
    else if (this.st === 'isle') { let b = this.ii || 0, bd = 1e9; const L = W.isle; for (let i = Math.max(0, b - 3); i < Math.min(L.length, b + 8); i++) { const d = Math.hypot(L[i][0] - p.x, L[i][1] - p.z); if (d < bd) { bd = d; b = i; } } this.ii = b;
      if (W.story && !this.city.exited && this.city.returning) {
        // 舊檔可能已經騎過門口。沿草徑回來，留出轉身空間，不能隔著井直接對準門柱。
        const c=W.city, q=c.entry(p.x,p.z), a=c.at(-3.8,2.4);
        const aim=b>GATE_I+5 ? L[Math.max(GATE_I+3,b-2)] : [a.x,a.z];
        const e=go(...aim);
        if (e>2.22) {
          // 在島緣向內迴轉，在井邊向外迴轉。
          const r=W.isleR(p.x,p.z), x=Math.cos(p.yaw)*3.2, z=Math.sin(p.yaw)*3.2;
          if (r>.86 || r<.2) o.steer=(W.isleR(p.x+x,p.z+z)<W.isleR(p.x-x,p.z-z)?1:-1)*(r>.86?1:-1);
        }
        cap(e>1 ? 2.3 : b<GATE_I+9 ? 4.1 : 6.2);
        if(b<=GATE_I+4 && q.s<-.8) this.city.returning=false;
      } else if (W.story && !this.city.exited && b >= GATE_I - 3) {
        const a = W.city.at(7), e=go(a.x, a.z); cap(e>1 ? 2.5 : 6.6);
      } else { const q = L[Math.min(L.length - 1, b + 2)]; go(q[0], q[1]); cap(8); } }
    else { o.pedal = 0; o.brake = 1; }
    return o;
  }
}
