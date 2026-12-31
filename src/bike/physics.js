import { tr } from '../locale.js';
// 單車物理：固定步長 1/240 s。垂直面（起伏、俯仰、前後避震）用剛體＋彈簧，側傾與轉向用「傾角決定轉彎」的模型。
// yaw 0 = 朝 -z；前方 (sin yaw, 0, -cos yaw)，右方 (cos yaw, 0, sin yaw)。
import { clamp, sat, lerp, smooth, damp } from '../core/noise.js'; import { Ragdoll } from './ragdoll.js';
// 摔車的時間表（秒）：躺著到 lie、跪起到 lift、扶車到 mount、跨上到 end
export const CT = { lie: 1.35, lift: 1.80, mount: 2.30, end: 2.80 };
// 車倒下的程度 0–1（1＝躺平）：模型、扶車的姿勢與人車分離共用
const BPT = (() => { const o = [], ring = z => { for (let i = 0; i < 14; i++) o.push(0, .37 + .33 * Math.sin(i * .4488), z + .33 * Math.cos(i * .4488)); }, seg = (a, b, n) => { for (let i = 0; i <= n; i++) for (let k = 0; k < 3; k++) o.push(a[k] + (b[k] - a[k]) * i / n); }; ring(.575); ring(-.575); seg([0, .3, .05], [0, .95, .2], 8); seg([0, .3, .05], [0, .85, -.38], 8); seg([0, .8, .15], [0, .85, -.38], 6); seg([0, .37, -.575], [0, .95, -.42], 7); seg([-.38, 1.02, -.42], [.38, 1.02, -.42], 9); return new Float32Array(o); })(); // 車的取樣點 [右, 離地高, 往後]
export const layAt = (kind, T) => smooth(kind === 'over' ? .22 : 0, kind === 'over' ? .60 : .32, T) * (1 - smooth(CT.lift + .05, CT.mount, T));
export const DT = 1 / 240, G = 9.81, WR = .37, WB = 1.15, HALF = WB / 2, MASS = 89, HC = .42;
const TRAV_F = .14, TRAV_R = .13, K = 14500, C = 860, INERTIA = 17;
export const GEARS = [51, 45, 39, 33, 28, 24, 21, 18, 16, 14, 12, 10], RING = 32;
export class BikePhysics {
  constructor(t) { this.upgrades = 0; this.t = t; this.ev = []; this.cv = {}; this.n = { x: 0, y: 1, z: 0 }; this.reset(0, 0, 0); }
  reset(x, z, yaw = 0, v = 0) {
    this.pressure = 0;
    Object.assign(this, { x, z, yaw, vx: Math.sin(yaw) * v, vz: -Math.cos(yaw) * v, vy: 0, pitchV: 0, lean: 0, leanV: 0, yawV: 0, steer: 0, steerIn: 0, cF: .03, cR: .03, cFv: 0, cRv: 0, crank: this.crank ?? .4, cad: 0, gear: 3, shiftT: 0, wheelF: 0, wheelR: 0, onF: true, onR: true, air: 0, ground: 1, hopHold: 0, hopBuf: 0, coyote: .1, stand: 0, crash: 0, crashT: 0, slip: 0, spin: 0, whip: 0, tuck: 0, power: 0, speed: v, vf: v, vl: 0, acc: 0, slope: 0, surf: 'grass', grass: .5, depth: 0, airT: 0, boost: 0, skid: 0, foot: v < .5 ? 1 : 0, nF: 400, nR: 400, dist: 0, peak: 0, flip: 0, pathK: 0, back: 0, landT: 1, steerS: 0, toLand: 9, push: 0, tl: 0, spinD: 0, spinN: 0, wash: 0, carve: 0, rag: null, resume: null, rs0: null, hopV: 0, use: 0, sw: 0, swV: 0 });
    const a = this.t.height(x + Math.sin(yaw) * HALF, z - Math.cos(yaw) * HALF), b = this.t.height(x - Math.sin(yaw) * HALF, z + Math.cos(yaw) * HALF); this.pitch = Math.atan2(a - b, WB); this.y = (a + b) / 2 + WR + HC * Math.cos(this.pitch) - .0; this.safe = { x, z, yaw };
  }
  gh(x, z, fx, fz) { const t = this.t; return Math.max(t.height(x, z), t.height(x + fx * .17, z + fz * .17) - .042, t.height(x - fx * .17, z - fz * .17) - .042); }
  emit(type, o = {}) { this.ev.push({ type, ...o }); }
  // input: {pedal 0..1, brake 0..1, rear 0..1, steer -1..1, sprint, hop(按住), pitch -1..1}
  step(input) {
    const L = this.load, MR = 1 + (L ? L.m / MASS : 0), M = MASS * MR, dt = DT, t = this.t;
    if (this.crash) { this.stepCrash(input); t.guardBike?.(this,dt); return; }
    const delivery = L && this.hard && !this.gv && (t.zone == null || t.zone === 'ground');
    const payload = delivery ? sat(L.m / 72) : 0;
    const sy = Math.sin(this.yaw), cy = Math.cos(this.yaw), hx = sy, hz = -cy, rx = cy, rz = sy, sp = Math.sin(this.pitch), cp = Math.cos(this.pitch);
    const Fx = hx * cp, Fy = sp, Fz = hz * cp, Ux = -hx * sp, Uy = cp, Uz = -hz * sp;
    // 地表
    const cv = t.coverAt(this.x, this.z, this.cv), n = t.normal(this.x, this.z, this.n); const path = 1 - smooth(.5, 1.6, cv.pathDist); this.pathK = path; const wl = t.water(this.x, this.z), depth = Math.max(0, wl - t.height(this.x, this.z)); this.depth = depth;
    // 下山時記下越過水線前的最後一個乾地座標。深度取自移動前，不能配移動後的位置。
    const shore = this.hard && t.zone === 'ground';
    if (shore && !depth) { this.safe.x = this.x; this.safe.z = this.z; this.safe.yaw = this.yaw; }
    const rocky = smooth(.10, .2, 1 - n.y); this.grass = cv.grass * (1 - path); const crr = lerp(lerp(.021 + .031 * cv.grass, .015, path), .026, rocky) * (1 - .30 * (cv.worn || 0)) + (cv.moist > .8 ? .010 * (1 - path) : 0); const mu = lerp(lerp(.80, .92, path), .74, rocky) * (depth > .02 ? .7 : 1) * (1 - (.40 - .12 * (this.flow || 0)) * (cv.loose || 0)) * (1 - (.34 - .10 * (this.flow || 0)) * (cv.wet || 0)) * (1 + .06 * (this.flow || 0)) * (this.upgrades >= 3 ? 1 + .06 * sat(this.grass) : 1); this.grip = mu; this.loose = cv.loose || 0; this.wetK = cv.wet || 0; this.surf = depth > .03 ? 'water' : rocky > .5 || cv.loose > .5 ? 'gravel' : path > .5 ? 'path' : 'grass';
    const gv = this.gv; /* 重力流：重力的方向與大小由外面給 */ let ax = 0, ay = this.air > .05 && this.vy < 0 ? -G * 1.22 : -G, az = 0, tq = 0; if (gv) { ax = gv.x; ay = gv.y; az = gv.z; } /* 騰空下降段略重，跳起來才不飄 */
    // 懸吊
    const hubs = (s, trav) => { const bx = this.x + Fx * HALF * s - Ux * HC, by = this.y + Fy * HALF * s - Uy * HC, bz = this.z + Fz * HALF * s - Uz * HC; return (WR + this.gh(bx, bz, hx, hz) - by) / Math.max(.5, Uy) + trav * .22; };
    const cF = hubs(1, TRAV_F), cR = hubs(-1, TRAV_R), oldOn = this.onF || this.onR;
    const susp = (c, old, trav) => { if (c <= 0) return 0; const v = clamp((c - Math.max(0, old)) / dt, -9, 9); let f = K * c + C * v * (v > 0 ? 1 : 1.15); if (c > trav) f += 95000 * (c - trav) + 1800 * v; return MR * Math.max(0, Math.min(f, 15000)); };
    const NF = susp(cF, this.cF, TRAV_F), NR = susp(cR, this.cR, TRAV_R); this.cFv = (cF - this.cF) / dt; this.cRv = (cR - this.cR) / dt; this.cF = clamp(cF, -.03, TRAV_F + .03); this.cR = clamp(cR, -.03, TRAV_R + .03); this.onF = cF > 0; this.onR = cR > 0; const on = this.onF || this.onR, N = NF + NR;
    this.nF = NF; this.nR = NR; const over = Math.max(cF - TRAV_F, cR - TRAV_R, 0); if (over > .06) { this.y += over - .06; if (this.vy < 0) this.vy *= .3; }
    ax += N * n.x / M; ay += N * n.y / M; az += N * n.z / M; tq += (NF - NR) * HALF * .92;
    // 前進與側向（貼著地面）
    const fdn = hx * n.x + hz * n.z; let tx = hx - n.x * fdn, ty = -n.y * fdn, tz = hz - n.z * fdn; const tl = Math.hypot(tx, ty, tz); tx /= tl; ty /= tl; tz /= tl; if (!on) { tx = Fx; ty = Fy; tz = Fz; }
    const vf = this.vx * tx + this.vy * ty + this.vz * tz, vl = this.vx * rx + this.vz * rz, sv = Math.hypot(this.vx, this.vy, this.vz); this.vf = vf; this.vl = vl; this.speed = sv; this.slope = ty; const gs = gv ? -(gv.x * tx + gv.y * ty + gv.z * tz) / G : ty; /* 感受到的坡度：在重力流裡，再陡也是平的 */
    /* 停住後再按一次煞車：單腳撐地往後退 */ this.inp = input; if (input.back) { if (!this._bk && on && Math.abs(vf) < .35) this.back = 1; } else this.back = 0; this._bk = !!input.back; const back = this.back && on; const bf = back ? 0 : Math.max(input.brake, 0), br = back ? 0 : Math.max(input.brake, input.rear || 0); const pedalling = input.pedal > .02 && !back && br < .05 && !(!on && this.air > .15) && Math.abs(vl) < 3;
    // 只在送貨下山時漸進夾緊雙煞，放開立即還給轉向。單獨拉後煞仍能鎖輪。
    const combined = delivery && bf > 0;
    this.pressure = combined ? damp(this.pressure, bf, 24, dt) : 0;
    // 變速：維持迴轉速 78 上下
    const wrpm = Math.max(0, vf) / (2 * Math.PI * WR) * 60; this.shiftT -= dt; const want = input.sprint ? 98 : lerp(74, 84, sat(vf / 8)); const ratio = RING / GEARS[this.gear], cadW = wrpm / ratio; if (pedalling && this.shiftT <= 0) { const up = cadW > want + 13 && this.gear < GEARS.length - 1, dn = cadW < want - 16 && this.gear > 0; if (up || dn) { /* 差很多時一次跳幾檔、只響一聲：煞車再加速時一檔一檔跳，整路都是喀喀聲 */ let n = 0; const w1 = wrpm * (1 + clamp(this.acc || 0, 0, 5) / Math.max(vf, 2)); /* 照一秒後的速度挑檔位 */ do { this.gear += up ? 1 : -1; n++; } while (n < 6 && (up ? this.gear < GEARS.length - 1 && w1 * GEARS[this.gear] / RING > want + 3 : this.gear > 0 && wrpm * GEARS[this.gear] / RING < want - 5)); this.shiftT = .45; this.emit('shift'); } }
    const cadT = pedalling ? Math.max(cadW, 34 * input.pedal) : 0; this.cad = damp(this.cad, cadT, pedalling ? 9 : 14, dt); this.crank += this.cad / 60 * Math.PI * 2 * dt;
    let fx = 0; if (on) {
      // 補足載貨後的巡航腳力，高速順坡時逐漸退回原本的出力。
      const watts = delivery ? 318 + (110 + 145 * payload) * smooth(2, 5, vf) * (1 - smooth(9, 14, vf)) : 318;
      const climb = sat(gs / .16); let P = pedalling ? input.pedal * (input.sprint ? 660 : watts) * (1 + .20 * (this.flow || 0)) * (1 + 1.12 * climb) : 0; P *= (1 + .16 * Math.cos(this.crank * 2)) * (1 + lerp(1.05 * (1 - smooth(2.4, 6.2, vf)), .28 * (1 - smooth(1.2, 4.5, vf)), climb)); /* 起步到巡航踩得重，平地 3 秒多就到 20 km/h；陡坡不加這麼多 */ this.power = P; fx += Math.min(P / Math.max(vf, 1.1), 330 + 170 * climb, mu * Math.max(NR, 300) * 1.1); /* 陡坡踩不動時，腳點地補著往上推，不會停在半山腰 */ this.push = pedalling && gs > .16 ? sat((gs - .16) / .12) * sat((2.1 - vf) / .9) : 0; if (this.push) fx += this.push * clamp((1.9 - vf) * M * 5, 0, 120 + M * G * gs * .7) * sat(input.pedal);
      const dirv = Math.sign(vf) * sat(Math.abs(vf) * 4); fx -= crr * (1 - .20 * (this.flow || 0)) * N * dirv * (1 + (Math.max(0, Math.abs(vf) - 14) / 4.2) ** 2 * lerp(1, .55, path)); /* 草皮高速時很吃力，陡坡也不會無止境加速 */ if (vf < -.25 && !back) fx += Math.min(-vf * M * 5 + M * G * Math.max(0, gs), mu * N * .85); /* 往後溜：腳踩地撐住，不會倒退衝下山 */ if (depth > .01) fx -= dirv * (depth * 210 + depth * vf * vf * 26);
      if (combined) {
        // 煞力隨車重補償，重載仍須提早煞。碎石、濕草保留較長煞距。
        const pressure = this.pressure;
        const grip = Math.max(mu, .54, -gs + .18) * N;
        const decel = lerp(6.6, 9.3 - 1.1 * payload, smooth(1, 6, Math.abs(vf)));
        const force = Math.min(M * decel, grip * .99) * pressure * (this.upgrades ? 1.095 : 1);
        // 低速時以單腳輔助駐坡，最多消掉本步的沿坡動量，避免在零速附近正反跳動。
        const stop = M * (G * gs - vf / dt);
        const support = (1 - smooth(.15, .85, Math.abs(vf))) * sat(bf * 4);
        const limit = Math.max(force, M * G * support);
        fx += clamp(stop - fx, -limit, limit);
        this.skid = damp(this.skid, 0, 18, dt);
        this.use = damp(this.use, .69 * pressure * smooth(.5, 3, Math.abs(vf)), 14, dt);
      } else {
        const Fb = bf * 390 + br * (bf > 0 ? 300 : lerp(300, 225, this.skid)); /* 只鎖後輪：拖著滑，速度留得住才甩得出尾巴 */ const lim = mu * (NF * (bf > 0 ? 1 : 0) + NR); this.skid = damp(this.skid, br > .6 && Math.abs(vf) > 1.6 ? bf <= 0 ? 1 : (this.hard ? .16 : .45) * sat((vf - 3) / 3) : 0, 10, dt); /* 前後一起煞只會輕輕打滑，只煞後輪才鎖死 */ let b = Math.min(Fb, lim * .9); this.use = damp(this.use || 0, on && Math.abs(vf) > 2 ? b / Math.max(lim, 200) * (bf > 0 ? 1 : .45) : 0, 14, dt); /* 只用後煞車時，前輪還有抓地力可以轉 */ /* 煞車用掉多少抓地力 */ if (this.upgrades && bf > 0) b *= 1.095; /* 新煞車皮：兩輪一起煞，距離短約 8%，不動甩尾 */ if (Math.abs(vf) < .25) b = Math.min(b, Math.abs(vf) * M / dt * .2); fx -= b * dirv; if (back) fx += clamp((-1.15 - vf) * M * 5, -420, 420) + M * G * gs; else if (Math.abs(vf) < .7 && !pedalling && Math.abs(gs) < .5) { const hold = -M * G * -gs; fx += clamp(hold, -900, 900) * .98 - vf * M * 6; } // 停下時單腳撐住，不會溜坡
      }
      ax += fx * tx / M; ay += fx * ty / M; az += fx * tz / M;
      // 雙煞時騎手重心後移，限制點頭力矩。
      if (fx < 0) tq += combined ? Math.max(fx, -M * 8) * .32 : Math.max(fx, -700) * .52;
      else tq += Math.min(fx, 300) * .24;
    } else { this.power = 0; this.skid = 0; }
    const cda = lerp(.62, .43, Math.max(this.tuck, 0)); const drag = .5 * 1.2 * cda * sv / M * (1 + (Math.max(0, sv - 18) / 5) ** 2); ax -= drag * this.vx; ay -= drag * this.vy * .3; az -= drag * this.vz;
    if (this.boost > 0) { const b = Math.min(this.boost, 5 * dt); this.boost -= b; this.vx += tx * b; this.vy += ty * b; this.vz += tz * b; }
    // 側傾 → 轉向
    const s = clamp(input.steer, -1, 1); this.steerIn = damp(this.steerIn, s, Math.abs(s) > Math.abs(this.steerIn) ? 14 : 16, dt); const V = Math.max(Math.abs(vf), .01); /* 抓地力只有一份：邊煞邊轉，轉得就少，彎會變大。進彎前先煞好才切得進去 */ const low = (1 + .09 * (this.hopHold || 0)) * (1 - (L ? .13 * L.sway * sat(L.m / 48) : 0)); /* 蹲低：重心放低，彎更穩 */ const lm = Math.atan(mu * low * .70 * Math.sqrt(1 - .72 * Math.min(1, this.use || 0) ** 2)) * smooth(.6, 4.2, V) * lerp(1, .82, smooth(10, 19, V)); if (!on) { const h = this.y - t.height(this.x, this.z) - WR - HC; this.toLand = this.vy < 0 ? h / Math.max(.3, -this.vy) : 9; } else this.toLand = 9; const prep = 1 - smooth(.10, .34, this.toLand); /* 快著地了：把車擺正 */ const lt = this.steerIn * lm * (on ? 1 : lerp(.75, .35, prep)); const w = lerp(7.6, 10.4, sat(V / 8)) / Math.sqrt(delivery ? 1 + (.4 + .35 * payload) * (MR - 1) : MR);
    if (L) { // 貨會晃，隨側傾來回擺
      this.swV += (-26 * this.sw - (delivery ? 4.5 : 2.0) * this.swV - 5.5 * this.leanV * (this.upgrades >= 2 ? .88 : 1)) * dt; this.sw += this.swV * dt;
    } else this.sw = this.swV = 0;
    this.leanV += (w * w * (lt + (L ? L.sway * (delivery ? .36 : .55) * this.sw * sat(V / 4) : 0) - this.lean) - 2 * .92 * w * this.leanV) * dt; this.lean += this.leanV * dt;
    // 低速時路面已經限制傾角和轉彎半徑，不再因按滿方向鍵而持續累積失控。
    // 重煞仍會提早用完抓地力，短按修線則有時間放開救回。
    const cornerRisk = smooth(9.6, 13.5, V);
    const brakingRisk = smooth(.45, .85, this.use) * (delivery ? smooth(8, 12, V) : smooth(6, 10, V));
    { const ask = G * Math.tan(Math.abs(this.steerIn) * Math.atan(.86 * .70)), can = G * mu * low * .70 * Math.sqrt(1 - .72 * Math.min(1, this.use || 0) ** 2), ov = on && this.hard && this.skid < .8 && !gv ? clamp(ask / Math.max(can, .5) - 1.24, 0, 1.2) * Math.max(cornerRisk, brakingRisk) : 0; this.wash = clamp((this.wash || 0) + (ov > 0 ? ov * (combined ? .85 : 1.65) : -3.6) * dt, 0, 1.05); this.ov = ov; if (this.wash > .22) { const o = -Math.sign(this.steerIn) * this.wash * 2.6; ax += rx * o; az += rz * o; if ((this._wd = (this._wd || 0) - dt) < 0) { this._wd = .07; this.emit('slide', { k: this.wash }); } } if (this.wash >= 1) { this.fall(Math.min(sv, 9), (this.use > .45 ? tr("邊煞邊轉") : this.loose > .3 ? tr("碎石上轉太急") : this.wetK > .3 ? tr("濕草上轉太急") : tr("轉太急")) + tr("，前輪滑掉"), 'side', Math.sign(this.lean || this.steerIn)); return; } }
    /* 氣勢：順暢過彎、乾淨落地、保持速度會累積；急煞、擦撞、停下來會掉 */
    if (this.hard) { let f = this.flow || 0; const br1 = Math.max(bf, br); if (on && Math.abs(this.lean) > .22 && V > 5.5 && br1 < .15 && this.wash < .2) this.carve += Math.abs(this.yawV) * dt; else if (Math.abs(this.lean) < .13 || br1 > .4) { if (this.carve > .45 && br1 < .4) { f += Math.min(.30, .08 + .15 * this.carve) * (1 - .55 * f); this.emit('carve', { k: this.carve }); } this.carve = 0; } this.bh = br1 > .5 && V > 4 ? (this.bh || 0) + dt : Math.max(0, (this.bh || 0) - 2 * dt); /* 進彎前短短煞一下是對的，不扣；抓著不放才扣 */ f += (V > 7 && br1 < .1 && this.wash < .05 ? .010 : 0) * dt; /* 走在自己騎出來的線上，順著就有氣勢 */ if (on && V > 5 && br1 < .3 && this.wash < .05) f += .055 * smooth(.15, .65, cv.worn || 0) * (1 - f) * dt; f -= (.012 + .014 * f + (br1 > .5 && V > 4 ? .04 + .34 * smooth(.7, 1.4, this.bh) : 0) + (V < 3 ? .16 : 0) + this.wash * 1.2) * dt; this.flow = clamp(f, 0, 1); } else this.flow = 0;
    if (on) {
      this.landT = Math.min(1, (this.landT ?? 1) + dt); this.steerS = damp(this.steerS || 0, this.steerIn, 8, dt); const slow = this.steerS * (vf < -.1 ? vf : Math.abs(vf)) * Math.tan(.62) / WB, fast = G * Math.tan(this.lean) / Math.max(V, 1.5), k = smooth(2.2, 4.6, V); let r = lerp(slow, fast, k); const drift = this.skid * sat((V - 2.5) / 3); r += this.steerIn * drift * 1.7;
      // 雙煞時用車把小幅修線，速度越高，保留的修正角速度越少。
      if (combined) r += this.steerIn * this.pressure * smooth(3, 6, V) * (1 + .25 * payload) / V;
      if (this.steerIn * vl < 0) r *= lerp(1, 1 - .92 * smooth(.38, .78, Math.atan2(Math.abs(vl), V)), sat(this.skid * 1.5)); /* 尾巴甩到約 35° 就撐住，不會原地打轉 */ this.yawV = damp(this.yawV, r, lerp(5, 20, smooth(0, .30, this.landT)), dt); this.steer = damp(this.steer, lerp(this.steerS * .62, clamp(Math.atan(WB * (this.yawV - this.steerIn * drift * 2.4) / Math.max(V, 1.2)) - this.leanV * .045, -.7, .7), smooth(1, 2.2, V)), 14, dt); /* 停著也能轉把手 */
      const grip = mu * N * lerp(1, .34, this.skid) / M, need = -vl / .045; let al = clamp(need, -grip, grip);
      const walking = delivery && this.push > 0 && sv < 1.8;
      if (walking) {
        // 陡坡推車時用腳支撐側向重量，避免往坡下滑回同一塊石頭。
        al -= (ax * rx + az * rz) * this.push * (1 - smooth(.6, 1.8, sv));
      }
      if (combined && sv < .8) {
        // 橫坡上也要抵消懸吊沿側向的推力。
        al = lerp(al, -vl / dt - (ax * rx + az * rz), sat(bf * 4) * (1 - smooth(.05, .8, sv)));
      }
      ax += rx * al; az += rz * al; { const sw = smooth(.5, 1.6, Math.abs(vl)) * (1 - .55 * this.skid) * .8 * Math.abs(al * vl) / Math.max(sv, 2); if (vf > .5 && al * vl < 0) { ax += tx * sw; ay += ty * sw; az += tz * sw; } } /* 側滑收回來時速度轉成往前，彎出得去 */ this.slip = damp(this.slip, vl, 20, dt);
    } else { // 空中：自動對齊飛行方向；可甩尾或轉體
      const H = this.y - WR - HC, TAU = Math.PI * 2; let T1 = this.tl || .3; for (let i = 0; i < 2; i++) { const g = this.vy > 0 ? 10.6 : 12; T1 = clamp((this.vy + Math.sqrt(Math.max(0, this.vy * this.vy + 2 * g * (H - t.height(this.x + this.vx * T1, this.z + this.vz * T1))))) / g, .02, 4); } this.tl = T1; /* 還有多久著地 */
      const left = T1 - .09, asks = input.hop && Math.abs(s) > .3 && this.airT > .06; if (asks && !this.spinD && TAU / left < 8.6 && left > 0) { this.spinD = Math.sign(s); this.spinN = 1; } let rate = 0;
      if (this.spinD) { /* 轉體：滯空夠才起轉，轉速自己算到著地前剛好滿一圈；還有餘裕而且一直按著就再加一圈 */ const f = this.flip * this.spinD; if (asks && Math.sign(s) === this.spinD && (TAU * (this.spinN + 1) - f) / Math.max(left, .01) < 8.2 && left > 0) this.spinN++; const rem = TAU * this.spinN - f; const go = rem - this.yawV * this.spinD / 12; /* 扣掉收轉的慣性 */ rate = this.spinD * (go < .25 ? go * 9 : clamp(go / Math.max(left - .08, .05), 5.4, 11.5)); }
      else { let e = Math.atan2(this.vx, -this.vz) - this.yaw; e = Math.atan2(Math.sin(e), Math.cos(e)); if (Math.hypot(this.vx, this.vz) > 2) rate = clamp(e / Math.max(T1, .2), -1.4, 1.4); }
      this.spin = this.spinD ? rate : 0; this.yawV = damp(this.yawV, rate, this.spinD ? 12 : 6, dt); this.whip = damp(this.whip, this.spinD ? 0 : s * .75 * (1 - prep), prep > .5 ? 11 : 5, dt); this.steer = damp(this.steer, -this.whip * .5, 8, dt);
      const vh = Math.hypot(this.vx, this.vz), lx = this.x + this.vx * T1, lz = this.z + this.vz * T1, ls = Math.atan2(t.height(lx + hx * HALF, lz + hz * HALF) - t.height(lx - hx * HALF, lz - hz * HALF), WB), near = 1 - smooth(.06, .42, T1), want = clamp(lerp(Math.atan2(this.vy, Math.max(vh, 3)) * .72, ls + .03, this.spinD ? Math.max(near, .5) : near) + (input.pitch || 0) * .5 * (1 - near * .6), -.75, .6); /* 起跳前輪先起、頂點放平、落地前順著落點的坡 */ const wa = lerp(3.2, 8.5, Math.max(near, sat((this.hopT || 0) / .3))); tq += ((want - this.pitch) * wa * wa - this.pitchV * 1.8 * wa) * INERTIA * MR; this.hopT = Math.max(0, (this.hopT || 0) - dt); }
    if (on) { this.whip = damp(this.whip, 0, 9, dt); this.spin = this.spinD = this.tl = 0; }
    this.yaw += this.yawV * dt;
    // 跳：按住預壓、放開彈起；離地 0.12 s 內仍可跳，落地前 0.13 s 按的也算
    if (input.hop && on) { this.hopHold = Math.min(1, this.hopHold + dt * 3.4); } if (!input.hop && this._hop && this.hopHold > 0) this.hopBuf = .13; if (!input.hop && this._hop && !on) this.hopBuf = .13; this._hop = input.hop; this.coyote = on ? .12 : this.coyote - dt; this.hopBuf -= dt; if (this.hopBuf > 0 && this.coyote > 0 && this.airT < .13) { const j = (2.5 + 1.75 * Math.max(this.hopHold, .15)) / Math.sqrt(MR); this.vy = Math.max(this.vy, 0) * .85 + j; this.pitchV += .9; this.hopT = .6; this.hopHold = 0; this.hopBuf = 0; this.coyote = 0; this.emit('hop', { j }); } if (!input.hop && on && this.hopBuf <= 0) this.hopHold = 0; if (input.hop && on) this.vy -= 7.5 * smooth(0, .7, this.hopHold) * dt; /* 蓄力：把避震壓下去 */
    // 俯仰
    this.pitchV += tq / (INERTIA * MR) * dt; this.pitchV *= 1 - (on ? 2.6 : 1.2) * dt; this.pitch = clamp(this.pitch + this.pitchV * dt, -1.25, 1.25);
    this.vx += ax * dt; this.vy += ay * dt; this.vz += az * dt; const py = this.y; this.x += this.vx * dt; this.y += this.vy * dt; this.z += this.vz * dt; this.dist += Math.max(0, vf) * dt;
    const a0 = vf; this.acc = damp(this.acc, ((this.vx * tx + this.vy * ty + this.vz * tz) - a0) / dt, 6, dt);
    this.wheelF += vf / WR * dt * (bf > .95 && this.skid > .8 ? .4 : 1); this.wheelR += (this.skid > .5 ? .12 : 1) * vf / WR * dt;
    // 騰空與落地
    if (!on) { this.air += dt; this.airT += dt; this.peak = Math.max(this.peak, this.y - t.height(this.x, this.z) - WR - HC); this.flip += this.yawV * dt; } else { if (this.airT > .22) this.land(n); this.air = 0; if (this.onF && this.onR || this.airT < .22) { this.airT = 0; this.peak = 0; this.flip = 0; } }
    // 姿勢用的平滑量
    const down = -gs; this.stand = damp(this.stand, on ? (pedalling && (input.sprint || gs > .10) ? 1 : (down > .10 && vf > 6 || Math.abs(this.cFv) > 1.2 ? .62 : 0)) : .85, 4.5, dt); this.tuck = damp(this.tuck, !pedalling && vf > 9 ? sat((vf - 9) / 6) : 0, 2.5, dt); this.foot = damp(this.foot, (Math.abs(vf) < .5 || back) && !pedalling && on ? 1 : 0, 7, dt); this.ground = damp(this.ground, on ? 1 : 0, 16, dt);
    this.collide();
    t.guardBike?.(this,dt);
    if (depth > .05 && this.speed > 1 && (this._spl = (this._spl || 0) - dt) < 0) { this._spl = .05; this.emit('splash', { depth }); }
    if (depth > 1.25) { const s0 = this.safe; this.emit('sink', { far: Math.hypot(this.x - s0.x, this.z - s0.z) }); this.reset(s0.x, s0.z, s0.yaw + Math.PI); return; } if (!shore && depth < .05 && on) { this._sf = (this._sf || 0) + dt; if (this._sf > 1) { this._sf = 0; if (Math.abs(this.x) < 1950 && Math.abs(this.z) < 1950) this.safe = { x: this.x, z: this.z, yaw: this.yaw }; } }
    const e = Math.max(Math.abs(this.x), Math.abs(this.z)); if (e > 1820 && !gv) { const k = (e - 1820) / 120, l = Math.hypot(this.x, this.z), want = Math.atan2(-this.x / l, this.z / l); let d = want - this.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); this.yaw += clamp(d, -1, 1) * Math.min(k, 1.6) * dt; }
    if (this.y < t.height(this.x, this.z) - .5) this.y = t.height(this.x, this.z) + WR + HC;
  }
  land(n) {
    const imp = -(this.vx * n.x + this.vy * n.y + this.vz * n.z), mv = Math.hypot(this.vx, this.vz); let d = Math.atan2(this.vx, -this.vz) - this.yaw; d = Math.abs(Math.atan2(Math.sin(d), Math.cos(d))); if (mv < 1.5) d = 0; const sl = Math.asin(clamp(this.slope, -1, 1)), pd = Math.abs(this.pitch - sl); const T = this.airT; this.airT = 0; this.landT = 0; const turns = Math.round(Math.abs(this.flip) / (Math.PI * 2)); this.flip = 0;
    if (imp > 12.5 || (d > 1.05 && mv > 4) || pd > 1.15) { this.fall(Math.min(mv, 9), imp > 12.5 ? tr("落地太重") : pd > 1.15 ? tr("落地翻倒") : tr("落地歪掉"), d > 1.05 ? 'side' : 'slam'); return; }
    const clean = T > .38 && d < (turns ? .40 : .22) && pd < .42 && imp < 8.5; this.emit('land', { imp, T, clean, turns }); if (clean) { if (this.hard) this.flow = Math.min(1, (this.flow || 0) + .08 + .10 * Math.min(T, 1.2) + .10 * turns); this.boost = Math.min(1.9, .7 + T * .75 + turns * .8); this.emit('clean', { T, turns }); } else if (d > .3) { this.vx *= .8; this.vz *= .8; }
  }
  collide() { if (this.bush > .001) this.bush *= Math.exp(-DT * 7); else this.bush = 0; this.t.obstacles(this.x, this.z, .38, o => { if (this.y - WR - HC > this.t.height(o.x, o.z) + o.h * .72) return; const dx = this.x - o.x, dz = this.z - o.z, d = Math.hypot(dx, dz) || 1e-3, nx = dx / d, nz = dz / d; if (o.kind === 'bush') { /* 灌叢是軟的：擦過去會被撥開、變慢，不會摔 */ const k = 1 - d / (o.r + .38); this.bush = Math.max(this.bush || 0, Math.min(1, k * 2.2) * Math.min(1, this.speed / 2.5)); const f = Math.exp(-DT * 4.5 * k * Math.min(1, Math.max(0, this.speed - 2.4) / 2)), fx = Math.sin(this.yaw), fz = -Math.cos(this.yaw), rx = -fz, rz = fx, sd = nx * rx + nz * rz >= 0 ? 1 : -1; /* 只往旁邊推，不往回推，慢慢騎也穿得過去 */ this.vx = this.vx * f + rx * sd * k * 7 * DT; this.vz = this.vz * f + rz * sd * k * 7 * DT; this.x += rx * sd * k * .7 * DT; this.z += rz * sd * k * .7 * DT; return; } const pen = o.r + .38 - d; this.x += nx * pen; this.z += nz * pen; const vn = this.vx * nx + this.vz * nz; const b0 = { x: this.vx, y: this.vy, z: this.vz }; { const I = this.inp; if (I && I.pedal > .1 && this.speed < 1.8) { /* 頂住了：踩踏時車頭順著障礙物滑開 */ const sd = Math.abs(I.steer) > .2 ? Math.sign(I.steer) : Math.sign(nx * Math.cos(this.yaw) + nz * Math.sin(this.yaw)) || 1; this.yaw += sd * 1.9 * DT; } } if (vn < 0) { this.vx -= 1.25 * vn * nx; this.vz -= 1.25 * vn * nz; if (-vn > (o.kind === 'tree' ? 5.2 : o.kind === 'log' ? 4.6 : 6.2)) this.fall(-vn, o.why || { tree: tr("撞樹"), log: tr("撞倒木") }[o.kind] || tr("撞石頭"), -vn > .70 * Math.hypot(b0.x, b0.z) ? 'over' : 'side', Math.sign(nx * Math.cos(this.yaw) + nz * Math.sin(this.yaw)) || 1, b0); else if (-vn > 1.2) { const side = Math.sign(nx * Math.cos(this.yaw) + nz * Math.sin(this.yaw)) || 1; this.yaw += side * Math.min(.5, -vn * .09); this.flow = (this.flow || 0) * .6; this.emit('bump', { v: -vn }); } } }, this); }
  // 摔：kind 決定怎麼摔——over 正面撞上往前翻出去、side 側滑倒地、slam 落地摔。b 是撞之前的速度
  fall(v, why = '', kind = 'slam', side = 0, b = null) { if (this.crash) return; const v0 = b || { x: this.vx, y: this.vy, z: this.vz }; this.crash = 1; this.crashT = 0; this.crashV = v; this.crashX = this.x; this.crashZ = this.z; this.crashYaw = this.yaw; this.kind = kind; this.crashSide = side || Math.sign(this.lean || .1); this.rag = new Ragdoll(this.t, this, v0, kind, this.crashSide); this.resume = this.way = null; this.flow = this.wash = 0; this.emit('crash', { v, why, kind, sp: Math.hypot(v0.x, v0.z) }); this.boost = 0; }
  // 倒下途中的車：輪圈、車架三角、把手上的取樣點，世界座標（和 mesh 的姿勢、tools/crashgap.mjs 同一套算法）
  bikePts(T) { const ro = layAt(this.kind, T) * 1.35 * this.crashSide - (this.lieR || 0), cr = Math.cos(ro), sr = Math.sin(ro), fx = Math.sin(this.yaw), fz = -Math.cos(this.yaw), tp = Math.tan(this.pitch), B = this._bp ??= new Float32Array(BPT.length); for (let i = 0; i < BPT.length; i += 3) { const x = BPT[i], y = BPT[i + 1], z = BPT[i + 2], a = x * cr + y * sr, h = Math.max(y * cr - x * sr, -.1) - z * tp; B[i] = this.x - fz * a - fx * z; B[i + 1] = this.y - .79 + h + (this.lieY || 0); B[i + 2] = this.z + fx * a - fz * z; } return B; }
  // 人車分離：躺著的車當成一塊板子，算出人的 15 個點要完全讓開還差多少，車就往那邊滑開（側滑是輪子往外甩、人往內側倒；往前摔是車落在人後面）。
  // 隔開之後留在伸手扶得到的距離，跟著人一起慢下來
  apart(r, T, hx, hz, dt) {
    const S = this.crashSide, P = r.P, V = r.V, gap = .10; let a0 = 9, b0 = 9, b1 = -9, am = 0, bm = 0, mx = 0, mz = 0; for (let i = 0; i < 15; i++) { const X = P[i * 3] - this.x, Z = P[i * 3 + 2] - this.z, a = S * (Z * hx - X * hz), b = X * hx + Z * hz, q = i < 5 ? .13 : .08; a0 = Math.min(a0, a - q); b0 = Math.min(b0, b - q); b1 = Math.max(b1, b + q); am += a / 15; bm += b / 15; mx += V[i * 3] / 15; mz += V[i * 3 + 2] / 15; }
    const L = .10 + 1.0 * layAt(this.kind, T), A = a0 - L - gap, F = b0 - .95 - gap, K = b1 + .95 + gap; /* A 往側邊、F 落在人後面、K 滑到人前面，各要移動多少 */
    if (!this.way || T < .5) this.way = this.kind !== 'side' ? (F > -1.9 || this.kind === 'over' ? 'F' : 'A') : Math.abs(K) < Math.abs(A) * .8 ? 'K' : 'A';
    let da, db; if (this.way === 'A') { da = A; db = clamp(bm, -.5, .5) * .6; } else { db = this.way === 'F' ? F : K; da = clamp(am - 1.05, -.6, .6) * .6; }
    const k = smooth(.06, .30, T) * 9, m = 3.4 + 2.2 * smooth(.9, .3, T), lim = v => clamp(v * 4.2, -m, m); da = lim(da); db = lim(db); const wx = mx - S * hz * da + hx * db, wz = mz + S * hx * da + hz * db; this.vx += (wx - this.vx) * k * dt; this.vz += (wz - this.vz) * k * dt; { /* 人先停下時，車別一路滑遠 */ const f = Math.hypot(am, bm) - 1.6; if (f > 0) { const q = 1 - Math.min(1, f * 5) * 8 * dt; this.vx = mx + (this.vx - mx) * q; this.vz = mz + (this.vz - mz) * q; if (f > .5) { /* 車被倒木擋住、人滾過頭：人也早點停 */ const e = Math.exp(-6 * dt); for (let i = 0; i < 15; i++) { V[i * 3] *= e; V[i * 3 + 2] *= e; } } } }
  }
  // 摔車：人是布娃娃，車自己滑；約 1.35 秒後起身、扶車、跨上去。時間表 CT 與 crashpose.js 共用
  stepCrash(input) {
    const dt = DT, t = this.t, r = this.rag; this.crashT += dt * (this.crashT > CT.lie && input.pedal > .3 ? 1.3 : 1) / (this.load && this.crashT > CT.lie ? 1.25 + this.load.m / 90 : 1); /* 有貨：扶起來要重新綁，越重越久 */ const T = this.crashT; if (r && T < CT.lie && (this._rs = !this._rs)) { r.step(2 * dt, this.bikePts(T)); if (r.thud) { this.emit('thud', { v: r.thud, x: r.P[0], y: r.P[1], z: r.P[2] }); r.thud = 0; } }
    const g = t.height(this.x, this.z), hx = Math.sin(this.yaw), hz = -Math.cos(this.yaw); this.vy -= G * dt; const rest = g + WR + HC, on = this.y < rest + .02; if (on) { const n = t.normal(this.x, this.z, this.n), f = Math.exp(-2.4 * dt); this.vx = this.vx * f + n.x * G * dt * .4; this.vz = this.vz * f + n.z * G * dt * .4; if (this.vy < 0) this.vy = Math.max(this.vy * -.22, 0); if (this.y < rest) this.y = rest; }
    if (this.hard && t.zone === 'ground' && T < CT.lift && t.water(this.x, this.z) < g) { this.safe.x = this.x; this.safe.z = this.z; }
    if (r && T > .06 && T < CT.lift) this.apart(r, T, hx, hz, dt);
    this.x += this.vx * dt; this.y += this.vy * dt; this.z += this.vz * dt; if (T < CT.lift) t.obstacles(this.x, this.z, .3, o => { if (o.kind === 'bush' || this.y - WR - HC > t.height(o.x, o.z) + o.h) return; const dx = this.x - o.x, dz = this.z - o.z, d = Math.hypot(dx, dz) || 1e-3, p = o.r + .3 - d; this.x += dx / d * p; this.z += dz / d * p; }, this);
    if (T >= CT.lift) { /* 扶起來，順手把車牽回路上 */ this.vx = this.vz = 0; const q = this.resume; if (q) { this.rs0 ??= { x: this.x, z: this.z, yaw: this.yaw, d: Math.atan2(Math.sin(q.yaw - this.yaw), Math.cos(q.yaw - this.yaw)) }; const k = smooth(CT.lift, CT.mount + .15, T), a = this.rs0; this.x = lerp(a.x, q.x, k); this.z = lerp(a.z, q.z, k); this.yaw = a.yaw + a.d * k; this.y = t.height(this.x, this.z) + WR + HC; } }
    this.speed = Math.hypot(this.vx, this.vz); this.vf = T < 1 ? this.speed : 0; if (T < 1) this.yaw += this.crashSide * this.speed * .16 * dt; this.wheelF += Math.max(0, 9 - T * 6) * dt; this.wheelR += Math.max(0, 12 - T * 7) * dt; this.cad = 0; this.lean = damp(this.lean, 0, 5, dt); this.leanV = this.yawV = 0; this.steer = damp(this.steer, T < CT.lift ? this.crashSide * .5 : 0, 6, dt);
    { const e = .45, sl = Math.atan2(t.height(this.x + hx * e, this.z + hz * e) - t.height(this.x - hx * e, this.z - hz * e), 2 * e), fl = this.kind === 'over' ? Math.sin(Math.PI * sat(T / .62)) : 0; this.pitch = damp(this.pitch, sl - 1.15 * fl, fl ? 16 : 7, dt); this.pitchV = 0; this.hopV = fl * .34; }
    { /* 倒下的車貼著坡面躺，草把它墊高，不會整台沉進長草裡 */ const e = .5, q = layAt(this.kind, T), c = t.coverAt(this.x, this.z, this.cv); this.lieR = damp(this.lieR || 0, Math.atan2(t.height(this.x - hz * e, this.z + hx * e) - t.height(this.x + hz * e, this.z - hx * e), 2 * e) * q, 14, dt); this.lieY = damp(this.lieY || 0, .16 * c.grass * q, 10, dt); }
    if (T > CT.end) { this.lieR = this.lieY = 0; const { x, z, yaw } = this, s = this.safe, ok = t.water(x, z) < g, c = this.crank; this.reset(ok ? x : s.x, ok ? z : s.z, yaw); this.crank = c; this.emit('up', { far: Math.hypot(this.x - x, this.z - z) > 1.5 }); }
  }
}
