// 與畫面無關的城內流程。走廊裡一路踩踏也能在交貨窗與升降台前煞停。
// 路面的 s 與存檔、按鈴、鏡頭是同一把尺，千萬別拿世界高度猜圈數。
import { clamp, smooth } from '../core/noise.js';
import { ROAD, EXIT_I } from '../world/city.js';
export const MEET = 18.1, LIFT = 12, RELEASE = 1.25, TAP = 2.68;
// 存檔、護欄和音效仍共用原本的 0–12 時間軸，四秒走完一次。
export const LIFT_SECONDS = 4, LIFT_RATE = LIFT / LIFT_SECONDS;
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export class CityRide {
  constructor(j) { this.j = j; this.path = j.W.city; }
  reset() {
    this.path.reset(); this.exited = this.received = false;
    this.visit = this.coreT = this.meet = this.lift = this.hold = this.bell = this.collisions = 0;
    this.fallS = null; this.source = this.sourceY = 0; this.missed = this.returning = false; this.room = ''; this.lastSafe = 0;
  }
  // 普通車速看到門才開始動，慢騎也不用在坡頂等。加速衝過去時，前輪碰到門以前一定全開。
  slide(dt, s) {
    const c = this.path;
    c.door = Math.max(smooth(-14, 5.8, s), Math.min(1, c.door + dt / 3.15));
  }
  // 進門前仍是島面。右岔回草徑，直走過橋。自由騎要實際騎過門檻才進城。
  approach(dt) {
    const { p, W } = this.j, c = this.path, q = c.entry(p.x, p.z), story = W.story;
    if (!story) c.door = 1;
    else if (c.door < 1) {
      const a = c.parts[0], v = p.vx * a.dx + p.vz * a.dz;
      if (c.door > 0 || Math.abs(q.lat) < 13 && q.s > -clamp(2.66 * v, 14.5, 32) && q.s < 13) this.slide(dt, q.s);
    }
    if (story && !this.exited && !this.missed && (q.lat > 11 && q.lat < 24 && q.s > 1 && q.s < 20 || Math.hypot(p.x-W.look[0], p.z-W.look[1]) < 28)) {
      this.missed = true; this.j.on('missed');
    }
    if (p.crash || this.exited && story || q.s > 10 || q.s < (story ? 1 : 5.84) || Math.abs(q.lat) > (story ? 3.9 : 2.8)) return;
    if (Math.cos(p.yaw - c.parts[0].yaw) < .22 || p.y < c.y0 - 2) return;
    this.enter(q.s, q.lat, p.yaw, p.speed, true);
  }
  enter(s, lat = 0, yaw, v = 0, riding = false) {
    const j = this.j, c = this.path;
    if (j.done && !j.W.story) j.done = false; // 回望後再來，城內仍可以存檔。
    j.st = j.W.zone = 'city'; c.s = clamp(s, .5, c.len); if (!riding) c.door = 1; this.exited = false;
    this.coreT = clamp(s/5.35,0,17);
    const a = c.at(c.s, clamp(lat, -ROAD + .45, ROAD - .45));
    const p = j.p; p.gv = null;
    // 跨門檻保留踏頻、把手、避震和速度。讀檔才需要從靜止站好。
    if (!riding) p.reset(a.x, a.z, yaw ?? a.yaw, v);
    else { p.x = a.x; p.z = a.z; p.y = Math.max(p.y, a.y + .73); }
    this.lastSafe = c.s; this.returning = false; j.lost = 0;
    j.on('city');
  }
  stand(s = this.path.s) {
    const c = this.path, a = c.at(clamp(s, .6, c.len));
    c.s = this.lastSafe = a.s; this.fallS = this.j.rs = null; this.j.p.reset(a.x, a.z, a.yaw); this.j.lost = 0;
  }
  save() {
    const { p } = this.j, c = this.path, q = c.near(p.x, p.z);
    return { s: c.s, coreT: this.coreT, visit: this.visit, lat: p.crash ? 0 : q.lat, yaw: p.crash ? q.yaw : wrap(p.yaw), meet: this.meet, lift: this.lift, received: this.received };
  }
  load(o) {
    const j = this.j, c = this.path, num = x => Number.isFinite(x) ? x : 0;
    const s = clamp(num(o?.s), .5, c.len);
    this.received = !!j.W.story && o?.received === true && !j.pad;
    this.meet = j.W.story && !this.received && Math.abs(s - c.desk) < 7 ? clamp(num(o?.meet), 0, MEET) : 0;
    this.lift = s > c.len - 6 && (this.received || !j.W.story) ? clamp(num(o?.lift), 0, LIFT) : 0;
    c.dy = c.rise * smooth(1, LIFT - 1, this.lift);
    this.enter(j.W.story && !this.received ? Math.min(s, c.desk) : s, num(o?.lat), Number.isFinite(o?.yaw) ? wrap(o.yaw) : undefined);
    this.visit = Number.isFinite(o?.visit) ? clamp(o.visit,0,7) : s > c.chime ? 7 : 0;
    if (Number.isFinite(o?.coreT)) this.coreT = clamp(o.coreT,0,17);
  }
  // 先看到來車，走到窗邊，才伸手撥鈴。用時間走路，慢騎或中途停車會等一下。
  passing(dt) {
    const d = this.path.chime - this.path.s, v = clamp(this.j.p.speed,1.35,18);
    if (d > 52) { this.visit = 0; return; }
    if (this.visit >= 7 || d > 3.72 + v*TAP && !this.visit) return;
    if (d > 3.72 + v*(TAP-1.62) && this.visit >= 1.62 && this.visit < 1.76) return;
    const last = this.visit;
    this.visit = Math.min(7, last+dt);
    if (last < TAP && this.visit >= TAP && Math.abs(d) < 24) this.j.on('tap');
  }
  ring() {
    this.source = this.path.s; this.sourceY = this.path.dy; this.bell = 5;
  }
  get across() {
    return !this.locked && Math.cos(this.j.p.yaw - this.path.at(this.path.s).yaw) < .32;
  }
  get core() { return smooth(0,17,this.coreT) * smooth(this.path.hall + 49, this.path.hall + 12, this.path.s); }
  get locked() { return !!(this.meet || this.lift); }
  get stop() { return this.j.W.story && !this.received ? this.path.desk : this.path.len; }
  // 卸貨與升降時只接管煞車。一般路段不限制速度、照用單車的手感。
  input(o) {
    const { p } = this.j, d = this.stop - this.path.s;
    if (!this.locked && (d > 1 && (p.vf < 0 || p.speed ** 2 < 2 * 4.4 * (d - .4)))) return o;
    return { ...o, brake: 1, rear: 0, back: false, hop: false, pedal: 0, sprint: false, steer: 0 };
  }
  update(dt, ev) {
    const j = this.j, { p, W } = j, c = this.path, q = c.near(p.x, p.z);
    const s = c.s = clamp(q.s, 0, c.len);
    this.coreT = Math.min(17,this.coreT+dt);
    if (c.door < 1) this.slide(dt, s);
    for (const e of ev) {
      if (e.type === 'crash' || e.type === 'bump') this.collisions++;
      if (e.type === 'crash') this.fallS = clamp(c.near(p.crashX, p.crashZ).s, .6, c.len);
      if (e.type === 'up') { this.stand(j.rs?.s ?? s); j.rs = null; }
    }
    // 萬一衝出扶手或算到路面下面，仍在同一層接回來。
    if (!Number.isFinite(q.y) || Math.abs(q.lat) > ROAD + .12 || p.y < q.y - .5 || q.s < -.6 || q.s > c.len + 3.2) {
      this.stand(this.lastSafe); j.catches++; j.on('caught'); return;
    }
    this.lastSafe = s;
    if (p.crash) {
      if (!j.rs && p.crashT > 1.25) {
        const a = this.fallS ?? s;
        j.rs = p.resume = c.at(clamp(s, Math.max(.6, a - 6), Math.min(c.len, a + 6)), clamp(q.lat, -1.6, 1.6));
      }
      return;
    }
    this.passing(dt);
    if (c.stage(s) !== this.room) { this.room = c.stage(s); j.on('room', this.room); }
    if (this.bell) this.bell = Math.max(0, this.bell - dt);
    if (this.meet) {
      if ((this.meet += dt) >= MEET) { this.meet = 0; this.received = true; j.on('received'); }
    } else if (this.lift) {
      this.lift += dt * LIFT_RATE;
      const y = c.rise * smooth(1, LIFT - 1, this.lift);
      p.y += y - c.dy; c.dy = y;
      if (this.lift >= LIFT) {
        this.exited = true; this.lift = this.bell = c.dy = 0;
        j.st = W.zone = 'isle'; j.ii = EXIT_I;
        // 到頂原地鬆開煞車，沿用車輪在台面上的位置與方向。
        j.isleSafe = [p.x,p.z,p.yaw]; p.safe = { x:p.x,z:p.z,yaw:p.yaw };
        j.on('exit');
      }
    } else if (s >= this.stop - 1.05 && p.speed < .42 && p.onR) {
      if (W.story && !this.received) { this.meet = .001; j.on('meet'); }
      else { this.lift = .001; j.on('lift'); }
    }
    const o = p.inp;
    if (!this.locked && o?.pedal > .1 && !o.back && !o.brake && !o.rear && p.speed < .5) {
      if ((j.lost += dt) > 4) { j.resp++; j.respawn(); }
    } else j.lost = 0;
  }
  auto(style, go, cap, o) {
    const j = this.j, p = j.p, c = this.path;
    const q = c.near(p.x, p.z), s = q.s, d = this.stop - s;
    const k = style === 'pro' ? 2 : style === 'normal' ? 1 : 0;
    const a = c.at(s + 2.8 + p.speed * .46);
    const err = go(a.x, a.z, 3);
    let v = [5.6, 6.8, 9.6][k];
    if (s < c.hall || s > c.desk || Math.abs(q.lat) > 1.7) v *= .82;
    if (err > .75) v = 2.6;
    cap(Math.max(1.7, Math.min(v, Math.sqrt(3.6 * Math.max(0, d)))));
    return this.input(o);
  }
}
