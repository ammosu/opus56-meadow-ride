// 硬表面小工具：盒、管、沿路徑掃掠的斷面、旋轉體。每個面自己算法線，轉角才是硬的。
// 屬性 aE 是動畫與發光的代碼，意思寫在 skyprops.js 的著色器裡。
import * as THREE from 'three'; export const V = (x, y, z) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2;
export const RECT = [[-1, -.72], [-.72, -1], [.72, -1], [1, -.72], [1, .72], [.72, 1], [-.72, 1], [-1, .72]];
export class Build {
  constructor() { this.p = []; this.n = []; this.c = []; this.e = []; this.ix = []; }
  v(q, n, col, e) { this.p.push(q.x, q.y, q.z); this.n.push(n.x, n.y, n.z); this.c.push(...col); this.e.push(e); return this.p.length / 3 - 1; }
  box(o, X, Y, Z, col, e = 0) { for (const [i, s] of [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]]) { const A = [X, Y, Z], a = A[i].clone().multiplyScalar(s), b = A[(i + 1) % 3], c = A[(i + 2) % 3], n = a.clone().normalize(), k = this.p.length / 3; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) this.v(o.clone().add(a).addScaledVector(b, u).addScaledVector(c, v), n, col, e); s > 0 ? this.ix.push(k, k + 1, k + 2, k, k + 2, k + 3) : this.ix.push(k, k + 2, k + 1, k, k + 3, k + 2); } }
  tube(P, r, col, e = 0, m = 8) { let pv = null; P.forEach((q, i) => { const d = (P[Math.min(P.length - 1, i + 1)]).clone().sub(P[Math.max(0, i - 1)]).normalize(), a = Math.abs(d.y) > .9 ? V(1, 0, 0) : V(0, 1, 0), x = a.cross(d).normalize(), y = d.clone().cross(x), R = typeof r === 'function' ? r(i / (P.length - 1)) : r, k = this.p.length / 3; for (let j = 0; j <= m; j++) { const t = j / m * TAU, n = x.clone().multiplyScalar(Math.cos(t)).addScaledVector(y, Math.sin(t)); this.v(q.clone().addScaledVector(n, R), n, col, e); } if (pv !== null) for (let j = 0; j < m; j++) this.ix.push(pv + j, pv + j + 1, k + j, pv + j + 1, k + j + 1, k + j); pv = k; }); }
  // 斷面 prof（封閉多邊形 [x,y]）沿 F(t) → {o,X,Y} 掃過去；open 表示不封兩端
  sweep(prof, F, n, col, e = 0, open = false) {
    const R = [], m = prof.length; for (let i = 0; i <= n; i++) { const f = F(i / n); R.push(prof.map(([x, y]) => f.o.clone().addScaledVector(f.X, x).addScaledVector(f.Y, y))); }
    for (let k = 0; k < m; k++) { const k1 = (k + 1) % m; let pv = -1; for (let i = 0; i <= n; i++) { const a = R[i][k], b = R[i][k1], t = R[Math.min(n, i + 1)][k].clone().sub(R[Math.max(0, i - 1)][k]), nn = b.clone().sub(a).cross(t).normalize(), q = this.v(a, nn, col, e); this.v(b, nn, col, e); if (pv >= 0) this.ix.push(pv, pv + 1, q, pv + 1, q + 1, q); pv = q; } }
    if (!open) for (const i of [0, n]) { const c = R[i].reduce((s, q) => s.add(q), V(0, 0, 0)).multiplyScalar(1 / m), nn = R[i][1].clone().sub(R[i][0]).cross(R[i][2].clone().sub(R[i][0])).normalize(), k = this.v(c, nn, col, e); for (const q of R[i]) this.v(q, nn, col, e); for (let j = 0; j < m; j++) this.ix.push(k, k + 1 + j, k + 1 + (j + 1) % m); }
  }
  // 沿折線的方樑：side 是寬的方向，w、d 是半寬與半厚（可隨 t 變）
  beam(P, side, w, d, col, e = 0, n = 10) { const C = new THREE.CatmullRomCurve3(P), g = (f, t) => typeof f === 'function' ? f(t) : f; this.sweep(RECT, t => { const o = C.getPoint(t), T = C.getTangent(t); return { o, X: side.clone().multiplyScalar(g(w, t)), Y: T.cross(side).normalize().multiplyScalar(g(d, t)) }; }, n, col, e); }
  // 繞 y 軸的旋轉體，prof 是 [r,y] 折線
  lathe(C, prof, col, e = 0, m = 32) { for (let k = 0; k < prof.length - 1; k++) { const [r0, y0] = prof[k], [r1, y1] = prof[k + 1], l = Math.hypot(r1 - r0, y1 - y0) || 1, nr = (y1 - y0) / l, ny = -(r1 - r0) / l; let pv = -1; for (let j = 0; j <= m; j++) { const a = j / m * TAU, c = Math.cos(a), s = Math.sin(a), nn = V(c * nr, ny, s * nr), q = this.v(V(C.x + c * r0, C.y + y0, C.z + s * r0), nn, col, e); this.v(V(C.x + c * r1, C.y + y1, C.z + s * r1), nn, col, e); if (pv >= 0) this.ix.push(pv, pv + 1, q, pv + 1, q + 1, q); pv = q; } } }
  // 圓環的一段：斷面的 x 朝外
  arc(C, r, a0, a1, prof, col, e = 0, n = 6) { this.sweep(prof, t => { const a = a0 + (a1 - a0) * t, X = V(Math.cos(a), 0, Math.sin(a)); return { o: C.clone().addScaledVector(X, r), X, Y: V(0, 1, 0) }; }, n, col, e); }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('aCol', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('aE', new THREE.Float32BufferAttribute(this.e, 1)); g.setIndex(this.ix); return g; }
}
