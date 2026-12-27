// 走廊裡不能用「越過石頭」的處理。從同一層投影到可通行的剖面，
// 留出近裁面的厚度。繞到人和牆之間時讓鏡頭從肩膀上方過。
import * as THREE from 'three';
import { clamp, lerp, smooth } from '../core/noise.js';
import { LIFT, MEET } from './city-ride.js';
const A = new THREE.Vector3(), B = new THREE.Vector3(), Q = new THREE.Quaternion();
export function roomView(rig, ride, p) {
  const c = ride.path, s = c.s, manual = smooth(.75, .06, Math.abs(rig.ox));
  // 利用上升的末段讓追尾鏡頭回到戶外高度，避免鬆煞車時視線突然掉一截。
  rig.up = .32 * (1 - smooth(LIFT - 4.5, LIFT - 2.4, ride.lift));
  if (rig.mode !== 'chase' || p.crash) return;
  // 停在大窗前按鈴，讓出視野看燈引到哪裡。手動轉頭、環繞和第一人稱照原來的方向。
  const guide = smooth(5,4.51,ride.bell) * smooth(.25,1.62,ride.bell);
  const f = manual * (1 - .92 * guide) * smooth(-.25, .55, Math.cos(p.yaw - c.at(s).yaw));
  const well = smooth(7, 40, s) * smooth(c.turn + 5, c.turn - 25, s);
  const window = smooth(-16,-4,s-c.chime) * smooth(5,.22,s-c.chime);
  const deck = smooth(c.deck - 9, c.deck + 7.7, s) * smooth(c.desk - 2.1, c.desk - 13.4, s);
  // 先看到來時的山頭，再順著草徑往玻璃下的錨座看。靠欄杆騎時鏡頭離人遠近不同。
  const down = smooth(c.deck + 4.6, c.deck + 14.5, s);
  const narrow = deck && rig.cam.aspect < 1;
  const pan = lerp(1.605,narrow ? 1.825 - .056*clamp(c.near(p.x,p.z).lat,-1,1) : 1.844,down);
  // 騎進井裡先越過內欄看樓層，第二、三圈才看見升起來的核心。
  const view = .5 + .5*Math.cos((s-46)*Math.PI/54);
  rig.up += (deck * (.942+.43*down) + well * (.55+.44*view)) * f;
  rig.sideT = (-well * (.54+.27*view) - deck * pan + window * (rig.cam.aspect < 1 ? .68 : .51)) * f;
  rig.sideK = 2.25 + deck*.42;
}
export function shelter(c, pos, p, mode) {
  const q = c.near(pos.x, pos.z), photo = mode === 'photo', first = mode === 'first';
  const limit = first ? 2.97 : 2.80;
  const s = clamp(q.s, Math.max(c.dy ? c.len - 7.1 : -8, c.s - 7.1), Math.min(c.len + 5, c.s + 7.1));
  const a = c.at(s, clamp(q.lat, -limit, limit)), y = a.y + c.dy;
  let low = photo ? .35 : first ? 1.05 : 1.27;
  if (p && !first && !photo) low += 2.32 * smooth(2.5, .72, Math.hypot(a.x - p.x, a.z - p.z));
  // 升出井口後逐漸從走廊的剖面回到戶外鏡位，低角度仍保留離地間距。
  const clear = clamp(pos.y - y - .85, .42, 2.35);
  const open = p && !first && c.dy > 0 ? smooth(c.rise - clear, c.rise, c.dy) : 0;
  const h = lerp(clamp(pos.y, y + low, y + 4.48), Math.max(y + .5, pos.y), open);
  pos.set(lerp(a.x, pos.x, open), h, lerp(a.z, pos.z, open));
}
// 交貨時才轉向收貨窗。第一人稱從原來的眼睛看，環繞鏡頭保留原來的角度，交貨完才回去。
export function meetView(rig, ride, p) {
  const t = ride.meet, c = ride.path, cam = rig.cam;
  if (!t || rig.mode === 'photo') return;
  const k = smooth(0, 1.8, t) * smooth(MEET, MEET - 1.25, t);
  const narrow=cam.aspect<1, across=smooth(1.45,5.5,t), close=smooth(3.7,6.11,t)*smooth(12.25,9.1,t);
  const b=c.at(c.desk+lerp(-.68,.257,across),lerp(1.621,4.74,across));
  const a=c.at(c.desk-lerp(narrow?1.73:3.412,2.065,across),lerp(-2.692,-2.393,across));
  if (rig.mode !== 'first') {
    A.set(a.x, a.y + lerp(1.92,1.756,across), a.z);
    shelter(c,A,p,rig.mode);
    cam.position.lerp(A, k);
    shelter(c,cam.position,p,rig.mode);
  }
  B.set(b.x, b.y + lerp(1.359,1.926,across)+close*.043, b.z);
  Q.copy(cam.quaternion); cam.lookAt(B); cam.quaternion.slerp(Q, 1 - k);
  const D=cam.position.distanceTo(B);
  const fov=360/Math.PI*Math.atan(lerp(1.937,1.748,across)/(D*(narrow?.658:1.))*(1-.155*close));
  cam.fov=lerp(cam.fov,clamp(fov,18.,narrow?79:67),k);
}
