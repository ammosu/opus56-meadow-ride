import { RideSkill, rating, readSkill } from './ride-skill.js';
import { tr } from '../locale.js';
// 《回聲驛》：五趟送貨。訂單、綁在車上的貨、損傷、交割、運費與存檔。不依賴畫面，Node 模擬用同一份。
import { clamp, sat, lerp, smooth, damp } from '../core/noise.js';
import { leaving } from './words.js';
import { RELEASE } from './city-ride.js';
// 在約定秒數前放妥、完整七成以上。七成沿用玻璃燈罩破掉的分界，壓線算準時。
export const EARLY_Q = .70, TIPS = ['煞車皮', '綁帶', '草地胎'];
export const qualifies = (n, t, q) => n < 4 && t < TRIPS[n].par && q >= EARLY_Q;
export const waitTime = r => r?.early || [1,3].includes(r?.n) ? 8.2 : 3.3;
// 交割台：草徑最後一段的右手邊。STOP 是停車的地方，LINE 是放下貨之後要退到的線
export const PAD = { x: -21.9, z: 422.4, yaw: .71, stop: { x: -24.9, z: 420.2 }, r: 4.6, line: 11 };
// m 公斤、xm 多載的那一份（一袋泥土）；sway 會不會晃；land 落地多重才會傷（公尺/秒）、kl 每重一公尺/秒傷多少；bump 擦撞；crash 摔一次
// jar 顛簸警戒值，kj 每次持續顛簸的基本損傷。六成開始響，超過警戒仍有時間收速。
export const GOODS = {
  seed: { name: tr("種子"), unit: tr("三袋"), m: 8, sway: .15, land: 6.0, kl: .03, bump: .02, crash: .11, jar: 1.9, kj: .02 },
  glass: { name: tr("玻璃燈罩"), unit: tr("一箱"), m: 11, sway: .25, land: 3.6, kl: .055, bump: .05, crash: .21, jar: .90, kj: .040 },
  earth: { name: tr("泥土"), unit: tr("一大袋"), m: 48, xm: 24, sway: 1, land: 5.0, kl: .045, bump: .012, crash: .13, jar: 1.65, kj: .03 },
  bell: { name: tr("車鈴"), unit: tr("一個"), m: 1, xm: 24, sway: 0, land: 8.5, kl: .02, bump: .01, crash: .08 },
  box: { name: tr("空箱"), unit: tr("一個"), m: 5, sway: .3, land: 9, kl: .01, bump: .01, crash: .05 }
};
// route 走哪條下山路（terrain-data.js 的 routes）、hour 出發時刻、span 下山途中走過幾小時、par 準時（秒）、wx 天氣
export const TRIPS = [
  { good: 'seed', route: 'A', hour: 6.1, span: 1.6, par: 330, wx: { cloud: 0, haze: 0 }, note: tr("收貨處　谷底石桌"), rules: [tr("車不裝引擎"), tr("貨不夾紙條"), tr("放好貨，退到白線外")] },
  { good: 'glass', route: 'W', hour: 9.6, span: 1.6, par: 295, wx: { cloud: -.02, haze: 1.2e-5, mist: .012 }, note: tr("玻璃怕震，提早煞車，輕落地。") },
  { good: 'earth', route: 'E', hour: 14.2, span: 1.8, par: 280, wx: { cloud: .13, haze: .6e-5, shower: [.30, .64, .85] }, note: tr("土袋重，入彎前先煞車。") },
  { good: 'bell', route: 'D', hour: 17.7, span: 1.5, par: 275, wx: { cloud: -.10, haze: 1.6e-5 }, note: tr("別晃響了，讓客人先試鈴。") },
  { good: 'box', route: 'A', hour: 5.6, span: 2.4, par: 330, wx: { cloud: -.12, haze: 0, mist: .004 }, order: tr("這趟，請送貨的人上來。"), note: tr("想當面問問信的事。") }
];
export const eveningRain = n => [.22,.55,.92,.18][n] ?? 0;
export const fare = r => 10 + Math.round(40 * (r.rain ?? 0)) + (r.early ? 5 : 0) + (rating(r.skill)?.bonus || 0);
export const NUM = [tr("一"), tr("二"), tr("三"), tr("四"), tr("五")];
export class Delivery {
  constructor(jn, on = () => { }) { this.jn = jn; this.p = jn.p; this.on = on; this.fresh(); }
  fresh() { this.n = 0; this.opened = false; this.lush = .42; this.log = []; this.over = false; this.setup(); }
  get trip() { return TRIPS[this.n]; }
  get good() { return GOODS[this.trip.good]; }
  // 只算先前趟次。本趟的收據留在 log[n]，放好貨、後退、讀檔都不會提早領或重複領。
  get earlyCount() { let k = 0; for (let i = 0; i < this.n; i++) if (this.log[i]?.early) k++; return k; }
  get requested() { return this.earlyCount >= 2; }
  get upgrades() { return Math.min(TIPS.length, this.earlyCount); }
  get ties() { return this.p.upgrades >= 2 ? .88 : 1; }
  // 第三趟起、山坡夠綠（收成夠）才有第二份可以多載
  get canMore() { return this.n >= 2 && this.n < 4 && this.lush > .40; }
  // 上一趟收成特別好（準時、完好，還早到），村裡多送一塊羊毛氈：墊著，貨比較不怕震。和多載只能選一樣
  get canFelt() { return this.n > 0 && this.n < 4 && (this.log[this.n - 1]?.rain ?? 0) >= 1.15; }
  // 訂單上可以選的：0 照單、1 多載、2 鋪羊毛氈
  get picks() { const o = [0]; if (this.canMore) o.push(1); if (this.canFelt) o.push(2); return o; }
  get pick() { return this.felt ? 2 : this.more ? 1 : 0; }
  setPick(v) { if (this.st !== 'order' || !this.picks.includes(v)) return; this.more = v === 1 ? 1 : 0; this.felt = v === 2 ? 1 : 0; this.apply(); }
  setup() { this.skill = new RideSkill(); this.said = this.wait = this.str = this.strT = 0; this.res = null; this.sent = 0; this.unsteady = 0; this.roughTime = 0; this.j = null; this.jn.setRoute?.(this.trip.route); this.dmg = 0; this.more = 0; this.felt = 0; this.jar = 0; this.rat = 0; this.ky = 0; this.kv = 0; this.sh = { x: 0, z: 0, r: 0 }; this.st = 'order'; this.hold = 0; this.t = 0; this.hits = []; this.apply(); }
  setMore(v) { if (this.canMore) this.setPick(v ? 1 : 0); }
  apply() { const g = this.good, on = this.st === 'order' || this.st === 'ride'; this.p.upgrades = this.upgrades; this.p.load = on ? { m: g.m + (g.xm || 0) * this.more, sway: Math.min(1.5, g.sway + .5 * this.more) } : null; }
  // 站在山頂；按下踩踏才算出發
  go() { this.opened = true; this.said = leaving[this.n].length - 1; this.st = 'ride'; this.on('go'); }
  hurt(k, why) { if (this.felt) k *= .6; k = Math.min(k, .30); /* 一次再重也留得下大半 */ if (k <= .004) return; k *= this.ties; const a = this.dmg; this.dmg = sat(a + k); this.sh.r = clamp(this.sh.r + (k * 1.3 + .02) * (this.hits.length % 2 ? 1 : -1), -.32, .32); this.sh.x = clamp(this.sh.x + k * .12 * (this.hits.length % 3 - 1), -.05, .05); this.hits.push([+this.t.toFixed(0), why, +k.toFixed(3)]); this.on('hurt', k); }
  update(dt, ev = []) {
    const p = this.p, j = this.jn, g = this.good;
    if (this.n === 4 && (j.city?.received || j.city?.meet >= RELEASE)) { this.p.load = null; return; }
    if (this.st === 'ride') {
      /* 路面的顛：草皮與碎石顛、踩實的路平，越快越顛；順著騎（有氣勢）車身穩，傳到貨上的就少 */
      const on = p.onF || p.onR, c = p.cv || {};
      const rough = lerp(.26 + .34 * (c.grass || 0), .13, p.pathK || 0) * (1 - .4 * (c.worn || 0)) + .5 * (c.loose || 0);
      const turn = smooth(.35, .95, Math.abs(p.steerIn || 0)) * smooth(7, 12, p.speed);
      // 連續反打會把貨甩向兩側；先降速、選平順的弧線，貨架就能穩下來。
      const sway = Math.abs(p.sw || 0) * smooth(4, 9, p.speed) * (1 + this.more);
      // 多載時，高速急傾讓袋口鬆動。只影響多載加成，短暫修線不扣，慢速轉彎也不算。
      if (this.more && on && !p.crash && p.speed > 8 && Math.abs(p.leanV) > .65)
        this.unsteady = Math.min(9, this.unsteady + dt);
      const road = rough * (1 - .25 * (p.flow || 0)) * (1 + .35 * turn) * Math.pow(p.speed / 8, 1.5);
      const shock = on && !p.crash ? road + 2.4 * sway : 0;
      this.jar = damp(this.jar, shock, 2.6, dt);
      const lim = (g.jar || 9) * (this.felt ? 1.75 : 1);
      this.rat = this.jar / lim;
      if (!this.job) this.skill.update(this,dt,ev);
      // 先響、亮警示，再計一次顛簸。每次都留反應時間，換線、收速或離地即清掉累積。
      if (g.jar && this.rat > 1.2 && shock > lim) {
        this.roughTime += dt;
        if (this.roughTime >= 1.15) {
          this.hurt(g.kj * (1 + .9 * this.more) * Math.min(2, .2 + .8 * (this.rat - 1.2)), tr("顛簸"));
          this.roughTime = 0;
        }
      } else this.roughTime = 0;
      /* 快要打滑：貨先往外扯、綁帶吱一聲，這時鬆一點把手還救得回來 */ const w0 = p.crash || !on ? 0 : sat((p.wash || 0) / .5); this.str = damp(this.str || 0, w0, w0 > (this.str || 0) ? 16 : 5, dt); if (w0 > .20 && !(this.strT > 0)) { this.strT = 1.1; this.on('strain', w0); } this.strT = (this.strT || 0) - dt;
      // 兩輪順坡落地可吸收部分衝擊；大落差仍會傷貨。彈跳、提示和扣損共用同一衝擊值。
      this.t += dt;
      const w = 1 + .9 * this.more;
      for (const e of ev) {
        if (e.type === 'land' || e.type === 'bump') {
          const impact = e.type === 'land' ? e.imp * (e.clean ? .7 : 1) : 0;
          const i = e.type === 'land' ? impact / g.land : .6;
          if (i > .45) {
            this.kv += Math.min(1, i) * .9 * this.ties / Math.sqrt(1 + g.m / 12);
            if (i <= 1) this.on('near', i);
          }
          if (impact > g.land) this.hurt((impact - g.land) * g.kl * w, tr("落地"));
          if (e.type === 'bump') this.hurt(g.bump * Math.min(2, e.v / 2.5) * w, tr("擦撞"));
        }
        if (e.type === 'crash') this.hurt(g.crash * lerp(.7, 1.2, sat(e.v / 9)) * w, tr("摔車"));
      }
      this.kv += (-300 * this.ky - 9 * this.kv) * dt;
      this.ky = Math.max(0, this.ky + this.kv * dt);
    }
    if (this.n === 4) return; /* 最後一趟不停在交割台：錨座為人打開 */
    const D = Math.hypot(p.x - PAD.stop.x, p.z - PAD.stop.z);
    if (this.st === 'ride' && j.st === 'pad') { if (D < PAD.r && p.speed < 1.1 && !p.crash) this.hold += dt; else this.hold = Math.max(0, this.hold - dt * 2); if (this.hold > .7) { this.st = 'leave'; this.settle(); this.apply(); this.on('drop'); } }
    else if (this.st === 'leave' && D > PAD.line && !p.crash) { this.st = 'paid'; this.wait = 0; this.on('line'); }
    else if (this.st === 'paid') { this.wait += dt; if (this.wait > waitTime(this.res) && !this.sent) { this.sent = 1; this.on('paid', this.res); } }
  }
  // 早到兩成以上且貨物完好，省下的時間能多賺運費。不限走哪條路。
  // rain 是舊存檔和挑戰分數共用的運費係數，與天氣無關。
  rain() {
    const q = 1 - this.dmg, lead = 1 - this.t / this.trip.par;
    const late = sat(-2 * lead), early = q >= EARLY_Q ? sat(lead / .36) : 0;
    const base = .12 + .62 * Math.pow(q, 1.4) + .26 * (1 - late) * (.35 + .65 * q);
    const express = .25 * smooth(.20, .25, lead) * smooth(.72, .86, q);
    const reward = base + 1.3 * Math.pow(early, 1.6) * q * q + express;
    const extra = .60 * this.more * (1.6 * q - .6) * lerp(.42, 1, sat((lead + .04) / .16));
    // 前兩秒不計。多載的額外收益逐漸減少，原本就有的損失不因搖晃而減輕。
    const steady = 1 - smooth(2, 9, this.unsteady);
    return clamp(reward * (1 + (extra > 0 ? extra * steady : extra)), .08, 2.2);
  }
  settle() {
    const n = this.n, q = 1 - this.dmg, early = qualifies(n, this.t, q);
    this.res = { n, skill:readSkill(this.skill.stats), good: this.trip.good, rain: this.rain(), q, t: this.t, late: this.t > this.trip.par,
      early, tip: early ? TIPS[this.earlyCount] || null : null, clue: early ? n + 1 : 0, requested: this.requested,
      more: this.more, felt: this.felt, falls: this.jn.falls };
    this.log[n] = this.res;
  }
  // 天氣隨章節日程推進，不受貨損、早到或額外載重影響。
  get harvest() { return sat(lerp(this.lush, eveningRain(this.n), .62)); }
  next() { this.lush = this.harvest; this.n = Math.min(4, this.n + 1); this.setup(); }
  save(h) {
    // t、dmg 不捨入，避免讀回來時在 70% 或 par 邊上翻盤。
    return { v: 1, skill:readSkill(this.skill.stats), n: this.n, opened: this.opened, said: this.said, lush: this.lush, log: this.log,
      st: this.st, dmg: this.dmg, unsteady: this.unsteady, more: this.more, felt: this.felt, t: this.t, sh: this.sh, wait: this.wait,
      j: this.st === 'order' ? null : { ...this.jn.save(), st: this.jn.st === 'pad' ? 'down' : this.jn.st === 'end' ? 'isle' : this.jn.st }, h: +h.toFixed(2), over: this.over };
  }
  load(o) {
    const N = Number.isFinite;
    if (!o || o.v !== 1 || !Number.isInteger(o.n) || o.n < 0 || o.n > 4 || !N(o.lush)) return false;
    this.lush = sat(o.lush); this.log = [];
    // 舊的收據保留運費、完好度和多載。沒有 early 的不回補，壞資料不能憑空換零件。
    for (this.n = 0; this.n < o.n; this.n++) {
      const n = this.n, r = Array.isArray(o.log) && o.log[n];
      if (!r || typeof r !== 'object') continue;
      const q = N(r.q) ? sat(r.q) : 1, t = N(r.t) && r.t > 0 ? r.t : TRIPS[n].par;
      // 舊檔缺少完好度時沿用原有數值預設，但不在南崖聲稱送達的是自己的貨。
      const unknown = r.unknown === true || !N(r.q) || r.q < 0 || r.q > 1;
      const early = r.early === true && !unknown && qualifies(n, t, q);
      this.log[n] = { n, skill:readSkill(r.skill), good: TRIPS[n].good, q, t, early, ...(unknown ? {unknown} : {}), late: t > TRIPS[n].par, rain: N(r.rain) ? clamp(r.rain, 0, 2.2) : 0,
        tip: early ? TIPS[this.earlyCount] || null : null, clue: early ? n + 1 : 0, requested: this.requested,
        more: +(r.more === 1), felt: +(r.felt === 1), falls: Math.max(0, r.falls | 0) };
    }
    this.setup(); this.opened = o.opened !== false || o.n > 0 || o.st !== 'order'; this.said = clamp(o.said | 0, 0, leaving[this.n].length - 1);
    if (o.st === 'order') this.setPick(o.felt ? 2 : o.more ? 1 : 0);
    else if (o.j && typeof o.j === 'object' && ['ride','leave','paid'].includes(o.st)) {
      this.skill = new RideSkill(o.skill);
      this.st = this.n === 4 ? 'ride' : o.st; this.dmg = N(o.dmg) ? sat(o.dmg) : 0;
      this.more = +(!!o.more && this.canMore); this.felt = +(!this.more && !!o.felt && this.canFelt);
      this.unsteady = N(o.unsteady) ? clamp(o.unsteady, 0, 9) : 0;
      this.t = N(o.t) ? Math.max(0, o.t) : 0;
      if (o.sh && N(o.sh.r)) this.sh = { x: N(o.sh.x) ? clamp(o.sh.x,-.05,.05) : 0, z: 0, r: clamp(o.sh.r,-.32,.32) };
      if (this.st !== 'ride') {
        // 已卸貨的舊單若少了計時或損傷，依壓線處理，避免用預設 0 秒領零件。
        if (!N(o.t) || o.t <= 0 || !N(o.dmg) || o.dmg < 0 || o.dmg > 1)
          this.t = Math.max(this.t,this.trip.par);
        this.settle();
      }
      if (this.st === 'paid') this.wait = N(o.wait) ? clamp(o.wait, 0, waitTime(this.res)) : 0;
      this.apply(); this.j = o.j;
    }
    return true;
  }
}
