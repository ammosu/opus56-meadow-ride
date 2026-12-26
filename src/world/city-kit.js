// 城內的尺。S 往前，L 往右，H 是離鋪面的高度。轉彎的鋪面、扶手、外牆也照同一條圓弧走。
import * as THREE from 'three';
import { Build, V, TAU } from './build.js';
import { lerp } from '../core/noise.js';
export const WHITE = [.64, .59, .48], LIGHT = [.78, .74, .65], METAL = [.096, .115, .126], DARK = [.033, .042, .05], COPPER = [.49, .235, .093], GOLD = [1, .62, .24], TILE = [.33, .34, .31];
export const K = { solid: 0, floor: 1, trim: 2, lamp: 3, window: 4, seam: 5, leaf: 6, pane: 7, cloth: 8, soil: 9, wood: 10, direction: 12, contact: 15, shaft: 16, vapour: 17, rain: 18, bloom: 19, roof: 20, skylight: 21, greenhouse: 22, pool: 23, bed: 24, floorGlass: 25, guard: 26, ink: 27, screen: 28, fog: 29, sunshade: 30, shade: 31, glow: 32, grille: 33, cargo: 34, dim: 35, brass: 36, home: 37, car: 38, ribbon: 39, glaze: 40 };
export const Y = h => V(0, h, 0);
export const tint = (c, k) => c.map(x => x*k);
export class Kit extends Build {
  constructor(c) { super(); this.c0 = c; this.walk = []; this.set(0); }
  set(s) { this.f = this.c0.at(s); return this; }
  // 大面由 strip 直接給里程。細節用附近切線，供材質內的燈光、方向與接觸影計算。
  v(p, n, col, e) {
    if (p.walk) this.walk.push(...p.walk);
    else {
      const a = this.f, x = p.x - a.x, z = p.z - a.z, ds = x * a.dx + z * a.dz;
      this.walk.push(a.s + ds, z * a.dx - x * a.dz, p.y - a.y - ds * a.sl);
    }
    return super.v(p, n, col, e);
  }
  geo() {
    const g = super.geo();
    g.setAttribute('aWalk', new THREE.Float32BufferAttribute(this.walk, 3));
    g.computeBoundingSphere(); return g;
  }
  pt(s, l = 0, h = 0) {
    const a = this.c0.at(s, l), p = V(a.x, a.y + h, a.z);
    p.walk = [s, l, h]; return p;
  }
  unit(s, l, h, ds, dl, dh, color, e = 0, tilt = 0) {
    const a = this.set(s).f, X = V(-a.dz, 0, a.dx), Z = V(-a.dx, 0, -a.dz), up = Y(1);
    if (tilt) { up.applyAxisAngle(Z, tilt); X.applyAxisAngle(Z, tilt); }
    this.box(this.pt(s, l, h), X.multiplyScalar(dl / 2), up.multiplyScalar(dh / 2), Z.multiplyScalar(ds / 2), color, e);
  }
  // 阻光底色壓在物件接觸面，可選擇跟著道路坡度或室內地板。
  contact(s,l,h,ds,dl,power=.63,flat=true) {
    const b=this.shade ??= new Kit(this.c0), a=b.set(s).f;
    const p=b.pt(s,l,h+.006), k=b.p.length/3;
    b.v(p,Y(1),[power,0,0],K.contact);
    for (let j=0;j<=12;j++) {
      const x=ds*Math.cos(j*TAU/12),z=dl*Math.sin(j*TAU/12);
      const t=p.clone().add(V(a.dx*x-a.dz*z,flat?0:x*a.sl,a.dz*x+a.dx*z));
      b.v(t,Y(1),[0,0,0],K.contact);
      if (j) b.ix.push(k,k+j,k+j+1);
    }
  }
  // 端面朝前的圓環，可只做其中幾塊。從上方往兩側算角度。
  rim(s, l, h, r, thick, depth, left, right, color, e = 0, steps = 24) {
    const a = this.set(s).f, z = V(-a.dx,0,-a.dz), o = this.pt(s,l,h);
    const d = depth/2, w = thick/2, t = Math.min(.06,w*.46,d*.46);
    this.sweep([[-w,-d+t],[-w+t,-d],[w-t,-d],[w,-d+t],[w,d-t],[w-t,d],[-w+t,d],[-w,d-t]], u => {
      const p = lerp(left,right,u), X = V(-a.dz*Math.sin(p),Math.cos(p),a.dx*Math.sin(p));
      return { o:o.clone().addScaledVector(X,r), X, Y:z };
    }, steps,color,e);
  }
  bar(a,b,r,color,e=K.trim,m=7) {
    this.set((a[0]+b[0])*.5);
    this.tube([this.pt(...a),this.pt(...b)],r,color,e,m);
  }
  cable(points,r,c,e=K.trim,m=7) {
    this.set(points[Math.floor(points.length/2)][0]);
    this.tube(points.map(v=>this.pt(...v)),r,c,e,m);
  }
  // 兩道相交的山脊，村子木箱和城裡的退貨箱都烙了這個記號。
  mark(s,l,h,r,color,e=0) {
    for (const k of [-1,1]) for (const j of [-1,1]) this.bar([s,l+(k*.37+j*.59)*r,h-.32*r],[s,l+k*.37*r,h+.37*r],.071*r,color,e,8);
  }
  face(a, b, d, f, color, e = 0) {
    const n = b.clone().sub(a).cross(d.clone().sub(a)).normalize();
    const k = this.v(a, n, color, e);
    for (const p of [b, d, f]) this.v(p, n, color, e);
    this.ix.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  strip(s0, s1, profile, col, e = 0, n = Math.ceil((s1 - s0) / 1.25)) {
    let prev;
    for (let i = 0; i <= n; i++) {
      const s = lerp(s0, s1, i / n), pr = typeof profile === 'function' ? profile(s, i / n) : profile;
      const row = pr.map(([l, h]) => this.pt(s, l, h));
      if (prev) for (let k = 1; k < row.length; k++) this.face(prev[k - 1], prev[k], row[k], row[k - 1], col, e);
      prev = row;
    }
  }
  pipe(s0, s1, l, h, r, col, e = K.trim, n = 8) {
    const pr = Array.from({ length: n + 1 }, (_, i) => [l + r * Math.cos(TAU * i / n), h + r * Math.sin(TAU * i / n)]);
    this.strip(s0, s1, pr, col, e);
  }
}
