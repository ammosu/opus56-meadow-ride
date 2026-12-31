// 《回聲驛》的東西：綁在車上的五種貨、交割台、師父的車、退回的箱子、島上的小草地與窗後的人影、雨。
import { buildTransfer } from '../render/transfer.js';
import { buildRain } from '../render/rain.js';
import * as THREE from 'three'; import { U, worldMat } from '../render/glsl.js'; import { Builder, V, solidMat } from '../bike/mesh.js'; import { WR } from '../bike/physics.js'; import { SUMMIT } from './layout.js'; import { ANCHOR } from './skyway.js'; import { PAD, TRIPS } from '../game/delivery.js'; import { rng, lerp, smooth, sat, gnoise } from '../core/noise.js'; import { buildLawn, lawnMow } from './lawn.js';
const P = (f, y, x = 0) => V(x, y - WR, -f), Q = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
const WOOD = 0x9a7548, WOOD2 = 0x7d5c36, CLOTH = 0xb49c6c, SOIL = 0x3a281a, SACK = 0x86704e, STRAP = 0x24282b, BRASS = 0xc79a3c;
const wood = { color: WOOD, rough: .82 }, wood2 = { color: WOOD2, rough: .86 }, strap = { color: STRAP, rough: .7 };
export const GLASS_PROFILE = [[.020, 0], [.024, .012], [.030, .022], [.047, .046], [.060, .074], [.068, .098], [.071, .106], [.068, .105], [.056, .072], [.040, .042], [.022, .020]];
const SEEDS = [[-.47, .095, -.078, .19, .20, .20, 0xa8966e, 3], [-.49, .100, .088, .18, .21, .19, 0xb7a684, 4], [-.69, .092, 0, .25, .19, .20, 0x9c8a63, 5]];
// 綁在最後一袋上的小布牌。溫室拆開的袋子也還留著，圖記同山上的木箱。
function seedTag(b,c,open=false) {
  const turn=Q(-.084,-.242,-.12), o=c.clone().add(V(-.020,open?-.002:-.011,.106));
  const p=(x,y,z)=>V(x,y,z).multiplyScalar(.001).applyQuaternion(turn).add(o);
  const canvas={color:0xefdbac,rough:.96}, ink={color:0x803e26,rough:.91};
  const block=(x,y,z,w,h,d,col)=>b.box(p(x,y,z),V(w,h,d).multiplyScalar(.001),col,turn);
  block(0,0,0,79,61,1.8,canvas);
  for(const side of [-1,1]){
    block(0,side*25,1,79,1.5,.7,ink);
    for (const i of [-1,1]) b.tube(p(side*12,10,1),p(side*12+i*16,-11,1),.0021,.0021,ink,6);
  }
  b.ball(p(0,22,1),V(.004,.004,.0017),{color:0x77603c,rough:.55},turn,9,6);
  b.curve([p(0,21,2), p(-4,38,0), c.clone().add(V(-.019,open?.056:.081,.081)),
    c.clone().add(V(-.012,open?.058:.110,open?.075:.008))],.00148,ink,14,6);
}
// 溫室裡已拆開的三袋種子和土，沿用送貨後架的布色、尺寸、皺褶和袋口。
export function unpacked(b,p,i,empty=.62){
  const [,,,w,h,d,col,seed]=SEEDS[i] || [0,0,0,.46,.36,.50,SACK,9];
  const y=h*empty;
  sack(b,p.clone().add(V(0,.495*y,0)),w,y,d,col,seed,OPEN_K,28,17);
  if(i===2) seedTag(b,p.clone().add(V(0,.47*y,0)),true);
  b.ball(p.clone().add(V(0,.85*y,0)),V(w*.345,y*.052,d*.307),{color:i===3?SOIL:0x9d773c,rough:1},undefined,12,6);
}
// 一袋東西：下緣攤平、上緣收口綁繩
const SACK_K = [[0, 0, -.5], [.05, .62, -.5], [.12, .90, -.44], [.30, 1, -.18], [.48, .95, .10], [.62, .76, .31], [.74, .44, .44], [.82, .20, .52], [.86, .165, .555], [.90, .20, .60], [.96, .30, .69], [1, .34, .74]], OPEN_K = [[0, 0, -.5], [.05, .62, -.5], [.14, .92, -.42], [.34, 1, -.10], [.56, .90, .22], [.72, .68, .42], [.82, .60, .47], [.90, .66, .50], [1, .90, .44]];
const prof = (K, v) => { let n = 0; while (n < K.length - 2 && v > K[n + 1][0]) n++; const a = K[n], q = K[n + 1], u = (v - a[0]) / (q[0] - a[0]), t = (smooth(0, 1, u) + u) / 2; return [lerp(a[1], q[1], t), lerp(a[2], q[2], t)]; };
// 袋子表面：離中心前後 dz、布的位置 v，往左右多遠；綁帶與破口貼著它走
const sackX = (w, d, dz, v) => { const m = prof(SACK_K, v)[0], e = lerp(.70, 1, smooth(.42, .80, v)), q = Math.abs(dz) / (m * d / 2); return q >= 1 ? -1 : m * w / 2 * (1 - q ** (2 / e)) ** (e / 2); };
function strapSack(b, c, w, h, d, dz) { const L = []; let y = 0; for (let v = .07; v < .84; v += .055) { const x = sackX(w, d, dz, v); if (x < .012) break; y = c.y + prof(SACK_K, v)[1] * h; L.push([x * 1.055 + .005, y]); } const top = L.at(-1)[1] + .012, p = [...L.map(q => V(c.x - q[0], q[1], c.z + dz)), V(c.x, top + .003, c.z + dz), ...L.reverse().map(q => V(c.x + q[0], q[1], c.z + dz))]; b.curve(p, .0062, strap, 64, 6); }
function sack(b, c, w, h, d, col, seed = 1, K = SACK_K, A=72, B=46) {
  const R = rng(seed), k = [R() * 9, R() * 9, R() * 9], p = [], ix = [], sg = (v, e) => Math.sign(v) * Math.abs(v) ** e; // 從袋底一路到袋口是同一張布：底部攤平、肚子外墜、往上收緊、繩子上方再散開
  for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) { const v = j / B, a = i / A * Math.PI * 2, [r, y] = prof(K, v), ga = smooth(.42, .80, v), nk = smooth(.86, .97, v), e = lerp(.70, 1, ga); /* 收口的摺子深淺不一；肚子上是坐垮的橫皺 */ const f = .5 * Math.sin(a * 11 + k[0] + 1.6 * Math.sin(a * 2 + k[1])) + .5 * Math.sin(a * 17 + k[2] + Math.sin(a * 3)), sag = Math.sin(v * 34 + 2.2 * Math.sin(a * 2 + k[1]) + k[0]) * Math.max(0, Math.sin(a * 3 + k[2] + v * 4)); const m = r * (1 + .15 * f * ga * (1 - nk) + .26 * f * nk + .030 * sag * smooth(.08, .2, v) * (1 - ga) + .05 * Math.sin(a * 2 + k[1]) * (1 - ga)); p.push(c.x + sg(Math.cos(a), e) * m * w / 2 + .012 * Math.sin(k[2]) * nk, c.y + (y + .020 * Math.sin(a * 2 + k[0]) * (1 - ga) * smooth(.1, .4, v) + .035 * f * nk) * h, c.z + sg(Math.sin(a), e) * m * d / 2); }
  for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) { const q = j * (A + 1) + i; ix.push(q, q + A + 1, q + 1, q + 1, q + A + 1, q + A + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); { const n = g.attributes.normal; for (let j = 0; j <= B; j++) { const q = j * (A + 1), e = q + A, v = V(n.getX(q) + n.getX(e), n.getY(q) + n.getY(e), n.getZ(q) + n.getZ(e)).normalize(); n.setXYZ(q, v.x, v.y, v.z); n.setXYZ(e, v.x, v.y, v.z); } } b.add(g, { color: col, rough: .95 });
  if (K !== SACK_K) return; const rp = { color: 0xcdbd92, rough: .9 }; for (const o of [-.006, .004]) { const L = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI * 2; L.push(V(c.x + Math.cos(a) * (w * .088 + .003), c.y + h * .555 + o + .002 * Math.sin(a * 2), c.z + Math.sin(a) * (d * .088 + .003))); } b.curve(L, .0036, rp, 32, 6); } b.curve([V(c.x + w * .09, c.y + h * .555, c.z), V(c.x + w * .13, c.y + h * .54, c.z + .012), V(c.x + w * .17, c.y + h * .46, c.z + .020), V(c.x + w * .20, c.y + h * .40, c.z + .016)], .0030, rp, 14, 6);
}
// 木箱：板條、四角立柱。open＝沒有蓋
function crate(b, c, w, h, d, open = false) { const t = .011; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const y = c.y - h / 2 + (i + .5) * h / 3; b.box(V(c.x + s * w / 2, y, c.z), V(t, h / 3 - .008, d), i % 2 ? wood : wood2); b.box(V(c.x, y, c.z + s * d / 2), V(w, h / 3 - .008, t), i % 2 ? wood2 : wood); } for (const x of [-1, 1]) for (const z of [-1, 1]) b.box(V(c.x + x * (w / 2 - .012), c.y, c.z + z * (d / 2 - .012)), V(.026, h, .026), wood2); b.box(V(c.x, c.y - h / 2 + .006, c.z), V(w, .012, d), wood2); if (!open) for (let i = 0; i < 4; i++) b.box(V(c.x - w / 2 + (i + .5) * w / 4, c.y + h / 2, c.z), V(w / 4 - .006, .012, d + .012), i % 2 ? wood : wood2); }
const strapOver = (b, f, top, w, y0) => b.curve([P(f, y0, -w / 2 - .004), P(f, lerp(y0, top, .6), -w / 2 - .008), P(f, top + .004, -w * .36), P(f, top + .010, 0), P(f, top + .004, w * .36), P(f, lerp(y0, top, .6), w / 2 + .008), P(f, y0, w / 2 + .004)], .0065, strap, 30, 6);
const RY = .905, RF = -.585; // 貨架的高度與中心（車後）
// 玻璃：看得到後面的稻草與天光，斜看才亮、邊緣發綠。同一個網格裡的銅口（金屬）照一般材質畫
function glassMat() {
  const vs = /* glsl */`in vec3 color;in vec2 aM;out vec3 vW,vN,vC;out vec2 vM;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=mat3(modelMatrix)*normal;vC=color;vM=aM;gl_Position=projectionMatrix*viewMatrix*w;}`;
  const m = worldMat({ transparent: true, side: THREE.DoubleSide, vs, fs: /* glsl */`in vec3 vW,vN,vC;in vec2 vM;void main(){vec3 n=normalize(vN),v=normalize(uCam-vW);if(dot(n,v)<0.)n=-n;float d=distance(vW,uCam),sh=farShade(vW)*csm(vW,n,d);
  if(vM.y>.5){Surf s;s.alb=vC;s.n=n;s.rough=vM.x;s.metal=1.;s.ao=.9;s.emi=vec3(0);s.trans=vec3(0);s.shade=sh;oC=vec4(light(s,vW),1.);return;}
  float nv=sat(dot(n,v)),fr=.05+.95*pow(1.-nv,4.);vec3 r=reflect(-v,n),t=refract(-v,n,.72);vec3 thru=envSpec(t,.30)*vec3(.80,.92,.86)*.75+ambient(n)*vec3(.050,.060,.054);thru=mix(thru,ambient(n)*vec3(.10,.19,.155),.75*pow(1.-nv,1.6));
  vec3 h=normalize(v+uSunDir);float g=pow(sat(dot(n,h)),420.)*9.+pow(sat(dot(n,h)),40.)*.10;vec3 c=mix(thru,envSpec(r,.05)*1.15,fr)+uSunCol*sh*g*(.3+fr)+uSunCol*sh*pow(sat(dot(-v,uSunDir)),6.)*vec3(.030,.036,.030);/* 碎片的斷面是霧白的，看得出破了 */float bk=step(vM.x,.20);c=mix(c,ambient(vec3(0,1,0))*vec3(.62,.72,.68)+uSunCol*sh*.05,bk*.38);oC=vec4(c,sat(.38+.60*fr+g*.5+.30*bk));}` });
  m.shadowMat = worldMat({ vs, fs: 'void main(){oC=vec4(0);}', side: THREE.DoubleSide }); return m;
}
export function buildCargo(rig) {
  const root = new THREE.Group(), mat = rig.mPart, M = {}; root.visible = false; rig.root.add(root); const soft = solidMat({ cloth: .30, mud: .10, deco: -1, side: THREE.DoubleSide }), clean = solidMat({ deco: -1 }), plank = solidMat({ deco: -2 }), glass = glassMat(), mk = (parent, f, s) => { const b = new Builder(); f(b); const m = new THREE.Mesh(b.build(), s || mat); m.frustumCulled = false; parent.add(m); rig.meshes.push(m); return m; };
  mk(root, b => { /* 貨架：從座管伸出去的兩根管，不碰後輪 */ const o = { color: 0x1b1e20, rough: .4, metal: .6 }; for (const s of [-1, 1]) { b.tube(P(-.262, .800, s * .012), P(-.40, RY - .012, s * .10), .008, .008, o, 10); b.tube(P(-.38, RY - .010, s * .10), P(-.80, RY - .010, s * .10), .007, .007, o, 10); b.tube(P(-.225, .655, s * .012), P(-.52, RY - .014, s * .085), .007, .007, o, 10); } for (const f of [-.40, -.53, -.66, -.80]) b.tube(P(f, RY - .010, -.115), P(f, RY - .010, .115), .006, .006, o, 8); });
  const load = new THREE.Group(); load.position.copy(P(RF, RY)); root.add(load); const at = (k, f) => { const g = new THREE.Group(); g.visible = false; load.add(g); const inner = new THREE.Group(); inner.position.copy(P(RF, RY)).negate(); g.add(inner); M[k] = { g, m: mk(inner, f, { seed: soft, earth: soft, more: soft, felt: soft, bell: clean, glass: plank, box: plank, glassS: glass, glassX: glass }[k]) }; return M[k]; };

  at('seedX', b => { /* 破了的種子袋：一道裂口，淺色的種子撒在架上 */ const R = rng(23); SEEDS.forEach(([f, y, x, w, h, d], i) => { const c = P(f, RY + y, x); for (const sd of i === 0 ? [-1] : i === 1 ? [1] : [-1, 1]) { const dz = -.012 * i, v = .33, sx = sackX(w, d, dz, v) * 1.03; b.ball(V(c.x + sd * (sx - .002), c.y + prof(SACK_K, v)[1] * h, c.z + dz), V(.007, .016, .046), { color: 0x2e2415, rough: 1 }, Q(.7 * sd, 0, 0), 16, 10); for (let n = 0; n < 130; n++) { const t = R() ** .6, vv = lerp(v, .05, t), z = dz + (R() - .5) * lerp(.05, .15, t), xx = Math.max(.02, sackX(w, d, z, Math.max(.05, vv))), r = .0032 + .0018 * R(); b.ball(V(c.x + sd * (xx * 1.03 + r * .5 + .030 * t * t * R()), c.y + prof(SACK_K, vv)[1] * h + r, c.z + z), V(r * .75, r * .6, r * 1.3), { color: R() < .5 ? 0xe2cf98 : 0xc9a862, rough: .7 }, Q(0, R() * 6, 0), 6, 4); } } }); });
  at('seed', b => { for (const [f, y, x, w, h, d, col, sd] of SEEDS) { const c = P(f, RY + y, x); sack(b, c, w, h, d, col, sd); strapSack(b, c, w, h, d, d * .20); if (sd===5) seedTag(b,c); } });
  // 燈罩：喇叭形、有稜的玻璃，側躺著一個套一個。axis 朝車的左右；cut 是缺掉的弧度（碎了）
  const shade = (b, f, y, x, dir, roll = 0, cut = 0) => { const pf = GLASS_PROFILE, g = new THREE.LatheGeometry(pf.map(q => new THREE.Vector2(q[0], q[1])), 44, 0, Math.PI * 2 - cut), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Z = p.getZ(i), Y = p.getY(i), a = Math.atan2(Z, X), k = 1 + .055 * Math.cos(a * 11) * smooth(.02, .09, Y) - (cut ? .10 * Math.abs(Math.sin(a * 7.3 + Y * 60)) * smooth(.05, .1, Y) : 0); p.setXYZ(i, X * k, Y, Z * k); } g.computeVertexNormals(); const q = new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), dir * Math.PI / 2).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), roll)), c = P(f, y, x); b.add(g, { color: 0xc9cdb9, rough: .24, m: new THREE.Matrix4().compose(c, q, V(1, 1, 1)) }); const n = V(-dir, 0, 0).multiplyScalar(-1); b.tube(c.clone().addScaledVector(n, .012), c.clone().addScaledVector(n, -.004), .0225, .0205, { color: 0x9a7a3a, rough: .4, metal: .85 }, 16); };
  at('glass', b => { crate(b, P(RF, RY + .10), .36, .19, .40, true); for (let i = 0; i < 150; i++) { const R = rng(i + 7), x = (R() - .5) * .32, f = RF + (R() - .5) * .36, a = R() * 6.28, l = .05 + .05 * R(); b.tube(P(f, RY + .150 + R() * .045, x), P(f + Math.cos(a) * l, RY + .168 + R() * .05, x + Math.sin(a) * l), .0024, .0016, { color: R() < .5 ? 0xb99a55 : 0xa3854a, rough: .95 }, 4); } strapOver(b, -.572, RY + .235, .37, RY); });
  const rows = [[-.485, 1], [-.660, -1]]; // 前後兩排，朝向相反
  at('glassS', b => { rows.forEach(([f, d], r) => { for (let i = 0; i < 4; i++) shade(b, f + (i % 2 ? .006 : -.004), RY + .196 + .007 * Math.sin(i * 2 + r), d * (.112 - i * .058), d, i * .9 + r); }); });
  at('glassX', b => { /* 碎了：剩下缺一角的燈罩，碎片散在草上 */ const R = rng(21); shade(b, -.490, RY + .190, .10, 1, .4, 2.6); shade(b, -.660, RY + .196, -.10, -1, 1.2, 1.7); for (const [f, x, a] of [[-.79, .08, .5], [-.785, -.10, -.4], [-.38, .05, .2]]) { /* 卡在箱緣的大片 */ const g = new THREE.CircleGeometry(.055, 3); b.add(g, { color: 0xc9cdb9, rough: .15, m: new THREE.Matrix4().compose(P(f, RY + .215, x), Q(.3, .2, a), V(.62, 1.75, 1)) }); } for (let i = 0; i < 54; i++) { const g = new THREE.TetrahedronGeometry(.012 + .026 * R()); b.add(g, { color: 0xd3d8c8, rough: .12, m: new THREE.Matrix4().compose(P(RF + (R() - .5) * .36, RY + .200 + R() * .03, (R() - .5) * .32), Q(R() * 6, R() * 6, R() * 6), V(1, .16, 1.4)) }); } });
  const EC = P(RF, RY + .165, 0); at('earth', b => { sack(b, EC, .46, .36, .50, SACK, 9); for (const z of [-.115, .115]) strapSack(b, EC, .46, .36, .50, z); });
  at('earthX', b => { /* 破口：布裂開一道，土從裡面漏出來，沿著袋子積在架上 */ const R = rng(17), so = { color: SOIL, rough: 1 }; for (const [sd, dz, v, len] of [[1, .03, .30, .085], [-1, -.05, .26, .06]]) { const y = prof(SACK_K, v)[1] * .36, x = sackX(.46, .50, dz, v); b.ball(V(EC.x + sd * (x - .004), EC.y + y, EC.z + dz), V(.012, len * .42, len), so, Q(.5 * sd, 0, 0), 18, 12); for (let i = 0; i < 120; i++) { const t = R() ** .7, vv = lerp(v, .05, t), z = dz + (R() - .5) * lerp(.10, .20, t), r = .003 + .010 * R() * R() + .003 * t, xx = sackX(.46, .50, z, Math.max(.05, vv)); b.ball(V(EC.x + sd * (xx + r * .4 + .02 * t * R()), EC.y + prof(SACK_K, vv)[1] * .36 + r * .3, EC.z + z), V(r, r * .8, r), { color: R() < .3 ? 0x5a4026 : SOIL, rough: 1 }, Q(R() * 6, R() * 6, 0), 6, 4); } } });
  at('more', b => sack(b, P(RF - .02, RY + .30, 0), .38, .24, .40, 0x6d5e48, 12));
  at('felt', b => { /* 羊毛氈：墊在貨下面，四邊往上翻 */ const g = new THREE.PlaneGeometry(1, 1, 44, 44); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), e = Math.max(Math.abs(x), Math.abs(z)) * 2, up = smooth(.80, 1, e), w = Math.sin(x * 21 + z * 13) * .5 + Math.sin(z * 27 - x * 9) * .5; p.setXYZ(i, x * (.47 - .035 * up), .012 + up * (.052 + .005 * w) + .0015 * w, z * (.55 - .035 * up)); } g.computeVertexNormals(); b.add(g, { color: 0xb9a888, rough: 1, m: new THREE.Matrix4().makeTranslation(0, RY - WR, -RF) }); });
  at('bell', b => { /* 一塊布包著，袋口敞開，車鈴露在外面。放在架子後段，不會埋在騎士的影子裡 */ const f0 = -.66, h = .15, c = P(f0, RY + h / 2 - .004); sack(b, c, .22, h, .22, 0xb9ad92, 6, OPEN_K); const y = RY + h * 1.02; b.tube(P(f0, y - .02), P(f0, y), .050, .052, { color: 0xb9bcbd, rough: .22, metal: .9 }, 32); b.ball(P(f0, y), V(.058, .050, .058), { color: 0xd8a94c, rough: .24, metal: .86 }, null, 40, 24); b.ball(P(f0, y + .052), V(.009, .008, .009), { color: 0xf6e6b8, rough: .2, metal: .8 }, null, 12, 8); b.tube(P(f0 + .050, y - .006, .022), P(f0 + .094, y - .010, .040), .0048, .0085, { color: 0xb9bcbd, rough: .22, metal: .9 }, 10); for (const s of [-1, 1]) b.curve([P(f0 + s * .062, RY, -.112), P(f0 + s * .062, RY + h * .55, -.108), P(f0 + s * .064, RY + h * .90, -.062), P(f0 + s * .070, RY + h * .92, 0), P(f0 + s * .064, RY + h * .90, .062), P(f0 + s * .062, RY + h * .55, .108), P(f0 + s * .062, RY, .112)], .0055, strap, 40, 6); });
  at('box', b => {
    const c=P(RF, RY+.125);
    crate(b,c,.37,.24,.42,true);
    // 空箱兩道提帶和補過的角。交貨時沿用這一個網格。
    for (const f of [-.49,-.68]) strapOver(b,f,RY+.248,.385,RY);
    const copper={color:0x995838,rough:.56,metal:.42}, ink={color:0x5f3422,rough:.94};
    for(const k of [-1,1]){
      for (const j of [-1,1]) {
        b.box(c.clone().add(V(k*.191,.007,j*.196)),V(.0037,.212,.023),copper);
        b.box(c.clone().add(V(k*.172,.007,j*.215)),V(.036,.211,.004),copper);
        for (const h of [-.08,0,.08]) {
          b.ball(c.clone().add(V(k*.195,h,j*.196)),V(.003,.005,.005),strap,null,8,5);
          b.ball(c.clone().add(V(k*.178,h,j*.217)),V(.005,.005,.003),strap,null,8,5);
        }
      }
      for (const i of [-1,1]) for (const j of [-1,1])
        b.tube(c.clone().add(V(k*.191,.026,i*.024)),c.clone().add(V(k*.191,-.022,i*.024+j*.034)),.004,.004,ink,6);
    }
  });
  return { root, load, M };
}
// 粗鑿的石塊：圓角的方塊，表面高低不平，邊上崩掉幾角
function hewn(b, c, s, sd, o, q = null, amp = .015, chips = 5) {
  const n = v => Math.max(5, Math.min(46, Math.round(v / .052))), g = new THREE.BoxGeometry(s.x, s.y, s.z, n(s.x), n(s.y), n(s.z)), P = g.attributes.position, R = rng(sd * 7 + 3), r = Math.min(s.x, s.y, s.z) * .20, S = [s.x / 2, s.y / 2, s.z / 2], K = []; for (let i = 0; i < chips; i++) { const e = i % 3 === 0 ? 1 : R() < .5 ? 0 : 2, k = [0, 1, 2].map(a => a === e ? (R() * 2 - 1) * S[a] : (R() < .5 ? -1 : 1) * S[a]); if (e !== 1) k[1] = Math.abs(k[1]); K.push([k, .05 + .10 * R()]); }
  for (let i = 0; i < P.count; i++) { let v = [P.getX(i), P.getY(i), P.getZ(i)]; const w = v.map((x, a) => Math.max(r - S[a], Math.min(S[a] - r, x))), d = v.map((x, a) => x - w[a]), l = Math.hypot(...d) || 1, u = d.map(x => x / l), f = amp * (1.3 * gnoise(v[0] * 4.1 + sd, v[2] * 4.1 + v[1] * 3.3, 3) + .7 * gnoise(v[0] * 13 + sd, v[2] * 13 + v[1] * 11, 5)); v = w.map((x, a) => x + u[a] * (r + f)); for (const [k, R0] of K) { const D = Math.hypot(v[0] - k[0], v[1] - k[1], v[2] - k[2]); if (D < R0) { const t = (R0 - D) * .55, m = Math.hypot(...k) || 1; v = v.map((x, a) => x - (Math.abs(k[a]) >= S[a] - 1e-6 ? Math.sign(k[a]) : 0) * t); } } if (o.flat && Math.abs(v[0]) < o.flat[0] && Math.abs(v[2]) < o.flat[1]) v[1] = Math.min(v[1], o.flat[2]); P.setXYZ(i, ...v); }
  g.computeVertexNormals(); { const N = g.attributes.normal, M = new Map(); for (let i = 0; i < P.count; i++) { const k = `${Math.round(P.getX(i) * 5e3)},${Math.round(P.getY(i) * 5e3)},${Math.round(P.getZ(i) * 5e3)}`; if (!M.has(k)) M.set(k, []); M.get(k).push(i); } for (const L of M.values()) if (L.length > 1) { const v = V(0, 0, 0); for (const i of L) v.add(V(N.getX(i), N.getY(i), N.getZ(i))); v.normalize(); for (const i of L) N.setXYZ(i, v.x, v.y, v.z); } }
  b.add(g, { ...o, m: new THREE.Matrix4().compose(c, q || new THREE.Quaternion(), V(1, 1, 1)) });
}
// 小孩畫的單車：輪子是方的
function drawing() { const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.setTransform(.88, 0, 0, .88, 26, 62); x.strokeStyle = '#1f2f6b'; x.lineWidth = 11; x.lineCap = x.lineJoin = 'round'; const w = (a, b, c2, d) => { x.beginPath(); x.moveTo(a + 4, b); for (let i = 1; i <= 8; i++) { const t = i / 8; x.lineTo(lerp(a, c2, t) + Math.sin(i * 2.3 + a) * 5, lerp(b, d, t) + Math.cos(i * 1.9 + b) * 5); } x.stroke(); }; const sq = (a, b, s) => { w(a, b, a + s, b + 6); w(a + s, b + 6, a + s - 5, b + s); w(a + s - 5, b + s, a + 4, b + s - 7); w(a + 4, b + s - 7, a, b); w(a + 6, b + 6, a + s - 8, b + s - 8); w(a + s - 8, b + 10, a + 8, b + s - 12); }; sq(66, 270, 130); sq(316, 262, 134); x.strokeStyle = '#b8402c'; w(130, 335, 210, 200); w(210, 200, 330, 206); w(330, 206, 384, 330); w(130, 335, 262, 330); w(262, 330, 330, 206); w(262, 330, 210, 200); x.strokeStyle = '#1f2f6b'; w(196, 178, 236, 176); w(330, 206, 318, 150); w(318, 150, 360, 146); /* 騎的人：很長很瘦 */ x.strokeStyle = '#e0a13a'; w(222, 172, 236, 74); w(236, 100, 340, 146); w(222, 172, 268, 322); x.beginPath(); x.arc(240, 50, 21, 0, 7); x.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const LIT = /* glsl */`Surf mk(vec3 n){Surf s;if(dot(n,uCam-vW)<0.)n=-n;s.n=n;s.rough=.85;s.metal=0.;s.trans=vec3(0);s.emi=vec3(0);s.ao=.9;s.shade=farShade(vW)*csm(vW,n,distance(vW,uCam));return s;}`, VS = /* glsl */`out vec3 vW,vN;out vec2 vT;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vT=uv;gl_Position=projectionMatrix*viewMatrix*w;}`;
export class GoodsWorld {
  constructor(W, Pp, fx, rig) {
    this.W = W; this.ax = ANCHOR.x; this.az = ANCHOR.z; const G = this.group = new THREE.Group(), sh = this.sh = []; this.mat = solidMat({});
    // 固定形狀的道具和它的影子各自用所在鏡頭判斷，畫面外的物件仍能投影進來。
    const add = (geo, parent = G, mat = this.mat, cast = true) => {
      const m = new THREE.Mesh(geo, mat);
      parent.add(m);
      if (cast) {
        const c = new THREE.Mesh(geo, this.mat.shadowMat);
        c.matrixAutoUpdate = false;
        Pp.landShadows.add(c);
        sh.push([m, c]);
      }
      return m;
    };
    this.add = add;
    const H = (x, z) => W.t.height(x, z), y0 = H(PAD.x, PAD.z);
    // 交割台：一張厚石桌，旁邊一圈退後的線
    { const b = new Builder(), o = this.table = new THREE.Group(), st = this.stone = solidMat({ deco: -3 }); o.position.set(PAD.x, y0, PAD.z); o.rotation.y = -PAD.yaw; G.add(o); /* 粗鑿的厚石板，擱在兩疊舊石塊上；只有中間那塊嵌片是天上的東西 */ hewn(b, V(0, .55, 0), V(2.5, .22, 1.5), 5, { color: 0x8d8778, rough: .80, flat: [.71, .41, .088] }, null, .016, 13);
      for (const s of [-1, 1]) { hewn(b, V(s * .84, .33, .02 * s), V(.50, .24, 1.12), 11 + s, { color: 0x77715f, rough: .86 }, Q(0, .04 * s, 0), .02, 5); hewn(b, V(s * .86, .09, .26), V(.60, .30, .62), 21 + s, { color: 0x6b6556, rough: .92 }, Q(0, -.09 * s, 0), .025, 4); hewn(b, V(s * .84, .08, -.33), V(.56, .30, .54), 31 + s, { color: 0x7d7766, rough: .92 }, Q(0, .12 * s, 0), .025, 4); }
      /* 桌邊幾塊踩平的石板 */ for (const [x, z, w, d, y] of [[-.95, 1.35, .9, .62, .1], [.12, 1.44, .8, .7, -.2], [1.02, 1.30, .66, .56, .3], [-1.75, .55, .6, .8, .1]]) { const c = Math.cos(-PAD.yaw), q = Math.sin(-PAD.yaw); hewn(b, V(x, H(PAD.x + x * c + z * q, PAD.z - x * q + z * c) - y0 - .01, z), V(w, .12, d), 41 + x * 9 | 0, { color: 0x7f796a, rough: .88 }, Q(0, y, 0), .015, 3); } add(b.build(), o, st);
    }
    { /* 退後的線：刷白的平石，一塊一塊嵌在踩過的草裡 */ const b = new Builder(), R = rng(31), S = PAD.stop, N = 34; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2 + (R() - .5) * .04, r = PAD.line - .6, x = S.x + Math.cos(a) * r, z = S.z + Math.sin(a) * r, e = .25, sx = (H(x + e, z) - H(x - e, z)) / e / 2, sz = (H(x, z + e) - H(x, z - e)) / e / 2; hewn(b, V(x, H(x, z) + .012, z), V(.34 + .10 * R(), .15, .74 + .22 * R()), 60 + i, { color: R() < .6 ? 0xe4e0d2 : 0xd2cdbc, rough: .70 }, Q(Math.atan(sz), 0, -Math.atan(sx)).multiply(Q(0, -a + (R() - .5) * .16, 0)), .012, 2); } add(b.build(), G, solidMat({ deco: -3 })); }
    // 師父的車：靠在交割台旁，等很久了
    { const o = this.old = new THREE.Group(); G.add(o); rig.root.updateMatrixWorld(true); const inv = rig.root.matrixWorld.clone().invert(), dull = solidMat({ mud: .45, deco: -4 }); rig.root.traverse(m => { if (!m.isMesh || !rig.bike.has(m)) return; let c; if (m.isInstancedMesh) { c = m.clone(); o.add(c); } else c = add(m.geometry, o, dull); c.matrixAutoUpdate = false; c.matrix.copy(inv).multiply(m.matrixWorld); }); const L = 1.40, x = PAD.x + L * Math.cos(PAD.yaw), z = PAD.z + L * Math.sin(PAD.yaw); o.position.set(x, H(x, z) + WR - .035, z); o.rotation.set(0, -PAD.yaw + .05, .19, 'YXZ'); /* 把手上綁著一截褪色的橘布：跟主角身上的制服同一塊料 */ const g = new THREE.PlaneGeometry(.085, .34, 6, 18), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / .0425, t = .5 - p.getY(i) / .34; p.setXYZ(i, p.getX(i) * (1 - .45 * Math.exp(-t * 9)) + .035 * Math.sin(t * 4.2) * t, -.34 * t - .02 * t * u, .012 * Math.sin(u * 2.2 + t * 7) + .05 * t * t); } g.computeVertexNormals(); for (const [rx, ry, k] of [[.10, .2, 1], [-.25, -.5, .8]]) { const b = new Builder(); b.add(g, { color: 0xa4562e, rough: .96 }); const m = add(b.build(), o, solidMat({ deco: -1, side: THREE.DoubleSide })); m.position.set(.17, .668, -.385); m.rotation.set(rx, ry, 0); m.scale.setScalar(k); } }
    // 退回的箱子：放在山頂出發的地方。墊燈罩的乾草還在，裡面靠著一張小孩畫的紙
    { const o = this.back = new THREE.Group(), b = new Builder(), R = rng(52); crate(b, V(0, .17, 0), .52, .34, .46, true); for (let i = 0; i < 260; i++) { const x = (R() - .5) * .46, z = (R() - .5) * .40, a = R() * 6.28, l = .05 + .08 * R(), y = .17 + .05 * R() + .05 * Math.cos(x * 5) * Math.cos(z * 6), t = (R() - .4) * .05; b.tube(V(x, y, z), V(Math.max(-.245, Math.min(.245, x + Math.cos(a) * l)), y + t, Math.max(-.215, Math.min(.215, z + Math.sin(a) * l))), .0028, .0016, { color: R() < .5 ? 0xc0a262 : 0x9c7f47, rough: .95 }, 4); } add(b.build(), o, solidMat({ deco: -2 }));
      const g = new THREE.PlaneGeometry(.40, .40, 14, 14), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / .2, y = p.getY(i) / .2; p.setZ(i, .022 * x * x * (.6 + .4 * y) + .030 * Math.max(0, y - .35) ** 2 + .010 * Math.max(0, x + y - 1.1) ** 2 * 6); } g.computeVertexNormals(); const q = add(g, o, worldMat({ side: THREE.DoubleSide, uniforms: { tDraw: { value: drawing() } }, vs: VS, fs: LIT.replace(/^/, 'in vec3 vW,vN;in vec2 vT;uniform sampler2D tDraw;') + /* glsl */`void main(){Surf s=mk(normalize(vN));vec4 t=texture(tDraw,vT);float n=textureLod(tN,vT*.9,0.).g*.5+textureLod(tN,vT*3.7,0.).r*.5;vec3 pp=vec3(.60,.55,.43)*(.88+.24*textureLod(tN,vT*.21,0.).b);s.alb=mix(pp,t.rgb/max(t.a,.01),t.a*smoothstep(.30,.50,n+.12));s.trans=pp*.25;oC=vec4(aerial(light(s,vW),vW),1.);}` })); q.position.set(.01, .375, -.150); q.rotation.set(-.24, .05, .06);
      const T = W.t.routes[TRIPS[2].route], Y = Math.atan2(T[3][0] - T[0][0], -(T[3][1] - T[0][1])), x = SUMMIT.x + Math.sin(Y) * 2.3 + Math.cos(Y) * 1.25, z = SUMMIT.z - Math.cos(Y) * 2.3 + Math.sin(Y) * 1.25; o.position.set(x, H(x, z), z); o.rotation.y = -Y - .30; o.visible = false; G.add(o); }
    // 光把貨接走：石桌上方一道很淡的柱子；夜裡回鈴時，島緣的一盞燈跟著亮一下
    { const mk = (vs, fs, u) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2, 1, 24), worldMat({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { ...fx.beamU, ...u }, vs, fs: `in vec2 vQ;in vec3 vW;uniform sampler2D tZb;uniform float uK,uExposure;` + fs })); m.frustumCulled = false; m.visible = false; fx.beamScene.add(m); return m; };
      Object.assign(this,buildTransfer(this.table,V(PAD.x,y0+.65,PAD.z),mk,VS,LIT));
      this.uAns = { value: 0 }; this.ans = mk(/* glsl */`uniform vec3 uA;out vec2 vQ;out vec3 vW;void main(){vQ=position.xy;vW=uA;vec4 c=viewMatrix*vec4(uA,1.);c.xy+=position.xy*120.;gl_Position=projectionMatrix*c;}`, /* glsl */`void main(){float r=length(vQ);if(r>1.)discard;float a=exp(-r*r*700.)*6.+exp(-r*10.)*1.3+exp(-r*4.)*.22*(1.-r);oC=vec4(vec3(1.,.72,.36)*a*uK/uExposure,1.);}`, { uA: { value: V(0, 0, 0) }, uK: this.uAns }); }
    this.isle(add); Object.assign(this, buildRain(fx));
  }
  // 小草地：把島面覆蓋圖那一塊改成短草
  mow(cx, cz, yaw) { const t = U.tIC.value, W = this.W, n = W.IN, c = 2 * W.HALFW / n, a = t.image.data, I = U.uIh.value, ox = this.ax - W.HALFW, oz = this.az - W.HALFW; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const dx = ox + (i + .5) * c - cx, dz = oz + (j + .5) * c - cz; if (Math.abs(dx) > 38 || Math.abs(dz) > 24) continue; const x = dx * Math.cos(yaw) - dz * Math.sin(yaw), z = dx * Math.sin(yaw) + dz * Math.cos(yaw), q = (j * n + i) * 4; lawnMow(x, z, a, q, lerp); } t.needsUpdate = true; }
  // 島上：一塊用買來的土鋪成的小草地、一輛照想像做的單車、一棟矮屋與窗後的人
  isle(add) {
    const W=this.W, {x:cx,y:cy,z:cz,yaw}=this.lawnAt=W.lawnAt, c=Math.cos(yaw),s=Math.sin(yaw);
    const o=this.lawn=new THREE.Group();
    o.position.set(cx,cy,cz); o.rotation.y=yaw; this.group.add(o); this.mow(cx,cz,yaw);
    const lift=(x,z)=>W.isleH(cx+c*x+s*z,cz-s*x+c*z)-cy;
    Object.assign(this, buildLawn({ o, add, lift, sack, LIT, VS, uReturn:this.uAns }));
  }
  update(f,gifts) {
    this.syncLift(f,gifts);
    for (const [m, c] of this.sh) { let v = m.visible; for (let q = m.parent; q && v; q = q.parent) v = q.visible; c.visible = v; if (v) { m.updateWorldMatrix(true, false); c.matrix.copy(m.matrixWorld); c.matrixWorld.copy(m.matrixWorld); } } this.syncRain();
    for(let i=0;i<this.lamps.length;i++) this.lampFields[i].w=+this.lamps[i].visible;
  }
}
