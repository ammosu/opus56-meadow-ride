import { tr, english } from '../locale.js';
// 畫面只讀車、交割與路段的狀態。交貨、倒退、損傷與約定時間仍由原來的流程判斷。
import { PAD } from '../game/delivery.js';
import { RAMP } from '../world/skyway.js';
import { reverse } from '../game/extras/guide.js';
import { condition } from './format.js';
import { SurfaceNotice } from './surface.js';

function bearing(p, x, z) {
  const a = Math.atan2(x - p.x, p.z - z) - p.yaw;
  const turn = Math.atan2(Math.sin(a), Math.cos(a));
  const s = Math.abs(turn);
  if (s < .42) return tr("前方");
  if (s > 2.74) return tr("後方");
  if (english) return (s<1.15?'ahead ':s<2?'':'behind ') + (turn<0?'left':'right');
  return (turn < 0 ? tr("左") : tr("右")) + (s < 1.15 ? tr("前方") : s < 2 ? tr("邊") : tr("後方"));
}

const damageLabels=new Map([
  [tr("顛簸"),tr("路面顛簸")],[tr("擦撞"),tr("擦撞")],[tr("落地"),tr("落地太重")],[tr("摔車"),tr("摔車")]
]);

export class RideInfo {
  surface = new SurfaceNotice();
  constructor(root, h) {
    this.root = root;
    const stack = h('div', 'load-info', root);
    this.notice = h('div', 'notice', stack);
    this.notice.setAttribute('role', 'status');
    this.clock = h('div', 'left-time', stack);
    this.reset();
  }
  reset() {
    this.surface.clear();
    this.damage = this.hurt = this.hold = this.idle = this.elapsed = 0;
    this.risk = this.stage = this.cause = '';
  }
  // 只有靠近石桌和放好貨尚未出線時才佔用教學的位置。煞停後要先放開才能倒退。
  table(p, d, device) {
    const x = PAD.stop.x - p.x, z = PAD.stop.z - p.z, dist = Math.hypot(x, z);
    const key = device === 'pad' ? 'LT' : 'S', touch = device === 'touch';
    if (d.st === 'leave') {
      const facingOut = dist > 2 && x * Math.sin(p.yaw) - z * Math.cos(p.yaw) < -.45 * dist;
      if (p.back || facingOut || Math.abs(p.vf) > 1) {
        const moving = p.back || p.vf < 0 ? tr("退到白石線外") : tr("騎出白石線");
        return moving + tr("　還有 ") + Math.max(1, Math.ceil(PAD.line - dist)) + tr(" 公尺");
      }
      return reverse[device];
    }
    if (d.st === 'paid' && !d.job) return tr("已退到白線外，等客人收貨。");
    if (d.st !== 'ride') return '';
    if (dist <= PAD.r) return (touch ? tr("右側往下拉") : tr("按住 ") + key) + tr("，在石桌旁煞停");
    if (dist < 40 || p.speed < 2 || dist > 82)
      return tr("石桌在") + bearing(p, PAD.stop.x, PAD.stop.z) + tr("，停在旁邊");
    return '';
  }
  help(g, dt) {
    if (g.mode !== 'journey') return '';
    const p = g.phys, j = g.jn, device = g.input.device;
    if (this.stage !== j.st) { this.stage = j.st; this.elapsed = this.idle = 0; }
    this.elapsed += dt;
    this.idle = p.speed < 1.2 ? this.idle + dt : 0;
    if (g.story.on && (j.st === 'pad' || g.story.dl.st === 'leave')) return this.table(p, g.story.dl, device);
    if (g.story.on && g.extras.guide.rescue && !g.ui.roadTip) return g.extras.guide.rescue;
    if (j.st === 'dock' && this.idle > 3 && this.elapsed > 5) return tr("沿著石環繞圈，越快越好");
    if (j.st === 'launch' && this.elapsed > 5 && (this.idle > 2 || this.elapsed < 10))
      return tr("跳板在") + bearing(p, RAMP.x, RAMP.z0) + tr("，加速衝上去");
    if (j.st === 'city' && this.idle > 4 && !j.city.locked && !j.city.bell)
      return ({ touch: tr("按鈴"), pad: tr("按 X") }[device] || tr("按 E")) + tr("，看哪邊的窗燈亮起來");
    return '';
  }
  // 持續的顛簸共用一條提醒。嚴重時立即顯示，放鬆後等輪胎抓穩再收掉。
  warning(p, d, dt) {
    if (d && d.dmg > this.damage + .0001) {
      this.hurt = 2.6;
      this.cause=damageLabels.get(d.hits?.at(-1)?.[1])||'';
    }
    if (d) this.damage = d.dmg;
    this.hurt = Math.max(0, this.hurt - dt);
    if (p.crash) { this.risk = ''; this.hold = 0; }
    else {
      // 快速失去抓地力時提早提醒，輕微且短暫的扯動交給車和綁帶表現。
      const front = p.wash > .25 || p.wash > .1 && p.ov > .55;
      const rear = p.skid > .66 && Math.abs(p.vf) > 2.5;
      const load = d && !this.hurt && d.dmg < 1 && d.rat > .88;
      const next = front ? tr("前輪打滑，回正一點") : rear ? tr("後輪打滑") : load ? (d.n===1 && !d.job ? tr("燈罩在晃，放慢一點") : tr("貨在晃，放慢一點")) : '';
      if (next && (!this.hold || front || this.risk === next)) { this.risk = next; this.hold = 1; }
      this.hold = Math.max(0, this.hold - dt);
      if (!this.hold) this.risk = '';
    }
    // 先讓人讀完提醒。連續顛簸期間不反覆插入舊數字，等穩下來一次顯示最新值。
    if (this.risk) return this.risk;
    if (d && this.hurt > 0) return (this.cause ? this.cause+'，' : '')+tr("貨物完好 ")+condition(1-d.dmg);
    return '';
  }
  update(g, dt, visible) {
    const d = g.story.on ? g.story.dl : null, p = g.phys;
    const carrying = d && d.st === 'ride' && !g.jn.city.received;
    const left = carrying && !d.job && d.n < 4 ? d.trip.par - d.t : Infinity;
    if (this.hits !== d?.hits || this.trip !== d?.n || d?.t < this.lastTime) {
      this.reset(); this.trip = d?.n; this.hits = d?.hits; this.damage = d?.dmg || 0;
    }
    this.lastTime = d?.t;
    let msg = '', time = '';
    if (visible && (!d || carrying)) {
      msg = this.warning(p, carrying ? d : null, dt);
      if (carrying && !d.job && g.jn.st === 'down' && !g.ui.immediate && !msg && left > 10)
        msg = this.surface.read(g.data,p,dt,g.jn,d);
      else this.surface.hold = 0;
      if (!p.crash && left <= 45 && left > -3)
        time = left <= 0 ? tr("約定時間到了") : tr("還有 ") + Math.ceil(left) + tr(" 秒");
    }
    // 交割與救援指令 > 打滑、搖晃 > 貨況 > 時限。不可同時放兩個框。
    if (g.ui.immediate) msg = time = '';
    else if (msg) time = '';
    if (msg !== this.msg) {
      this.msg = msg; this.notice.classList.toggle('show', !!msg);
      if (msg) this.notice.textContent = msg;
      this.notice.classList.toggle('damage', msg !== this.risk && msg !== this.surface.text);
    }
    if (time !== this.time) {
      this.time = time; this.clock.classList.toggle('show', !!time);
      if (time) this.clock.textContent = time;
      this.clock.classList.toggle('soon', left <= 10);
    }
    this.root.classList.toggle('with-info', !!(msg || time));
  }
}
