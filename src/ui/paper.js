import { skillLine, rating } from '../game/ride-skill.js';
import { tr } from '../locale.js';
// 只有單據使用芫荽。時間與完好度照交割當下的值，不改判定。
import { cracked } from '../game/words.js';
import { condition, duration } from './format.js';

// 同一筆補訂，印在第三張收據、第四張單與簿子背面。
export function sketch(parent) {
  const ns='http://www.w3.org/2000/svg';
  const svg=document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','0 0 64 42');
  svg.setAttribute('class','bell-sketch');
  svg.setAttribute('role','img');
  svg.setAttribute('aria-label',tr("客人畫的小圓頂、短柄和兩道彎線"));
  const path=document.createElementNS(ns,'path');
  path.setAttribute('d','M8 29Q9 9 26 9T45 29Q26 31 8 29ZM7 32Q26 34 47 31M23 9Q22 3 27 4T30 9M42 20L52 17 54 20 44 24M20 34L21 39 32 38 33 33M44 8Q50 9 51 13M47 3Q55 4 57 12');
  svg.append(path);parent.append(svg);
}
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
    this.go.textContent = { touch: tr("按住右側，出發"), pad: tr("RT 出發") }[device] || tr("W 出發");
    if (this.choose) this.choose.textContent = { touch: tr("點選貨物"), pad: tr("十字鍵選貨") }[device] || tr("A D 選貨");
  }
  slip(o) {
    if (!o) return this.remove();
    const p = this.page, h = this.h, prev = this.order, multi = o.picks?.length > 1;
    const same = prev && o.head === prev.head && o.main === prev.main &&
      o.requested === prev.requested && String(o.picks) === String(prev.picks);
    this.order = o;
    if (!same) {
      p.replaceChildren(); p.className = 'slip show'; p.inert = false;
      p.setAttribute('aria-label', tr("訂單"));
      const heading=h('small', '', p, tr("回聲驛　") + o.head);
      if(o.storyTrip<4){
        heading.className='with-price';
        h('span','price',heading,tr("運費　按貨況計"));
      }
      if(o.storyTrip===3)sketch(p);
      h('b', o.main.length > 6 ? 'long' : '', p, o.main);
      this.unit = h('span', 'unit', p);
      this.note = o.note && h('p', multi ? 'note extra' : 'note', p);
      if (o.rules) {
        const r = h('ol', '', p);
        for (const t of o.rules) h('li', '', r, t);
      }
      if (o.par) {
        const term = h('div', 'term', p);
        const limit = h('span', '', term, tr("早到　") + duration(o.par) + tr("前"));
        h('i', '', limit, tr("送到"));
        h('span', '', term, tr("貨物至少七成完好"));
      }
      if (o.requested) h('p', 'asked', p, tr("請同一個人送"));
      this.buttons = [];
      if (multi) {
        const w = h('div', 'pick', p);
        w.setAttribute('role', 'group'); w.setAttribute('aria-label', tr("選貨"));
        for (const i of o.picks) {
          const b = h('button', '', w, [tr("照單"), tr("多載一袋"), tr("鋪羊毛氈")][i]);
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
    p.setAttribute('aria-label', tr("收據"));
    h('small', '', p, tr("回聲驛　") + o.head);
    h('b', '', p, o.main);
    h('span', 'unit', p, (o.unit ? o.unit+'・' : '') + o.state + (o.late ? tr("，遲了") : ''));
    if (o.t != null) h('div', 'term', p,
      duration(o.t, this.g.story.dl.trip.par) + tr("　完好 ") + condition(o.q));
    const d = h('div', 'drops', p);
    h('strong', 'fare', d, String(o.fare ?? '—'));
    h('div', 'pay', d, o.early ? tr("運費含獎金") : tr("本趟運費"));
    const marks=rating(o.skill);
    if(marks)h('div','ride-marks',p,skillLine(o.skill)+tr(" · 技巧 +")+marks.bonus);
    if(o.storyTrip===2)sketch(p);
    if(o.storyTrip===3 && o.q===0)h('p','tip',p,cracked);
    if (o.tip) h('p', 'tip', p, tr("小費　") + tr(o.tip) + tr("，下趟換上"));
    h('u', '', p, o.early ? tr("早到") : tr("已收"));
  }
}
