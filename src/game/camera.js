// 鏡頭：追尾（彈簧、預看、隨速度拉開）、第一人稱、自由環繞、相片、導演鏡頭
import * as THREE from 'three';
import { showPhotoRider } from '../render/photo-rider.js';
import { WR } from '../bike/physics.js';
import { reducedMotion } from '../render/motion.js';
import { shelter, meetView } from './city-camera.js';
import { clamp, damp, lerp, smooth, sat } from '../core/noise.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export class CameraRig {
  constructor(cam, terrain) { this.cam = cam; this.t = terrain; this.mode = 'chase'; this.pos = V(0, 0, 0); this.tgt = V(0, 0, 0); this.yaw = 0; this.ox = 0; this.oy = .1; this.dist = 4; this.shake = this.pace = this.pulse = 0; this.pulseT = 1; this.fov = 58; this.first = true; this.idle = 0; this.time = 0; this.roll = 0; this.ph = { p: V(0, 0, 0), yaw: 0, pitch: 0, fov: 50, focus: 0 }; this.gy = 0; this.kx = this.kv = this.kf = 0; this.cv = {}; this.av = V(0, 0, 0); this.gv = this.ff = this.lag = this.look = this.lift = this.sp = 0; }
  get reduced() { return reducedMotion(); }
  snap() {
    this.first = true;
    this.exitTime = null;
    this.shake = this.pulse = this.kx = this.kv = this.kf = 0; this.pulseT = 1;
  }
  kick(imp, clean = false) {
    if (this.reduced) return;
    // 輪胎先吃掉一小段力量。落得穩時行程較短，身體再觸地時不蓋掉第一下。
    const force = Math.min(61, Math.max(0, imp - .62) * 9.5) * (clean ? .75 : 1);
    this.kf = Math.min(this.kf, -force);
  }
  passHoop() { if (!this.reduced) this.pulseT = 0; }
  suspension(dt, speed, crash) {
    const quiet = this.reduced;
    // 接觸物件時車速會在一格內降到很低。相機短時間保留慣性，讓出事的位置留在畫面裡。
    this.pace = this.first ? speed : damp(this.pace, speed, crash ? 6 : 10, dt);
    this.steady = this.first ? +quiet : damp(this.steady, +quiet, 9, dt);
    if (quiet) {
      this.fov += this.pulse;
      this.shake = this.pulse = this.kx = this.kv = this.kf = 0; this.pulseT = 1;
      return;
    }
    this.shake = damp(this.shake, 0, 6.4, dt);
    if (this.pulseT < .46) {
      // 120 ms 入、340 ms 收回，穿環不直接跳視角。
      const t = this.pulseT += dt;
      this.pulse = (this.mode === 'first' ? 1.6 : 3) * smooth(0, .12, t) * smooth(.46, .12, t);
    }
    for (let r = dt; r > 0; r -= 1 / 120) {
      const h = Math.min(r, 1 / 120);
      this.kf *= Math.exp(-29 * h);
      this.kv += (this.kf - 161 * this.kx - 15 * this.kv) * h;
      this.kx += this.kv * h;
    }
  }
  frameRide(dt, rig, reset, manual, crash) {
    // 斜坡的光路上也要看得到輪胎碰到路面。用實際輪轂，包含重力流轉彎時整台車的傾斜。
    const c = this.cam, q = c.quaternion;
    if (this.mode !== 'chase' || this.t.zone === 'city' || manual) { this.elevation = null; return; }
    if (this.t.zone === 'way' && !crash) {
      const rear = this.footView ??= V(), inv = this.footRotation ??= new THREE.Quaternion();
      rear.setFromMatrixPosition(rig.wR.matrixWorld); rear.y -= WR;
      rear.sub(c.position).applyQuaternion(inv.copy(q).invert());
      const border = Math.atan2(rear.y, -rear.z) + Math.atan(.852 * Math.tan(c.fov * Math.PI / 360));
      const allow = smooth(.48, .13, Math.abs(this.ox)) * smooth(.34, .09, Math.abs(this.oy - .1));
      c.rotateX(allow * Math.max(-.19, .5 * (border - Math.sqrt(border * border + .00056))));
    }
    // 避免撞擊或急降後一格內看太高或太低。只限自動追尾，最多落後三度。
    const pitch = Math.asin(clamp(2 * (q.w * q.x - q.y * q.z), -1, 1));
    if (!reset && this.elevation != null && dt > 0) {
      const limit = (this.reduced ? .80 : 1.08) * dt, diff = this.elevation - pitch;
      const adjust = clamp(diff - clamp(diff, -limit, limit), -.052, .052);
      if (adjust) c.rotateX(adjust);
      this.elevation = pitch + adjust;
    } else this.elevation = pitch;
  }
  update(dt, p, rig, inp) {
    const mx = inp.mx * .0032 + inp.lookX * dt * 2.6, my = inp.my * .0026 + inp.lookY * dt * 1.6;
    inp.mx = inp.my = 0;
    // 取景時連摔車的跟隨和俯角也要停在同一格。
    if (this.mode === 'photo') {
      this.photo(dt, inp, mx, my);
      if (this.prev === 'first' && !p.crash) showPhotoRider(this, rig);
      return;
    }
    { /* 摔車時鏡頭跟著人，不是跟著車；起身後再回到車上 */ const o = this.co ??= { x: 0, y: 0, z: 0 }, r = p.crash && p.rag && p.crashT < 1.8 ? p.rag.P : null, k = this.first ? 1 : 1 - Math.exp(-(r ? 9 : 6) * dt); o.x += ((r ? r[0] - p.x : 0) - o.x) * k; o.y += ((r ? Math.max(-.35, r[1] - p.y + .2) : 0) - o.y) * k; o.z += ((r ? r[2] - p.z : 0) - o.z) * k; if (Math.abs(o.x) + Math.abs(o.z) + Math.abs(o.y) > .003) { const q = Object.create(p); q.x = p.x + o.x; q.y = p.y + o.y; q.z = p.z + o.z; p = q; } }
    // 跟車彈簧只吸收車身起伏，平台的整段位移直接跟上，避免快升時鏡頭沉進地板。
    const platformY = this.t.zone === 'city' ? this.t.city.dy : null;
    if (!this.first && platformY != null && this.platformY != null) this.gy += platformY-this.platformY;
    this.platformY = platformY;
    this.dn = this.first ? +!!(p.crash && p.crashT < 1.75) : damp(this.dn || 0, p.crash && p.crashT < 1.75 ? 1 : 0, p.crash && p.crashT < 1.75 ? 9 : 2.6, dt); /* 人在地上：鏡頭低頭看人、退後一點 */
    this.time += dt;
    const c = this.cam, spd = Math.hypot(p.vx, p.vz) || 0; /* 只看水平速度：起跳的垂直速度不該讓鏡頭跳一格 */ if (inp.wheel) { this.dist = clamp(this.dist * (1 + inp.wheel * .1), 2.2, 14); inp.wheel = 0; }
    if (mx || my) { this.ox += mx; this.oy = clamp(this.oy + my, -.35, 1.25); this.idle = 0; } else { this.idle += dt; if (this.idle > 1.6 && this.mode !== 'orbit' && spd > 1.5) { this.ox = damp(this.ox, 0, 2.2, dt); this.oy = damp(this.oy, .1, 2.2, dt); } } this.ox = Math.atan2(Math.sin(this.ox), Math.cos(this.ox));
    this.suspension(dt, spd, p.crash);
    const quiet = this.reduced, pace = this.pace;
    const n1 = quiet ? 0 : Math.sin(this.time * 37.1) + Math.sin(this.time * 23.7 + 1);
    const n2 = quiet ? 0 : Math.sin(this.time * 31.3 + 2) + Math.sin(this.time * 19.1);
    const base = V(p.x, p.y - .42 - .37, p.z);
    /* 第一人稱摔車：身體沒有軀幹可看，切到車外拍，站起來再切回去 */ const out = this.mode === 'first' && !!p.crash; if (out !== !!this.wasOut) { this.wasOut = out; this.first = true; }
    if (this.mode === 'first' && !out) { const h = rig.head; this.ox = clamp(this.ox, -1.3, 1.3); this.oy = Math.min(this.oy, .8 - .4 * Math.abs(this.ox)); /* 脖子轉得到的範圍 */ this.sp = this.first ? p.pitch : damp(this.sp, p.pitch, 7, dt); /* 直視前方：眼睛略退後，看得到車把和手；往旁邊看、低頭或大幅打把：移到真正的眼睛位置並畫出整個身體，才不會看到袖子的斷口 */ const lk = Math.max(smooth(.16, .46, Math.abs(this.ox + (this.fps?.y || 0)) + Math.abs(p.steer) * .6), smooth(.26, .50, this.oy)), W = this.fw = this.first ? lk : damp(this.fw || 0, lk, 9, dt); const e = V(h.position.x * .6, h.position.y + lerp(-.05, .12, W), lerp(.20, h.position.z - .10, W)).applyMatrix4(rig.root.matrixWorld); this.pos.copy(e); /* 車頭方向即時跟，只平滑俯仰、側傾和往彎內看；整體插值在轉體時會落後，看到袖子斷口 */ const fp = clamp(this.sp * .75 + this.kx * .3 - .27 - this.oy + .1, -1.2, 1), fy = p.steer * .35 + p.lean * .25, fr = p.lean * (quiet ? .16 : .42) + (p.roll || 0) * .8, k = this.first ? 1 : 1 - Math.exp(-11 * dt), F = this.fps ??= { p: 0, y: 0, r: 0 }; F.p += (fp - F.p) * k; F.y += (fy - F.y) * k; F.r += (fr - F.r) * k; c.quaternion.setFromEuler(new THREE.Euler(F.p, -p.yaw - F.y - this.ox, -F.r, 'YXZ')); c.position.copy(this.pos); const eyes = quiet ? 85 : 82 + sat(pace / 18) * 7;
      this.fov = this.first ? eyes : damp(this.fov, eyes, 3, dt); c.rotateZ(n1 * .0012 * sat(spd / 9)); c.rotateX(n2 * .0009 * sat(spd / 9) + this.shake * .004 * n1); rig.setFirst(true, W); }
    else {
      rig.setFirst(false); const air = p.ground < .5, k01 = sat(spd / 10); let sl = Math.atan2(p.vx, -p.vz) - p.yaw; sl = Math.atan2(Math.sin(sl), Math.cos(sl)); /* 甩尾時鏡頭看行進方向，車身橫過來才看得見 */ const vy = p.crash ? this.yaw : spd > 2.5 && !air ? p.yaw + clamp(p.yawV * .10, -.2, .2) + clamp(sl, -.9, .9) * .8 * smooth(.5, 1.6, Math.abs(p.vl)) : spd > 2.5 ? Math.atan2(p.vx, -p.vz) : p.yaw; let d = vy - this.yaw; d = Math.atan2(Math.sin(d), Math.cos(d));
      if (this.first) { this.yaw = vy; this.gy = base.y; this.cv = {}; this.gv = this.ff = this.lag = this.look = this.lift = 0; this.sp = p.pitch; } else this.yaw += d * (1 - Math.exp(-(this.mode === 'orbit' ? 0 : lerp(2.2, 4.4, sat(spd / 8))) * dt));
      // 高度：臨界阻尼彈簧；貼地時加上坡度的前饋，騰空時放鬆，讓車先離開畫面再追上
      this.ff = damp(this.ff, air ? Math.min(0, p.vy) : p.vf * p.slope, 7, dt); this.T = this.first ? .15 : damp(this.T, air ? .24 : lerp(.13, .17, k01), 7, dt); { const T = this.T, w = 2 / T, x = w * dt, e = 1 / (1 + x + .48 * x * x + .235 * x * x * x), to = base.y + this.ff * T, q = this.gy - to, m = (this.gv + w * q) * dt; this.gv = (this.gv - w * m) * e; this.gy = to + (q + m) * e; if (this.gy < base.y - .5) { this.gy = base.y - .5; } } const gy = this.gy;
      // 俯仰只跟坡度走，不跟每顆小石頭；加速時車往前拉開、煞車時貼近
      this.sp = damp(this.sp, p.pitch, air ? 1 : 3.2, dt); this.lag = damp(this.lag, quiet || p.crash ? 0 : clamp(p.acc * .065, -.33, .30), 3.2, dt); this.look = damp(this.look, air || p.crash ? 0 : clamp(p.yawV * .95, -.68, .68) * k01, 3.2, dt);
      /* 下山段：鏡頭高一點，視線越過騎士頭頂，前面的彎和石頭才看得早 */ { const w = this.mode === 'chase' && !p.crash ? (this.high ? .62 : 0) + (this.up || 0) : 0; this.hi = this.first || this.hi == null ? w : damp(this.hi, w, 1.4, dt); }
      /* 過島：鏡頭順著光帶的坡抬頭，下一個導流環和路的去向才在畫面裡 */ this.cl = this.first ? +!!this.climb : damp(this.cl || 0, this.climb && this.mode === 'chase' ? 1 : 0, 1.2, dt); this.side = this.first ? this.sideT || 0 : damp(this.side || 0, this.sideT || 0, this.sideK || 1.3, dt); const a = this.yaw + this.ox + this.side, D = this.dist * (1 + lerp(.108 * smooth(3, 16, pace), .052, this.steady)) + this.lag * Math.min(1.4, this.dist / 4) + (.90 - 1.35 * smooth(5, 1, pace)) * this.dn /* 滑的時候退後，停下來就靠近看人 */, el = this.oy + (this.mode === 'orbit' ? .08 : 0) - clamp(this.sp, -.35, .3 + .25 * this.cl) * (.42 + .30 * this.cl), H = (1.62 - lerp(.205 * smooth(5, 17, pace), .06, this.steady)) * Math.min(1, .35 + D / 6) + this.hi;
      const want = V(p.x - Math.sin(a) * D * Math.cos(el), gy + H + Math.sin(el) * D * .9, p.z + Math.cos(a) * D * Math.cos(el)); let need = Math.max(0, this.t.height(want.x, want.z) + (this.mode === 'chase' ? .80 + .95 * this.t.coverAt(want.x, want.z, this.cv).grass : .95) - want.y); /* 從鏡頭到胸口的視線要高過途中的草頂 */ if (this.mode === 'chase') for (const k of this.dn > .1 ? [.15, .3, .45, .6, .75, .86] : [.15, .3, .45, .6]) { const x = lerp(want.x, p.x, k), z = lerp(want.z, p.z, k); need = Math.max(need, (this.t.height(x, z) + .50 + .95 * this.t.coverAt(x, z, this.cv).grass - lerp(want.y, base.y + .80, k)) / (1 - k)); } if (this.t.zone !== 'city' && this.dn > .1 && this.mode === 'chase') { /* 人倒在石頭後面：從石頭上面越過去看 */ const ax = want.x, az = want.z, ex = p.x - ax, ez = p.z - az, l2 = ex * ex + ez * ez || 1; this.t.obstacles((ax + p.x) / 2, (az + p.z) / 2, Math.sqrt(l2) / 2 + .5, q => { if (q.kind === 'bush' || q.kind === 'tree') return; const k0 = ((q.x - ax) * ex + (q.z - az) * ez) / l2; if (k0 < -.1 || k0 > 1.05) return; const k = clamp(k0 + q.r * .4 / Math.sqrt(l2), 0, .82), d = Math.hypot(q.x - ax - ex * clamp(k0, 0, 1), q.z - az - ez * clamp(k0, 0, 1)); if (d > q.r + .35) return; need = Math.max(need, smooth(q.r + .35, q.r * .8, d) * (this.t.height(q.x, q.z) + q.h + .15 - lerp(want.y, base.y + .2, k)) / (1 - k)); }); } need = Math.min(need, lerp(1.7, 3.7, this.dn)); this.lift = this.first ? need : damp(this.lift, need, need > this.lift ? 12 : 2.5, dt); this.pos.copy(want); this.pos.y += this.lift + this.kx; const g2 = this.t.height(this.pos.x, this.pos.z) + .5; if (this.pos.y < g2) this.pos.y = g2;
      if (this.t.zone === 'isle' && this.t.city?.port) {
        const port = this.t.city.port;
        const near = smooth(24, 9, Math.hypot(p.x - port.x, p.z - port.z));
        if (this.exitTime != null) {
          this.exitTime += dt;
          const from = (this.exitFrom ??= V()).copy(this.exitOffset).add(p);
          this.pos.lerp(from, near * (1 - smooth(0, .85, this.exitTime)));
          if (this.exitTime >= .85 || !near) this.exitTime = null;
        }
        // 拉遠到草地上時，井筒的地板高度已不適用。
        if (near) this.pos.y = Math.max(this.pos.y, this.t.height(this.pos.x, this.pos.z) + .5 + 1.25 * near);
      }
      if (this.t.zone === 'city') {
        shelter(this.t.city, this.pos, p, this.mode === 'first' ? 'chase' : this.mode);
        this.av.set(0, 0, 0);
        if (this.t.city.dy > 0) {
          // 記住受護欄限制的相對鏡位。鏡頭拉到最遠時，出井仍有十多公尺要走。
          (this.exitOffset ??= V()).copy(this.pos).sub(p);
          this.exitTime = 0;
        }
      }
      else { /* 貼著樹和大石頭繞：樹往旁邊讓，石頭從上面越過，鏡頭才不會埋進去 */ let ex = 0, ez = 0, ey = 0; this.t.obstacles(this.pos.x, this.pos.z, 2.6, o => { const top = this.t.height(o.x, o.z) + o.h, dx = this.pos.x - o.x, dz = this.pos.z - o.z, l = Math.hypot(dx, dz) || .01, m = o.r + .5, R = m + 2.1; if (o.kind === 'bush') return; /* 灌叢貼近時自己會淡出，鏡頭不讓，否則構圖會突然抬高 */ if (l > R || this.pos.y > top + .6) return; const up = o.kind === 'tree' ? 0 : 1 - smooth(.7, 2.2, top - this.pos.y), w = (m + (R - m) * (l / R) ** 2 - l) * (1 - up); ey = Math.max(ey, up * (top + .5 - this.pos.y) * smooth(0, 1, (R - l) / (R - m))); // 貼到樹心時，單看半徑方向會在一格內翻面。沿上一格的避讓方向，稍往車手側繞。
        if (o.kind === 'tree' && l < o.r + .85) {
          const near = 1 - smooth(o.r, o.r + .85, l), keep = this.first ? 0 : .8;
          const x = dx + near * (.075 * (p.x - this.pos.x) + keep * this.av.x);
          const z = dz + near * (.075 * (p.z - this.pos.z) + keep * this.av.z);
          const scale = w / (Math.hypot(x, z) || .01);
          ex += x * scale; ez += z * scale;
        } else { ex += dx / l * w; ez += dz / l * w; }
      }); const k = this.first ? 1 : 1 - Math.exp(-11 * dt), A = this.av; A.x += (ex - A.x) * k; A.y += (Math.max(0, ey) - A.y) * k; A.z += (ez - A.z) * k; this.pos.add(A); /* 緩動來不及時，最後再硬推出樹幹 */ this.t.obstacles(this.pos.x, this.pos.z, 1, o => { if (o.kind !== 'tree') return; const dx = this.pos.x - o.x, dz = this.pos.z - o.z, l = Math.hypot(dx, dz) || .01, w = Math.min(.11, o.r + .24 - l); if (w > 0) { A.x += dx / l * w; A.z += dz / l * w; this.pos.x += dx / l * w; this.pos.z += dz / l * w; } }); }
      const free = 1 - Math.min(1, Math.abs(this.ox)), ahead = lerp(.35, 3, sat(pace / 11)) * free * (1 - this.dn), ta = this.yaw + this.look + this.side * 1.25; this.tgt.set(p.x + Math.sin(ta) * ahead, gy + 1.18 - .52 * this.dn + this.cl * Math.sin(clamp(this.sp, 0, .6)) * ahead * .7, p.z - Math.cos(ta) * ahead); c.position.copy(this.pos); c.up.set(0, 1, 0); c.lookAt(this.tgt); { /* 衝過坡頂往下掉：鏡頭還在坡上，車會沉到畫面底；超過容許角度就跟著低頭 */ const lo = Math.atan2(this.pos.y - p.y, Math.hypot(this.pos.x - p.x, this.pos.z - p.z)), at = Math.atan2(this.pos.y - this.tgt.y, Math.hypot(this.pos.x - this.tgt.x, this.pos.z - this.tgt.z)), ex = lo - at - .155; this.low = damp(this.first ? +!p.crash : this.low, p.crash ? 0 : 1, 4, dt); c.rotateX(-.8 * this.low * (ex + Math.sqrt(ex * ex + .0016)) / 2); } c.rotateX((c.aspect < 1 ? .05 : .088) * sat(1 - Math.abs(this.oy - .1) * 2.5) * sat(1.3 - Math.abs(this.ox)) * (1 - .55 * this.dn) + this.kx * .16 + this.hi * .065); /* 視線略抬，天上的島才留在畫面裡 */ this.roll = damp(this.roll, -p.lean * (quiet ? .035 : .18), 4.5, dt); c.rotateZ(this.roll - (p.roll || 0) * .62 + n1 * .0006 * sat(spd / 14)); c.rotateX(this.shake * .006 * n2);
      const rush = quiet ? 4.5 : 13 * smooth(5, 17, pace) + 4 * (p.flow || 0) * sat(pace / 9);
      const target = (c.aspect < 1 ? 74 : 58) + rush;
      this.fov = this.first ? target : damp(this.fov, target, 2.85, dt);
    }
    c.fov = this.fov + this.pulse;
    if (this.t.story && this.mode === 'chase' && !p.crash && (this.t.zone === 'isle' || this.t.zone === 'ground')) {
      // 經過小草地稍微收窄視角，讓窗邊的人影佔多一點畫面。自己轉頭就讓開。
      const a=this.t.lawnAt, d=this.t.zone==='isle'?Math.hypot(p.x-a.x,p.z-a.z):0;
      const k=smooth(28,15,d)*smooth(6,11,d)*smooth(.36,1.02,Math.abs(this.side))*smooth(.55,.08,Math.abs(this.ox));
      c.fov-=(c.aspect<1?6.5:8)*k; c.rotateX(-.068*k);
      if (d<38 && Math.abs(this.ox)<.48 && Math.abs(this.oy-.1)<.34) {
        // 從山脊往下看、或越過草徑旁的大石，保留後輪底下少許空間。
        const off=this.footView??=V(), q=this.footRotation??=new THREE.Quaternion();
        off.set(p.x-.56*Math.sin(p.yaw),p.y-.80-.56*Math.sin(p.pitch),p.z+.56*Math.cos(p.yaw))
          .sub(c.position).applyQuaternion(q.copy(c.quaternion).invert());
        const edge=Math.atan2(off.y,-off.z)+Math.atan(.852*Math.tan(c.fov*Math.PI/360));
        const allow=smooth(38,30,d)*smooth(.48,.13,Math.abs(this.ox))*smooth(.34,.09,Math.abs(this.oy-.1));
        c.rotateX(allow*Math.max(-.19,.5*(edge-Math.sqrt(edge*edge+.00056))));
      }
    }
    this.frameRide(dt, rig, this.first, mx || my || this.idle < .18, p.crash);
    this.first = false;
    if (this.t.zone === 'city') {
      if (this.mode === 'first' && !out) shelter(this.t.city, c.position, p, 'first');
      if (this.room) {
        const s = this.t.city.s;
        if (this.mode === 'chase') c.fov += 8 * smooth(12,45,s) * smooth(this.t.city.turn, this.t.city.turn-38,s);
        if (this.mode === 'chase') c.fov += (c.aspect < 1 ? 22 : 14) * smooth(this.t.city.deck - 10, this.t.city.deck + 9, s) * smooth(this.t.city.desk, this.t.city.desk - 12, s);
        meetView(this, this.room, p);
      }
    }
    c.updateProjectionMatrix(); c.updateMatrixWorld();
  }
  enterPhoto() { this.prev = this.mode; this.mode = 'photo'; const e = new THREE.Euler().setFromQuaternion(this.cam.quaternion, 'YXZ'); this.ph.p.copy(this.cam.position); this.ph.yaw = e.y; this.ph.pitch = e.x; this.ph.fov = this.cam.fov; this.ph.roll = e.z; }
  // 取景只改 ph，離開時沿用暫停前的鏡距、視角與跟隨狀態。
  leavePhoto() { this.mode = this.prev || 'chase'; }
  photo(dt, inp, mx, my) { const h = this.ph, k = inp.k, s = (k.has('ShiftLeft') ? 18 : 4) * dt; h.roll = clamp((h.roll || 0) + dt * .35 * ((k.has('KeyZ') ? 1 : 0) - (k.has('KeyX') ? 1 : 0)), -.6, .6); if (inp.panX || inp.panY) { h.p.x -= Math.cos(h.yaw) * inp.panX * .012; h.p.z += Math.sin(h.yaw) * inp.panX * .012; h.p.y += inp.panY * .012; inp.panX = inp.panY = 0; } h.yaw -= mx * h.fov / 60; h.pitch = clamp(h.pitch - my * h.fov / 60, -1.5, 1.5); h.fov = clamp(h.fov * (1 + inp.wheel * .06), 8, 95); inp.wheel = 0; const f = V(-Math.sin(h.yaw) * Math.cos(h.pitch), Math.sin(h.pitch), -Math.cos(h.yaw) * Math.cos(h.pitch)), r = V(Math.cos(h.yaw), 0, -Math.sin(h.yaw)); const o = inp.out; h.p.addScaledVector(f, s * ((k.has('KeyW') ? 1 : 0) - (k.has('KeyS') ? 1 : 0) + (inp.device === 'pad' ? -(o.pitch || 0) : 0))).addScaledVector(r, s * ((k.has('KeyD') ? 1 : 0) - (k.has('KeyA') ? 1 : 0) + (inp.device === 'pad' ? o.steer : 0))); h.p.y += s * ((k.has('KeyE') ? 1 : 0) - (k.has('KeyQ') ? 1 : 0)); h.p.y = Math.max(h.p.y, this.t.height(h.p.x, h.p.z) + .12); if (this.t.zone === 'city') shelter(this.t.city, h.p, null, 'photo'); const c = this.cam; c.position.copy(h.p); c.quaternion.setFromEuler(new THREE.Euler(h.pitch, h.yaw, h.roll, 'YXZ')); c.fov = h.fov; c.updateProjectionMatrix(); c.updateMatrixWorld(); }
}
