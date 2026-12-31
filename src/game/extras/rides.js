import { tr, english } from '../../locale.js';
import { JOBS, PracticeDelivery, BENDS, RADIUS, SECONDS, GLASS, KILOS, ringCount, kg, soil } from './jobs.js';
import { EARLY_Q, NUM } from '../delivery.js';
import { Slot } from './slots.js';
import { park } from './park.js';
import { Trace } from './trace.js';
import { el, percent } from './receipt.js';

const call = {touch:tr("按鈴"),key:tr("按 E"),pad:tr("按 X")};
const watch = t => Math.floor(t/60)+':'+String(t%60).padStart(2,'0');

// 四條試送路共用一般騎乘的踩踏、裝貨、煞車、放好和退線操作。只改單子和成績。
export class Rides {
  constructor(extras) {
    this.e = extras;
    this.g = extras.g;
    this.slots = JOBS.map(job=>new Slot(job,extras.records.keep));
    this.hud = el(this.g.ui.root,'div','ex-meter');
    this.hud.hidden = true;
  }
  get available() { return this.e.records.completed && this.g.story.on; }
  get cleared() { return this.slots.filter(a=>a.best).length; }
  get home() { return this.fromMenu ? tr("回主線") : tr("回標題"); }
  // 先翻到最近騎過的未完單。都送完了就翻到最近一次的結果，舊檔才按單子順序。
  get recent() {
    if (this.active) return this.index;
    const pending = this.slots.filter(a=>a.run);
    const list = pending.length ? pending : this.slots;
    return this.slots.indexOf(list.reduce((a,b)=>b.sequence>a.sequence?b:a));
  }

  start(index,fresh=false) {
    if (!this.available) return;
    const g = this.g, s = g.story, u = g.ui;
    this.e.book.dismiss();
    if (!this.active) {
      this.fromMenu = u.menuOn;
      if (!g.manual) g.sound.start();
      this.restore = park(g);
    } else {
      this.e.menu(false);
      s.worn.clear();
    }
    const slot = this.active = this.slots[index];
    slot.sequence = Math.max(...this.slots.map(a=>a.sequence))+1;
    const run = fresh ? null : slot.run;
    this.index = index;
    this.ended = false;
    this.claim = this.next = 0;
    this.trace = null;
    g.hideUI = false;
    g.acc = g.svT = g.offT = 0;
    g.upT = 0; g.fade = 1;
    g.lastW = g.lastB = g.ear = null;
    s.cool = run?.cool || 0;
    s.bellT = 9; s.B = null;
    s.wt = s.rt = s.standT = 0;
    s.wx.rain = s.wx.dim = s.world.uR.value = g.sound.rain = 0;
    u.seen = {};
    u.hq = [];
    u.tT = u.lT = 0;
    u.toast.classList.remove('show');
    u.ln.classList.remove('show');
    s.dl = new PracticeDelivery(g.jn,(k,a)=>s.event(k,a),slot.job);
    s.enter(run);
    if (s.dl.st !== 'order') {
      this.trace = new Trace(s.dl,run?.trace);
      // 交貨後讀檔，摔車數要等 Journey 恢復才能結算。
      if (s.dl.st !== 'ride') s.dl.settle();
    }
    this.save();
    this.meter();
  }
  resume() {
    this.e.book.dismiss();
    this.e.menu(false);
    this.meter();
  }
  leave() {
    if (!this.active) return;
    this.save();
    this.e.book.dismiss();
    this.e.menu(false);
    this.active = this.trace = null;
    this.hud.hidden = true;
    this.restore();
    this.restore = null;
  }
  save() {
    if (this.ended && this.active?.unsaved) this.active.write();
    if (this.active && !this.ended) {
      const g = this.g;
      this.active.save(g.story.dl,g.hour,this.trace,g.story.cool);
    }
  }
  show() {
    const g = this.g, d = g.story.dl;
    if (d.st !== 'order' || g.state !== 'ride') return g.ui.slip(null);
    g.ui.slip({ ...d.job.slip(d.more), picks:d.picks, pick:d.pick });
  }
  event(k,r) {
    const d = this.g.story.dl;
    if (k === 'go') this.trace = new Trace(d);
    if (k === 'hurt') this.trace?.hit(d);
    if (k === 'drop') this.trace?.sample(d,true);
    if (k === 'paid') {
      this.active.finish(r,this.trace);
      this.ended = true;
      this.g.toggleMenu(true);
      return true;
    }
  }
  ring() {
    const d = this.g.story.dl;
    if (d.ring() < 0) return;
    this.claim = d.t + 2.4;
    this.save();
    this.next = 0;
  }
  ride() {
    const g = this.g, d = g.story.dl;
    if (d.st === 'ride') this.trace?.sample(d);
    if (d.st !== 'ride' || d.t >= this.next) this.meter();
  }
  meter() {
    const g = this.g, d = g.story.dl, h = this.hud;
    const hide = d.st !== 'ride' || g.state !== 'ride' || g.ui.menuOn;
    if (hide !== h.hidden) h.hidden = hide;
    if (hide) return;
    this.next = d.t+.1;
    const q = 1-d.dmg;
    let fail = false, text;
    switch (d.job.good) {
      case 'seed': {
        const s = SECONDS-d.t;
        text = (s<0?tr("超過 ")+watch(Math.ceil(-s)):tr("還有 ")+watch(Math.ceil(s))) +
          (q<EARLY_Q?tr("　不到七成 "):tr("　完好 "))+percent(q);
        fail = s<0 || q<EARLY_Q;
        break;
      }
      case 'glass':
        text = tr("燈罩　")+percent(q)+tr("　至少九成");
        fail = q<GLASS;
        break;
      case 'earth': {
        const r = { q, more:d.more };
        text = tr("泥土　")+kg(r)+tr("　要 ")+KILOS+tr(" 公斤");
        fail = soil(r)<KILOS;
        break;
      }
      case 'bell':
        text = this.bells(d);
        break;
    }
    if (text!==h.textContent) h.textContent = text;
    h.classList.toggle('ex-short',fail);
  }
  bells(d) {
    const g = this.g, j = g.jn, done = d.rings, score = ringCount(done)+'/3';
    if (this.claim>d.t) return tr("響了　")+score;
    if (done===7) return tr("三處都響了　送去石桌");
    const current = d.bellSpot();
    if (current>=0) {
      const verb = g.story.cool>0?tr("等 ")+Math.ceil(g.story.cool)+tr(" 秒"):call[g.input.device];
      return (english?"Bend ":tr("第"))+NUM[current]+tr("處　")+verb+'　'+score;
    }
    const next = BENDS.findIndex((i,n)=>!(done & (1<<n)) && j.i<i+17);
    for (let n=BENDS.length-1;n>=0;n--) {
      const passed = j.i-BENDS[n];
      if (!(done & (1<<n)) && passed>=17 && passed<44)
        return tr("漏了第")+NUM[n]+tr("處　可回頭補按");
    }
    if (next<0) return tr("車鈴　")+score+tr("　還能回頭補按");
    const [x,z] = j.T[BENDS[next]];
    const distance = Math.hypot(d.p.x-x,d.p.z-z)-RADIUS;
    if (distance<110 && distance>0)
      return (english?"Bend ":tr("第"))+NUM[next]+tr("處　再 ")+Math.ceil(distance/5)*5+tr(" 公尺按鈴");
    return tr("車鈴　")+score+tr("　下一處在前面");
  }
}
