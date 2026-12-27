// 只有單據使用芫荽。時間與完好度照交割當下的值，不改判定。
import { condition, duration } from './format.js';

export class Paper {
  constructor(g, page, h) {
    this.g = g; this.page = page; this.h = h;
    page.setAttribute('role', 'group'); page.inert = true;
  }
  remove() {
    const p = this.page;
    if (!p.classList.contains('show')) return;
    this.order = null; p.inert = true;
    // 換日同一格會發下一張單。只留舊紙的影像，撕下時仍能立刻選貨出發。
    const paid = p.classList.contains('paid'), sheet = paid ? p.cloneNode(true) : p;
    const name = paid ? 'tear' : 'fold';
    if (paid) {
      sheet.className = 'slip paid'; sheet.setAttribute('aria-hidden', 'true');
      p.after(sheet);
    }
    p.classList.remove('show');
    sheet.classList.add(name);
    // 沒播或中途取消也要清掉，避免系統重新開啟動畫時又冒出上張單。
    const anim = sheet.getAnimations().find(a => a.animationName === name);
    if (!paid) this.fold = anim;
    const done = () => {
      if (paid) sheet.remove();
      else if (this.fold === anim) { p.classList.remove(name); this.fold = null; }
    };
    if (anim) anim.finished.then(done, done);
    else done();
  }
  controls() {
    const o = this.order, device = this.g.input.device;
    if (!o || this.device === device) return;
    this.device = device;
    this.go.textContent = { touch: '按住右側，出發', pad: 'RT 出發' }[device] || 'W 出發';
    if (this.choose) this.choose.textContent = { touch: '點選貨物', pad: '十字鍵選貨' }[device] || 'A D 選貨';
  }
  slip(o) {
    if (!o) return this.remove();
    const p = this.page, h = this.h, prev = this.order, multi = o.picks?.length > 1;
    const same = prev && o.head === prev.head && o.main === prev.main &&
      o.requested === prev.requested && String(o.picks) === String(prev.picks);
    this.order = o;
    if (!same) {
      p.replaceChildren(); p.className = 'slip show'; p.inert = false;
      p.setAttribute('aria-label', '訂單');
      h('small', '', p, '順風行　' + o.head);
      h('b', o.main.length > 6 ? 'long' : '', p, o.main);
      this.unit = h('span', 'unit', p);
      this.note = o.note && h('p', o.picks?.includes(1) ? 'note extra' : 'note', p);
      if (o.rules) {
        const r = h('ol', '', p);
        for (const t of o.rules) h('li', '', r, t);
      }
      if (o.par) {
        const term = h('div', 'term', p);
        const limit = h('span', '', term, '早到　' + duration(o.par) + '前');
        h('i', '', limit, '送到');
        h('span', '', term, '貨要有七成完好');
      }
      if (o.requested) h('p', 'asked', p, '請同一個人送');
      this.buttons = [];
      if (multi) {
        const w = h('div', 'pick', p);
        w.setAttribute('role', 'group'); w.setAttribute('aria-label', '選貨');
        for (const i of o.picks) {
          const b = h('button', '', w, ['照單', '多載一袋', '鋪羊毛氈'][i]);
          b.onclick = e => { e.stopPropagation(); this.g.story.pick(i); };
          this.buttons.push([i, b]);
        }
      }
      const tail = h('div', 'stub', p);
      this.choose = multi && h('span', '', tail);
      this.go = h('em', '', tail); this.device = null;
    }
    this.unit.textContent = o.unit;
    if (this.note) this.note.textContent = [].concat(o.note).join('\n');
    for (const [i, b] of this.buttons) {
      b.classList.toggle('on', o.pick === i);
      b.setAttribute('aria-pressed', String(o.pick === i));
      if (o.pick === i && p.contains(document.activeElement)) b.focus({ preventScroll: true });
    }
    this.controls();
  }
  receipt(o) {
    const p = this.page, h = this.h;
    this.order = null;
    p.replaceChildren(); p.className = 'slip show paid'; p.inert = false;
    p.setAttribute('aria-label', '收據');
    h('small', '', p, '順風行　' + o.head);
    h('b', '', p, o.main);
    h('span', 'unit', p, o.state + (o.late ? '，遲了' : ''));
    if (o.t != null) h('div', 'term', p,
      duration(o.t, this.g.story.dl.trip.par) + '　完好 ' + condition(o.q));
    const d = h('div', 'drops', p);
    for (let i = 0; i < 6; i++) h('i', i < o.drops ? 'on' : '', d);
    h('div', 'pay', d, o.early ? '今晚多下雨' : '今晚的雨');
    if (o.tip) h('p', 'tip', p, '小費　' + o.tip + '，下趟換上');
    h('u', '', p, o.early ? '早到' : '已收');
  }
}
