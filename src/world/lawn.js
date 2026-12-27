// 島上那塊小草地：周圍是天上人自己的淺色鋪面，中間才是用買來的土鋪成的草。玩家送來的東西都用在這裡——
// 燈罩掛成燈、麻袋靠在邊上、種子發了芽、車鈴裝在一輛照想像做的單車上。不解釋，只擺著。座標：x 沿著屋子、z 朝向路
import { porch } from './lawn-porch.js';
import { HOUSE } from './lawn-plan.js';
import { lawnWindow } from './lawn-window.js';
import * as THREE from 'three'; import { U, worldMat } from '../render/glsl.js'; import { Builder, V, solidMat } from '../bike/mesh.js'; import { rng, lerp, smooth } from '../core/noise.js';
const A = 5.0, B = 3.9, TAU = Math.PI * 2, Q = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z)), at = (a, d) => [(A + d) * Math.cos(a), (B + d) * Math.sin(a)];

// 覆蓋圖那一格 2 公尺，只管大塊：鋪面上不長草、草地上是短草、靠路這側的草矮一點
export function lawnMow(x, z, a, q, lerp1) {
  const e = Math.hypot(x / A, z / B), pl = 1 - smooth(9.6, 11.6, Math.hypot(x, z * 1.12)), k = 1 - smooth(.98, 1.30, e), w = 1 - smooth(.72, 1.05, Math.hypot((x + 9) / 25, (z - 5) / 11));
  if (Math.abs(x-HOUSE.x)<6.6 && z< -6 && z> -13.6) { a[q+2]=0; a[q+3]=0; }
  a[q + 2] = lerp1(a[q + 2], Math.min(a[q + 2], 40), w); a[q + 2] = lerp1(a[q + 2], 0, pl); a[q + 3] = lerp1(a[q + 3], 0, Math.max(pl, k)); a[q + 2] = lerp1(a[q + 2], 27, k); a[q + 1] = lerp1(a[q + 1], 118, Math.max(k, pl)); a[q] = lerp1(a[q], 255, Math.max(pl, k));
}
export function buildLawn({ o, add, lift, sack, LIT, VS, uReturn }) {
  const lampFields = Array.from({length:8}, () => new THREE.Vector4(0,0,0,0));
  const stone = solidMat({ deco: -3, lampFields }), plain = solidMat({ lampFields }), R = rng(77);
  const out = { lamps: [], lampFields };
  // ---- 一圈圈繞著草地的鋪面：越往外缺得越多，草從縫裡回來 ----
  { const p = [], n = [], c = [], m = [], ix = [], col = new THREE.Color(); const tri = (P, N, C) => { const k = p.length / 3; for (const q of P) { p.push(...q); n.push(...N); c.push(C.r, C.g, C.b); m.push(.62, 0); } ix.push(k, k + 1, k + 2, k, k + 2, k + 3); };
    const rings = [[.42, 1.62], [1.68, 2.95], [3.01, 4.30], [4.36, 5.60]]; rings.forEach(([d0, d1], r) => { const N = Math.round(TAU * (A + B) / 2 * (1 + (d0 + d1) / 2 / 4.4) / 1.75); for (let i = 0; i < N; i++) { const g = .022 / (4.4 + d0), a0 = (i + (r % 2) * .5) / N * TAU + g, a1 = (i + 1 + (r % 2) * .5) / N * TAU - g; if (R() < [0, 0, .04, .30][r]) continue; const t = (R() - .5) * .022, X = [at(a0, d0), at(a1, d0), at(a1, d1), at(a0, d1)]; if (X.some(q => q[1] < HOUSE.z + 2.35)) continue; const T = X.map(([x, z], j) => [x, lift(x, z) + .075 + t * (j < 2 ? 1 : -1), z]); col.setHex(0xb9b5a8).multiplyScalar(.80 + .26 * R()); const e1 = V(T[1][0] - T[0][0], T[1][1] - T[0][1], T[1][2] - T[0][2]), e2 = V(T[3][0] - T[0][0], T[3][1] - T[0][1], T[3][2] - T[0][2]), nn = e2.cross(e1).normalize(); if (nn.y < 0) nn.negate(); tri(T, nn.toArray(), col); for (let j = 0; j < 4; j++) { const a = T[j], b = T[(j + 1) % 4], cx = (T[0][0] + T[2][0]) / 2, cz = (T[0][2] + T[2][2]) / 2, s = V(b[2] - a[2], 0, a[0] - b[0]).normalize(); if (s.x * ((a[0] + b[0]) / 2 - cx) + s.z * ((a[2] + b[2]) / 2 - cz) < 0) s.negate(); tri([a, b, [b[0], b[1] - .30, b[2]], [a[0], a[1] - .30, a[2]]], s.toArray(), col); } } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('aM', new THREE.Float32BufferAttribute(m, 2)); g.setIndex(ix); add(g, o, solidMat({ deco: -3, side: THREE.DoubleSide, lampFields })); }
  // ---- 石邊、一圈深色的土、土裡的芽 ----
  { const b = new Builder(), N = 40; for (let i = 0; i < N; i++) { const a = (i + .5) / N * TAU, [x, z] = at(a, .20), l = TAU * 4.7 / N; b.rbox(V(x, lift(x, z) + .10, z), V(l * (.90 + .08 * R()), .36, .24), .045, { color: R() < .5 ? 0xa39e8f : 0x8c887b, rough: .90 }, Q((R() - .5) * .05, -Math.atan2(Math.cos(a) * B, -Math.sin(a) * A), (R() - .5) * .06)); } add(b.build(), o, stone); }
  { const b = new Builder(), soil = { color: 0x33241a, rough: 1 }, strip = (f, w, y, seg) => { const p = [], ix = []; for (let i = 0; i <= seg; i++) { const a = i / seg * TAU, [cx, cz] = f(a), [ax, az] = f(a + .01), dx = ax - cx, dz = az - cz, l = Math.hypot(dx, dz), ww = w * (1 + .28 * Math.sin(a * 5.3 + w * 40) + .18 * Math.sin(a * 11.7)); for (const s of [-1, 1]) { const x = cx - dz / l * s * ww, z = cz + dx / l * s * ww; p.push(x, lift(x, z) + y, z); } if (i < seg) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); const n = g.attributes.normal; for (let i = 0; i < n.count; i++) if (n.getY(i) < 0) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); b.add(g, soil); };
    strip(a => at(a, -.26), .36, .055, 90); /* 有人在這裡一圈一圈地練騎：輪子壓出來的、不太圓的圈 */ strip(a => [2.95 * Math.cos(a) + .20 * Math.sin(a * 3), 2.15 * Math.sin(a) + .16 * Math.cos(a * 2 + 1)], .055, .050, 110); strip(a => [2.70 * Math.cos(a) + .26 * Math.sin(a * 2 + 2), 2.32 * Math.sin(a) + .20 * Math.sin(a * 3)], .045, .052, 110);
    for (let i = 0; i < 240; i++) { const [x, z] = at(R() * TAU, -.26 + (R() - .5) * .6), r = .012 + .030 * R() * R(); b.ball(V(x, lift(x, z) + .05 + r * .4, z), V(r, r * .7, r), { color: R() < .4 ? 0x4a3524 : 0x33241a, rough: 1 }, Q(R() * 6, R() * 6, 0), 6, 4); } add(b.build(), o, solidMat({ side: THREE.DoubleSide })); }
  { const b = new Builder(); for (let i = 0; i < 150; i++) { const [x, z] = at(R() * TAU, -.20 + (R() - .5) * .44), y = lift(x, z) + .05, h = .05 + .09 * R(), a = R() * 6.28, cl = { color: R() < .5 ? 0x6f9a34 : 0x86b045, rough: .75 }; b.tube(V(x, y, z), V(x, y + h, z), .0035, .0025, cl, 5); for (const s of [-1, 1]) b.ball(V(x + Math.cos(a) * s * h * .30, y + h * 1.05, z + Math.sin(a) * s * h * .30), V(h * .34, h * .05, h * .15), cl, Q(0, -a, s * .45), 8, 5); } add(b.build(), o, plain); }
  // ---- 麻袋：送來的那幾袋土，一袋空了攤著 ----
  { const b = new Builder(); for (const [x, z, w, h, d, s, c] of [[5.95, 1.35, .46, .36, .50, 9, 0x86704e], [6.42, .82, .44, .38, .46, 12, 0x7d6848], [6.08, .50, .40, .30, .44, 15, 0x927a56]]) sack(b, V(x, lift(x, z) + .07 + h / 2, z), w, h, d, c, s); { const g = new THREE.PlaneGeometry(.72, .54, 24, 18); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, .035 + .022 * Math.sin(x * 13 + z * 5) * Math.cos(z * 11) + .015 * Math.sin(x * 27)); } g.computeVertexNormals(); b.add(g, { color: 0x86704e, rough: .95, m: new THREE.Matrix4().compose(V(5.75, lift(5.75, 2.5) + .07, 2.5), Q(0, .7, 0), V(1, 1, 1)) }); } add(b.build(), o, solidMat({ cloth: .30, deco: -1, side: THREE.DoubleSide })); }
  // ---- 歪扭的單車：照著聽來的樣子做的。輪子快要是方的，紅架子藍輪子，跟箱子上那張畫一樣，但裝著那個鈴 ----
  { const b = new Builder(), red = { color: 0xa84a35, rough: .50, metal: .15 }, blue = { color: 0x31477f, rough: .55, metal: .1 }, me = { color: 0x9fb0b4, rough: .35, metal: .8 }; const wheel = (z, r, tw) => { const p = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU + tw, q = r * (1.02 / Math.pow(Math.pow(Math.abs(Math.cos(a - tw * .4)), 3.1) + Math.pow(Math.abs(Math.sin(a - tw * .4)), 3.1), 1 / 3.1)) * (1 + .025 * Math.sin(a * 3 + z * 9)); p.push(V(.022 * Math.sin(a * 2 + z), .43 + Math.sin(a) * q, z + Math.cos(a) * q)); } b.curve(p, .024, blue, 90, 10); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + tw * .4 + .785; b.tube(V(0, .43, z), V(0, .43 + Math.sin(a) * r * 1.2, z + Math.cos(a) * r * 1.2), .010, .008, blue, 6); } b.tube(V(-.07, .43, z), V(.07, .43, z), .032, .032, me, 14); };
    wheel(-.66, .37, .12); wheel(.62, .41, -.2); b.curve([V(0, .43, .62), V(.02, .84, .34), V(-.02, .92, -.18), V(0, 1.04, -.48)], .028, red, 28, 10); b.curve([V(0, .43, .62), V(.03, .40, .12), V(0, .58, -.20), V(0, 1.04, -.48)], .024, red, 28, 10); b.curve([V(0, .43, -.66), V(.03, .76, -.63), V(0, 1.32, -.46)], .024, red, 18, 10); b.curve([V(-.36, 1.40, -.30), V(-.17, 1.30, -.46), V(.16, 1.34, -.46), V(.34, 1.24, -.28)], .018, me, 24, 10); for (const [x, y] of [[-.36, 1.40], [.34, 1.24]]) b.ball(V(x, y, -.29), V(.030, .030, .045), { color: 0x6d5a45, rough: .9 }, null, 14, 10); b.tube(V(-.12, .42, .10), V(.12, .44, .10), .012, .012, me, 8); for (const [x, y] of [[-.15, .42], [.15, .44]]) b.rbox(V(x, y, .10), V(.09, .025, .10), .010, me); b.rbox(V(0, 1.14, .34), V(.21, .07, .36), .032, { color: 0x6d5a45, rough: .9 }); b.tube(V(0, .84, .34), V(0, 1.12, .34), .019, .019, me, 10);
    b.tube(V(.10, 1.335, -.46), V(.10, 1.372, -.46), .012, .010, me, 10); b.ball(V(.10, 1.385, -.46), V(.052, .044, .052), { color: 0xe0ae4c, rough: .16, metal: .9 }, null, 36, 22); b.ball(V(.10, 1.431, -.46), V(.008, .007, .008), { color: 0xf6e6b8, rough: .2, metal: .9 }, null, 12, 8); b.tube(V(0, .44, .62), V(.34, .02, .55), .012, .010, me, 8); /* 邊撐 */ const g = out.crooked = new THREE.Group(); g.position.set(-.25, lift(-.25, .35) + .035, .35); g.rotation.set(0, 1.12, -.07, 'YXZ'); o.add(g); add(b.build(), g, plain); }
  // ---- 屋子：一片彎的薄殼蓋著一整面霧玻璃 ----
  const H = HOUSE, y0 = Math.max(lift(H.x - 5, H.z + 2), lift(H.x, H.z + 2), lift(H.x, H.z - 2), lift(H.x + 5, H.z + 2)) + .08, gz = H.z + 1.86, gh = 3.25;
  { const b = new Builder(), wall = { color: 0xc4c1b6, rough: .70 }, dk = { color: 0x4a5054, rough: .5, metal: .4 }; b.rbox(V(H.x, y0 - .95, H.z + .25), V(H.w + 1.3, 2.0, 5.0), .06, { color: 0x9c988b, rough: .85 }); b.rbox(V(H.x, y0 + gh / 2 - .1, H.z - .1), V(H.w, gh + .3, 3.7), .10, wall); for (const s of [-1, 1]) b.rbox(V(H.x + s * (H.w / 2 + .05), y0 + gh / 2, H.z + .35), V(.22, gh + .2, 4.4), .06, wall); b.box(V(H.x, y0 + .05, gz + .04), V(H.w - .1, .10, .10), dk); for (const x of [-5.05,-3.31,-1.416,.403,3.11,5.05]) b.box(V(H.x + x, y0 + gh / 2, gz + .05), V(.05, gh, .09), dk); for (const s of [-1, 1]) { b.tube(V(H.x + s * 5.9, y0 - .6, gz + 1.2), V(H.x + s * 5.9, y0 + gh + .10, gz + 1.2), .045, .045, dk, 12); } /* 兩根很長的拐杖靠在牆邊 */ for (const s of [0, 1]) { const x = H.x + H.w / 2 - .55 + s * .22, z = gz + .55; b.tube(V(x, y0 + .05, z), V(x + .10, y0 + 2.05, gz + .16), .018, .015, { color: 0xb08a58, rough: .7 }, 8); b.rbox(V(x + .10, y0 + 2.06, gz + .17), V(.20, .045, .06), .02, { color: 0x6d5a45, rough: .9 }); b.box(V(x + .05, y0 + 1.15, gz + .34), V(.11, .025, .03), { color: 0x6d5a45, rough: .9 }); } add(b.build(), o, stone);
    const g = new THREE.BoxGeometry(H.w + 2.9, .15, 6.6, 48, 1, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / (H.w / 2 + 1.45), z = p.getZ(i) / 3.3; p.setY(i, p.getY(i) * (1 - .6 * Math.max(Math.abs(x), Math.abs(z)) ** 6) + .78 * (1 - x * x) + .16 * z * z - .06 * z); } g.computeVertexNormals(); const rb = new Builder(); { /* 玻璃上緣到弧形屋頂之間的牆 */ const w = new THREE.BoxGeometry(H.w, 1, .16, 40, 1, 1), q = w.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i) / (H.w / 2 + 1.45); if (q.getY(i) > 0) q.setY(i, .10 + .78 * (1 - x * x)); else q.setY(i, -.12); } w.computeVertexNormals(); rb.add(w, { color: 0xb0aea4, rough: .70, m: new THREE.Matrix4().makeTranslation(H.x, y0 + gh, gz - .02) }); } rb.add(g, { color: 0xb8b9b2, rough: .42, m: new THREE.Matrix4().makeTranslation(H.x, y0 + gh + .16, H.z + .55) }); add(rb.build(), o, stone); }
  porch(add,o,plain,y0,gh,gz);
  {
    const W=H.w-.3;
    const mat=worldMat({ uniforms:{uEx:U.uExposure,uReturn},vs:VS,
      fs:'in vec3 vW,vN; in vec2 vT; uniform float uEx,uReturn;'+LIT+lawnWindow(W,gh) });
    const q=new THREE.Mesh(new THREE.PlaneGeometry(W,gh),mat);
    q.position.set(H.x,y0+gh/2+.05,gz+.02);o.add(q);
  }
  // ---- 燈：玩家送到的燈罩，送壞幾個就少亮幾盞 ----
  { const pole = [[-6.35, 4.35], [6.30, 4.05]], b = new Builder(), dk = { color: 0x4a5054, rough: .5, metal: .4 }, top = pole.map(([x, z]) => V(x, lift(x, z) + 3.55, z)), roof = [V(H.x - 4.6, y0 + gh + .25, gz + 1.9), V(H.x + 4.9, y0 + gh + .25, gz + 1.9)]; pole.forEach(([x, z], i) => { const y = lift(x, z); b.tube(V(x, y - .3, z), top[i], .042, .030, dk, 12); b.ball(top[i], V(.05, .05, .05), dk, null, 12, 8); });
    const glow = worldMat({
      side: THREE.DoubleSide, uniforms: {uEx: U.uExposure},
      vs: VS.replace('vT=uv;', 'vT=vec2(-position.y/.106,uv.x);'),
      fs: 'in vec3 vW,vN;in vec2 vT;uniform float uEx;' + LIT + /* glsl */`
      void main(){
        Surf s=mk(normalize(vN));
        vec3 V=normalize(uCam-vW);
        float h=vT.x,rim=1.-sat(dot(s.n,V));
        float rib=.5+.5*cos(2.*PI*11.*vT.y);
        rib=mix(rib,.5,smoothstep(.018,.09,fwidth(vT.y)));
        // 車下來的燈罩輪廓由上往下，正面是內壁，燈絲透過較厚的外壁散開。
        float lip=smoothstep(.85,.96,h);
        float neck=1.-smoothstep(.03,.085,h);
        float thick=smoothstep(.0,.16,h)*(1.-.63*lip);
        float core=(.16+.84*thick)*(.38+.62*sq(1.-rim))*(.51+.49*rib);
        float inner=gl_FrontFacing?.67:0.;
        s.alb=mix(vec3(.105,.067,.035),vec3(.35,.284,.170),thick);
        s.metal=.52*neck;
        s.rough=.21+.12*lip+.13*neck;
        s.emi=(vec3(1.,.52,.177)*(.155+1.18*core)
            +vec3(1.,.779,.432)*(inner+.43*(1.-smoothstep(.0,.032,abs(h-.933)))))*(1.-.89*neck)/uEx;
        oC=vec4(aerial(light(s,vW),vW),1.);
      }` });
    const sg = new THREE.LatheGeometry([[.020, 0], [.024, -.012], [.030, -.022], [.047, -.046], [.060, -.074], [.068, -.098], [.071, -.106]].map(q => new THREE.Vector2(q[0], q[1])), 33), sp = sg.attributes.position; for (let i = 0; i < sp.count; i++) { const x = sp.getX(i), z = sp.getZ(i), k = 1 + .055 * Math.cos(Math.atan2(z, x) * 11) * smooth(.02, .09, -sp.getY(i)); sp.setX(i, x * k); sp.setZ(i, z * k); } sg.computeVertexNormals();
    const lines = [[roof[0], top[0], 4], [top[0], top[1], 0], [roof[1], top[1], 4]]; for (const [p0, p1, n] of lines) { const f = t => p0.clone().lerp(p1, t).add(V(0, -.62 * 4 * t * (1 - t) * (n ? 1 : .9), 0)), pts = []; for (let i = 0; i <= 16; i++) pts.push(f(i / 16)); b.curve(pts, .008, dk, 40, 5); for (let i = 0; i < n; i++) { const c = f((i + .7) / (n + .4)); b.tube(c, c.clone().add(V(0, -.10, 0)), .005, .005, dk, 5); const m = add(sg, o, glow, false); m.scale.setScalar(1.75); m.position.copy(c).add(V(0, -.10, 0)); out.lamps.push(m); } }
    /* 左邊那根桿子上掛著一件褪色的橘色外衣：深色肩膀，跟玩家身上那件一樣 */ { const c = top[0].clone().add(V(.10, -1.50, .12)), jb = new Builder(), jc = new THREE.Color(0xa65a35), jd = new THREE.Color(0x3a3f40), g = new THREE.CylinderGeometry(1, 1, 1, 56, 26, true), p = g.attributes.position, cl = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), v = p.getY(i) + .5, s = smooth(.80, 1, v), w = lerp(lerp(.225, .205, smooth(0, .6, v)), .075, s * s), dp = lerp(lerp(.085, .070, v), .045, s), f = 1 + (.035 * Math.sin(a * 5 + v * 3) + .03 * Math.sin(a * 9 - v * 5)) * (1 - v * .7); p.setXYZ(i, Math.cos(a) * w * f + .012 * Math.sin(v * 7), (v - .5) * .68 - .055 * s * Math.abs(Math.cos(a)) + .010 * Math.sin(a * 4) * (1 - v), Math.sin(a) * dp * f + .012 * Math.sin(v * 9 + Math.cos(a) * 4)); const zip = Math.sin(a) > .9 && Math.abs(Math.cos(a)) < .045, k = zip || v > .80 - .05 * Math.abs(Math.cos(a)) ? jd : jc, m = .85 + .2 * Math.sin(a * 5 + v * 3) * (1 - v); cl.set([k.r * m, k.g * m, k.b * m], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(cl, 3)); g.computeVertexNormals(); const mt = new THREE.Matrix4().compose(c, Q(0, .25, .03), V(1, 1, 1)); jb.add(g, { rough: .9, m: mt }); for (const s of [-1, 1]) { const P2 = [[.150, .255, 0], [.225, .155, .010], [.262, -.02, .022], [.268, -.20, .030], [.250, -.36, .040]].map(q => V(q[0] * s, q[1], q[2]).applyMatrix4(mt)); const t = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P2), 26, .050, 16), q = t.attributes.position; jb.add(t, { color: 0xa65a35, rough: .9 }); } jb.curve([V(-.16, .285, 0), V(0, .33, 0), V(.16, .285, 0)].map(q => q.applyMatrix4(mt)), .010, { color: 0xb08a58, rough: .7 }, 14, 6); jb.curve([V(0, .33, 0).applyMatrix4(mt), c.clone().add(V(.01, .42, -.02)), top[0].clone().add(V(0, -1.02, .04))], .006, dk, 12, 5); add(jb.build(), o, solidMat({ cloth: .30, side: THREE.DoubleSide })); }
    add(b.build(), o, plain); }
  // 燈的位置在屋架上固定，算一次即可。亮起來的數量由交貨狀況決定。
  out.lamps.forEach((lamp,i) => {
    const p=lamp.getWorldPosition(new THREE.Vector3());
    lampFields[i].set(p.x,p.y-.122,p.z,+lamp.visible);
  });
  return out;
}
