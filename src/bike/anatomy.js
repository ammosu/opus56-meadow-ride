// 關節活動範圍：布娃娃（每一步）與摔車姿勢的 IK（每一格）共用同一套。向量一律用 [x, y, z] 陣列，不依賴 three。
// 身體座標：X 右、U 往頭、F 往胸前。S：左 −1、右 1。
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const unit = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1e-9; return [a[0] / l, a[1] / l, a[2] / l]; };
const add = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const bodyFrame = (up, right) => { const U = unit(up), X = unit(add(right, U, -dot(right, U))); return { X, U, F: cross(U, X) }; };
// 肘膝容許的彎曲面偏轉（弧度）：out 往外張、in 往內夾
const TURN = { leg: { out: .72, in: .38 }, arm: { out: 1.25, in: .55 } };
// 大腿、上臂能擺到哪裡：back 往背後、fwd 往前上、out 外展、in 內收
const SWING = { leg: { back: .30, fwd: -2.25, out: .95, in: -.38 }, arm: { back: .85, fwd: -2.6, out: 1.5, in: -.60 } };
// 肢體往 d 方向伸的時候，肘或膝自然朝哪邊凸。
// 彎曲軸跟著肢體從「斜前下方」擺過去，不能拿軀幹的背向代替：腿抬高或手舉過頭時，背向幾乎和肢體平行，正反會判錯。
// ca：上段肢體與 d 夾角的餘弦。彎得深時上段和 d 差很多，軸要以上段為準，來回修三次就收斂
export function restPole(d, B, leg, ca = 1) {
  const sa = Math.sqrt(Math.max(0, 1 - ca * ca)); let k = unit(cross(d, axis(d, B, leg)));
  if (sa > .05) for (let i = 0; i < 3; i++) k = unit(cross(d, axis([d[0] * ca + k[0] * sa, d[1] * ca + k[1] * sa, d[2] * ca + k[2] * sa], B, leg)));
  return k;
}
function axis(d, B, leg) {
  const g = leg ? -1 : 1, r = [(B.F[0] - B.U[0]) * Math.SQRT1_2, (B.F[1] - B.U[1]) * Math.SQRT1_2, (B.F[2] - B.U[2]) * Math.SQRT1_2], k = g * dot(d, B.X) / Math.max(.02, 1 + dot(r, d));
  return [g * B.X[0] - (r[0] + d[0]) * k, g * B.X[1] - (r[1] + d[1]) * k, g * B.X[2] - (r[2] + d[2]) * k];
}
// 把想要的凸向 want 收進容許範圍。超出越多就越往自然方向收，正反翻面時也連續，不會一格跳到另一側
// 顯示姿勢比碰撞解算稍緊，預留肩、髖轉向與起身插值的角度。
const POSE_TURN = { leg: { out: .56, in: .3 }, arm: { out: 1.06, in: .48 } };
export function limitPole(d, want, B, leg, S, ca = 1, pose = false) {
  const k0 = restPole(d, B, leg, ca), t = cross(d, k0), side = (leg ? 1 : -1) * S, a = Math.atan2(dot(want, t), dot(want, k0)) * side, L = (pose ? POSE_TURN : TURN)[leg ? 'leg' : 'arm'], m = a > 0 ? L.out : L.in, w = Math.abs(a), q = (w <= m ? a : Math.sign(a) * m * (Math.PI - w) / (Math.PI - m)) * side, c = Math.cos(q), s = Math.sin(q);
  return [k0[0] * c + t[0] * s, k0[1] * c + t[1] * s, k0[2] * c + t[2] * s];
}
// 大腿或上臂的方向收進活動範圍
export function limitSwing(u, B, leg, S) {
  const L = SWING[leg ? 'leg' : 'arm'], f = dot(u, B.F), h = -dot(u, B.U), x = Math.max(-1, Math.min(1, dot(u, B.X) * S)); let e = Math.atan2(-f, h), a = Math.asin(x); const span = L.back - L.fwd, slope = span / (Math.PI * 2 - span);
  if (e < L.fwd) e += Math.PI * 2; if (e > L.back) e = L.back - (e - L.back) * slope; /* 超出就折回來。前後兩端接得起來，手繞過背後時不會一格跳到頭上 */ a = Math.max(L.in, Math.min(L.out, a)); const c = Math.cos(a), cu = -Math.cos(e) * c, cf = -Math.sin(e) * c, cx = Math.sin(a) * S;
  return [B.U[0] * cu + B.F[0] * cf + B.X[0] * cx, B.U[1] * cu + B.F[1] * cf + B.X[1] * cx, B.U[2] * cu + B.F[2] * cf + B.X[2] * cx];
}
