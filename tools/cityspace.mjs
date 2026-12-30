// 用整座井與城的三角形量淨高、淨寬。每 25 公分切一次垂直於道路的剖面，直牆與細吊索也會切到。
// 純 Node，不必開 WebGL。天井的桿件也要量，免得物理騎得過去、畫面卻穿過車手。
import * as THREE from 'three';
import assert from 'node:assert/strict';
import { nodeTerrain } from './node-terrain.mjs';
import { citySky } from './city-sky.mjs';
import { SkyWorld } from '../src/world/skyway.js';
import { Islands } from '../src/world/islands.js';
import { buildHeart } from '../src/world/heart.js';
import { CityWorld } from '../src/world/city-world.js';
const W = new SkyWorld(nodeTerrain()), c = W.city, g = { W3: W, scene: new THREE.Scene(), sky3: citySky() };
const C = new CityWorld(g); C.prepare(true);
const f = c.parts[0]; for (const [k, o] of C.doors) o.position.set(-f.dz * k * 3.35, 0, f.dx * k * 3.35);
const bins = new Map(), key = (x, z) => x * 5000 + z;
let total = 0, count = 0, width = Infinity, height = Infinity, top, closest;
function mesh(m, id, a, b) {
  if (!m.geometry || m.userData.nonBlocking) return;
  m.updateWorldMatrix(true, false);
  const G = m.geometry, P = G.attributes.position, I = G.index, n = I ? I.count : P.count;
  const v = new THREE.Vector3(), cache = new Array(P.count);
  function pos(i) {
    const j = I ? I.getX(i) : i;
    if (cache[j]) return cache[j];
    v.fromBufferAttribute(P, j).applyMatrix4(m.matrixWorld);
    return cache[j] = [v.x, v.y, v.z];
  }
  for (let i = 0; i < n; i += 3) {
    const A = pos(i), B = pos(i + 1), D = pos(i + 2);
    const y = Math.min(A[1], B[1], D[1]), y1 = Math.max(A[1], B[1], D[1]);
    if (y > c.y0 + 12 || y1 < c.bottom) continue;
    if (id==='船殼' && (Math.max(A[2],B[2],D[2]) < -240 || Math.max(A[0],B[0],D[0]) < -750 ||
        Math.min(A[0],B[0],D[0])>-604 || y>c.bottom+15))continue;
    const t = { A, B, D, id, y, y1, i, a, b };
    for (let x = Math.floor(Math.min(A[0], B[0], D[0]) / 8); x <= Math.floor(Math.max(A[0], B[0], D[0]) / 8); x++)
      for (let z = Math.floor(Math.min(A[2], B[2], D[2]) / 8); z <= Math.floor(Math.max(A[2], B[2], D[2]) / 8); z++) {
        const k = key(x, z); if (!bins.has(k)) bins.set(k, []); bins.get(k).push(t);
      }
    total++;
  }
}
mesh(new THREE.Mesh(buildHeart(W).geo), 'heart', 0, c.hall + 20);
const hull=new Islands().items.find(o=>o.I.moored);
mesh(hull.G.children[0],'船殼',c.deck-75,c.desk+52);
for (const [i, { m, l, r }] of C.chunks.entries()) {
  m.traverse(q => mesh(q, m.name || 'chunk' + i, l - 90, r + 90));
}
const errors = new Map(), port = c.at(c.turn);
const clip = (a, b, x, y, lo, hi) => {
  if (a > b) return clip(b, a, y, x, lo, hi);
  if (b < lo || a > hi) return null;
  const f = (y - x) / (b - a || .0001);
  return [a < lo ? x + f * (lo - a) : x, b > hi ? x + f * (hi - a) : y];
};
for (let s = .1; s < c.len; s += .25) {
  const q = c.at(s), used = new Set();
  let left = 5, right = 5, h = 12;
  const axial = v => (v[0] - q.x) * q.dx + (v[2] - q.z) * q.dz;
  const lateral = v => (v[2] - q.z) * q.dx - (v[0] - q.x) * q.dz;
  const at = (A, B, x, y) => {
    const u = x / (x - y || .000001);
    return [lateral(A) * (1 - u) + lateral(B) * u, A[1] * (1 - u) + B[1] * u - q.y];
  };
  for (let i = Math.floor((q.x-4)/8); i <= Math.floor((q.x+4)/8); i++) for (let k = Math.floor((q.z-4)/8); k <= Math.floor((q.z+4)/8); k++) {
    for (const t of bins.get(key(i,k)) || []) {
      if (s < t.a || s > t.b || t.y1 < q.y + .12 || t.y > q.y + 12 || used.has(t)) continue;
      used.add(t);
      const { A, B, D } = t, x = axial(A), y = axial(B), z = axial(D);
      if (x < 0 && y < 0 && z < 0 || x > 0 && y > 0 && z > 0) continue;
      const hits = [];
      if (x * y <= 0) hits.push(at(A,B,x,y));
      if (x * z <= 0) hits.push(at(A,D,x,z));
      if (y * z <= 0) hits.push(at(B,D,y,z));
      const [[l0,h0], [l1,h1]] = hits;
      const side = clip(h0, h1, l0, l1, .12, 4.5), roof = clip(l0, l1, h0, h1, -2, 2);
      if (t.id === 'heart') {
        // skyprops 的井壁開口
        const x = q.x - port.x, z = Math.abs(q.z-port.z), y = q.y - port.y + port.sl*x;
        if (x < -4 && x > -36 && z < .01 && y > -.37 && y + 4.5 < 6.24) {
          // 只略過剖面在實際開口內的點，保留拱肩及上方舊結構的高度下限。
          h = Math.min(h, 6.24 - y); continue;
        }
      }
      if (side) {
        if (side[0] * side[1] <= 0) left = right = 0;
        else if (side[0] < 0) left = Math.min(left, -side[0], -side[1]);
        else right = Math.min(right, ...side);
      }
      if (roof && Math.max(...roof) > .12) h = Math.min(h, Math.max(.12, Math.min(...roof)));
      if (side && (Math.min(Math.abs(side[0]), Math.abs(side[1])) < 2 || side[0] * side[1] <= 0)) {
        const id = t.id + '/' + Math.floor(s / 4);
        if (!errors.has(id)) errors.set(id, [s, t.id, t.i, ...side, h0, h1, ...A].map(n => typeof n === 'string' ? n : +n.toFixed(2)));
      }
    }
  }
  count++;
  if (left + right < width) { width = left + right; closest = s; }
  if (h < height) { height = h; top = s; }
}
console.log('靜態幾何', total, '三角形，剖面', count, '最小淨高', height.toFixed(3), '@', top.toFixed(1), '最小淨寬', width.toFixed(3), '@', closest.toFixed(1));
if (errors.size) console.log('干涉（里程、物件、索引、左右、頂底、座標）', errors.size, '\n' + [...errors.values()].slice(0, 30).map(e => e.join(' ')).join('\n'));
assert(total > 1000 && count > 3000 && !errors.size && height >= 4.5 && width >= 4);
