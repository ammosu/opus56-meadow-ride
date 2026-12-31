import { tr } from '../../locale.js';
// 四張自由接的挑戰訂單，沿用原來的貨、路線、車和石桌。都從空車、沒裝零件開始。
import { Delivery, GOODS, TRIPS, EARLY_Q } from '../delivery.js';

export const SECONDS = 250, GLASS = .90, KILOS = 46;
export const BENDS = [71,297,619], RADIUS = 62; // 後山三個彎，取草徑中心點
export const ringCount = mask => (mask&1) + ((mask>>1)&1) + ((mask>>2)&1);
export const soil = r => (GOODS.earth.m + (r.more ? GOODS.earth.xm : 0)) * r.q;
export const kg = r => Math.floor(soil(r)*10)/10 + tr(" 公斤");

class Job {
  constructor(good,road,label) {
    this.good = good;
    this.label = label;
    const { route, hour, span, wx } = TRIPS[road];
    this.route = route;
    this.trip = { good, route, hour, span, wx, par:SECONDS };
  }
  // 這裡的字同時用在紙單和送貨簿，重做字型時一併收進芫荽。
  slip(more = false) {
    const cargo = GOODS[this.good];
    const order = { main:cargo.name, unit:cargo.unit };
    switch (this.good) {
      case 'seed':
        order.head = tr("送貨挑戰　東側長坡");
        order.note = [tr("4 分 10 秒內送到"),tr("至少七成完好")];
        break;
      case 'glass':
        order.head = tr("送貨挑戰　髮夾彎");
        order.note = [tr("至少九成完好"),tr("不限時間")];
        break;
      case 'earth':
        order.head = tr("送貨挑戰　夕陽斜坡");
        order.unit = more ? tr("兩袋　72 公斤") : tr("一袋　48 公斤");
        order.note = [tr("送到時要有 46 公斤"),more?tr("車重，下坡先慢到時速 30"):tr("多載一袋會多 24 公斤")];
        break;
      case 'bell':
        order.head = tr("送貨挑戰　後山");
        order.note = [tr("在三個彎各按一次鈴"),tr("看到提示再按")];
        break;
    }
    return order;
  }
  passed(r) {
    switch (this.good) {
      case 'seed': return r.t <= SECONDS && r.q >= EARLY_Q;
      case 'glass': return r.q >= GLASS;
      case 'earth': return soil(r) >= KILOS;
      case 'bell': return r.rings === 7;
    }
  }
  // 燈罩只比完好。其他單達標才比快，同秒數再看貨況。
  better(r,best) {
    if (!this.passed(r)) return false;
    if (!best) return true;
    if (this.good === 'glass') return r.q > best.q;
    return r.t < best.t || r.t === best.t && r.q > best.q;
  }
}

export const JOBS = [
  new Job('seed',2,tr("趕時間")),
  new Job('glass',0,tr("護燈罩")),
  new Job('earth',3,tr("載泥土")),
  new Job('bell',1,tr("響三次"))
];

// 這張單沒有前一趟，永遠不排入章節、不拿小費。損傷、重量、放貨和退線依然用 Delivery。
export class PracticeDelivery extends Delivery {
  constructor(jn,on,job) {
    super(jn,on);
    this.job = job;
    this.fresh();
  }
  get trip() { return this.job?.trip || super.trip; }
  get canMore() { return this.job?.good === 'earth'; }
  get canFelt() { return false; }
  fresh() {
    super.fresh();
    this.opened = true;
    this.said = 4;
    this.rings = 0;
  }
  load(o) {
    if (o.n !== 0) return false;
    this.rings = this.job.good === 'bell' ? o.rings || 0 : 0;
    if (!super.load(o)) return false;
    this.said = 4;
    return true;
  }
  settle() {
    this.res = { good:this.job.good, t:this.t, q:1-this.dmg, falls:this.jn.falls, more:this.more, rings:this.rings };
  }
  save(h) { return { ...super.save(h), rings:this.rings }; }
  // 判定用車和彎心的實際距離。重生和略過路段不加分，也能掉頭回去補按。
  bellSpot() {
    if (this.job.good !== 'bell' || this.st !== 'ride' || this.jn.st !== 'down' || this.p.crash) return -1;
    for (let n=0;n<BENDS.length;n++) if (!(this.rings & (1<<n))) {
      const [x,z] = this.jn.T[BENDS[n]];
      if (Math.hypot(this.p.x-x,this.p.z-z) <= RADIUS) return n;
    }
    return -1;
  }
  ring() {
    const n = this.bellSpot();
    if (n >= 0) this.rings |= 1<<n;
    return n;
  }
}
