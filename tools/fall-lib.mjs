// 摔車姿勢的量測：真的物理＋真的 Rig，在 Node 逐格推進，從關節表 J、鞋、手套量解剖角度、接地與連續性。
// 量法只看輸出，不引用被測模組的限制函式，才不會自己驗自己。
import * as THREE from 'three';
import * as P1 from '../src/bike/physics.js'; import { Rig as Rig1 } from '../src/bike/model.js';
import * as P2 from '../src/island/bike/physics.js'; import { Rig as Rig2 } from '../src/island/bike/model.js';
export const V = (x, y, z) => new THREE.Vector3(x, y, z), DEG = 180 / Math.PI;
export const IDLE = { pedal: 0, brake: 0, rear: 0, steer: 0, sprint: false, hop: false, pitch: 0 };
// 平地、坡地、起伏地。gx/gz 是坡度
export const ground = (gx = 0, gz = 0, bump = 0, obs = []) => { const height = (x, z) => gx * x + gz * z + bump * (Math.sin(x * 1.3) + Math.cos(z * 1.7)); return { zone: 'ground', height, normal(x, z, o = {}) { const e = .1, a = (height(x - e, z) - height(x + e, z)) / (2 * e), b = (height(x, z - e) - height(x, z + e)) / (2 * e), l = 1 / Math.hypot(a, 1, b); o.x = a * l; o.y = l; o.z = b * l; return o; }, water: () => -99, coverAt(x, z, o = {}) { return Object.assign(o, { grass: .5, path: 0, pathDist: 9, moist: .3, loose: 0, wet: 0, worn: 0 }); }, obstacles(x, z, r, cb) { for (const o of obs) if (Math.hypot(o.x - x, o.z - z) < o.r + r) cb(o); } }; };
export const TERRAIN = { flat: () => ground(), slope: () => ground(.10, .22), bumpy: () => ground(0, 0, .05), rock: () => ground(0, 0, 0, [{ x: .5, z: -3, r: .5, h: .6, kind: 'rock' }]) };
const rigs = {}; export const rigOf = ch => rigs[ch] ??= ch === 1 ? new Rig1() : new Rig2();
export const CASES = []; for (const terrain of ['flat', 'slope', 'bumpy', 'rock']) for (const side of [-1, 1]) { for (const kind of ['side', 'over', 'slam']) for (const v of [5, 9]) CASES.push({ ch: 1, kind, side, v, terrain }); for (const v of [4, 9]) CASES.push({ ch: 2, kind: 'fall', side, v, terrain }); }
export const nameOf = c => `ch${c.ch} ${c.kind} ${c.side < 0 ? 'L' : 'R'} v${c.v} ${c.terrain}`;
export function start(c) {
  const t = TERRAIN[c.terrain](), rig = rigOf(c.ch), phys = new (c.ch === 1 ? P1 : P2).BikePhysics(t); phys.hard = c.ch === 1; phys.reset(0, 0, c.yaw ?? .3, c.v); phys.crank = c.crank ?? 1.1; phys.lean = c.kind === 'over' ? 0 : .35 * c.side;
  Object.assign(rig.st, { stand: 0, bounce: 0, bv: 0, crouch: 0, back: 0, foot: 0, sway: 0, pad: 0, att: 0, pw: 0, cro: 0 }); rig.tb = 0; rig.time = 0; for (const g of rig.gloves) { g.position.set(0, 0, 0); g.quaternion.identity(); }
  for (let i = 0; i < 40; i++) rig.update(phys, 1 / 60); return { c, t, rig, phys, prev: null, frame: 0 };
}
export function hit(s) { const { phys, c } = s, b = { x: phys.vx, y: phys.vy, z: phys.vz }; if (c.kind === 'over') { phys.vx *= -.15; phys.vz *= -.15; } if (c.ch === 1) phys.fall(8, '測試', c.kind, c.side, b); else phys.fall(c.v); }
export function advance(s, input = IDLE) { for (let i = 0; i < 4; i++) s.phys.step(input); s.rig.update(s.phys, 1 / 60); s.frame++; }
const ang = (a, b) => a.angleTo(b) * DEG;
export function measure(s) {
  const { rig, t, phys } = s, J = rig.J, M = rig.root.matrixWorld, w = v => v.clone().applyMatrix4(M), d = v => v.clone().transformDirection(M), q = o => { const r = new THREE.Quaternion(); o.getWorldQuaternion(r); return r; }, o = { T: phys.crashT, crash: phys.crash };
  const hip = w(J.hip), neck = w(J.neck), mid = w(J.mid), sd = d(J.sd), head = w(J.hb), up = neck.clone().sub(hip).normalize(), X = sd.clone().addScaledVector(up, -sd.dot(up)).normalize(), F = up.clone().cross(X).normalize(); // F 朝胸前
  const pel = new THREE.Matrix4(), py = mid.clone().sub(hip).normalize(), px = sd.clone().addScaledVector(py, -sd.dot(py)).normalize(); pel.makeBasis(px, py, px.clone().cross(py)).setPosition(hip); const inv = pel.clone().invert();
  o.pts = [hip, neck, head]; o.knee = 0; o.elbow = 0; o.ankle = 0; o.wrist = 0; o.hipR = 0; o.shear = 0; o.bone = 0; o.sink = 0; o.legs = []; let low = 9; const gap = (p, r) => p.y - t.height(p.x, p.z) - r;
  for (const i of [0, 1]) {
    const S = i ? 1 : -1, sh = w(J.sh[i]), el = w(J.el[i]), wr = w(J.wr[i]), hp = w(J.hp[i]), kn = w(J.kn[i]), ak = w(J.ak[i]), th = kn.clone().sub(hp).normalize(), sk = ak.clone().sub(kn).normalize(), ua = el.clone().sub(sh).normalize(), fa = wr.clone().sub(el).normalize(); o.pts.push(sh, el, wr, hp, kn, ak);
    // 屈曲面相對於「從斜前下方擺到現在方向」的中性軸轉了多少：膝容許股骨內外旋 50°，肘容許肱骨旋轉 100°
    const twist = (a, b, sg) => { const ref = F.clone().sub(up).normalize(), ax = X.clone().multiplyScalar(sg).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(ref, a)), n = a.clone().cross(b), f = Math.asin(Math.min(1, n.length())) * DEG; return { bad: (a.angleTo(b) * DEG), tw: n.length() < .10 ? 0 : ang(n, ax), f }; };
    const k = twist(th, sk, -1), e = twist(ua, fa, 1); o.knee = Math.max(o.knee, k.tw); o.elbow = Math.max(o.elbow, e.tw); o.kneeFlex = Math.max(o.kneeFlex || 0, k.bad); o.elbowFlex = Math.max(o.elbowFlex || 0, e.bad);
    // 髖：大腿往背後伸多少、外展多少
    const ext = Math.atan2(-th.dot(F), -th.dot(up)) * DEG, ab = Math.asin(THREE.MathUtils.clamp(th.dot(X) * S, -1, 1)) * DEG; o.hipExt = Math.max(o.hipExt ?? -999, Math.abs(ext) > 150 ? 180 : ext); o.hipAb = Math.max(o.hipAb ?? -999, ab); o.hipAd = Math.max(o.hipAd ?? -999, -ab);
    // 踝：腳尖與小腿夾角（中性 90）；腕：手掌與前臂夾角
    const toe = V(0, 0, -1).applyQuaternion(q(rig.shoe[i])), sole = V(0, -1, 0).applyQuaternion(q(rig.shoe[i])), a = ang(toe, sk) - 90; o.ankle = Math.max(o.ankle, Math.abs(a)); o.footTwist = Math.max(o.footTwist || 0, ang(sole, sk)); o.toeBack = Math.max(o.toeBack || 0, ang(toe.clone().addScaledVector(sk, -toe.dot(sk)), kn.clone().sub(hp.clone().lerp(ak, .5)).addScaledVector(sk, -kn.clone().sub(hp.clone().lerp(ak, .5)).dot(sk))) * (k.bad > 25 ? 1 : 0));
    o.wrist = Math.max(o.wrist, ang(d(J.wr[i].clone().sub(J.el[i])), V(0, 0, -1).applyQuaternion(q(rig.gloves[i]))));
    // 蒙皮接點：髖關節在骨盆骨座標應固定，手套腕點應貼住前臂末端
    const h = hp.clone().applyMatrix4(inv); o.shear = Math.max(o.shear, h.distanceTo(V(S * .088, -.043, -.035)) * 100); o.bone = Math.max(o.bone, Math.abs(kn.distanceTo(hp) - .425), Math.abs(ak.distanceTo(kn) - .415), Math.abs(el.distanceTo(sh) - .285), Math.abs(wr.distanceTo(el) - .262)); o.gloveGap = Math.max(o.gloveGap || 0, rig.gloves[i].localToWorld(rig.wristL[i].clone()).distanceTo(wr) * 100);
    const heel = rig.shoe[i].localToWorld(V(0, -.02, .10)), tip = rig.shoe[i].localToWorld(V(0, -.02, -.15)); for (const [p, r, n] of [[el, .04, '肘'], [wr, .03, '腕'], [kn, .05, '膝'], [ak, .035, '踝'], [heel, 0, '跟'], [tip, 0, '尖']]) { const g = gap(p, r); if (-g * 100 > o.sink) { o.sink = -g * 100; o.sinkAt = n + i; } low = Math.min(low, g); }
    o.legs.push(kn, el);
  }
  for (const [p, r, n] of [[hip, .10, '髖'], [neck, .06, '頸'], [head, .09, '頭']]) { const g = gap(p, r); if (-g * 100 > o.sink) { o.sink = -g * 100; o.sinkAt = n; } low = Math.min(low, g); } o.float = low * 100; o.bend = ang(up, head.clone().sub(neck)); o.headTw = ang(V(1, 0, 0).applyQuaternion(q(rig.head)), X);
  o.jump = 0; if (s.prev) o.pts.forEach((p, i) => { o.jump = Math.max(o.jump, p.distanceTo(s.prev[i]) * 100); }); s.prev = o.pts.map(p => p.clone()); return o;
}
export function run(c, each) { const s = start(c); measure(s); hit(s); const rows = []; for (let i = 0; i < 240; i++) { const was = s.phys.crash; advance(s); const m = measure(s); m.i = i; rows.push(m); each?.(s, m); if (was && !s.phys.crash) { for (let j = 0; j < 5; j++) { advance(s); measure(s); } break; } } return rows; }
export const KEYS = ['knee', 'kneeFlex', 'elbow', 'elbowFlex', 'hipExt', 'hipAb', 'hipAd', 'ankle', 'footTwist', 'toeBack', 'wrist', 'bend', 'headTw', 'shear', 'bone', 'gloveGap', 'sink', 'float', 'jump'];
export const worst = rows => Object.fromEntries(KEYS.map(k => [k, +Math.max(...rows.map(r => r[k])).toFixed(k === 'bone' ? 4 : 1)]));
