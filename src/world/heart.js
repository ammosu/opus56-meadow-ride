// 錨島的心臟：核心井、六根巨肋、懸在井口上方的配重環，以及溪水翻出島緣的溢流槽。
// 工程邏輯：核心在井底產生浮力 → 吊軸把力往上傳到頂座 → 六根巨肋再把力分到整片岩盤；井壁的寒氣凝水，由導水槽流走。
import * as THREE from 'three'; import { U, worldMat } from '../render/glsl.js'; import { WELL } from './skyway.js'; import { Build, V, TAU, RECT } from './build.js'; import { ST, LT, DK, GL, CU, ZCUT } from './parts.js'; import { rng, lerp, smooth, clamp } from '../core/noise.js';
const rad = a => V(Math.cos(a), 0, Math.sin(a)), tan = a => V(-Math.sin(a), 0, Math.cos(a)), WH = [.70, .69, .65];
export function buildHeart(W) {
  const C = V(WELL.x, W.wellY, WELL.z), b = new Build(), R = rng(77), O = WELL.out, off = a => Math.abs(Math.atan2(Math.sin(a - O), Math.cos(a - O)));
  // 井欄：三十六塊石，導水槽那一段留口
  for (let i = 0; i < 40; i++) { const a = (i + .5) / 40 * TAU; if (off(a) < .16) continue; const g = .004 + .003 * R(), o = C.clone().add(V(0, (R() - .5) * .10, 0)); b.arc(o, 25.3, a - TAU / 80 + g, a + TAU / 80 - g, [[-2.2, -2.4], [2.4, -2.4], [2.1, .10], [1.75, .34], [1.75, .72], [1.5, .95], [-1.8, .95], [-2.2, .7]], ST, 0, 3); if (i % 5 === 2) { /* 矮燈柱 */ b.arc(o, 25.6, a - .022, a + .022, [[-.5, .9], [.5, .9], [.36, 1.95], [-.36, 1.95]], LT, 0, 1); b.arc(o, 25.6, a - .014, a + .014, [[.40, 1.35], [.47, 1.35], [.44, 1.72], [.36, 1.72]], GL, 9, 1); } }
  // 井壁：一圈圈退縮的環節、直管、光環
  b.lathe(C, [[23.1, 1.16], [22.5, 1.16], [22.5, -.8], [23, -1.2]], DK, 0, 72); b.lathe(C, [[22.47, .30], [22.47, .62]], GL, 9, 72);
  b.lathe(C, [[23, -1.2], [23.2, -7]], ST, 0, 72); b.lathe(C, [[23.2, -7], [22.91, -8], [22.91, -10.4], [23.3, -11.4]], LT, 0, 72); b.lathe(C, [[23.3, -11.4], [23.4, -27]], ST, 0, 72); b.lathe(C, [[23.4, -27], [21.2, -28.4], [21.2, -31.6], [23.0, -33]], LT, 0, 72); b.lathe(C, [[23, -33], [22.6, -50]], DK, 0, 72); b.lathe(C, [[22.6, -50], [19.6, -53], [19.6, -57], [21, -59]], LT, 0, 72); b.lathe(C, [[21, -59], [20, -74], [14, -82], [0, -84]], DK, 0, 60); for (const [r, y] of [[22.87, -9.2], [21.16, -30], [19.56, -55]]) b.lathe(C, [[r, y - .30], [r, y + .30]], GL, 9, 72);
  for (let i = 0; i < 30; i++) { const a = (i + .5 * R()) / 30 * TAU, X = rad(a), at = (r, y) => C.clone().addScaledVector(X, r).add(V(0, y, 0)), r0 = 22.6 - .3 * (i % 3); b.tube([at(r0, -26.5), at(r0, -27), at(r0, -30), at(r0 - .3, -50)], i % 4 ? .24 : .52, i % 4 === 2 ? CU : i % 4 ? DK : LT, 0, 7); if (i % 5 === 0) { b.beam([at(22.94, -.9), at(22.94, -28)], tan(a), 1.0, .5, LT, 0, 6); b.beam([at(22.38, -3), at(22.38, -26)], tan(a), .12, .06, GL, 9, 4); } }
  /* 維修走道：真人尺度的欄杆，看得出井有多大 */ for (const y of [-28]) { const r = 20.4; b.lathe(C, [[r + 1.6, y], [r, y], [r, y - .22], [r + 1.6, y - .22]], DK, 0, 72); b.lathe(C, [[r + .04, y + 1.02], [r + .10, y + 1.08], [r + .04, y + 1.10]], LT, 0, 72); for (let i = 0; i < 72; i++) { const X = rad(i / 72 * TAU); b.box(C.clone().addScaledVector(X, r + .06).add(V(0, y + .52, 0)), X.clone().multiplyScalar(.025), V(0, .53, 0), tan(i / 72 * TAU).multiplyScalar(.025), LT); } }
  // 吊軸：從頂座垂到井底，套著一節節的夾環
  b.tube([V(C.x, C.y + 44, C.z), V(C.x, C.y, C.z), V(C.x, C.y - 54, C.z)], 1.0, DK, 0, 16); for (let y = 40, i = 0; y > -52; y -= 4.6, i++) { const c = V(C.x, C.y + y, C.z); b.lathe(c, [[1.0, -.9], [1.5, -.72], [1.62, -.5], [1.62, .5], [1.5, .72], [1.0, .9]], i % 3 ? LT : DK, 0, 18); b.lathe(c, [[1.65, -.13], [1.65, .13]], GL, 9, 18); }
  // 六根巨肋：石墨色骨架外包著一節節陶瓷殼，內側有副桁與斜撐，外側有爬梯
  for (const [k, a] of WELL.ribs.entries()) { const X = rad(a), Z = tan(a), g = W.isleH(C.x + X.x * WELL.rib, C.z + X.z * WELL.rib) - C.y, at = (r, y, t = 0) => C.clone().addScaledVector(X, r).addScaledVector(Z, t).add(V(0, y, 0)), cv = new THREE.CatmullRomCurve3([at(WELL.rib, g - 2.5), at(47.4, 9), at(45, 21), at(36.5, 33), at(22, 41.5), at(8.6, 44.5)]), pt = t => cv.getPointAt(clamp(t, 0, 1)), nr = t => { const T = cv.getTangentAt(clamp(t, 0, 1)); return Z.clone().cross(T).normalize(); }, wd = t => lerp(2.35, 1.0, t), dp = t => lerp(1.9, .85, t), seg = (u0, u1, n) => Array.from({ length: n + 1 }, (_, i) => pt(lerp(u0, u1, i / n))), sgn = Math.sign(nr(.3).dot(X)) || 1, out = (t, d) => pt(t).addScaledVector(nr(t), d * sgn);
    b.beam(seg(0, 1, 14), Z, t => wd(t) * .86, t => dp(t) * .86, DK, 0, 42);
    const N = 11; for (let i = 0; i < N; i++) { const u0 = .035 + i / N * .955 + .004, u1 = .035 + (i + 1) / N * .955 - .006, um = (u0 + u1) / 2, w0 = wd(um), d0 = dp(um); b.beam(seg(u0, u1, 4), Z, t => wd(lerp(u0, u1, t)), t => dp(lerp(u0, u1, t)), (i * 7 + k) % 5 === 1 ? DK : (i + k) % 3 ? WH : LT, 0, 5); /* 殼與殼之間的箍 */ b.beam([pt(u1 - .002), pt(u1 + .012)], Z, w0 * 1.07, d0 * 1.09, DK, 0, 1); /* 側面的凹窗與艙蓋 */ for (const s of [-1, 1]) { const o = pt(um).addScaledVector(Z, s * (w0 + .02)), T = cv.getTangentAt(um); b.box(o, T.clone().multiplyScalar(1.25), nr(um).multiplyScalar(d0 * .42), Z.clone().multiplyScalar(.10), DK); if ((i + k) % 2) b.box(o.clone().addScaledVector(Z, s * .08), T.clone().multiplyScalar(1.05), nr(um).multiplyScalar(.10), Z.clone().multiplyScalar(.05), GL, 9); else for (let q = -2; q <= 2; q++) b.box(o.clone().addScaledVector(T, q * .42), T.clone().multiplyScalar(.07), nr(um).multiplyScalar(d0 * .40), Z.clone().multiplyScalar(.19), LT); } }
    b.beam(Array.from({ length: 14 }, (_, i) => { const t = .05 + i / 13 * .93; return out(t, dp(t) + .04); }), Z, t => lerp(.5, .2, t), .10, DK, 0, 30); b.beam(Array.from({ length: 14 }, (_, i) => { const t = .06 + i / 13 * .91; return out(t, dp(t) + .13); }), Z, t => lerp(.13, .07, t), .05, GL, 9, 30);
    /* 內側副桁 */ const inn = t => out(t, -(dp(t) + .5 + 3.6 * Math.sin(Math.PI * smooth(.05, .97, t)))); b.beam(Array.from({ length: 16 }, (_, i) => inn(.07 + i / 15 * .88)), Z, .42, .42, DK, 0, 32); for (let i = 0; i < 15; i++) { const t0 = .09 + i / 15 * .85, t1 = t0 + .85 / 30, t2 = t0 + .85 / 15; for (const s of [-1, 1]) { b.beam([out(t0, -dp(t0) * .8).addScaledVector(Z, s * wd(t0) * .6), inn(t1).addScaledVector(Z, s * .25)], X, .13, .13, LT, 0, 1); b.beam([inn(t1).addScaledVector(Z, s * .25), out(t2, -dp(t2) * .8).addScaledVector(Z, s * wd(t2) * .6)], X, .13, .13, LT, 0, 1); } }
    /* 基座：兩階石台、錨栓、斜撐靴 */ b.beam([at(WELL.rib - .2, g - 3), at(WELL.rib - .2, g + .55)], Z, 5.0, 4.4, ST, 0, 1); b.beam([at(WELL.rib, g + .5), at(WELL.rib, g + 1.55)], Z, 4.1, 3.5, ST, 0, 1); b.beam([at(WELL.rib, g + 1.5), at(WELL.rib + .1, g + 2.9)], Z, 3.1, 2.7, DK, 0, 1); for (const s of [-1, 1]) for (const e of [-1, 1]) { b.beam([at(WELL.rib + e * 2.7, g + 1.5, s * 2.4), at(WELL.rib + .4 + e * 1.4, g + 7.2, s * 1.9)], Z, .34, .34, LT, 0, 1); b.lathe(at(WELL.rib + e * 2.9, g + 1.5, s * 3.3), [[.36, 0], [.36, .34], [.20, .42], [.20, .72], [0, .74]], CU, 0, 10); }
    /* 爬梯 */ for (const s of [-1, 1]) b.beam(Array.from({ length: 6 }, (_, i) => { const t = .05 + i * .085; return out(t, dp(t) + .42).addScaledVector(Z, 1.25 + s * .26); }), Z, .03, .03, LT, 0, 10); for (let i = 0; i < 74; i++) { const t = .05 + i / 74 * .42; b.box(out(t, dp(t) + .42).addScaledVector(Z, 1.25), Z.clone().multiplyScalar(.25), V(0, .018, 0), X.clone().multiplyScalar(.018), LT); }
    /* 北肋的拉索沿井欄西移兩塊石，三根都在進城橋的外側。 */
    for (const [t, s] of [[.58, -1], [.58, 1], [.74, 0]]) {
      const anchor = a + s * .13 - (k === 5 ? .31 : 0);
      b.tube([inn(t), C.clone().addScaledVector(rad(anchor), 26.2).add(V(0, .9, 0))], .065, DK, 0, 6);
    }
  }
  // 頂座
  b.lathe(C, [[1.6, 41.6], [5.2, 41.2], [8.2, 42.4], [10.2, 42.8], [10.8, 43.6], [10.8, 45.4], [10.0, 46.4], [6.6, 46.8], [5.4, 48.2], [3.0, 48.8], [2.2, 52], [.5, 53], [.35, 66], [0, 66]], LT, 0, 48); b.lathe(C, [[10.84, 44.2], [10.84, 44.9]], GL, 9, 48); b.lathe(C, [[6.0, 41.15], [7.4, 41.9]], GL, 9, 48); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; b.box(C.clone().addScaledVector(rad(a), 10.9).add(V(0, 43.4, 0)), rad(a).multiplyScalar(.35), V(0, .5, 0), tan(a).multiplyScalar(.42), DK); }
  // 導水槽：井壁凝的水從這裡流出來
  { const X = rad(O), Z = tan(O), F = t => ({ o: C.clone().addScaledVector(X, lerp(21.4, 29.2, t)).add(V(0, lerp(1.0, .28, t), 0)), X: Z, Y: V(0, 1, 0) }); b.sweep([[-3.1, -3], [3.1, -3], [3.1, .85], [2.35, .85], [2.2, -.42], [-2.2, -.42], [-2.35, .85], [-3.1, .85]], F, 4, ST); for (const s of [-1, 1]) { b.beam([F(.35).o.clone().addScaledVector(Z, s * 3.3).add(V(0, -2, 0)), F(.35).o.clone().addScaledVector(Z, s * 3.3).add(V(0, 2.3, 0))], Z, .7, .8, LT, 0, 1); b.box(F(.35).o.clone().addScaledVector(Z, s * 2.58).add(V(0, 1.5, 0)), X.clone().multiplyScalar(.5), V(0, .07, 0), Z.clone().multiplyScalar(.04), GL, 9); } }
  // 溢流槽：伸出島緣的石槽、閘柱與底下的斜撐
  { const B = W.brook, i0 = B.findIndex(q => W.isleR(q[0], q[1]) > .925), n = B.length - 1, F = t => { const f = lerp(i0, n, t), i = Math.min(n - 1, Math.floor(f)), u = f - i, p = B[i], q = B[i + 1], T = V(q[0] - p[0], 0, q[1] - p[1]).normalize(); return { o: V(lerp(p[0], q[0], u), lerp(p[2], q[2], u), lerp(p[1], q[1], u)), X: V(-T.z, 0, T.x), Y: V(0, 1, 0), T }; }, hw = 5.6; b.sweep([[-hw, -3.4], [hw, -3.4], [hw, .70], [hw - .25, .85], [hw - .95, .85], [hw - 1.1, -.45], [1.1 - hw, -.45], [.95 - hw, .85], [.25 - hw, .85], [-hw, .70]], F, 18, ST); for (const t of [.12, .46, .80]) for (const s of [-1, 1]) { const f = F(t), o = f.o.clone().addScaledVector(f.X, s * (hw - .35)); b.beam([o.clone().add(V(0, -2, 0)), o.clone().add(V(0, 2.5, 0))], f.X, .62, .80, t < .3 ? ST : LT, 0, 1); b.beam([o.clone().add(V(0, 2.5, 0)), o.clone().add(V(0, 2.75, 0))], f.X, .80, .98, DK, 0, 1); b.box(o.clone().addScaledVector(f.X, -s * .64).add(V(0, 1.5, 0)), f.T.clone().multiplyScalar(.10), V(0, .55, 0), f.X.clone().multiplyScalar(.03), GL, 9); if (t > .4) b.beam([o.clone().add(V(0, -3, 0)), o.clone().addScaledVector(f.T, -13).add(V(0, -17, 0))], f.X, .5, .5, DK, 0, 1); } /* 抬起的閘板 */ { const f = F(.12); b.box(f.o.clone().add(V(0, 2.95, 0)), f.X.clone().multiplyScalar(hw - .2), V(0, .42, 0), f.T.clone().multiplyScalar(.22), DK); for (const s of [-1, 0, 1]) b.box(f.o.clone().addScaledVector(f.X, s * 2.6).add(V(0, 3.0, 0)), f.X.clone().multiplyScalar(.22), V(0, .62, 0), f.T.clone().multiplyScalar(.36), LT); } }
  // 岩盤主樑：外殼掉了幾片，露出裡面的桁架
  for (const [k, { a, P }] of W.girders.entries()) { const Z = tan(a), cv = new THREE.CatmullRomCurve3(P.map(q => V(...q))), pt = t => cv.getPointAt(clamp(t, 0, 1)), nr = t => { const n = Z.clone().cross(cv.getTangentAt(clamp(t, 0, 1))).normalize(); return n.y < 0 ? n.negate() : n; }, w = 1.7, d = 1.35, off = (t, y, z = 0) => pt(t).addScaledVector(nr(t), y).addScaledVector(Z, z), N = 13, line = (y, z, n = 26) => Array.from({ length: n + 1 }, (_, i) => off(i / n, y, z));
    for (const y of [-1, 1]) for (const s of [-1, 1]) b.beam(line(y * d * .72, s * w * .74), Z, .26, .26, DK, 0, 34); for (let i = 0; i < 40; i++) { const t = (i + .5) / 40, t1 = t + 1 / 40; for (const s of [-1, 1]) b.beam([off(t, (i & 1 ? 1 : -1) * d * .70, s * w * .74), off(t1, (i & 1 ? -1 : 1) * d * .70, s * w * .74)], Z, .10, .10, LT, 0, 1); b.beam([off(t, d * .70, -w * .74), off(t, d * .70, w * .74)], nr(t), .09, .09, LT, 0, 1); }
    b.tube(line(-.1, -.4), .30, CU, 0, 8); b.tube(line(.1, .45), .20, DK, 0, 8); b.beam(line(-.45, .1), Z, .12, .05, GL, 9, 26);
    for (let i = 0; i < N; i++) { const u0 = i / N + .005, u1 = (i + 1) / N - .005, um = (u0 + u1) / 2, gone = (i * 5 + k * 3) % 7 === 2 || (i * 3 + k) % 11 === 5; b.beam([pt(u0 - .006), pt(u0 + .008)], Z, w * 1.08, d * 1.10, DK, 0, 1); const sg = Array.from({ length: 4 }, (_, q) => pt(lerp(u0 + .008, u1, q / 3))); if (!gone) b.beam(sg, Z, w, d, (i + k) % 3 ? WH : LT, 0, 4); else { /* 殼掉了一半：只剩頂板 */ b.beam(sg.map((q, j) => q.clone().addScaledVector(nr(lerp(u0, u1, j / 3)), d * .86)), Z, w, .14, LT, 0, 4); } if (!gone) for (const s of [-1, 1]) { const T = cv.getTangentAt(um); b.box(off(um, 0, s * (w + .02)), T.clone().multiplyScalar(1.3), nr(um).multiplyScalar(d * .40), Z.clone().multiplyScalar(.09), DK); if (i % 2) b.box(off(um, 0, s * (w + .09)), T.clone().multiplyScalar(1.1), nr(um).multiplyScalar(.07), Z.clone().multiplyScalar(.05), GL, 9); } } }
  return { geo: b.geo(), C, core: hangingCore() };
}
// 核心原來停在井口下 64 公尺，開門後整組沿吊軸升上來。襯圈與六個弧形籠架和球一同移動。
function hangingCore() {
  const b=new Build(), O=V(0,0,0), G=[.058,.077,.089];
  b.lathe(O,Array.from({length:41},(_,i)=>{
    const t=-Math.PI/2+i/40*Math.PI;return [6.5*Math.cos(t),6.5*Math.sin(t)];
  }),GL,9.25,72);
  for(const k of [-1,1]){
    const curve=P=>P.map(([r,h])=>[r,h*k]);
    b.lathe(O,curve([[1.7,10.4],[1.95,10.4],[2.02,9.32],[3.58,8.23],[4.1,8.03],[4.42,7.44],[4.41,6.22],[4.07,5.52],[2.56,5.72]]),G,0,48);
    for(let i=0;i<12;i++) {
      const t=i*TAU/12;
      b.arc(O,3.1,t+.012,t+TAU/12-.012,curve([[.58,8.4],[1.0,8.22],[1.5,7.61],[1.51,6.46],[1.37,6.31],[1.36,7.51],[.91,8.07],[.56,8.22]]),LT,0,4);
    }
    b.lathe(O,curve([[2.01,9.57],[2.14,9.51],[2.14,9.85],[2.01,9.85]]),CU,0,38);
    b.lathe(O,curve([[4.39,6.28],[4.49,6.08],[4.38,5.88]]),GL,9,52);
    for(let j=0;j<5;j++)b.lathe(O,curve([[3.51-j*.24,8.45+j*.167],[3.80-j*.24,8.51+j*.167],[3.73-j*.24,8.62+j*.167],[3.35-j*.24,8.56+j*.167]]),CU,0,38);
    b.lathe(O,curve([[4.25,5.83],[4.74,5.58],[4.74,5.29],[3.4,5.11]]),LT,0,52);
  }
  for(const a of WELL.ribs) {
    const at = (u,r,t=0)=>rad(a).multiplyScalar(r*Math.cos(u)).addScaledVector(tan(a), t).add(V(0,r*Math.sin(u),0));
    const rail=(a0,a1,r,t=0)=>Array.from({length:15},(_,i)=>at(lerp(a0,a1,i/14),r,t));
    b.beam(rail(-.884,.884,6.99),tan(a),t=>.17+Math.pow(Math.abs(t-.5)*2,2)*.25,.335,G,0,20);
    for(let j=-2;j<=2;j++) {
      const t=j*.346;
      b.beam(rail(t-.152,t+.152,7.34),tan(a),.185+.052*Math.abs(j),.152,LT,0,7);
      b.beam(rail(t-.119,t+.119,7.5),tan(a),.041,.024,j===0?GL:CU,j===0?9:0,5);
    }
    for(const k of [-1,1]) b.tube(rail(-.96,.96,6.88,k*.42),.048,CU,0,7);
  }
  return b.geo();
}

// 懸在井口上方、慢慢轉的配重環
export function gimbal(r, w) { const b = new Build(), O = V(0, 0, 0); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; b.arc(O, r, a + .03, a + TAU / 6 - .03, [[-.55 * w, -.8 * w], [.35 * w, -.95 * w], [.75 * w, -.4 * w], [.75 * w, .4 * w], [.35 * w, .95 * w], [-.55 * w, .8 * w]], i % 3 ? LT : WH, 0, 12); b.arc(O, r, a + .05, a + TAU / 6 - .05, [[-.62 * w, -.16 * w], [-.54 * w, -.16 * w], [-.54 * w, .16 * w], [-.62 * w, .16 * w]], GL, 9, 12); b.arc(O, r, a - .045, a + .045, [[-.8 * w, -1.05 * w], [.95 * w, -1.1 * w], [.95 * w, 1.1 * w], [-.8 * w, 1.05 * w]], DK, 0, 2); b.arc(O, r, a + TAU / 12 - .02, a + TAU / 12 + .02, [[-.7 * w, -1.0 * w], [.86 * w, -1.0 * w], [.86 * w, 1.0 * w], [-.7 * w, 1.0 * w]], CU, 0, 1); } return b.geo(); }
// 翻出槽口的水：以「離開槽口幾秒」當貼圖座標，越往下流得越快、拉得越長
export function buildFall(W, u) {
  /* 導水槽裡的一小段：流過槽底、落進水潭 */ const { x: wx, z: wz, out: wo } = WELL, D = V(Math.cos(wo), 0, Math.sin(wo)), chute = []; for (let i = 0; i <= 12; i++) { const r = lerp(22.7, 29.3, i / 12); chute.push([V(wx + D.x * r, W.wellY + lerp(.80, .10, i / 12), wz + D.z * r), -1 + .9 * i / 12, 2.05]); } for (let i = 1; i <= 5; i++) chute.push([V(wx + D.x * (29.3 + i * .16), W.wellY + .10 - .035 * i * i, wz + D.z * (29.3 + i * .16)), i * .06, 2.05 + i * .05]);
  const B = W.brook, n = B.length - 1, p = [], uv = [], ix = [], T = V(B[n][0] - B[n - 2][0], 0, B[n][1] - B[n - 2][1]).normalize(), X = V(-T.z, 0, T.x), M = 14, v0 = 5.2, rows = []; for (let i = n - 14; i <= n; i++) rows.push([V(B[i][0], B[i][2] + .05, B[i][1]), (B[i][4] - B[n][4]) / v0, 4.3]); for (let i = 1; i <= 34; i++) { const t = i / 34 * 5.2; rows.push([V(B[n][0], B[n][2] + .05, B[n][1]).addScaledVector(T, v0 * t * (1 - .05 * t)).add(V(0, -4.4 * t * t, 0)), t, 4.3 + .35 * t * t]); }
  const strip = (rows, X, T) => rows.forEach(([o, t, w], r) => { for (let j = 0; j <= M; j++) { const v = j / M * 2 - 1, q = o.clone().addScaledVector(X, v * w).addScaledVector(T, t > 0 ? -.5 * v * v * Math.min(1.5, t) : 0); p.push(q.x, q.y, q.z); uv.push(v, t, w); } if (r) for (let j = 0; j < M; j++) { const k = p.length / 3 - M - 1 + j; ix.push(k - M - 1, k - M, k, k - M, k + 1, k); } }); strip(rows, X, T); strip(chute, V(-D.z, 0, D.x), D);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aU', new THREE.Float32BufferAttribute(uv, 3)); g.setIndex(ix);
  const m = new THREE.Mesh(g, worldMat({ transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, uniforms: u, vs: /* glsl */`in vec3 aU;out vec3 vU,vW;void main(){vec3 q=position;float t=max(0.,aU.y);q.xz+=uWind.xy*t*t*.5+vec2(sin(uTime*.9+t*2.),cos(uTime*.7+t*2.3))*t*t*.10;vU=aU;vW=q;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`, fs: /* glsl */`in vec3 vU,vW;uniform sampler2D tZb;void main(){${ZCUT}float x=vU.x*vU.z,t=vU.y,T=uTime,d=distance(vW,uCam);
     float a=nz(vec2(x/7.3+.1,(t-T)*.40)).r,b=nz(vec2(x/2.6+.4,(t-T)*.62)).g,c=nz(vec2(x/.95,(t-T)*1.15+.3)).a,air=smoothstep(-.6,2.2,t),n=a*.45+b*.35+c*.20*(1.+.0*d);
     float th=mix(.47,.40,smoothstep(0.,1.5,t))+.16*smoothstep(2.,5.,t),k=smoothstep(th-.17,th+.24,n),ed=1.-smoothstep(mix(.80,.46,air),1.,abs(vU.x)+(b-.5)*.55*air+(a-.5)*.35*air);/* 外圍先散成水霧，中間才是實的水 */float vein=smoothstep(.40,.72,nz(vec2(x/1.7+.2,(t-T)*.50)).r);
     float al=mix(.12+.75*k,(.16+.74*k)*mix(1.,.62,smoothstep(1.,3.6,t)),air)*ed*smoothstep(-3.2,-1.1,t)*(1.-smoothstep(3.1,5.1,t+(a-.5)*1.4));float sh=farShade(vW)*mix(1.,csm(vW,vec3(0,1,0),d),step(d,300.));vec3 V=normalize(uCam-vW);float fw=pow(sat(dot(-V,uSunDir)),4.);
     vec3 L=(uSunCol*sh*(.20+.50*fw)+ambient(vec3(0,1,0))*.95)*mix(vec3(.30,.42,.46),vec3(.80,.86,.90),(.25+.75*k)*(.55+.45*vein));oC=vec4(aerial(L,vW),sat(al));}` })); m.frustumCulled = false; m.renderOrder = 955; return m;
}
// 井裡往上透的光：一層層淡淡的光殼，越高越淡
export function buildGlow(C, u) {
  const b = new Build(); for (const [r0, r1, h] of [[7, 5, 58], [13, 10, 64], [19, 17, 68]]) b.lathe(V(C.x, C.y - 60, C.z), Array.from({ length: 9 }, (_, i) => [lerp(r0, r1, i / 8), i / 8 * h]), GL, 0, 40);
  const m = new THREE.Mesh(b.geo(), worldMat({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { ...u, uExposure: U.uExposure, uBase: { value: C.y - 60 } }, vs: 'out vec3 vW,vN;void main(){vW=position;vN=normal;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', fs: /* glsl */`in vec3 vW,vN;
    uniform float uExposure,uBase,uOn,uRotor;uniform vec3 uHeart;uniform sampler2D tZb;
    void main(){
      ${ZCUT}
      float h=(vW.y-uBase)/68., f=abs(dot(normalize(vN),normalize(uCam-vW)));
      float n=.59+.81*nz(vec2(atan(vN.z,vN.x)*.8,h*.5-uRotor*.016)).r;
      float beam=exp(-sq((vW.y-uHeart.y)/11.6));
      float I=f*f*(pow(sat(1.-h),1.8)*.034+beam*.057)*n*uOn;
      oC=vec4(vec3(.27,.73,1.)*I*mix(1./uExposure,.45,uNight),1.);
    }` })); m.frustumCulled = false; m.renderOrder = 957; return m;
}
