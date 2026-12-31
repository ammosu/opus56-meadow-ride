// 騎過會變成路：把每一趟的車轍存成折線，蓋成一張 0.5 公尺的格網。物理（coverAt）與著色器（cover）讀同一張。
// 格子裡存「等於騎過幾次」×32；越久以前的趟數分量越輕，沒再騎就慢慢長回來。
import { mountainEast } from './mountain.js';
import { smooth } from '../core/noise.js';
export const WS = .5, KEEP = .88, MAX = 24; const Q = 4;
export const wearOf = s => 1 - Math.exp(-.5 * s); // 騎一次 .39、三次 .75、五次 .90
export class Worn {
  constructor(trk) { this.x0 = trk.x0; this.z0 = trk.z0; this.w = Math.ceil(trk.w * trk.S / WS); this.h = Math.ceil(trk.h * trk.S / WS); this.a = new Uint8Array(this.w * this.h); this.b = new Uint8Array(this.w * this.h); /* b 是以前騎過的（物理用）：這一趟剛壓的不算，不然第一次騎就等於騎熟的線 */ this.rides = []; this.live = new Map(); this.cur = []; this.last = null; this.box = null; this.full = true; }
  seg(x0, z0, x1, z1, live, k) { const R = .85, u0 = Math.max(1, Math.floor((Math.min(x0, x1) - R - this.x0) / WS)), u1 = Math.min(this.w - 2, Math.ceil((Math.max(x0, x1) + R - this.x0) / WS)), v0 = Math.max(1, Math.floor((Math.min(z0, z1) - R - this.z0) / WS)), v1 = Math.min(this.h - 2, Math.ceil((Math.max(z0, z1) + R - this.z0) / WS)); if (u0 > u1 || v0 > v1) return; const ex = x1 - x0, ez = z1 - z0, L = ex * ex + ez * ez || 1e-6;
    for (let v = v0; v <= v1; v++) for (let u = u0; u <= u1; u++) { const x = this.x0 + (u + .5) * WS, z = this.z0 + (v + .5) * WS, t = Math.max(0, Math.min(1, ((x - x0) * ex + (z - z0) * ez) / L)), m = 1 - smooth(.20, .80, Math.hypot(x - x0 - ex * t, z - z0 - ez * t)); if (m < .02) continue; const c = v * this.w + u, o = live.get(c) || 0; if (m <= o) continue; live.set(c, m); this.a[c] = Math.min(255, this.a[c] + Math.round(m * 32 * k) - Math.round(o * 32 * k)); }
    const b = this.box ??= [1e9, 1e9, -1, -1]; b[0] = Math.min(b[0], u0); b[1] = Math.min(b[1], v0); b[2] = Math.max(b[2], u1); b[3] = Math.max(b[3], v1); }
  // 騎乘中：每移動 0.6 公尺蓋一段；瞬移（重生）就另起一條
  add(x, z) { const l = this.last; if (!l || Math.hypot(x - l[0], z - l[1]) > 5) { this.cur.push([[x, z]]); this.last = [x, z]; this.kp = [x, z]; return; } if (Math.hypot(x - l[0], z - l[1]) < .6) return; this.seg(l[0], l[1], x, z, this.live, 1); this.last = [x, z]; if (Math.hypot(x - this.kp[0], z - this.kp[1]) > 1.6) { this.cur[this.cur.length - 1].push([x, z]); this.kp = [x, z]; } }
  // 一趟結束：收進紀錄，整張重算（舊的淡一點）
  end() { const R = this.cur.filter(p => p.length > 3); if (R.length) this.rides.push(R); if (this.rides.length > MAX) this.rides.splice(0, this.rides.length - MAX); this.cur = []; this.live.clear(); this.last = null; this.build(); }
  build() { this.a.fill(0); const n = this.rides.length; this.rides.forEach((R, i) => { const m = new Map(), k = KEEP ** (n - 1 - i); for (const p of R) for (let j = 1; j < p.length; j++) this.seg(p[j - 1][0], p[j - 1][1], p[j][0], p[j][1], m, k); }); this.b.set(this.a); this.full = true; }
  clear() { this.rides = []; this.cur = []; this.live.clear(); this.last = null; this.build(); }
  sum(x, z) { const u = (x - this.x0) / WS - .5, v = (z - this.z0) / WS - .5, i = Math.floor(u), j = Math.floor(v); if (i < 0 || j < 0 || i > this.w - 2 || j > this.h - 2) return 0; const f = u - i, g = v - j, k = j * this.w + i, a = this.b, w = this.w; return ((a[k] * (1 - f) + a[k + 1] * f) * (1 - g) + (a[k + w] * (1 - f) + a[k + w + 1] * f) * g) / 32; }
  at(x, z) { const s = this.sum(x, z); return s ? wearOf(s) : 0; }
  // 存檔：起點用 0.25 公尺的整數，之後每點差值一個位元組，一趟約 3 KB
  static pack(R) { return R.map(p => { const o = [Math.round(p[0][0] * Q), Math.round(p[0][1] * Q)], b = []; let [x, z] = o; for (const q of p.slice(1)) { const dx = Math.max(-127, Math.min(127, Math.round(q[0] * Q) - x)), dz = Math.max(-127, Math.min(127, Math.round(q[1] * Q) - z)); x += dx; z += dz; b.push(dx + 128, dz + 128); } return [...o, btoa(String.fromCharCode(...b))]; }); }
  static unpack(R) {
    const line=[];
    if (!Array.isArray(R)) return line;
    for (const a of R) {
      if (!Array.isArray(a) || a.length!==3) continue;
      let [x,z,s]=a;
      // 起點是整數，不能讓相加變成字串串接。只有損壞的這一段捨棄，保留其餘路線。
      if (!Number.isSafeInteger(x) || !Number.isSafeInteger(z) || typeof s!=='string') continue;
      let b; try { b=atob(s); } catch { continue; }
      if(b.length%2)continue;
      const p=[[x/Q,z/Q]];
      for (let i=0;i<b.length;i+=2) {
        x+=b.charCodeAt(i)-128; z+=b.charCodeAt(i+1)-128;
        p.push([x/Q,z/Q]);
      }
      line.push(p);
    }
    return line;
  }
  // part：連騎到一半的這一趟也存進去，重開才不會少掉
  save(part) {
    const c = part ? this.cur.filter(p => p.length > 3) : [];
    return { mountain: 1, rides: (c.length ? [...this.rides, c] : this.rides).slice(-MAX).map(Worn.pack) };
  }
  load(o) {
    // 舊版直接存折線陣列，與舊騎車位置一起遷移。重存後不再移動。
    const legacy = Array.isArray(o), rides = legacy ? o : o?.mountain === 1 && o.rides;
    try {
      this.rides = Array.isArray(rides) ? rides.slice(-MAX).map(Worn.unpack).filter(a => a.length) : [];
      if (legacy) for (const ride of this.rides) for (const line of ride)
        for (const p of line) p[0] = mountainEast(p[0], p[1]);
    } catch { this.rides = []; }
    this.build();
  }
}
