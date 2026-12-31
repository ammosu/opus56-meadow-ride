import { tr } from '../locale.js';
// 井邊到南口。s 是沿路往前的水平公尺數，lat 是往右的公尺數。
// 用相切的直線、圓弧，不拿 xz 查全圖最近點。井裡同一個 xz 有好幾層住家。
import { clamp, smooth } from '../core/noise.js';
const PI = Math.PI, TAU = PI * 2;
export const ROAD = 3.18; // 兩側扶手內緣到路中央
// 玻璃燈罩裝在八個固定座上。破損位置錯開，不會從中間整段黑掉。
export const litShades = (q = 1) => Math.round(clamp(Number.isFinite(q) ? q : 1,0,1)*8);
export const GATE_I = 89, EXIT_I = 166;
export class CityRoute {
  constructor(W, well) {
    const [x0, z0] = W.isle[GATE_I], R = this.r = 17.2, X = x0 - well.x, Z = z0 - well.z;
    const tangent = this.tangent = Math.sqrt(X * X + Z * Z - R * R);
    let x = x0, z = z0, yaw = Math.atan2(Z, X) - Math.atan2(tangent, R), s = 0;
    const parts = this.parts = [];
    // yaw 0 朝北，正的半徑往右轉
    const add = (len, r = 0) => {
      const a = { x, z, s, yaw, r, end: s + len, dx: Math.sin(yaw), dz: -Math.cos(yaw) };
      parts.push(a); s += len;
      if (r) { a.cx = x - a.dz * r; a.cz = z + a.dx * r; yaw += len / r; x = a.cx - r * Math.cos(yaw); z = a.cz - r * Math.sin(yaw); }
      else { x += a.dx * len; z += a.dz * len; }
    };
    this.gate = 7.5;
    add(tangent); add(R * (yaw + PI / 2 + 3 * TAU), -R);
    this.turn = s; this.hall = s + 21;
    add(x + 762); this.garden = s - 28;
    this.lampPitch = (this.garden - this.hall + 9) / 8;
    this.shades = Array.from({length:8}, (_,i) => ({
      i, s:this.hall-9+(i+.5)*this.lampPitch, l:i%2?3.72:-3.72, h:[3.06,2.93,3.28][i%3], rank:i*5%8
    }));
    add(38 * PI, -38); add(-666 - x); add(27 * PI / 2, 27);
    this.south = s; this.chime = s + 48; add(-190 - z); add(36 * PI / 2, 36);
    this.deck = s; add(x + 723); this.desk = s - 18;
    add(16 * PI / 2, -16); add(-122 - z);
    this.len = s; this.top = W.isleH(x, z) + .055;
    this.y0 = W.isleH(x0, z0) + .045;
    // 南口正對南方，台面從終點前 8 公尺到終點後 6 公尺。
    this.port = { x, z:z-1, w:3.88, d:7 };
    // 沿草徑放在彎外，旗尾和升降機的銅片都朝崖頂。
    this.posts = [[168,-4.61],[168,3.85],[170,3.96],[172,3.86]].map(([i,lat])=>{
      const [u,v]=W.isle[i], a=W.isle[i-1], b=W.isle[i+1];
      const angle=Math.atan2(b[0]-a[0],b[1]-a[1]);
      const X=u-lat*Math.cos(angle),Z=v+lat*Math.sin(angle);
      return {x:X,z:Z,s:s+Z-z,lat:x-X,angle};
    });
    // 溫室採光井。離草徑、溪槽和岩樑都有一段距離。
    this.lights = [502,566,635,771].map(s => {
      const a=this.at(s); let top=-Infinity;
      for(let i=0;i<24;i++) top=Math.max(top,W.isleH(a.x+8*Math.cos(i*TAU/24), a.z+8*Math.sin(i*TAU/24)));
      return { ...a, top: top+.68, r:7.65 };
    });
    this.bottom = this.level(s).y; this.rise = this.top - this.bottom;
    this.reset();
  }
  reset() { this.s = this.dy = this.door = 0; }
  // 緩和坡頂與坡腳，避免輪子跨段時跳一下。內圈較短，所以以內圈算坡度上限。
  level(s) {
    const a = 4, b = 16, c = this.deck - 50, d = this.deck - 9, g = .077;
    if (s < a) return { y: this.y0, sl: 0 };
    if (s < b) return { y: this.y0 - g * (s - a) ** 2 / (2 * (b - a)), sl: -g * (s - a) / (b - a) };
    const h = this.y0 + g * (a + b) / 2;
    if (s < c) return { y: h - g * s, sl: -g };
    if (s < d) return { y: h - g * (s - (s - c) ** 2 / (2 * (d - c))), sl: -g * (d - s) / (d - c) };
    return { y: h - g * (c + d) / 2, sl: 0 };
  }
  // 產生網格、擺鏡頭、物理查詢共用一個座標系。升降台由呼叫端加上 dy。
  at(s, lat = 0) {
    const a = this.parts.find(a => s < a.end) || this.parts.at(-1), u = s - a.s;
    const yaw = a.r ? a.yaw + u / a.r : a.yaw, dx = Math.sin(yaw), dz = -Math.cos(yaw);
    const x = a.r ? a.cx + (a.r - lat) * dz : a.x + a.dx * u - a.dz * lat;
    const z = a.r ? a.cz - (a.r - lat) * dx : a.z + a.dz * u + a.dx * lat;
    const h = this.level(s);
    return { s, lat, x, z, y: h.y, dx, dz, yaw: Math.atan2(dx, -dz), sl: a.r ? h.sl * a.r / (a.r - lat) : h.sl, r: a.r };
  }
  near(x, z, from = this.s) {
    let best = Infinity, i = from;
    for (const a of this.parts) {
      if (a.s > from + 18) break;
      if (a.end < from - 18) continue;
      let u;
      if (!a.r) u = (x - a.x) * a.dx + (z - a.z) * a.dz;
      else {
        const sign = Math.sign(a.r), b = Math.atan2((a.cz - z) * sign, (a.cx - x) * sign) - a.yaw;
        u = (b + TAU * Math.round(((from - a.s) / a.r - b) / TAU)) * a.r;
      }
      const s = clamp(a.s + u, a.s ? a.s : -12, a.end === this.len ? a.end + 12 : a.end);
      const q = this.at(s), d = (q.x - x) ** 2 + (q.z - z) ** 2;
      if (d < best) { best = d; i = s; }
    }
    const q = this.at(i), lat = q.lat = (x - q.x) * -q.dz + (z - q.z) * q.dx;
    if (q.r) q.sl *= q.r / (q.r - clamp(lat, -12, 12));
    if (i > this.len - 9) q.y += this.dy;
    return q;
  }
  entry(x, z) {
    const a = this.parts[0], X = x - a.x, Z = z - a.z;
    return { s: X * a.dx + Z * a.dz, lat: -X * a.dz + Z * a.dx };
  }
  portDist(x,z) {
    const a=this.port;
    return Math.max(Math.abs(x-a.x)-a.w,Math.abs(z-a.z)-a.d);
  }
  // 跨過井欄的平橋，草徑貼著右側繞開。自由騎尚未切換樓層時也要托住車輪。
  bridge(x,z,y) {
    const d=this.portDist(x,z);
    if(d<1.52)return this.top+(y-this.top)*smooth(.32,1.52,d);
    const q = this.entry(x,z);
    if (q.s < -.8 || q.s > 11 || Math.abs(q.lat) > 4.35) return y;
    const k = smooth(-.8,.6,q.s) * smooth(4.35,3.13,Math.abs(q.lat));
    return y + k * (this.level(q.s).y - y);
  }
  jambs(o) {
    for(const a of this.posts)o.push({x:a.x,z:a.z,r:.147,h:1.4,kind:'rock',why:tr("撞路標")});
    for(const k of [-1,1]) for(const t of [-6.98,-5.97]){
      const a=this.at(this.len+t,k*4.82);
      o.push({x:a.x,z:a.z,r:.91,h:9,kind:'rock',why:tr("撞升降架")});
    }
    for(const a of this.lights) o.push({x:a.x,z:a.z,r:a.r+.64,h:3.6,kind:'rock',why:tr("撞到天窗")});
    for (const side of [-1,1]) for (let i = 0; i < 4; i++) {
      const a = this.at(this.gate + .72, side * (4.18 + i * .83));
      o.push({ x:a.x, z:a.z, r:.84, h:11, kind:'rock', why:tr("撞門柱") });
    }
  }
  stage(s = this.s) {
    return s < 17 ? 'gate' : s < this.hall ? 'well' : s < this.garden ? 'hall' : s < this.south + 30 ? 'garden' : s < this.deck - 8 ? 'gallery' : s < this.desk + 18 ? 'deck' : 'exit';
  }
  cover(x, z, o) {
    const q = this.near(x, z), k = 1 - smooth(2, 12, q.s);
    o.pathDist = 1.5 * k; o.grass = .4 * k; o.moist = .34;
    o.flower = o.loose = o.worn = 0;
    o.wet = .12 * smooth(this.garden, this.garden + 18, q.s) * smooth(this.south + 24, this.south, q.s);
    o.material = k > .5 ? 'grass' : this.stage(q.s) === 'deck' ? 'glass' : 'tile';
    return o;
  }
  // 以最近的法線接到 BikePhysics 的圓柱碰撞。連續欄杆沒有一顆顆圓柱之間的齒縫。
  obstacles(x, z, r, cb, p) {
    const q = this.near(x, z), side = Math.sign(q.lat) || 1;
    let d = ROAD - Math.abs(q.lat);
    // 斜著靠上去時先碰到的是前後輪，壓彎時先碰到的是手把。車倒下就用車架的實際投影。
    if (p && d < 1.55) {
      const f = Math.sin(p.yaw - q.yaw) * side, u = Math.cos(p.yaw - q.yaw) * side;
      let reach = Math.max(.95 * Math.abs(f), f * .42 + Math.abs(u) * .41 + u * Math.sin(p.lean) * 1.1, .39);
      if (p.crash) {
        const b = p.bikePts(p.crashT);
        for (let i = 0; i < b.length; i += 3) reach = Math.max(reach, side * ((b[i + 2] - z) * q.dx - (b[i] - x) * q.dz));
      }
      d -= reach + .085 - r; // 胎寬、彎道內外差及下一步的旋轉
    }
    if (d < r) cb({ x: x - q.dz * (2 + d) * side, z: z + q.dx * (2 + d) * side, r: 2, h: 4, kind: 'rock', why: tr("撞欄杆") });
    if (q.s < r) cb({ x: x - q.dx * (1 + q.s), z: z - q.dz * (1 + q.s), r: 1, h: 4, kind: 'rock', why: tr("撞門") });
    if (q.s > this.len + 3 - r) cb({ x: x + q.dx * (4 + this.len - q.s), z: z + q.dz * (4 + this.len - q.s), r: 1, h: 4, kind: 'rock', why: tr("撞門") });
  }
  railPoint(P, i, r, hit) {
    const q = this.near(P[i], P[i + 2]), d = Math.abs(q.lat) + r - ROAD;
    if (d <= 0) return;
    const a = Math.sign(q.lat), x = q.dz * a, z = -q.dx * a;
    P[i] += x * d; P[i + 2] += z * d; hit(x, 0, z);
  }
  track(p) {
    const q = this.near(p.x, p.z);
    this.s = clamp(q.s, 0, this.len);
    return null; // 一般重力，升降台只改變支撐面的高度
  }
}
