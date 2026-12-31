import { tr } from '../../locale.js';
// 只讀真實煞車、壓彎事件和貨物的震動。學過就收起，不改物理或交貨條件。
const KEY = 'ride.lessons';
const brake = {
  key: tr("進彎前，按 S 煞車"),
  pad: tr("進彎前，按 LT 煞車"),
  touch: tr("進彎前，右手往下拉煞車")
};
const turn = {
  key: tr("放開煞車，用 A、D 轉彎"),
  pad: tr("放開煞車，輕推左搖桿轉彎"),
  touch: tr("右手放開，左手滑動轉彎")
};
const care = {
  key: tr("按 E 找草徑，貨比較穩"),
  pad: tr("按 X 找草徑，貨比較穩"),
  touch: tr("按鈴找草徑，貨比較穩")
};
export const reverse = {
  key: tr("放開再按住 S，退到白石線外"),
  pad: tr("放開再按住 LT，退到白石線外"),
  touch: tr("右手放開，再往下拉住，退到白石線外")
};
const trail = {
  key: tr("連按兩次 R，回到草徑"),
  pad: tr("連按兩次 B，回到草徑"),
  touch: tr("開選單，按「回到草徑」")
};

// 送貨簿和車上提示共用按法，換裝置時一起換。
export const lessons = [
  ['brake',tr("下坡先放慢"),brake],
  ['turn',tr("鬆煞再壓彎"),turn],
  ['care',tr("貨架響了就慢一點"),care],
  ['',tr("在石桌放好貨"),reverse]
];

export class Guide {
  constructor(g) {
    this.g = g;
    this.done = {};
    if (g.story.keep) try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (saved?.v === 1) for (const k of ['brake','turn','care'])
        if (saved[k] === true) this.done[k] = true;
    } catch { }
  }
  save() {
    if (this.g.story.keep) try {
      localStorage.setItem(KEY, JSON.stringify({ v: 1, ...this.done }));
    } catch { }
  }
  start() {
    this.s = { time: 0, curve: false, slow: 0, attempts: 0, next: 0, road: 0, high: 0 };
  }
  prompt(words, seconds) {
    const u = this.g.ui;
    // 煞車和轉彎要趕在彎前，交給同一個教學計時器，讓路況警示可以暫時插播。
    u.tutorial = [words.key, seconds, words.touch, words.pad];
    u.hT = seconds;
  }
  get rescue() {
    return this.stop?.time >= 5 ? trail[this.g.input.device] : '';
  }
  // 抵著岩壁時，車輪會來回彈，瞬時車速不一定低。只提示，不介入重生。
  stuck(dt) {
    const g = this.g, p = g.phys, o = g.input.out;
    if (p.speed > 2 || o.pedal < .2 || o.brake || o.rear || p.crash || g.hideUI ||
        g.auto || g.simInput || g.look || g.story.dl.st !== 'ride' || g.jn.st !== 'down') {
      this.stop = null;
      return;
    }
    const a = this.stop;
    if (!a || Math.hypot(p.x-a.x,p.z-a.z) > 1.2) {
      this.stop = { x:p.x, z:p.z, time:0 };
      return;
    }
    a.time += dt;
  }
  ride(dt, ev) {
    const g = this.g, d = g.story.dl, p = g.phys, u = g.ui, i = g.input, t = d.t;
    if (d.n || d.st !== 'ride' || g.jn.st !== 'down' || g.auto || g.simInput || g.hideUI) return;
    const done = this.done;
    if (done.brake && done.turn && done.care) return;
    if (!this.s || this.s.time > t) this.start();
    const s = this.s;
    s.time = t;
    if (p.crash || g.look) {
      if (u.tutorial) { u.tutorial = null; u.hT = 0; }
      s.slow = s.road = s.high = 0;
      return;
    }
    const grounded = p.onF || p.onR;
    const moving = grounded && p.vf > 3;
    if (!done.brake) {
      // 出發約三秒、還能讀完一整句的時候。停著或慢慢推車不用催。
      if (t > 2.7 && t >= s.next && p.vf > 7.8 && grounded && s.attempts < 2) {
        this.prompt(brake, 5);
        s.attempts++;
        s.next = t + 13;
      }
      if (i.out.brake > .2 && moving && !p.back) {
        if (!s.slow) s.before = p.vf;
        s.slow += dt;
        if (s.slow >= .08 && p.vf < s.before - .17) {
          done.brake = true;
          this.save();
        }
      } else s.slow = 0;
    }
    if (done.brake && !done.turn) {
      if (!s.curve && t > 2 && moving) {
        this.prompt(turn, 3.6);
        s.curve = true;
      }
      if (ev.some(e => e.type === 'carve')) {
        done.turn = true;
        this.save();
        if (u.hT <= 0) u.tip('carve', tr("這個彎過得很穩"), tr("這個彎過得很穩"), 2.3);
      }
    }
    if (done.care || t < 13) return;
    if (!moving || s.damage !== d.dmg) {
      s.damage = d.dmg;
      s.road = s.high = 0;
      return;
    }
    if (!s.asked && u.hT <= 0 && !u.hq.length && (d.rat > .30 || t >= 18)) {
      s.asked = t;
      this.prompt(care, 3.6);
    }
    if (!s.asked) return;
    // 真的回到平路或減速讓貨不再顛才算，停住車也不會自動學完。
    s.high = Math.max(s.high, d.rat);
    const safe = d.rat < .32 && (p.pathK > .45 || d.rat < s.high - .18);
    s.road = safe ? s.road + dt : 0;
    if (s.road >= .85 && t - s.asked > 3.6) {
      done.care = true;
      this.save();
      if (u.hT <= 0 && !u.hq.length) u.tip('steady', tr("貨穩下來了"), tr("貨穩下來了"), 2.2);
    }
  }
}
