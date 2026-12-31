// 摔車與起身的姿勢：布娃娃 → 跪起 → 扶車 → 跨上車。每個姿勢只給軀幹朝向、手腕與腳踝（世界座標），
// 手肘與膝蓋一律用 IK 重算，並收在 anatomy.js 的活動範圍內。時間表見 physics.js 的 CT。兩章共用。
import * as THREE from 'three'; import { clamp, lerp, sat, smooth } from '../core/noise.js'; import { TL, UA, FA, TH, SH } from './ragdoll.js'; import { CT, layAt } from './physics.js'; import { bodyFrame, limitPole, limitSwing, restPole } from './anatomy.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), A3 = v => [v.x, v.y, v.z], mix = (a, b, k) => a.clone().lerp(b, k);
const quat = (x, y, z) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
const basis = (x, y) => { const Y = y.clone().normalize(), X = x.clone().addScaledVector(Y, -x.dot(Y)).normalize(); return quat(X, Y, X.clone().cross(Y)); };
const LIMBS = ['wr', 'el', 'ak', 'kn'], ANK = V(0, .066, .062), HEEL = V(0, -.02, .10), TIP = V(0, -.02, -.15);
// 兩個姿勢之間：軀幹用旋轉過渡，不混合方向向量（轉身超過 90° 時向量會縮成零、整個人翻面）。
// 轉得多時，手腳改在身體座標裡混合，才不會從軀幹中間穿過去
const blend = (a, b, k, lift) => {
  const q = a.q.clone().slerp(b.q, k), hip = mix(a.hip, b.hip, k), w = smooth(.6, 1.5, a.q.angleTo(b.q)), ia = a.q.clone().invert(), ib = b.q.clone().invert(), dir = (x, y) => x.clone().applyQuaternion(ia).lerp(y.clone().applyQuaternion(ib), k).applyQuaternion(q).normalize();
  const o = { hip, q, hd: dir(a.hd, b.hd), hq: q.clone().multiply(ia.clone().multiply(a.hq).slerp(ib.clone().multiply(b.hq), k)) /* 頭相對軀幹轉，不各轉各的 */, free: lerp(a.free, b.free, k), sf: a.sf.map((s, i) => dir(s, b.sf[i])) };
  for (const n of LIMBS) o[n] = a[n].map((v, i) => { const u = mix(v, b[n][i], k); return w > 0 ? u.lerp(v.clone().sub(a.hip).applyQuaternion(ia).lerp(b[n][i].clone().sub(b.hip).applyQuaternion(ib), k).applyQuaternion(q).add(hip), w) : u; });
  lift?.(o); return o;
};
export function crashPose(rig, p, J) {
  const r = p.rag, t = p.t; if (!r) return; const T = p.crashT, g = rig.root; g.updateMatrix(); const M = g.matrix, inv = M.clone().invert(), gq = g.quaternion, gi = gq.clone().invert(), w = v => v.clone().applyMatrix4(M), wd = v => v.clone().applyQuaternion(gq), gy = (v, h) => { v.y = t.height(v.x, v.z) + h; return v; }, pt = i => V(r.P[i * 3], r.P[i * 3 + 1], r.P[i * 3 + 2]);
  const fwd = V(Math.sin(p.yaw), 0, -Math.cos(p.yaw)), rt = V(Math.cos(p.yaw), 0, Math.sin(p.yaw));
  const R = { hip: w(J.hip), neck: w(J.neck), mid: w(J.mid), hb: w(J.hb), sh: J.sh.map(w), hp: J.hp.map(w), sq: rig.shoe.map(s => gq.clone().multiply(s.quaternion)) };
  const ride = { hip: R.hip, q: basis(wd(J.sd), R.neck.clone().sub(R.hip)), hd: R.hp[1].clone().sub(R.hp[0]).normalize(), hq: gq.clone().multiply(J.hq), free: 0, wr: J.wr.map(w), el: J.el.map(w), ak: J.ak.map(w), kn: J.kn.map(w), sf: R.sq.map(q => V(0, 0, -1).applyQuaternion(q)) };
  // 沒有特別指定時腳尖的方向：垂直小腿、順著膝蓋的朝向，再放鬆往下壓
  const relax = (hp, kn, ak, hd, k) => { const u = kn.clone().sub(hp).normalize(), s = ak.clone().sub(kn).normalize(), n = u.cross(s).addScaledVector(hd, -.12); return s.clone().cross(n).normalize().addScaledVector(s, k).normalize(); };
  const rag = () => {
    const hip = pt(0), neck = pt(1), sd = pt(4).sub(pt(3)), hd = pt(10).sub(pt(9)).normalize(), td = neck.clone().sub(hip).normalize(), two = i => [pt(i), pt(i + 1)], hp = two(9), kn = two(11), ak = two(13);
    return { hip, q: basis(sd, td), hd, hq: basis(sd, pt(2).sub(neck).normalize().lerp(td, .35)), free: 1, wr: two(7), el: two(5), ak, kn, sf: [0, 1].map(i => relax(hp[i], kn[i], ak[i], hd, .6)) };
  };
  // 人在車的哪一邊（−1 左、1 右），就從那一邊扶、那一邊跨上去；車還躺著時站在車把外側，車立起來才靠近
  if (T < CT.lie || !r.sd) { const x = r.P[0] - p.x, z = r.P[2] - p.z; const c = p.crashSide || 1; r.sd = (x * rt.x + z * rt.z) * c >= .05 ? c : -c; } const S = r.sd, off = .50 + (S === (p.crashSide || 1) ? .64 * layAt(p.kind, T) : 0), near = S < 0 ? 1 : 0, far = 1 - near;
  // 跪起：雙手撐地、右腳先踩出來，面向車
  const kneel = () => {
    const h = pt(0), x = h.x - p.x, z = h.z - p.z, W = S === (p.crashSide || 1) ? 1.20 : .62, a = (x * rt.x + z * rt.z) * S, b = x * fwd.x + z * fwd.z; /* 一邊起身一邊往車把那側挪：先橫移到車外側，再順著車身走，不從車架中間穿過去 */
    const a1 = lerp(a, W, smooth(CT.lie, CT.lift - .05, T) * (a < W ? 1 : .55)), b1 = b * (1 - .55 * smooth(CT.lie + .12, CT.lift + .12, T)); h.x = p.x + rt.x * S * a1 + fwd.x * b1; h.z = p.z + rt.z * S * a1 + fwd.z * b1;
    // 面向由最後要去的位置決定。用當下位置算的話，人經過車旁時會突然轉身
    const f = rt.clone().multiplyScalar(-S * W).addScaledVector(fwd, clamp(-b * .45, -.8, .8)).normalize(), s = V(-f.z, 0, f.x), hip = gy(h.clone(), .50), td = f.clone().multiplyScalar(.62).add(V(0, .78, 0)).normalize(), at = (a, b, k) => gy(h.clone().addScaledVector(f, a).addScaledVector(s, b), k);
    return { hip, q: basis(s, td), hd: s, hq: basis(s, td.clone().add(V(0, .8, 0))), free: .5, wr: [at(.62, -.24, .10), at(.52, .20, .34)], el: [at(.42, -.42, .40), at(.30, .44, .45)], ak: [at(-.34, -.13, .10), at(.20, .15, .10)], kn: [at(.08, -.14, .10), at(.42, .16, .52)], sf: [f.clone().multiplyScalar(.5).add(V(0, -.8, 0)).normalize(), f.clone()] };
  };
  // 扶車：站在車旁，兩手握把手把車拉起來
  const lift = () => {
    const gm = mix(ride.wr[0], ride.wr[1], .5), k = smooth(CT.lift - .05, CT.mount, T), hip = gy(V(p.x, 0, p.z).addScaledVector(rt, S * off).addScaledVector(fwd, -.02), lerp(.64, .95, k)), to = gm.clone().sub(hip); to.y = Math.max(to.y, -.15); const td = to.normalize().multiplyScalar(.75).add(V(0, .45 + .5 * k, 0)).normalize(), neck = hip.clone().addScaledVector(td, TL), over = neck.distanceTo(gm) - .50; if (over > 0) { const q = gm.clone().sub(neck).normalize().multiplyScalar(over); neck.add(q); hip.addScaledVector(q, .8); }
    const sd = rt.clone().multiplyScalar(.8).addScaledVector(fwd, .35 * S).normalize(), two = (a, b) => far ? [b, a] : [a, b], at = (a, b, h) => gy(hip.clone().addScaledVector(fwd, a).addScaledVector(rt, b), h);
    return { hip, q: basis(sd, neck.sub(hip)), hd: sd, hq: basis(sd, V(0, 1, 0).addScaledVector(fwd, .25)), free: 0, wr: ride.wr, el: two(at(.10, .40 * S, .95), at(.20, -.30 * S, .95)), ak: two(at(-.16, .16 * S, .10), at(.12, -.10 * S, .10)), kn: two(at(.10, .20 * S, .5), at(.40, -.10 * S, .5)), sf: [fwd.clone(), fwd.clone()] };
  };
  let o, on = 0; // on：離騎姿多近，1＝完全是騎姿
  if (T < CT.lie) { on = 1 - smooth(0, .14, T); o = on > 0 ? blend(ride, rag(), 1 - on) : rag(); }
  else if (T < CT.lift) o = blend(rag(), kneel(), smooth(CT.lie, CT.lift, T));
  else if (T < CT.mount) { const st = Math.sin(Math.PI * sat((T - CT.lift) / .22)), s2 = Math.sin(Math.PI * sat((T - CT.lift - .20) / .22)); o = blend(kneel(), lift(), smooth(CT.lift, CT.mount - .08, T), q => { q.ak[0].y += .13 * Math.max(0, st); q.ak[1].y += .13 * Math.max(0, s2); }); }
  else { on = smooth(CT.mount, CT.end - .04, T); const a = Math.sin(Math.PI * on); o = blend(lift(), ride, on, q => { /* 靠車的那隻腳從後面跨過坐墊 */ q.ak[near].y += .62 * a; q.ak[near].addScaledVector(fwd, -.42 * a); q.kn[near].y += .35 * a; q.hip.y += .07 * a; q.hip.addScaledVector(rt, S * .05 * a); }); }
  // 手腳相對軀幹的速度有上限。布娃娃的質點撞地時一步可以跳十幾公分，直接照畫就是一格抽動
  { const qi = o.q.clone().invert(), c = r.lp, m = c ? 8.5 * Math.max(0, T - (r.lt ?? T)) : 0, now = {}; for (const n of LIMBS) now[n] = o[n].map((v, i) => { const u = v.clone().sub(o.hip).applyQuaternion(qi); if (c) { const d = u.clone().sub(c[n][i]), l = d.length(); if (l > m && on < .999) { u.copy(c[n][i]).addScaledVector(d, m / l); o[n][i] = u.clone().applyQuaternion(o.q).add(o.hip); } } return u; }); r.lp = now; }
  const dT = Math.max(0, T - (r.lt ?? T)), was = r.ld, dirs = {}; r.lt = T;
  const g0 = J.wr.map((q, i) => ({ p: q.clone(), d: q.clone().sub(J.el[i]).normalize(), n: J.an[i].clone() }));
  // 四肢調過之後還有部位在地裡，就把整個人墊高一點再解。墊高的量升得快、降得慢，身體才不會上下抖
  const base = o.hip.clone(), top = Math.min(.18, (r.rise || 0) + 5 * dT); let rise = Math.max(0, (r.rise || 0) - 1.5 * dT);
  for (let pass = 0; pass < 4; pass++) { let deep = 0; o.hip.copy(base); o.hip.y += rise * (1 - on);
  // ---- 軀幹。兩端（剛摔、剛坐好）漸漸併回騎姿的關節位置，不會一格跳開 ----
  const X = V(1, 0, 0).applyQuaternion(o.q), Y = UP.clone().applyQuaternion(o.q), Z = V(0, 0, 1).applyQuaternion(o.q), hip = o.hip;
  { let up = 0; for (const [k, h] of [[0, .11], [TL, .10], [TL + .13, .13]]) { const q = hip.clone().addScaledVector(Y, k); up = Math.max(up, t.height(q.x, q.z) + h - q.y); } hip.y += up * (1 - on); }
  // 騎姿的關節換成身體座標再混合：直接混世界座標的話，跨上車途中髖關節會離開骨盆
  const iq = ride.q.clone().invert(), toward = (v, r) => v.sub(hip).applyQuaternion(o.q.clone().invert()).lerp(r.clone().sub(R.hip).applyQuaternion(iq), on).applyQuaternion(o.q).add(hip);
  const neck = toward(hip.clone().addScaledVector(Y, TL), R.neck), mid = toward(hip.clone().addScaledVector(Y, TL / 2).addScaledVector(Z, .045), R.mid), a = clamp(Math.atan2(o.hd.dot(Z), o.hd.dot(X)), -.25, .25), hd = X.clone().multiplyScalar(Math.cos(a)).addScaledVector(Z, Math.sin(a));
  // 髖關節固定在骨盆骨頭上的同一點（和蒙皮的靜止姿勢一致）。以前沿脊柱量，和靜止姿勢差 4 公分以上，褲子會被扯歪
  const py = mid.clone().sub(hip).normalize(), px = hd.clone().addScaledVector(py, -hd.dot(py)).normalize(), pz = px.clone().cross(py), arm = bodyFrame(A3(Y), A3(X)), leg = bodyFrame(A3(Y), A3(px));
  const L = v => v.clone().applyMatrix4(inv), LD = v => v.clone().applyQuaternion(gi).normalize(), e = V(0, 0, 0), low = (v, h) => t.height(v.x, v.z) + h - v.y;
  // 兩段肢體：root 根、end 末端目標、hint 希望肘膝在哪裡。回傳末端、中間關節與凸的方向
  const limb = (root, end, hint, l1, l2, B, isLeg, s) => {
    const m = V(0, 0, 0), c = end.clone(); let k;
    for (let n = 0; n < 6; n++) {
      e.copy(c).sub(root); let l = e.length(); const max = l1 + l2 - .012, min = isLeg ? .30 : .25; if (l > max || l < min) { const q = clamp(l, min, max); if (l < 1e-4) e.copy(Y).negate(); else e.multiplyScalar(1 / l); c.copy(root).addScaledVector(e, l = q); } else e.multiplyScalar(1 / l);
      const d = A3(e), ca = clamp((l1 * l1 + l * l - l2 * l2) / (2 * l1 * l), -1, 1), k0 = restPole(d, B, isLeg, ca), h = hint.clone().sub(root); h.addScaledVector(e, -h.dot(e)).addScaledVector(V(...k0), .05 * (1 - on)); k = V(...limitPole(d, A3(h), B, isLeg, s, ca, true)); rig.ik(root, c, l1, l2, k, m);
      const u = m.clone().sub(root).normalize(), q = V(...limitSwing(A3(u), B, isLeg, s)); if (on > .999 || q.angleTo(u) < .005) break; q.lerp(u, on ** 4).normalize(); /* 髖或肩超出範圍：整段肢體轉回來，彎曲角度不變 */ const z = new THREE.Quaternion().setFromUnitVectors(u, q); for (const v of [c, m]) v.sub(root).applyQuaternion(z).add(root); k.applyQuaternion(z); hint = m.clone();
    }
    return { m, c, k };
  };
  // 解完再限一次骨頭的轉速（相對軀幹，每秒 20 弧度）：目標是連續的，但手繞過背後、腿幾乎伸直時，解仍可能翻面
  const steady = (Q, root, l1, l2, name) => {
    const qi = o.q.clone().invert(), u = Q.m.clone().sub(root).normalize().applyQuaternion(qi), f = Q.c.clone().sub(Q.m).normalize().applyQuaternion(qi), b = was?.[name];
    if (b && on < .999) { let cut = 0; [u, f].forEach((v, j) => { const a = b[j].angleTo(v), m = 20 * dT; if (a > m) { cut = 1; const x = b[j].clone().cross(v); if (x.length() < 1e-4) x.set(v.y, -v.x, 0).cross(v); v.copy(b[j]).applyAxisAngle(x.normalize(), m); } });
      if (cut) { Q.m.copy(root).addScaledVector(u.clone().applyQuaternion(o.q), l1); Q.c.copy(Q.m).addScaledVector(f.clone().applyQuaternion(o.q), l2); const d = Q.c.clone().sub(root).normalize(), k = Q.m.clone().sub(root); k.addScaledVector(d, -k.dot(d)); if (k.length() > .015) Q.k.copy(k.normalize()); else Q.k.addScaledVector(d, -Q.k.dot(d)).normalize(); } }
    // 限速之後若又碰到地，只把那一段骨頭往上轉到剛好貼地
    const rest = (a, b, l, h) => { const g = (low(b, h) * (1 - on) + b.y - a.y) / l, v = b.clone().sub(a).multiplyScalar(1 / l); if (g <= v.y + 1e-3) return; const y = Math.min(g, .98), c = Math.hypot(v.x, v.z) || 1e-6, q = Math.sqrt(1 - y * y) / c; b.set(a.x + v.x * q * l, a.y + y * l, a.z + v.z * q * l); return true; };
    if (on < 1) { const x = Q.c.clone().sub(Q.m), leg = name[0] === 'l'; let z = rest(root, Q.m, l1, leg ? .055 : .042); if (z) Q.c.copy(Q.m).add(x); z = rest(Q.m, Q.c, l2, leg ? .07 : .035) || z; if (z) { const d = Q.c.clone().sub(root).normalize(), k = Q.m.clone().sub(root); k.addScaledVector(d, -k.dot(d)); if (k.length() > .01) Q.k.copy(k.normalize()); u.copy(Q.m).sub(root).normalize().applyQuaternion(qi); f.copy(Q.c).sub(Q.m).normalize().applyQuaternion(qi); } }
    dirs[name] = [u, f];
  };
  // 鞋底對小腿的角度：腳踝只能壓、勾、偏一點點
  const shoe = (Q, want, i) => {
    const s = Q.c.clone().sub(Q.m).normalize(), n = Q.c.clone().sub(Q.root).normalize().cross(Q.k).negate().normalize(), f0 = s.clone().cross(n).normalize(), x = want.dot(f0), y = want.dot(n), yaw = Math.atan2(y, x), ya = Math.abs(yaw), yw = ya < .35 ? yaw : Math.sign(yaw) * .35 * (Math.PI - ya) / (Math.PI - .35), b = clamp(Math.asin(clamp(want.dot(s), -1, 1)), -.65, .95);
    const f = f0.multiplyScalar(Math.cos(yw)).addScaledVector(n, Math.sin(yw)).multiplyScalar(Math.cos(b)).addScaledVector(s, Math.sin(b)).normalize(), u = s.negate(); u.addScaledVector(f, -u.dot(f)).normalize(); return quat(f.clone().cross(u), u, f.clone().negate()).slerp(R.sq[i], on ** 4);
  };
  J.hip = L(hip); J.neck = L(neck); J.mid = L(mid); J.sd = LD(X);
  for (const i of [0, 1]) {
    const s = i ? 1 : -1, sh = toward(hip.clone().addScaledVector(Y, TL - .057).addScaledVector(X, s * .166), R.sh[i]), hp = toward(hip.clone().addScaledVector(px, s * .088).addScaledVector(py, -.043).addScaledVector(pz, -.035), R.hp[i]);
    let wr = o.wr[i].clone(), el = o.el[i].clone(), ak = o.ak[i].clone(), kn = o.kn[i].clone(), want = o.sf[i].clone(), A, K, sq; const soft = 1 - on;
    // 接地：手腳末端、肘膝、鞋尖鞋跟進到地裡，就把目標往上抬再解一次
    for (let n = 0; n < 4; n++) { A = limb(sh, wr, el, UA, FA, arm, false, s); const a = Math.max(0, low(A.m, .045)) * soft, b = Math.max(0, low(A.c, .04)) * soft; deep = Math.max(n < 3 ? 0 : a, deep); if (a < .004 && b < .004) break; if (n > 2) break; wr = A.c.clone(); wr.y += b + a * .5; el = A.m.clone(); el.y += a * 3; }
    for (let n = 0; n < 5; n++) { K = limb(hp, ak, kn, TH, SH, leg, true, s); K.root = hp; sq = shoe(K, want, i); const at = v => v.clone().sub(ANK).applyQuaternion(sq).add(K.c), a = Math.max(0, low(K.m, .06)) * soft, c = Math.max(0, low(at(TIP), .005)) * soft, b = Math.max(0, low(K.c, .05), low(at(HEEL), .005)) * soft; if (a < .004 && b < .004 && c < .004) break; if (n > 3) { deep = Math.max(deep, a, b, c); break; } want.addScaledVector(UP, c * 5).addScaledVector(K.c.clone().sub(K.m).normalize(), c * 5 * o.free).normalize(); /* 腳尖戳地：腳掌先放平 */ ak = K.c.clone(); if (o.free > .5) ak.addScaledVector(ak.clone().sub(hp).normalize(), a * 1.5); /* 趴著時膝蓋朝地，把腿伸直才讓得開 */ ak.y += b + c * .6 + a * .5; kn = K.m.clone(); kn.y += a * 3; }
    steady(A, sh, UA, FA, 'a' + i); steady(K, hp, TH, SH, 'l' + i); for (let n = 0; n < 6; n++) { sq = shoe(K, want, i); const c = low(TIP.clone().sub(ANK).applyQuaternion(sq).add(K.c), .005) * soft; if (c < .004) break; want.addScaledVector(UP, c * 5 + .05).addScaledVector(K.c.clone().sub(K.m).normalize(), c * 5 * o.free).normalize(); }
    // 腳踝轉到底了腳尖還在地裡：以膝蓋為軸把小腿抬起來
    for (let n = 0; n < 3; n++) { const c = low(TIP.clone().sub(ANK).applyQuaternion(sq).add(K.c), .005) * soft; if (c < .004) break; const v = K.c.clone().sub(K.m), y = Math.min(v.y + c, SH * .98), q = Math.sqrt(SH * SH - y * y) / (Math.hypot(v.x, v.z) || 1e-6); K.c.set(K.m.x + v.x * q, K.m.y + y, K.m.z + v.z * q); const d = K.c.clone().sub(hp).normalize(), k = K.m.clone().sub(hp); k.addScaledVector(d, -k.dot(d)); if (k.length() > .01) K.k.copy(k.normalize()); sq = shoe(K, want, i); }
    const la = L(A.c), le = L(A.m), ls = L(sh), lk = LD(A.k), kk = LD(K.k); J.sh[i] = ls; J.el[i] = le; J.wr[i] = la; J.an[i] = la.clone().sub(ls).normalize().cross(lk).normalize(); J.hp[i] = L(hp); J.kn[i] = L(K.m); J.ak[i] = L(K.c); J.ln[i] = kk.clone().cross(J.ak[i].clone().sub(J.hp[i]).normalize()).normalize().negate(); J.lf[i] = kk;
    { const q = gi.clone().multiply(sq); rig.shoe[i].quaternion.copy(q); rig.shoe[i].position.copy(J.ak[i]).sub(ANK.clone().applyQuaternion(q)); }
    // 手套：平常固定在把手上，離手後跟著前臂轉，手腕放鬆伸直，不維持握把的折角
    { const a = g0[i], fr = (d, n) => { const X = n.clone().addScaledVector(d, -n.dot(d)).normalize(); return new THREE.Matrix4().makeBasis(X, d, X.clone().cross(d)); }, d1 = la.clone().sub(le).normalize(), q = new THREE.Quaternion().setFromRotationMatrix(fr(d1, J.an[i]).multiply(fr(a.d, a.n).transpose())), F = rig.fork.quaternion, Fi = F.clone().invert(), m = rig.gloves[i], palm = V(0, 0, -1).applyQuaternion(F).applyQuaternion(q);
      if (o.free > 0) q.premultiply(new THREE.Quaternion().slerp(new THREE.Quaternion().setFromUnitVectors(palm, d1), .75 * o.free)); m.quaternion.copy(Fi.clone().multiply(q).multiply(F)); m.position.copy(rig.fork.position.clone().sub(a.p).applyQuaternion(q).add(la).sub(rig.fork.position).applyQuaternion(Fi)); }
  }
  // 頭與背包
  const hb = neck.clone().addScaledVector(Y, .045).addScaledVector(UP.clone().applyQuaternion(o.hq), .055); toward(hb, R.hb); rig.head.position.copy(L(hb)); rig.head.quaternion.copy(gi).multiply(o.hq);
  const uu = J.neck.clone().sub(J.mid).normalize(), zz = J.sd.clone().cross(uu).normalize(); rig.pack.position.copy(J.mid).lerp(J.neck, .16).addScaledVector(zz, .098); rig.pack.quaternion.copy(quat(zz.clone().cross(uu).negate(), uu, zz));
  if (deep < .012 || rise >= top) break; rise = Math.min(top, rise + deep * .9); }
  r.ld = dirs; r.rise = rise;
}
