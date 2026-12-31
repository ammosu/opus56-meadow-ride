import { tr } from '../locale.js';
// 相片列只驅動原有的相機和存圖操作。按住的按鍵在切走、失焦或放手時一律放開。
export class PhotoBar {
  constructor(g, root, h) {
    this.g = g; this.root = root;
    this.tip = h('p', '', root);
    const bar = h('div', 'bar', root);
    bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', tr("相片模式"));
    const button = (parent, text, key, onClick) => {
      const b = h('button', '', parent, text);
      b.dataset.key = key;
      if (onClick) b.onclick = e => { e.stopPropagation(); if (e.detail) b.blur(); onClick(); };
      return b;
    };
    const hold = (wrap, label, dir, key, code) => {
      const b = button(wrap, dir, key);
      b.className = 'hold'; b.setAttribute('aria-label', label); b.code = code;
      b.onpointerdown = e => { e.preventDefault(); b.setPointerCapture(e.pointerId); this.start(b, 'pointer'); };
      b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => this.stop(b);
    };
    const time = h('div', 'adjust', bar), tilt = h('div', 'adjust', bar);
    hold(time, tr("時刻往前"), '◂', '[', 'BracketLeft'); h('span', '', time, tr("時刻"));
    hold(time, tr("時刻往後"), '▸', ']', 'BracketRight');
    hold(tilt, tr("往左傾"), '◂', 'Z', 'KeyZ'); h('span', '', tilt, tr("傾斜"));
    hold(tilt, tr("往右傾"), '▸', 'X', 'KeyX');
    const optics = h('div', 'optics', bar), files = h('div', 'files', bar);
    this.dof = button(optics, '', 'V', () => g.photoSet('dof'));
    this.grid = button(optics, tr("構圖線"), 'G', () => g.photoSet('grid'));
    this.beams = button(optics, tr("光柱"), 'B', () => g.photoSet('beams'));
    button(files, tr("存圖"), 'Enter', () => g.savePhoto()).className = 'main';
    button(files, tr("離開"), 'P', () => g.togglePhoto());
    this.buttons = [...bar.querySelectorAll('button')];
    // 切換提示會改變工具列寬度。等點擊已命中再切換，避免按下和放開落在不同按鈕。
    bar.addEventListener('click', e => {
      if (!e.pointerType) return;
      const input = this.g.input;
      input.device = e.pointerType === 'touch' ? 'touch' : 'key';
      if ('fallback' in input) input.fallback = input.device;
    }, true);
    addEventListener('blur', () => this.stop());
    addEventListener('keydown', e => this.key(e), true);
    addEventListener('keyup', e => { if (this.source === 'key' && e.code === this.keyHeld) this.stop(); }, true);
  }
  sync(s) {
    this.dof.textContent = tr("景深　") + [tr("關"), tr("弱"), tr("中"), tr("強")][s.lv];
    for (const [b, active] of [[this.dof, !!s.lv], [this.grid, !!s.grid], [this.beams, s.beams]]) {
      b.classList.toggle('on', active); b.setAttribute('aria-pressed', String(active));
    }
  }
  show(on) {
    this.root.classList.toggle('show', on);
    if (on) { this.sync(this.g.shot); this.describe(); }
    else {
      this.stop();
      if (this.root.contains(document.activeElement)) document.activeElement.blur();
    }
  }
  describe() {
    const d = this.device = this.g.input.device;
    const focused = this.root.contains(document.activeElement);
    this.root.classList.toggle('keys', d === 'key');
    this.tip.textContent = {
      touch: tr("單指轉向　雙指縮放與平移　點畫面對焦"),
      pad: focused ? tr("十字鍵左右選擇　A 操作　B 返回") : tr("搖桿移動與轉向　A 存圖　十字鍵選取　View 離開")
    }[d] || (focused
      ? tr("Tab 選擇　") + (document.activeElement.code ? tr("按住空白鍵調整") : tr("Enter 確認")) + tr("　P 離開")
      : tr("WASD QE 移動　拖曳轉向　滾輪變焦　點畫面對焦　Tab 選擇"));
  }
  stop(b = this.held) {
    if (!b || b !== this.held) return;
    this.g.input.k.delete(b.code); b.classList.remove('held'); this.held = this.source = null;
  }
  start(b, source) {
    this.stop();
    if (!b.code) return b.click();
    this.held = b; this.source = source; b.classList.add('held'); this.g.input.k.add(b.code);
  }
  move(dx) {
    this.stop();
    this.g.hideUI = false;
    const bs = this.buttons, i = bs.indexOf(document.activeElement);
    const next = i < 0 ? (dx < 0 ? bs.length - 1 : 0) : (i + dx + bs.length) % bs.length;
    bs[next].focus({ preventScroll: true }); this.describe();
  }
  key(e) {
    if (this.g.state !== 'photo' || e.ctrlKey || e.metaKey || e.altKey) return;
    const b = document.activeElement, k = e.code;
    if (k !== 'Tab' && !(this.root.contains(b) && ['Space', 'Enter', 'NumpadEnter'].includes(k))) return;
    e.preventDefault(); e.stopImmediatePropagation();
    this.g.input.device = 'key';
    if (k === 'Tab') this.move(e.shiftKey ? -1 : 1);
    else if (!e.repeat) { this.keyHeld = k; this.start(b, 'key'); }
  }
  update(i) {
    if (i.device !== this.device) this.describe();
    if (this.source === 'pad' && !i.padPrev[0]) this.stop();
    if (i.device !== 'pad') return;
    // 左搖桿也會產生方向事件，選相片按鈕只接受十字鍵。
    const left = i.take('PadL') && i.padPrev[14], right = i.take('PadR') && i.padPrev[15];
    if (i.take('PadB')) {
      i.take('PadA');
      this.stop();
      if (this.root.contains(document.activeElement)) document.activeElement.blur();
      this.describe();
      return;
    }
    if (left || right) {
      i.take('PadA');
      this.move(left ? -1 : 1);
      return;
    }
    if (!this.root.contains(document.activeElement)) return;
    if (i.take('PadA')) this.start(document.activeElement, 'pad');
  }
}
