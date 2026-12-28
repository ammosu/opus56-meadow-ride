import { GOODS, NUM, TRIPS } from '../delivery.js';
import { button, el, showReceipt, receiptStamp } from './receipt.js';
import { lessons } from './guide.js';
import { drawJobs } from './job-pages.js';

const NAME = '送貨簿';
const shortcut = { key:'L', pad:'X', touch:'' };

export class Book {
  constructor(extras) {
    const g = this.g = extras.g, u = g.ui;
    this.extras = extras;
    this.data = extras.records;
    this.rides = extras.rides;
    const cover = el(u.root,'div','ex-cover');
    this.title = button(cover,'ex-title',NAME,()=>this.open());
    this.jobs = button(cover,'ex-jobs','送貨挑戰',()=>this.open(true));
    this.title.hidden = this.jobs.hidden = true;
    this.titleKey = el(this.title,'kbd');
    this.jobsKey = el(this.jobs,'kbd');
    this.title.setAttribute('aria-label',NAME);
    this.jobs.setAttribute('aria-label','送貨挑戰');
    this.title.setAttribute('aria-keyshortcuts','L');
    this.jobs.setAttribute('aria-keyshortcuts','J');
    // 標題的 Tab 不可順便開始騎乘，按鈕原生 Enter 也只收一次。
    addEventListener('keydown',e=>{
      if (g.state !== 'title' || this.dialog.open || this.title.hidden || e.altKey || e.ctrlKey || e.metaKey) return;
      const active = document.activeElement;
      if (e.code === 'Tab') {
        e.preventDefault(); e.stopImmediatePropagation();
        g.input.device = 'key';
        const next = !this.jobs.hidden && (active === this.title || e.shiftKey && active !== this.jobs);
        (next ? this.jobs : this.title).focus();
      } else if (cover.contains(active) && ['Space','Enter','NumpadEnter'].includes(e.code)) {
        e.preventDefault(); e.stopImmediatePropagation();
        if (!e.repeat) active.click();
      }
    },true);
    const dialog = this.dialog = el(document.body,'dialog','ex-book');
    dialog.setAttribute('aria-label',NAME);
    dialog.addEventListener('cancel',e=>{e.preventDefault();this.close();});
    dialog.addEventListener('click',e=>{if (e.target===dialog) this.close();});
    dialog.addEventListener('keydown',e=>{
      e.stopPropagation();
      if (e.metaKey || e.altKey || e.ctrlKey) return;
      if (['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Escape','KeyL','KeyJ','Enter','NumpadEnter','Space','Tab'].includes(e.code)) {
        e.preventDefault();
        g.input.device = 'key';
        if (e.repeat && !e.code.startsWith('Arrow')) return;
        this.navigate(e.code,e.shiftKey);
      }
    });
    dialog.addEventListener('pointerdown',e=>{
      this.focusButton?.classList.remove('ex-focus');
      g.input.device = e.pointerType==='touch'?'touch':'key';
    });
  }
  before() {
    const g = this.g, i = g.input;
    if (this.dialog.open) {
      if (this.advice && this.adviceDevice !== i.device) this.tips(this.advice);
      if (this.switchKey && this.switchDevice !== i.device) this.showKey();
      for (const k of ['Escape','PadB','PadA','PadU','PadD','PadL','PadR','PadX']) {
        if (i.take(k)) { this.navigate(k); break; }
      }
      i.pressed.clear();
      i.any = false;
      i.wheel = 0;
      return true;
    }
    const title = g.state==='title' && !g.hideUI && (this.data.pages.some(Boolean) || this.rides.available);
    if (this.visible !== title) {
      this.visible = title;
      this.title.hidden = !title;
      this.jobs.hidden = !title || !this.rides.available;
    }
    if (title && i.device !== this.device) {
      this.device = i.device;
      this.titleKey.textContent = shortcut[i.device];
      this.jobsKey.textContent = i.device==='pad'?'X X':i.device==='touch'?'':'J';
    }
    const menu = title || g.ui.menuOn;
    const jobs = menu && this.rides.available && i.take('KeyJ');
    if (menu && (jobs || i.take('KeyL') || i.take('PadX'))) {
      this.open(jobs);
      return true;
    }
    return false;
  }
  open(jobs=false) {
    const g = this.g;
    if (this.dialog.open || !g.ui.menuOn && g.state!=='title') return;
    this.extras.controls.clear();
    g.ui.cancelRestart();
    // 上次空間不夠，翻簿時再試一次。暫停的那張和已送的紀錄都可能還只在記憶體裡。
    if (this.data.unsaved) this.data.write();
    for (const slot of this.rides.slots) if (slot.unsaved) slot.write();
    this.n = this.data.recent;
    this.practice = !!this.rides.active || jobs || this.n<0 && this.rides.available;
    this.job = this.rides.recent;
    this.browsing = this.confirm = false;
    this.help = this.n < 0;
    this.best = false;
    this.draw();
    g.ui.root.hidden = true;
    this.dialog.showModal();
    this.focus(this.active);
  }
  close() {
    if (this.rides.active) return this.rides.ended ? this.rides.leave() : this.rides.resume();
    this.dismiss();
  }
  dismiss() {
    if (this.dialog.contains(this.extras.controls.note)) this.g.ui.menu.prepend(this.extras.controls.note);
    this.g.ui.root.hidden = false;
    this.dialog.close();
    if (this.g.ui.menuOn) this.g.ui.mark();
    this.extras.controls.clear();
    this.focusButton = null;
    this.switchKey = this.advice = null;
    this.dialog.replaceChildren();
  }
  focus(b) {
    if (!b) return;
    this.focusButton?.classList.remove('ex-focus');
    this.focusButton = b;
    b.focus({preventScroll:true});
    if (this.g.input.device!=='touch') {
      b.classList.add('ex-focus');
      b.scrollIntoView({block:'nearest'});
    }
  }
  navigate(code,shift=false) {
    if (['Escape','PadB','KeyL'].includes(code)) return this.close();
    if (code==='KeyJ' || code==='PadX') {
      this.dialog.querySelector('.ex-switch')?.click();
      return;
    }
    const list = [...this.dialog.querySelectorAll('button:not([disabled])')];
    const current = this.dialog.contains(document.activeElement) && document.activeElement.matches('button')
      ? document.activeElement : this.focusButton;
    if (['PadA','Enter','NumpadEnter','Space'].includes(code)) { current?.click(); return; }
    const prev = ['ArrowLeft','ArrowUp','PadU','PadL'].includes(code) || code==='Tab' && shift;
    const side = ['ArrowLeft','ArrowRight','PadL','PadR'].includes(code);
    if (this.practice && ['PadD','ArrowDown'].includes(code) && current?.classList.contains('ex-index-item')) {
      this.focus(this.dialog.querySelector('.ex-start'));
    } else if (side && current?.classList.contains('ex-index-item')) {
      const items = list.filter(b=>b.classList.contains('ex-index-item'));
      const index = (items.indexOf(current) + (prev?-1:1) + items.length) % items.length;
      items[index].click();
    } else this.focus(list[(list.indexOf(current)+(prev?-1:1)+list.length)%list.length]);
  }
  draw() {
    if (this.dialog.contains(this.extras.controls.note)) this.g.ui.menu.prepend(this.extras.controls.note);
    this.switchKey = this.advice = null;
    this.dialog.replaceChildren();
    const spread = el(this.dialog,'div','ex-pages');
    const index = el(spread,'section','ex-index');
    const top = el(index,'div','ex-row');
    if (this.practice) return drawJobs(this,spread,index,top);
    el(top,'h2','',NAME);
    const can = this.rides.available;
    if (can) this.switcher(top,'送貨挑戰 '+this.rides.cleared+'/4');
    const help = button(top,'ex-help',can?'提示':'騎車提示',()=>{
      this.help = !this.help || this.n<0;
      this.draw();
      this.focus(this.active);
    });
    help.setAttribute('aria-pressed',this.help);
    const nav = el(index,'nav','ex-list');
    nav.setAttribute('aria-label','選一趟');
    this.active = help;
    this.data.pages.forEach((page,n)=>{
      const r = page?.last;
      const b = button(nav,'ex-index-item','',()=>{
        this.n = n; this.best = this.help = false;
        this.draw();
        this.focus(this.active);
      });
      const label = '第'+NUM[n]+'趟';
      el(b,'span','ex-number',label);
      el(b,'span','ex-item-name',r ? GOODS[TRIPS[n].good].name : '還沒送到');
      if (r) el(b,'span','ex-state',receiptStamp(r));
      b.disabled = !r;
      b.setAttribute('aria-label',label + (r?' '+GOODS[r.good].name:''));
      if (n===this.n && !this.help) {
        b.setAttribute('aria-current','page');
        this.active = b;
      }
    });
    const close = button(index,'ex-close','合上',()=>this.close());
    close.setAttribute('aria-label','合上送貨簿');
    const detail = el(spread,'article','ex-detail');
    if (this.data.unsaved) el(detail,'p','ex-warning','紀錄儲存失敗，關閉遊戲後可能會遺失。');
    if (this.help) this.tips(detail);
    else showReceipt(detail,this.g,this.data.pages[this.n],this.best,()=>{
      this.best = !this.best;
      this.draw();this.focus(this.dialog.querySelector('.ex-toggle'));
    });
    this.dialog.scrollTop = 0;
  }
  switcher(top,title) {
    const swap = button(top,'ex-switch',title,()=>{
      this.practice = !this.practice;
      this.confirm = this.best = this.help = false;
      this.draw();
      this.focus(this.active);
    });
    swap.setAttribute('aria-keyshortcuts','J');
    this.switchKey = el(swap,'kbd');
    this.showKey();
  }
  // 只換按法，不重畫整頁，避免失去剛點的貨損位置與鍵盤焦點。
  showKey() {
    const device = this.switchDevice = this.g.input.device;
    this.switchKey.hidden = device==='touch';
    this.switchKey.textContent = device==='pad'?'X':device==='key'?'J':'';
  }
  tips(parent) {
    const dev = this.g.input.device, guide = this.extras.guide;
    this.advice = parent;
    this.adviceDevice = dev;
    parent.querySelectorAll('.ex-folio,.ex-tip-title,.ex-lesson').forEach(e=>e.remove());
    el(parent,'div','ex-folio','第一趟');
    el(parent,'h3','ex-tip-title',this.n<0?'送完就能翻收據':'下坡怎麼騎');
    for (const [key,title,words] of lessons) {
      const row = el(parent,'div','ex-lesson');
      el(row,'b','',title);
      if (guide.done[key]) el(row,'small','','學會了');
      el(row,'p','',words[dev]);
    }
  }
}
