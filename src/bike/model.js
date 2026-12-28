// 登山車與車手。座標：x 右、y 上（0 = 靜態下沉時的輪軸線）、z 後。f 表示往前（-z）。
import { crashPose } from './crashpose.js'; import { layAt } from './physics.js'; import * as THREE from 'three';
import { Builder, V, solidMat, ghostFS } from './mesh.js';
import {brakeLines,wrapTape} from './cockpit.js';
import { Body } from './body.js';
import * as gear from './gear.js';
import { WR, HALF, HC } from './physics.js';
import { clamp, lerp, smooth, sat, damp, rng } from '../core/noise.js';
const P = (f, y, x = 0) => V(x, y - WR, -f); // 由（前、離地高、側）
const RH = P(-HALF, WR), FH = P(HALF, WR), BB = P(-.14, .335), PIV = P(-.165, .43), CROWN = P(.319, .836), HTOP = P(.272, .940), AX = V(0, .914, .407), FWD = V(0, .407, -.914);
const CR = .17, SAG_F = .14 * .22, SAG_R = .13 * .22;
const PAINT = 0x315a4e, PAINT2 = 0xc9b48a, BLK = 0x17181a, ALU = 0xa9adb0, RUB = 0x1d1c1b;
function wheel(front,style) {
  const road=style==='road',city=style==='city';
  const section=road?.015:city?.021:.029;
  const b = new Builder(), R = rng(front ? 3 : 4); // 輪平面 = yz，軸 = x
  const tor = new THREE.TorusGeometry(WR - section - (road||city?0:.002), section, 14, 88); tor.rotateY(Math.PI / 2); b.add(tor, { color: RUB, rough: .92 });
  const rim = new THREE.TorusGeometry(WR-2*section-.009, .011, 8, 88);
  rim.scale(1,1,road?1:city?1.2:1.5); rim.rotateY(Math.PI / 2); b.add(rim, { color: 0x222426, rough: .35, metal: .2 });
  const n = road||city?0:76; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, q = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), a); const k = (x, r, sx, sy, sz, o = 0) => { const Q = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), a + o); b.box(V(x, r, 0).applyQuaternion(Q), V(sx, sy, sz), { color: 0x201f1e, rough: .95 }, Q); }; if (i & 1) { k(.007, WR - .001, .010, .008, .013); k(-.007, WR - .001, .010, .008, .013); } else k(0, WR - .001, .018, .007, .010); k(.0225, WR - .0125, .009, .010, .015, .02); k(-.0225, WR - .0125, .009, .010, .015, .02); }
  for (let i = 0; i < 28; i++) { const s = i & 1 ? 1 : -1, a = i / 28 * Math.PI * 2, h = a + ((i >> 1) & 1 ? .95 : -.95); const A = V(s * .029, Math.cos(h) * .027, Math.sin(h) * .027), B = V(s * .004, Math.cos(a) * (WR-2*section-.014), Math.sin(a) * (WR-2*section-.014)); b.tube(A, B, .00095, .00095, { color: 0x9a9da0, rough: .3, metal: .9 }, 5); b.tube(B.clone().multiplyScalar(.955), B, .0021, .0019, { color: 0x3a3c3e, rough: .4, metal: .6 }, 5); }
  b.tube(V(-.05, 0, 0), V(.05, 0, 0), .014, .014, { color: BLK, rough: .3, metal: .5 }, 16); for (const s of [-1, 1]) b.tube(V(s * .026, 0, 0), V(s * .031, 0, 0), .031, .031, { color: BLK, rough: .3, metal: .5 }, 20);
  { const sh = new THREE.Shape(); const r = front ? .09 : .08; const m = 48; for (let i = 0; i <= m; i++) { const a = i / m * Math.PI * 2, q = r - (i % 4 < 2 ? 0 : .004); i ? sh.lineTo(Math.cos(a) * q, Math.sin(a) * q) : sh.moveTo(q, 0); } const hole = new THREE.Path(); hole.absarc(0, 0, r - .017, 0, 7, true); sh.holes.push(hole); const g = new THREE.ExtrudeGeometry(sh, { depth: .0018, bevelEnabled: false }); g.rotateY(Math.PI / 2); g.translate(-.044, 0, 0); b.add(g, { color: 0xb8bbbd, rough: .28, metal: 1 }); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; b.tube(V(-.043, Math.cos(a) * .02, Math.sin(a) * .02), V(-.043, Math.cos(a + .5) * (r - .015), Math.sin(a + .5) * (r - .015)), .0032, .0024, { color: 0x24272a, rough: .4, metal: .8 }, 6); } }
  return b;
}
export class Rig {
  constructor(style = 'delivery') {
    const road = style === 'road', city = style === 'city';
    const paint = road ? 0xf1f0e8 : city ? 0x859261 : style === 'trail' ? 0xe85e16 : PAINT;
    const g = this.root = new THREE.Group(); this.meshes = []; const add = (geo, mat, parent) => { const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; parent.add(m); this.meshes.push(m); return m; };
    this.mPaint = solidMat({ mud: .5, clear: 1, deco: 1 }); this.mPaint2 = solidMat({ mud: .5, clear: 1, deco: 2 }); this.mPart = solidMat({ mud: .35 }); this.mTire = solidMat({ mud: .85 }); this.mSkin = solidMat({}); this.mCloth = solidMat({ cloth: 1, side: THREE.DoubleSide });
    // ---- 前三角（碳纖造型的錐形管）----
    { const b = new Builder(), o = { color: paint, rough: .32, metal: .25 }; const hb = P(.312, .852), dt = [P(.300, .862), P(.17, .64), P(.0, .43), P(-.115, .358)];
      const loft = (pts, r, t0 = 0, t1 = 1, a0 = 0, a1 = 1, slant = 0) => { const c = new THREE.CatmullRomCurve3(pts), n = 28, s = 16, p = [], N = [], ix = []; for (let i = 0; i <= n; i++) { const at = t0 + (t1 - t0) * i / n, X = V(1, 0, 0);
        let C,Y,w,h;
        const sample=t=>{
          C=c.getPoint(t);
          Y=c.getTangent(t).cross(X).normalize();
          [w,h]=r(t);
        };
        if(!slant)sample(at); for (let k = 0; k <= s; k++) { const a = (a0 + (a1 - a0) * k / s) * Math.PI * 2, e = .72, cx = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** e, cy = Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** e; if(slant)sample(at-slant*cx); const q = C.clone().addScaledVector(X, cx * w).addScaledVector(Y, cy * h); p.push(q.x, q.y, q.z); const m = X.clone().multiplyScalar(cx / w).addScaledVector(Y, cy / h).normalize(); N.push(m.x, m.y, m.z); } if (i) for (let k = 0; k < s; k++) { const a = (i - 1) * (s + 1) + k, d = a + s + 1; ix.push(a, a + 1, d, a + 1, d + 1, d); } } const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); G.setIndex(ix); return G; };
      b.add(loft(dt, t => [lerp(.024, .030, t), lerp(.036, .032, t)]), o); b.add(loft(dt, t => { const q = .0022 * smooth(.42, .46, t); return [lerp(.024, .030, t) + q, lerp(.036, .032, t) + q]; }, .42, .97, .54, .96), { color: 0x141516, rough: .78 }); /* 下管護片 */ b.add(loft([P(.285, .918), P(.10, .835), P(-.08, .755), P(-.228, .700)], t => [lerp(.020, .015, t), lerp(.028, .016, t)]), o);
      b.add(loft([P(-.13, .345), P(-.165, .47), P(-.205, .60), P(-.249, .755)], t => [lerp(.030, .018, t), lerp(.030, .018, t)]), o); b.add(loft([P(-.223, .665), P(-.15, .70), P(-.05, .765)], () => [.011, .011]), o);
      if (road) {
        // 白色上管的三條斜色帶，沿車架曲面包覆。
        const top=[P(.285,.918),P(.10,.835),P(-.08,.755),P(-.228,.700)];
        for (const [start,end,color] of [[.24,.28,0xf8de39],[.28,.32,0x185eb7],[.32,.52,0x08b8cc]]) {
          b.add(loft(top,t=>[lerp(.020,.015,t)+.0007,lerp(.028,.016,t)+.0007],start,end,0,1,.024),{color,rough:.3,metal:.22});
        }
      }
      b.tube(P(.318, .836), HTOP, .029, .026, o, 22); b.tube(P(.3215, .829), P(.3165, .841), .031, .031, { color: BLK, rough: .3, metal: .6 }, 22); b.tube(HTOP, HTOP.clone().addScaledVector(AX, .012), .026, .023, { color: BLK, rough: .3, metal: .6 }, 22);
      b.tube(BB.clone().add(V(-.045, 0, 0)), BB.clone().add(V(.045, 0, 0)), .026, .026, { color: BLK, rough: .35, metal: .5 }, 22); b.tube(PIV.clone().add(V(-.036, 0, 0)), PIV.clone().add(V(.036, 0, 0)), .015, .015, { color: ALU, rough: .3, metal: .9 }, 18);
      for (const s of [-1, 1]) b.curve([P(.010, .452, s * .018), P(.030, .490, s * .024), P(.035, .515, s * .024)], .0095, o, 10, 8); add(b.build(), this.mPaint, g); }
    { const b = new Builder(); // 水壺與水壺架、變速線
      const d = P(.10, .62).sub(P(.02, .505)).normalize(); const a = P(.100, .668); b.tube(a.clone().addScaledVector(d, -.03), a.clone().addScaledVector(d, .125), .035, .035, { color: 0xd8d6cc, rough: .45 }, 20); b.tube(a.clone().addScaledVector(d, .125), a.clone().addScaledVector(d, .148), .034, .018, { color: 0xd8d6cc, rough: .45 }, 20); b.tube(a.clone().addScaledVector(d, .148), a.clone().addScaledVector(d, .168), .013, .010, { color: 0x2b2d2f, rough: .5 }, 14); for (const s of [-1, 1]) b.curve([a.clone().addScaledVector(d, -.03).add(V(s * .037, 0, 0)), a.clone().addScaledVector(d, .03).add(V(s * .038, 0, -.01)), a.clone().addScaledVector(d, .07).add(V(s * .026, .02, -.022))], .003, { color: BLK, rough: .4 }, 12, 6); add(b.build(), this.mPart, g); }
    // ---- 座管與坐墊 ----
    { this.seat = new THREE.Group(); g.add(this.seat); const b = new Builder(), top = P(-.324, 1.030), low = P(-.250, .757); const st = new Builder(); st.tube(low, low.clone().lerp(top, .08), .0195, .0195, { color: BLK, rough: .4, metal: .5 }, 18); add(st.build(), this.mPart, g); b.tube(low.clone().lerp(top, -.35), top.clone().add(V(0, -.03, 0)), .0152, .0152, { color: 0x2a2c2f, rough: .18, metal: .8 }, 18); for (const s of [-1, 1]) b.curve([P(-.40, 1.005, s * .020), P(-.33, .992, s * .022), P(-.24, 1.004, s * .012)], .0035, { color: ALU, rough: .3, metal: .9 }, 12, 6);
      const sg = new THREE.SphereGeometry(1, 28, 16), q = sg.attributes.position; for (let i = 0; i < q.count; i++) { let x = q.getX(i), y = q.getY(i), z = q.getZ(i); const t = (z + 1) / 2, w = lerp(.018, .073, smooth(.25, .92, t)); const yy = (y > 0 ? y * .020 : y * .030) + .012 * smooth(.6, 1, t) - .008 * Math.sin(t * Math.PI) - .010 * x * x; q.setXYZ(i, x * w, yy, z * .135); } sg.computeVertexNormals(); b.add(sg, { color: 0x1b1b1c, rough: .62, m: new THREE.Matrix4().makeTranslation(0, 1.030 - WR, .325) }); add(b.build(), this.mPart, this.seat); }
    // ---- 後搖臂、後輪、避震 ----
    this.swing = new THREE.Group(); this.swing.position.copy(PIV); g.add(this.swing); { const b = new Builder(), o = { color: paint, rough: .32, metal: .25 }, L = p => p.clone().sub(PIV); for (const s of [-1, 1]) { b.curve([L(P(-.165, .43, s * .024)), L(P(-.26, .405, s * .040)), L(P(-.42, .385, s * .062)), L(P(-.575, WR, s * .068))], .0125, o, 20, 10); b.curve([L(P(-.575, WR + .012, s * .067)), L(P(-.44, .50, s * .056)), L(P(-.32, .605, s * .036)), L(P(-.235, .640, s * .026))], .0095, o, 20, 10); b.tube(L(P(-.575, WR, s * .056)), L(P(-.575, WR, s * .078)), .015, .013, { color: BLK, rough: .35, metal: .6 }, 14); } b.curve([L(P(-.250, .4075, .0385)), L(P(-.33, .3955, .050)), L(P(-.42, .385, .062)), L(P(-.505, .3755, .0655))], .0142, { color: 0x141516, rough: .82 }, 18, 12); /* 鏈撐護膠 */ b.tube(L(P(-.30, .49, -.04)), L(P(-.30, .49, .04)), .009, .009, o, 10); b.box(L(P(-.505, .440, -.052)), V(.022, .05, .036), { color: BLK, rough: .35, metal: .4 }); add(b.build(), this.mPaint2, this.swing); }
    this.wR = new THREE.Group(); this.wR.position.copy(RH).sub(PIV); this.swing.add(this.wR); { const b = wheel(false,style); const R = [51, 45, 39, 33, 28, 24, 21, 18, 16, 14, 12, 10]; R.forEach((t, i) => { const r = t * .0127 / 2 / Math.PI, x = .024 + i * .0033; const sh = new THREE.Shape(), m = t * 2; for (let k = 0; k <= m; k++) { const a = k / m * Math.PI * 2, q = r + (k & 1 ? .0028 : -.0022); k ? sh.lineTo(Math.cos(a) * q, Math.sin(a) * q) : sh.moveTo(q, 0); } const h = new THREE.Path(); h.absarc(0, 0, r * .72, 0, 7, true); sh.holes.push(h); const G = new THREE.ExtrudeGeometry(sh, { depth: .0016, bevelEnabled: false }); G.rotateY(Math.PI / 2); G.translate(x, 0, 0); /* 每片由外往內變暗：不然十二片同一個法線、同一種反光，遠看是一塊灰圓盤 */ const gp = G.attributes.position, gc = []; for (let k = 0; k < gp.count; k++) { const e = lerp(.018, i & 1 ? .20 : .30, smooth(.80, 1, Math.hypot(gp.getY(k), gp.getZ(k)) / r)); gc.push(e, e * 1.02, e * 1.05); } G.setAttribute('color', new THREE.Float32BufferAttribute(gc, 3)); b.add(G, { rough: .42, metal: 1 }); }); b.tube(V(.022, 0, 0), V(.062, 0, 0), .024, .017, { color: 0x44474a, rough: .4, metal: .8 }, 20); this.mwR = add(b.build(), this.mTire, this.wR); }
    { const b = new Builder(), k = { color: BLK, rough: .3, metal: .5 }; b.tube(V(0, .012, 0), V(0, .128, 0), .0215, .0215, k, 22); b.tube(V(0, .124, 0), V(0, .136, 0), .0235, .0205, { color: 0x2f4a43, rough: .3, metal: .6 }, 22); b.tube(V(0, -.012, 0), V(0, .016, 0), .012, .016, { color: ALU, rough: .3, metal: .9 }, 16); b.tube(V(-.026, 0, 0), V(.026, 0, 0), .0075, .0075, { color: ALU, rough: .3, metal: .9 }, 14); this.shA = add(b.build(), this.mPart, g);
      const c = new Builder(), y = { color: 0x202326, rough: .35, metal: .4 }; c.tube(V(0, .084, 0), V(0, .205, 0), .0125, .0125, { color: 0xc9b277, rough: .15, metal: 1 }, 18); /* 叉臂：從座管兩側繞過去接後三角 */ for (const s of [-1, 1]) c.curve([V(s * .030, 0, 0), V(s * .031, .045, 0), V(s * .027, .074, 0), V(0, .088, 0)], .0068, y, 16, 8); c.tube(V(-.034, 0, 0), V(.034, 0, 0), .0085, .0085, { color: ALU, rough: .3, metal: .9 }, 14); this.shB = add(c.build(), this.mPart, g); }
    { const b = new Builder(); b.tube(V(.055, -.02, 0), V(.055, .008, 0), .012, .010, { color: BLK, rough: .4, metal: .4 }); b.tube(V(.050, 0, 0), V(.050, -.075, .012), .008, .006, { color: BLK, rough: .4, metal: .4 }); for (const y of [-.026, -.088]) b.tube(V(.046, y, .006), V(.052, y, .006), .021, .021, { color: 0x33363a, rough: .5 }, 16); this.mech = add(b.build(), this.mPart, this.swing); this.mech.position.copy(P(-.575, WR - .02)).sub(PIV); }
    // ---- 前叉、龍頭、把手（繞轉向軸）----
    this.fork = new THREE.Group(); this.fork.position.copy(CROWN); g.add(this.fork); const LF = p => p.clone().sub(CROWN); { const b = new Builder(), k = { color: BLK, rough: .35, metal: .35 }; const c0 = CROWN.clone().addScaledVector(FWD, .012); if(!road&&!city){
      b.rbox(LF(c0), V(.145, .034, .052), .013, k, new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), AX)); for (const s of [-1, 1]) b.tube(LF(c0).add(V(s * .062, 0, 0)), LF(c0).addScaledVector(AX, -.30).add(V(s * .062, 0, 0)), .0175, .0175, { color: 0x8c7a55, rough: .14, metal: 1 }, 20);
      if(style==='trail')for(const side of [-1,1]){
        const centre=LF(c0).add(V(side*.062,0,0));
        b.tube(centre,centre.clone().addScaledVector(AX,.022),.016,.015,{color:0x1786c0,metal:.74,rough:.27},16);
        b.tube(centre.clone().addScaledVector(AX,.022),centre.clone().addScaledVector(AX,.025),.010,.010,k,8);
      }
      }
      const chrome={color:0xc6ced0,metal:.87,rough:.23};
      const stem=city?chrome:k;
      const st = HTOP.clone().addScaledVector(AX, .030); b.tube(LF(HTOP.clone().addScaledVector(AX, .010)), LF(HTOP.clone().addScaledVector(AX, .052)), .0195, .0195, stem, 20); const cl = st.clone().addScaledVector(FWD, .045); b.tube(LF(st), LF(cl), .018, .020, stem, 16); b.tube(LF(cl).add(V(-.026, 0, 0)), LF(cl).add(V(.026, 0, 0)), .0215, .0215, stem, 20); this.clamp = cl.clone();
      if(style!=='delivery'){
        const cap=LF(HTOP).addScaledVector(AX,.052);
        b.tube(cap,cap.clone().addScaledVector(AX,.003),.018,.017,stem,24);
        b.tube(cap.clone().addScaledVector(AX,.003),cap.clone().addScaledVector(AX,.005),.006,.006,chrome,16);
        b.tube(cap.clone().addScaledVector(AX,.005),cap.clone().addScaledVector(AX,.006),.003,.003,k,6);
      }
      this.levers=[];
      const lever=(side,pivot,path,thickness,finish)=>{
        const shape=new Builder();
        shape.curve(path,thickness,finish,18,10);
        shape.ball(path.at(-1),V(.006,.006,.006),finish,null,10,8);
        const mesh=add(shape.build(),this.mPart,this.fork);
        mesh.position.copy(pivot);
        this.levers.push({side,mesh,road,bend:road?.9:city?1.32:1.17});
      };
      const bar = s => (city
        ? [V(0,0,0),V(s*.08,0,0),V(s*.158,.045,-.028),V(s*.208,.055,.006),V(s*.343,.059,.066)]
        : road
        ? [V(0,0,0),V(s*.065,0,0),V(s*.175,-.002,0),V(s*.222,.014,-.025),V(s*.224,.052,-.133)]
        : [V(0,0,0),V(s*.05,0,0),V(s*.12,.019,.004),V(s*.24,.026,.016),V(s*.38,.031,.036)]
      ).map(p => p.add(LF(cl)));
      for (const s of [-1,1]) {
        const B=bar(s), a=B[3].clone().lerp(B[4],.06), e=B[4];
        b.curve(B,.0128,city ? {color:0xcbd2d4, rough:.19, metal:.94} : {color:0x202224,rough:.38,metal:.3},26,12);
        const leather=city ? 0x9d5726 : 0x232323;
        b.tube(a,e,road?.021:.0158,road?.023:.0158,{color:leather,rough:.84},18);
        const axis=e.clone().sub(a).normalize();
        for(let i=0;i<12;i++){
          const p=a.clone().lerp(e,(i+.5)/12), r=road?.0225:.0172;
          b.tube(p.clone().addScaledVector(axis,-.0035),p.clone().addScaledVector(axis,.0035),r,r,{color:city?0xaa6936:0x2a2928,rough:.88},14);
        }
        if(road){
          // 公路車變把與下彎握位同隨前叉轉向，煞把向下延伸。
          const drop=[a,e.clone().add(V(0,-.06,0)),e.clone().add(V(s*.008,-.147,.027)),a.clone().add(V(s*.012,-.128,.109))];
          wrapTape(b,[B[1],B[2],B[3],a],.0155);
          b.tube(B[1].clone().add(V(-s*.007,0,0)),B[1].clone().add(V(s*.006,0,0)),.0158,.0158,k,16);
          const tape=wrapTape(b,drop,.0166);
          b.ball(e,V(.023,.038,.027),k,null,16,12);
          lever(s,e,[V(0,0,0),V(-s*.009,-.045,-.033),V(-s*.012,-.122,-.028),V(-s*.012,-.151,-.01)],.006,k);
          const tip=tape.getPoint(1),axis=tape.getTangent(1);
          b.tube(tip.clone().addScaledVector(axis,-.006),tip.clone().addScaledVector(axis,.003),.017,.017,k,20);
          b.ball(tip.clone().addScaledVector(axis,.003),V(.014,.014,.005),k,null,16,10);
          continue;
        }
        const m = B[3].clone().lerp(B[4], -.18);
        b.tube(m.clone().add(V(-s*.008,0,0)),m.clone().add(V(s*.008,0,0)),.0165,.0165,k,14);
        b.rbox(m.clone().add(V(s*.012,-.010,-.028)),V(.052,.018,.022),.007,k);
        const pivot=m.clone().add(V(s*.012,-.012,-.040));
        const path=[V(0,0,0),V(s*.033,-.006,city?-.006:-.018),V(s*.088,-.007,city?.011:-.012),V(s*.120,-.006,city?.048:-.006)];
        if(style==='delivery')b.curve(path.map(v=>v.add(pivot)),.0042,{color:ALU,rough:.3,metal:.8},14,8);
        else lever(s,pivot,path,.0042,city?chrome:k);
        if (s > 0) { b.rbox(m.clone().add(V(-.012, -.026, .008)), V(.03, .02, .03), .006, k); b.box(m.clone().add(V(.006, -.034, .022)), V(.018, .006, .02), k); }
      }
      if(style!=='delivery')brakeLines(b,bar,LF(cl),LF(HTOP),road,city);
      else {
        const T = (a, b2, c, d) => b.curve([a, b2, c, d], .0024, { color: 0x101010, rough: .5 }, 20, 6); const cb = LF(cl); T(cb.clone().add(V(-.185, .012, -.02)), cb.clone().add(V(-.10, .02, -.075)), cb.clone().add(V(-.03, -.06, -.07)), cb.clone().add(V(-.045, -.20, .035))); T(cb.clone().add(V(.185, .012, -.02)), cb.clone().add(V(.10, .025, -.08)), cb.clone().add(V(.02, -.055, -.075)), cb.clone().add(V(.02, -.13, .06))); T(cb.clone().add(V(.19, -.004, .0)), cb.clone().add(V(.10, -.012, -.07)), cb.clone().add(V(.01, -.07, -.06)), cb.clone().add(V(-.02, -.14, .06)));
      }
      this.mFork = add(b.build(), this.mPart, this.fork); this.gripL = [-1, 1].map(s => { const B = bar(s); return { s, c: B[3].clone().lerp(B[4], .52), d: B[4].clone().sub(B[3]).normalize() }; }); }
    this.lower = new THREE.Group(); this.fork.add(this.lower); { const b = new Builder(), k = { color: 0x1c1e20, rough: .3, metal: .2 }, ho = LF(FH);
      if(road||city){
        const enamel={color:paint,rough:.27,metal:.24};
        for(const side of [-1,1]){
          const axle=ho.clone().add(V(side*.049,0,0));
          const shoulder=V(side*.037,-.059,-.029);
          const mid=V(side*.046,-.30,-.147);
          b.tube(V(side*.013,.018,0),shoulder,.022,.018,enamel,16);
          b.tube(shoulder,mid,.018,.013,enamel,16);
          b.tube(mid,axle,.013,.010,enamel,16);
          b.tube(axle,axle.clone().add(V(side*.014,0,0)),.014,.011,k,14);
        }
        this.blades=add(b.build(),this.mPart,this.fork);
        this.blades.matrixAutoUpdate=false;
      }else{
      for (const s of [-1, 1]) { const top = LF(CROWN).addScaledVector(FWD, .012).addScaledVector(AX, -.235).add(V(s * .062, 0, 0)), bot = ho.clone().addScaledVector(FWD, -.034).addScaledVector(AX, -.01).add(V(s * .062, 0, 0)); b.tube(bot, top, .020, .0235, k, 18); b.tube(top, top.clone().addScaledVector(AX, .008), .0245, .022, { color: 0x0c0c0c, rough: .7 }, 18); b.tube(ho.clone().add(V(s * .05, 0, 0)), ho.clone().add(V(s * .078, 0, 0)), .014, .014, k, 14); b.tube(bot, ho.clone().add(V(s * .062, 0, 0)), .019, .016, k, 12); } const t0 = LF(CROWN).addScaledVector(AX, -.20); b.curve([t0.clone().add(V(-.062, 0, 0)), t0.clone().addScaledVector(FWD, .02).addScaledVector(AX, .055).add(V(-.045, 0, 0)), t0.clone().addScaledVector(FWD, .022).addScaledVector(AX, .070), t0.clone().addScaledVector(FWD, .02).addScaledVector(AX, .055).add(V(.045, 0, 0)), t0.clone().add(V(.062, 0, 0))], .0135, k, 24, 10); b.box(ho.clone().add(V(-.060, .066, .052)), V(.024, .052, .034), k); add(b.build(), this.mPart, this.lower);
      }
      // 前擋泥板
      const fe = new Builder(), sh = new THREE.PlaneGeometry(1, 1, 14, 30), q = sh.attributes.position; // 有弧面、兩端收窄，用束帶綁在前叉橋上
      for (let i = 0; i < q.count; i++) { const u = q.getX(i) * 2, t = q.getY(i) + .5, a = lerp(.62, 1.74, t), w = .041 * (1 - .42 * smooth(.62, 1, t)) * Math.sqrt(1 - .75 * smooth(.93, 1, t)) * (1 - .25 * smooth(.10, 0, t)), r = .398 - .017 * u * u - .006 * smooth(.8, 1, t); q.setXYZ(i, u * w, Math.sin(a) * r, Math.cos(a) * r); } sh.computeVertexNormals(); fe.add(sh, { color: 0x1d1f21, rough: .48 });
      for (const s of [-1, 1]) { const A = (a, r, x) => V(s * x, Math.sin(a) * r, Math.cos(a) * r); fe.curve([A(1.16, .4005, .012), A(1.16, .397, .030), A(1.16, .386, .044), A(1.16, .372, .050)], .0032, { color: 0x0e0e0e, rough: .5 }, 12, 6); fe.curve([A(.98, .4005, .010), A(.98, .397, .028), A(1.02, .388, .042), A(1.08, .374, .050)], .0032, { color: 0x0e0e0e, rough: .5 }, 12, 6); } this.fender = add(fe.build(), solidMat({ mud: .8, side: THREE.DoubleSide }), this.lower); this.fender.position.copy(ho); this.fender.visible=city||style==='delivery'; }
    this.wF = new THREE.Group(); this.wF.position.copy(LF(FH)); this.lower.add(this.wF); add(wheel(true,style).build(), this.mTire, this.wF);
    // ---- 曲柄、踏板、鏈條 ----
    this.crank = new THREE.Group(); this.crank.position.copy(BB); g.add(this.crank); { const b = new Builder(), k = { color: 0x26282b, rough: .3, metal: .55 }; const r = 32 * .0127 / 2 / Math.PI; const sh = new THREE.Shape(); for (let i = 0; i <= 64; i++) { const a = i / 64 * Math.PI * 2, q = r + (i & 1 ? .003 : -.0025); i ? sh.lineTo(Math.cos(a) * q, Math.sin(a) * q) : sh.moveTo(q, 0); } const h = new THREE.Path(); h.absarc(0, 0, r * .78, 0, 7, true); sh.holes.push(h); const G = new THREE.ExtrudeGeometry(sh, { depth: .0024, bevelEnabled: false }); G.rotateY(Math.PI / 2); G.translate(.044, 0, 0); b.add(G, { color: 0x55595c, rough: .3, metal: 1 }); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .6; b.tube(V(.045, 0, 0), V(.045, Math.cos(a) * r * .85, Math.sin(a) * r * .85), .009, .006, k, 8); } for (const s of [-1, 1]) { b.tube(V(s * .062, 0, 0), V(s * .072, -CR * s, 0), .0135, .0105, { ...k, sz: .8 }, 14); b.tube(V(s * .045, 0, 0), V(s * .07, 0, 0), .016, .016, k, 16); b.tube(V(s * .066, -CR * s, 0), V(s * .083, -CR * s, 0), .012, .012, k, 14); } add(b.build(), this.mPart, this.crank); }
    this.pedal = [-1, 1].map(s => { const G = new THREE.Group(); g.add(G); const b = new Builder(), k = { color: 0x3b3d3f, rough: .4, metal: .7 }; b.tube(V(-s * .035, 0, 0), V(s * .05, 0, 0), .0055, .0055, { color: ALU, rough: .3, metal: 1 }, 8); for (const z of [-.046, .046]) b.box(V(0, 0, z), V(.088, .013, .010), k); for (const x of [-.042, 0, .042]) b.box(V(x, 0, 0), V(.009, .013, .095), k); for (const x of [-.036, -.012, .012, .036]) for (const z of [-.046, .046]) b.tube(V(x, .006, z), V(x, .0105, z), .0018, .0018, { color: ALU, rough: .3, metal: 1 }, 5); add(b.build(), this.mPart, G); return G; });
    { const b = new Builder(); for (const s of [-1, 1]) b.rbox(V(s * .0024, 0, 0), V(.001, .0082, .0150), .0004, { color: 0x54575a, rough: .46, metal: 1 }); b.tube(V(-.003, 0, .006), V(.003, 0, .006), .0036, .0036, { color: 0x3e4144, rough: .5, metal: 1 }, 6); this.NCH = 116; this.chain = new THREE.InstancedMesh(b.build(), this.mPart, this.NCH); this.chain.frustumCulled = false; g.add(this.chain); this.meshes.push(this.chain); }
    // ================= 車手 =================
    const C = { style, cuff:city?1.46:road||style==='trail'?.89:0, jacket: city ? 0xe3d3b9 : road ? 0x4794aa : style === 'trail' ? 0x536250 : 0xb0502a, jacket2: city ? 0xbca98f : 0x33393b, short: city ? 0xc1986c : 0x2f353a, short2: city ? 0xb88f65 : 0x22272b, skin: style==='delivery'?0xbd9076:0xd19a77, sock: 0xc9c3b2, pack: 0x4c5641, pack2: 0x343b2f, pack3: 0x596449, strap: 0x343a2f };
    { const b = new Builder(), q = this.gripL.reduce((a, c) => c.s < a.s ? c : a), o = road ? LF(this.clamp).add(V(-.15,.014,0)) : q.c.clone().addScaledVector(q.d, -q.s * q.s * .105).add(V(0, .012, -.004)); b.tube(o, o.clone().add(V(0, .016, 0)), .010, .008, { color: 0x1c1e20, rough: .5 }, 12); b.tube(o.clone().add(V(0, .016, 0)), o.clone().add(V(0, .021, 0)), .021, .021, { color: 0xb8bbbd, rough: .22, metal: 1 }, 26); b.ball(o.clone().add(V(0, .021, 0)), V(.0225, .0185, .0225), { color: city ? 0xcfd4d3 : 0xc79a3c, rough: .16, metal: 1 }, null, 28, 18); b.ball(o.clone().add(V(0, .0405, 0)), V(.0035, .003, .0035), { color: 0xead9a2, rough: .2, metal: 1 }, null, 10, 8); if(!road)b.tube(o.clone().add(V(-.010, .012, .012)), o.clone().add(V(-.017, .013, .026)), .0030, .0050, { color: 0x1c1e20, rough: .5 }, 8); this.bellAt = o; add(b.build(), this.mPart, this.fork); }
    this.bike = new Set(this.meshes); /* 只有車：交割台旁那輛舊車用同一套外形 */
    // 手套：固定在把手座標，永遠握著
    const handPose=this.gripL.map(({s,c,d})=>{
      const rotation=new THREE.Quaternion();
      if(!road)rotation.setFromUnitVectors(V(s,0,0),d);
      const matrix=new THREE.Matrix4().compose(c,rotation,V(1,1,1));
      const hand=press=>{
        const b=new Builder();
        const g=gear.glove(s,press,style==='delivery'?false:style);
        b.add(g,{rough:road||city?.58:.8,m:matrix});
        const geo=b.build();
        if(this.levers.length){
          // 用握把局部座標分出食指，拇指按鈴的三種姿勢共用同一彎曲軸。
          const p=g.attributes.position,weight=new Uint8Array(p.count);
          for(let i=0;i<p.count;i++){
            const z=p.getZ(i),x=p.getX(i)*s;
            const w=road?smooth(-.038,-.062,z):smooth(-.032,-.052,z)*smooth(-.017,-.028,x);
            weight[i]=Math.round(w*255);
          }
          geo.setAttribute('aCurl',new THREE.Uint8BufferAttribute(weight,1,true));
          geo.setAttribute('aHand',p);
        }
        return geo;
      };
      const wrist=road||city?gear.gripWrist(s,style).applyQuaternion(rotation):V(-s*.004,.034,.060);
      const lever=this.levers.find(q=>q.side===s);
      if(lever){
        lever.joint=(road?V(s*.030,.026,-.038):V(-s*.033,.018,-.040)).applyMatrix4(matrix);
        lever.axis=V(1,0,0).applyQuaternion(rotation);
        lever.curl=new THREE.Matrix4();
        lever.turn=new THREE.Vector3();
      }
      return {hand,wrist:wrist.add(c),lever};
    });
    this.invFork=new THREE.Quaternion();
    this.armAxis=road||city?[V(0,0,0),V(0,0,0)]:null;
    this.gloves=handPose.map(({hand,lever,wrist},i)=>add(hand(0),solidMat({
      cloth:road||city?0:.35,curl:lever?.curl,wrist,axis:this.armAxis?.[i]
    }),this.fork));
    const left=this.gripL.findIndex(q=>q.s<0),m=this.gloves[left];
    this.thumb={m,g:[m.geometry,handPose[left].hand(1),handPose[left].hand(2)],t:9,reach:0};
    this.wristL=handPose.map(p=>p.wrist);
    if(road){
      const b=new Builder(),handle={color:0x212327,rough:.46};
      const end=this.gripL[left].c.clone().add(V(.056,.001,.025));
      b.curve([this.bellAt.clone().add(V(-.010,.011,0)),this.bellAt.clone().add(V(-.024,.013,-.03)),end],.0035,handle,10,8);
      b.rbox(end,V(.019,.007,.013),.003,handle);
      add(b.build(),this.mPart,this.fork);
    }
    // 鞋：跟著踏板
    this.shoe = [-1, 1].map(s => { const G = new THREE.Group(); g.add(G); add(gear.shoe(s), solidMat({ mud: .5, cloth: .3, deco: 3 }), G); return G; });
    // 頭與安全帽
    this.head = new THREE.Group(); g.add(this.head); add(gear.head(), solidMat({}), this.head); add(gear.glasses(), solidMat({ clear: 1 }), this.head); add(gear.helmet(), solidMat({ clear: .3 }), this.head);
    this.pack = new THREE.Group(); g.add(this.pack); add(gear.pack(C), solidMat({ cloth: .5 }), this.pack);
    for (const m of this.meshes) m.renderOrder = 1;
    this.st = { stand: 0, lean: 0, look: 0, bounce: 0, bv: 0, crouch: 0, back: 0, foot: 0, sway: 0, ph: 0 }; this.q = new THREE.Quaternion(); this.tmp = V(0, 0, 0); this.shScene = null;
    // 以坐姿、曲柄水平為靜止姿勢雕身體，之後只做蒙皮
    this.update({ lean: 0, yaw: 0, pitch: 0, crash: 0, crashT: 0, cad: 0, stand: 0, crank: Math.PI / 2, whip: 0, x: 0, y: 0, z: 0, cF: SAG_F, cR: SAG_R, steer: 0, wheelF: 0, wheelR: 0, cFv: 0, cRv: 0, ground: 1, speed: 5, acc: 0, tuck: 0, hopHold: 0, foot: 0, gear: 5 }, 1);
    this.body = new Body(this.J, C, ghostFS()); for (const m of this.body.meshes) { m.renderOrder = 1; g.add(m); this.meshes.push(m); }
  }
  // 雙骨 IK：回傳中間關節位置
  ik(a, c, l1, l2, pole, out) { const d = this.tmp.copy(c).sub(a), L = clamp(d.length(), .05, (l1 + l2) * .9995); d.normalize(); const cos = clamp((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1), k = pole.clone().addScaledVector(d, -pole.dot(d)).normalize(); out.copy(a).addScaledVector(d, l1 * cos).addScaledVector(k, l1 * Math.sqrt(Math.max(0, 1 - cos * cos))); return k; }
  // 第一人稱：藏起會擋住鏡頭的部分，留下手臂、手、腿與車
  setFirst(on, w = 0) { this.fp = on; this.fw = w; const all = !on || w > .5; this.head.visible = this.pack.visible = !on; this.body.core.visible = this.body.limb.visible = all; this.body.fp.visible = !all; this.body.u.uEye.value = on && all ? .25 : 0; /* 直視前方只畫手腳；轉頭低頭時畫整個身體，貼著眼睛的領口切掉 */ }
  ring() { this.thumb.t = 0; }
  squeeze(front,rear,dt){
    const ease=1-Math.exp(-18*dt);
    for(const {side,mesh,road,bend,axis:hinge,joint,curl,turn} of this.levers){
      const pressure=side>0?front:Math.max(front,rear);
      const axis=road?'x':'y';
      const target=pressure*(road?-.16:-side*.19);
      mesh.rotation[axis]+=(target-mesh.rotation[axis])*ease;
      const angle=mesh.rotation[axis];
      curl.makeRotationAxis(hinge,angle*bend*(road?1:side));
      curl.setPosition(turn.copy(joint).applyMatrix4(curl).negate().add(joint));
    }
  }
  update(p, dt, look = 0) {
    { const T = this.thumb, t = T.t += dt; T.m.geometry = T.g[p.crash ? 0 : t < .05 ? 1 : t < .20 ? 2 : t < .30 || T.reach ? 1 : 0]; }
    const s = this.st, g = this.root, k = (a, b, r) => damp(a, b, r, dt); // p：物理狀態
    s.lean = p.lean; const qy = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), -p.yaw), qx = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), p.pitch), fall = p.crash ? layAt(p.kind, p.crashT) : 0, side = p.crashSide || 1; const pedal = p.cad > 8 ? 1 : 0; const cut = smooth(.20, .48, Math.abs(p.lean)) * (1 - pedal) * sat(p.speed / 4), stT = Math.max(p.stand, (p.hopHold || 0) * .9, cut * .75); s.stand = k(s.stand, stT, 7);
    const swayT = p.stand > .8 && pedal ? Math.sin(p.crank) * .13 : 0; s.sway = k(s.sway, swayT, 14); const lean = p.lean + (p.roll || 0) + s.sway + p.whip * .7 + fall * 1.35 * side - (p.crash ? p.lieR || 0 : 0) - .15 * s.foot; const ql = new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), -lean), qw = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), -p.whip * .55); g.quaternion.copy(qy).multiply(qx).multiply(qw).multiply(ql);
    const up = V(0, 1, 0).applyQuaternion(qy.clone().multiply(qx)); g.position.set(p.x, p.y + (p.crash ? (p.hopV || 0) + (p.lieY || 0) : 0), p.z).addScaledVector(up, -HC - WR); g.position.add(V(0, 1, 0).applyQuaternion(g.quaternion).multiplyScalar(WR));
    // 避震
    const dF = clamp(p.cF, 0, .14) - SAG_F, dR = clamp(p.cR, 0, .13) - SAG_R; this.lower.position.copy(AX).multiplyScalar(dF / .914);
    if(this.blades){
      // 叉肩固定，將輪軸的位移依高度分配到前叉，與物理接地點保持一致。
      const m=this.blades.matrix.elements;
      m[5]=1+this.lower.position.y/(FH.y-CROWN.y);
      m[6]=this.lower.position.z/(FH.y-CROWN.y);
      this.blades.matrixWorldNeedsUpdate=true;
    }
    const arm = .41; this.swing.rotation.x = -Math.asin(clamp(dR / arm, -.5, .5)); this.swing.updateMatrix(); this.fork.quaternion.setFromAxisAngle(AX, -p.steer); this.wF.rotation.x = -p.wheelF; this.wR.rotation.x = -p.wheelR;
    { const rk = P(-.235, .640).sub(PIV).applyQuaternion(this.swing.quaternion).add(PIV), fx = P(.035, .515), d = rk.clone().sub(fx); this.shA.position.copy(fx); this.shA.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); this.shB.position.copy(rk); this.shB.quaternion.setFromUnitVectors(V(0, 1, 0), d.negate().normalize()); }
    // 滑行時踏板轉到水平
    /* 停車：右踏板停在前下方，膝蓋才不會頂到車頭；滑行壓彎：外側踏板踩到底 */ const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)); s.cro = k(s.cro || 0, pedal ? 0 : p.foot > .3 ? wrap(-1.12 - p.crank) : cut * wrap((p.lean > 0 ? Math.PI : 0) - p.crank), pedal ? 9 : 5); const cr = p.crank + s.cro; this.crank.rotation.x = -cr; const pd = [-1, 1].map((sd, i) => { const a = cr + (sd > 0 ? Math.PI : 0); const c = V(sd * .125, -Math.cos(a) * -CR, Math.sin(a) * CR * 1).add(BB); return c; });
    pd[0].set(-.125, BB.y + Math.cos(cr) * CR, BB.z - Math.sin(cr) * CR); pd[1].set(.125, BB.y - Math.cos(cr) * CR, BB.z + Math.sin(cr) * CR);
    // 姿勢：坐／站／重心後移
    s.bv += ((-(p.cFv + p.cRv) * .010 * p.ground - (p.ground < .5 ? -.05 : 0)) - s.bounce) * 160 * dt - s.bv * 15 * dt; s.bounce = clamp(s.bounce + s.bv * dt, -.13, .10); const slope = p.pitch, down = sat(-slope * 2.4) * sat((p.speed - 3) / 5), climb = sat(slope * 3.2); s.back = k(s.back, down * .15 + sat(-p.acc * .07) * .07, 5); s.crouch = k(s.crouch, p.tuck * .75 + (p.hopHold || 0) * .9 + (p.ground < .5 ? .55 : 0) + down * .3, 9); s.foot = k(s.foot, p.crash ? 0 : p.foot, 9); s.pad = k(s.pad || 0, Math.abs(p.vf || 0) > .12 ? 1 : 0, 8); s.att = k(s.att || 0, pedal ? 0 : stT, 7);
    const st = s.stand, bob = pedal ? Math.cos(cr * 2) * lerp(.004, .020, st) : Math.sin(performance.now() * 0) * 0; const seatY = 1.030 - WR + .098; this.seat.position.y = -.10 * sat(st * down * 1.5);
    const J = this.J = { sh: [], el: [], wr: [], an: [], hp: [], kn: [], ak: [], ln: [], lf: [] }; const seatH = V(0, seatY, .338), standH = V(0, seatY + lerp(.10, .045, s.att) - s.crouch * .13, lerp(lerp(.12, .37, s.att), .40, down) + s.back); const hip = seatH.clone().lerp(standH, st).add(V(-s.sway * .55 - p.lean * .05, bob + s.bounce * st + s.bounce * .25, s.back * .4 - climb * .085 * (1 - st))); hip.x -= p.lean * .11 * st; if (s.foot > .01) hip.lerp(V(-.004, .968 - WR, .040), smooth(0, 1, s.foot));
    const grips = this.wristL.map(w => w.clone().applyQuaternion(this.fork.quaternion).add(this.fork.position)); const gm = grips[0].clone().add(grips[1]).multiplyScalar(.5);
    /* 坐著踩時骨盆跟著腿左右起伏，上身輕輕往出力側帶 */ const rock = pedal * (1 - st); const TL = .50; let ang = lerp(.80, lerp(.88, .60, s.att), st) * (1 - s.foot) + 1.22 * s.foot - s.crouch * .30 - climb * .27 - p.tuck * .10 + Math.sin(this.time = (this.time || 0) + dt) * .008; const td = V(p.lean * lerp(.08, -.42, st) - s.sway * .3 + s.foot * .10 - rock * .014 * Math.sin(cr), Math.sin(ang), -Math.cos(ang)).normalize(); const neck = hip.clone().addScaledVector(td, TL); const sh0 = neck.clone().addScaledVector(td, -.045); const reach = sh0.distanceTo(gm), mx = .520; if (reach > mx) { const pull = gm.clone().sub(sh0).normalize().multiplyScalar(reach - mx); neck.add(pull); sh0.add(pull); hip.addScaledVector(pull, st * .5); }
    const yawT = -p.steer * .45, sd0 = V(Math.cos(yawT), -td.x, -Math.sin(yawT) * 1).normalize(), sdH = sd0.clone().add(V(0, -rock * .085 * Math.cos(cr), rock * .06 * Math.sin(cr))).normalize(), back = V(0, .7, .7).normalize(); const mid = hip.clone().lerp(neck, .5).add(back.multiplyScalar(.045 + s.crouch * .02)); J.hip = hip; J.mid = mid; J.neck = neck; J.sd = sd0;
    // 手臂
    const shs = [-1, 1].map((sd, i) => sh0.clone().addScaledVector(sd0, sd * .166).add(V(0, -.012, 0))); if (this.fp) shs.forEach((s, i) => s.lerp(V((i ? 1 : -1) * .27, this.head.position.y - .27 - (this.tourDrop || 0), .235 + (this.tourDrop || 0)), 1 - this.fw)); [0, 1].forEach(i => { const sd = i ? 1 : -1, e = V(0, 0, 0), pole = V(sd * lerp(.75, 1.05, Math.max(s.att, s.crouch)), -.66 + s.att * .10, .30) /* 手肘往外也往下，全朝外時從側面看會只剩一顆球 */; const kk = this.ik(shs[i], grips[i], .285, .262, pole, e); const n = grips[i].clone().sub(shs[i]).normalize().cross(kk).normalize(); J.sh[i] = shs[i]; J.el[i] = e; J.wr[i] = grips[i]; J.an[i] = n; });
    // 腳：踏板上，停車時單腳著地
    const gl = this.groundLocal, pw = s.pw = k(s.pw ?? pedal, pedal, 7); [0, 1].forEach(i => { const sd = i ? 1 : -1, ph = cr + (i ? Math.PI : 0); let ankP = lerp(.01, .10, pw) + lerp(.05, .20, pw) * Math.sin(ph - .6) - down * .24 - s.att * .05; /* 滑行與下坡壓腳跟，踩踏才勾腳尖 */ const pc = pd[i]; const G = this.pedal[i]; G.position.copy(pc); G.rotation.x = ankP * .6; const shoe = this.shoe[i]; const base = pc.clone().add(V(sd * .004, .031, .036)); let r = -ankP, fx = 0; if (i === 0 && s.foot > .01) { const f = smooth(0, 1, s.foot), pu = ((p.wheelR * WR / .467) % 1 + 1) % 1, pz = s.pad * (pu < .6 ? lerp(-.14, .14, pu / .6) : lerp(.14, -.14, smooth(.6, 1, pu))), py = s.pad * (pu < .6 ? 0 : Math.sin((pu - .6) / .4 * Math.PI) * .07), gp = V(-.315, .024 + py + (gl || 0), .04 + pz) /* 慢慢挪車時腳會一步一步撐 */.applyAxisAngle(V(0, 0, 1), lean).add(V(0, -WR, 0)); base.lerp(gp, f); base.y += Math.sin(f * Math.PI) * .05; r = lerp(r, 0, f); fx = f * .25; } shoe.position.copy(base); shoe.rotation.set(r, sd * -.10 + fx * .8, i === 0 ? lean * s.foot : 0); const ank = V(0, .066, .062).applyEuler(shoe.rotation).add(base); const hp = hip.clone().addScaledVector(sdH, sd * (.088 + .022 * s.foot)).add(V(0, -.055, -.005)); const kn = V(0, 0, 0), pole = V(sd * (.16 + p.lean * sd * .35 * (1 - pedal)) - fx * .6 + (i ? .62 * s.foot : 0), .35, -1); const kk = this.ik(hp, ank, .425, .415, pole, kn); const n = kk.clone().cross(ank.clone().sub(hp).normalize()).normalize(); J.hp[i] = hp; J.kn[i] = kn; J.ak[i] = ank; J.ln[i] = n.negate(); J.lf[i] = kk; });
    // 頭：看向前方與轉彎方向
    { const h = this.head; const hb = neck.clone().addScaledVector(td, .045).add(V(0, .055, -.012)); h.position.copy(hb); const lookYaw = clamp(-p.steer * .9 - p.lean * .55 - look, -1.1, 1.1); h.quaternion.setFromEuler(new THREE.Euler(clamp(-slope * .55 - .06 - s.crouch * .02, -.6, .5), lookYaw, p.lean * .62, 'YXZ')); const pk = this.pack, uu = neck.clone().sub(mid).normalize(), zz = sd0.clone().cross(uu).normalize(); pk.position.copy(mid).lerp(neck, .16).addScaledVector(zz, .098); pk.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(sd0, uu, zz)); }
    J.hb = this.head.position; J.hq = this.head.quaternion; { const n2 = J.hb.clone().add(V(0, .045, .016)); J.nk2 = n2; J.nk1 = neck.clone().add(n2.clone().sub(neck).normalize().multiplyScalar(.074)); } J.nk0 = 1; if (p.crash) { this.tb = 1; crashPose(this, p, J); const n2 = J.hb.clone().add(V(0, .045, .016).applyQuaternion(J.hq)); J.nk2 = n2; J.nk1 = J.neck.clone().add(n2.clone().sub(J.neck).normalize().multiplyScalar(.074)); } else if (this.tb) { this.tb = 0; for (const m of this.gloves) { m.position.set(0, 0, 0); m.quaternion.identity(); } } if (this.body) this.body.pose(J, sat(p.speed / 14));
    // 轉向、站姿會改變手肘和握把的夾角。手腕的受光沿前臂走。
    if(this.armAxis){
      this.invFork.copy(this.fork.quaternion).invert();
      for(let i=0;i<2;i++){
        const axis=this.armAxis[i];
        if(p.crash)axis.set(0,0,0);
        else axis.subVectors(J.el[i],J.wr[i]).normalize().applyQuaternion(this.invFork);
      }
    }
    // 鏈條
    { const rS = 32 * .0127 / 2 / Math.PI, gT = [51, 45, 39, 33, 28, 24, 21, 18, 16, 14, 12, 10][p.gear], rG = gT * .0127 / 2 / Math.PI, hub = this.wR.position.clone().applyQuaternion(this.swing.quaternion).add(PIV), x0 = .045, x1 = .026 + p.gear * .0033; const A = BB, B = hub, pul = [B.clone().add(V(0, -.050 - .02, -.002)), B.clone().add(V(0, -.110 - .02, -.012))]; const path = []; const arc = (c, r, a0, a1, x, n) => { for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); path.push(V(x, c.y + Math.sin(a) * r, c.z + Math.cos(a) * r)); } }; arc(B, rG, Math.PI * .5, -.25 * Math.PI, x1, 12); path.push(V(x1, pul[0].y, pul[0].z - .021)); path.push(V(x1, pul[1].y + .01, pul[1].z + .021), V(x1, pul[1].y - .021, pul[1].z)); arc(A, rS, -Math.PI * .5, -Math.PI * 1.5, x0, 14); path.push(path[0].clone()); let L = 0; const ls = [0]; for (let i = 1; i < path.length; i++) { L += path[i].distanceTo(path[i - 1]); ls.push(L); } const stp = L / this.NCH, off = ((cr * rS) % stp + stp) % stp; let j = 1; const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = V(1, 1, 1); for (let i = 0; i < this.NCH; i++) { const u = L - (i * stp + off) % L; j = 1; while (ls[j] < u && j < ls.length - 1) j++; const a = path[j - 1], b = path[j], t = (u - ls[j - 1]) / Math.max(1e-6, ls[j] - ls[j - 1]); const d = b.clone().sub(a).normalize(); q.setFromUnitVectors(V(0, 0, 1), d); m.compose(a.clone().lerp(b, t), q, e); this.chain.setMatrixAt(i, m); } this.chain.instanceMatrix.needsUpdate = true; }
    this.headPos = this.head.position; g.updateMatrixWorld(true);
  }
}
