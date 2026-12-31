import { tr as translate, english, switchLanguage } from '../locale.js';
// 介面：騎乘時只在需要時顯示時間、車況和操作提示
import { PLACES, TRIALS, ROAM_STARTS } from '../world/layout.js';
import { NUM } from './delivery.js';
import { RideInfo } from '../ui/ride.js';
import { bindRideTap, pressMenuButton } from '../ui/ride-tap.js';
import { PhotoBar } from '../ui/photo.js';
import { Paper } from '../ui/paper.js';
import { duration, trialTime as fmt } from '../ui/format.js';
export { fmt };
const h = (t, c, p, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; p?.append(e); return e; };
export class UI {
  constructor(g) {
    this.g = g; const r = this.root = document.getElementById('ui'); this.hud = h('div', 'hud', r); this.spd = h('b', '', this.hud, '0'); h('span', '', this.hud, 'km/h'); this.flow = h('i', 'flow', this.hud); this.dots = h('div', 'dots', r); this.dot = PLACES.map(() => h('i', '', this.dots)); this.time = h('div', 'time', r); this.tb = h('b', '', this.time); this.tgap = h('i', '', this.time); this.ts2 = h('small', '', this.time); this.cnt = h('div', 'count', r); this.hint = h('div', 'hint', r); this.toast = h('div', 'toast', r); this.title = h('div', 'title', r);
    const book = h('small', 'book', this.title);
    h('i', 'ridge', book); h('span', '', book, translate("第一章　順風行"));
    h('h1', '', this.title, translate("草原騎行")); this.start = h('p', '', this.title); this.res = h('button', 'res', this.title); this.res.onclick = e => { e.stopPropagation(); g.resumeTrip(); }; this.rings = [0, 1].map(() => { const e = h('div', 'ring', r); return { e, i: h('i', '', e) }; }); this.photo = h('div', 'photo', r); this.gridL = h('div', 'grid', r); for (let i = 0; i < 4; i++) h('i', '', this.gridL); this.foc = h('div', 'foc', r); this.photoBar = new PhotoBar(g, this.photo, h);
    this.island = h('button', 'island-link', r, translate("第二章　島影之下　›"));
    this.island.hidden = true;
    this.scenic = h('button', 'scenic-link', r, translate("風景騎行　›"));
    this.scenic.hidden = true;
    this.language = h('button','language',r,english ? '繁體中文' : 'English');
    this.language.lang=english ? 'zh-Hant' : 'en';
    this.language.hidden=true;
    this.language.onclick=switchLanguage;
    this.scenic.onclick = () => location.assign('./rides.html');
    this.island.onclick = () => location.assign('./chapter2.html');
    this.scenic.setAttribute('aria-keyshortcuts','3');
    this.island.setAttribute('aria-keyshortcuts','2');
    // 標題畫面以 Tab 選入口時，不讓「任意鍵開始」先接走按鍵。
    addEventListener('keydown',e=>{
      const book=g.extras?.book;
      if(g.state!=='title'||g.hideUI||book?.dialog.open)return;
      // Shift 早於 Tab 送達，瀏覽器快捷鍵也不該觸發「任意鍵開始」。
      if(e.key==='Shift'||e.altKey||e.ctrlKey||e.metaKey||e.isComposing){
        e.stopPropagation();
        return;
      }
      const entries=this.titleEntries();
      if(!entries.length)return;
      const index=entries.indexOf(document.activeElement);
      if(e.code==='Tab'||index>=0&&e.code.startsWith('Arrow')){
        e.stopPropagation();
        e.preventDefault();
        g.input.device='key';
        this.stepTitle(entries,index,e.code==='Tab'?e.shiftKey:e.code==='ArrowUp'||e.code==='ArrowLeft');
      }else if(index>=0&&['Enter','NumpadEnter','Space','Escape'].includes(e.code)){
        e.stopPropagation();
        e.preventDefault();
        g.input.device='key';
        if(!e.repeat){
          if(e.code==='Escape')entries[index].blur();
          else entries[index].click();
        }
      }
    },true);
    this.info = new RideInfo(r, h);
    this.caption = h('div', 'speech', r); this.caption.setAttribute('role', 'status');
    this.who = h('b', '', this.caption); this.from = h('small', '', this.caption); this.words = h('p', '', this.caption);
    this.where = h('div', 'where', r); h('small', '', this.where, translate("地上國　山頂村")); h('b', '', this.where, translate("順風行　山頂貨行"));
    this.skip = h('div', 'skip', r);
    this.paper = h('div', 'slip', r); this.ticket = new Paper(g, this.paper, h);
    this.ln = h('div', 'line', r); this.lT = 0; this.routeB = h('button', 'bell route-key', r, translate("路線"));
    this.routeB.setAttribute('aria-label',translate("建議路線"));
    this.routeB.onclick = e => { e.stopPropagation(); g.guide(); };
    this.bellB = h('button', 'bell', r, translate("鈴")); this.bellB.setAttribute('aria-label', translate("按鈴")); this.bellB.onpointerdown = e => { e.stopPropagation(); e.preventDefault(); g.story.ring(); }; this.menu = h('div', 'menu', r); this.menuOn = false; this.menu.onclick = e => { if (e.target === this.menu) g.toggleMenu(false); }; this.menuBtn = h('button', 'mbtn', r); h('i', '', this.menuBtn); this.menuBtn.setAttribute('aria-label', translate("選單")); this.menuBtn.onclick = e => { e.stopPropagation(); g.toggleMenu(); }; this.build(); this.vis = 0; this.hq = []; this.hT = 0; this.tT = 0; this.last = -1;
  }
  // 暫停時只有這一組按鈕能接收操作。鍵盤、手把與點選都以同一個位置移動焦點。
  row(group, label, items, cur, cb) {
    const d = h('div', 'row', group), title = h('span', '', d, label), w = h('div', 'opts', d);
    title.id = 'menu-row-' + this.rows.length;
    w.setAttribute('role', 'group'); w.setAttribute('aria-labelledby', title.id);
    const bs = items.map(([v, t]) => {
      const b = h('button', '', w, t); b._v = v;
      b.onclick = () => { this.cancelRestart(); cb(v); if (this.menuOn) this.sync(); };
      return b;
    });
    this.rows.push({ bs, cur }); this.nav.push(bs);
    return d;
  }
  move(dx, dy) {
    const rows = this.nav;
    let [y, x] = this.at || [rows.length - 1, 0];
    if (dy) {
      do y = (y + dy + rows.length) % rows.length; while (rows[y].every(b=>b.disabled));
      x = Math.max(0, rows[y].findIndex(b => b.classList.contains('on')));
    }
    const row = rows[y];
    if (dx) do x = (x + dx + row.length) % row.length; while (row[x].disabled);
    this.at = [y, x]; this.mark();
  }
  mark() {
    this.menu.querySelector('.cur')?.classList.remove('cur');
    if (!this.at) return;
    const b = this.nav[this.at[0]][this.at[1]];
    if (b !== this.acts[3]) this.cancelRestart();
    b.classList.add('cur');
    if (b !== document.activeElement) b.focus({ preventScroll: true });
    b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  press() { if (this.at) pressMenuButton(this.nav[this.at[0]][this.at[1]]); }
  menuKey(e) {
    if (!this.menuOn || this.g.extras.book.dialog.open || e.metaKey || e.ctrlKey || e.altKey) return;
    // 瀏覽器也會替已聚焦的按鈕送 click。只派送一次，並隔開騎乘的快捷鍵。
    const k = e.code;
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Tab', 'Enter', 'NumpadEnter', 'Space', 'Escape'].includes(k)) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (e.repeat && !k.startsWith('Arrow')) return;
    this.g.input.device = 'key';
    this.navigate(k, e.shiftKey);
  }
  menuPad(i) {
    for (const k of ['Escape', 'PadB', 'PadL', 'PadR', 'PadU', 'PadD', 'PadA']) {
      if (i.take(k)) return this.navigate(k);
    }
  }
  navigate(k, shift) {
    if (k === 'Escape' || k === 'PadB') this.g.toggleMenu(false);
    else if (k === 'Tab') {
      const bs = this.nav.flat().filter(b => !b.disabled);
      const i = bs.indexOf(document.activeElement);
      bs[(i + (shift ? -1 : 1) + bs.length) % bs.length].focus({ preventScroll: true });
    } else if (k === 'Enter' || k === 'NumpadEnter' || k === 'Space' || k === 'PadA') this.press();
    else this.move(+(k === 'ArrowRight' || k === 'PadR') - (k === 'ArrowLeft' || k === 'PadL'),
      +(k === 'ArrowDown' || k === 'PadD') - (k === 'ArrowUp' || k === 'PadU'));
  }
  cancelRestart() {
    if (!this.sure) return;
    this.sure = false; this.acts[3].textContent = translate("從頭開始");
    this.acts[3].classList.remove('armed'); this.menuHelp.classList.remove('warn');
    this.menuHelp.textContent = this.controls;
  }
  restart() {
    const g = this.g, S = g.story.on && g.story.dl.n > 0;
    const J = S || g.mode === 'journey' && !g.jn.done && g.jn.t > 25;
    if ((g.stage || J) && !this.sure) {
      this.sure = true; this.acts[3].textContent = translate("再按一次"); this.acts[3].classList.add('armed');
      this.menuHelp.classList.add('warn');
      this.menuHelp.textContent = S ? translate("會從第一趟重來") : J ? translate("會回到山頂重來") : `${g.stage}${translate(" 道光會熄掉")}`;
      return;
    }
    g.toggleMenu(false); g.restart();
  }
  build() {
    const g = this.g, menu = this.menu;
    this.rows = []; this.nav = [];
    menu.id = 'ride-menu'; menu.setAttribute('role', 'dialog');
    menu.setAttribute('aria-modal', 'true'); menu.setAttribute('aria-labelledby', 'pause-title');
    this.menuBtn.setAttribute('aria-controls', menu.id); this.menuBtn.setAttribute('aria-expanded', 'false');
    bindRideTap(this.menuBtn,()=>!this.menuOn && !this.menuBtn.inert);
    const panel = h('div', 'panel', menu), header = h('header', '', panel);
    h('i', 'ridge', header); h('h2', '', header, translate("暫停")).id = 'pause-title';
    this.place = h('div', 'place', header);
    const groups = this.groups = h('div', 'groups', panel);
    // 手機隱藏系統捲軸。只在真的需要捲動時，於右緣留一小截位置記號。
    const scroll = () => {
      const height = groups.clientHeight, total = groups.scrollHeight;
      groups.style.setProperty('--thumb', total > height ? (100 * height / total) + '%' : '0%');
      groups.style.setProperty('--pos', 100 * groups.scrollTop / Math.max(1, total - height) + '%');
      groups.classList.toggle('above',groups.scrollTop>1);
      groups.classList.toggle('below',total-height-groups.scrollTop>1);
    };
    groups.onscroll = scroll;
    // 轉向或收起網址列會改變可視列數。只在尺寸改變時帶回焦點，
    // 手指自行捲動時不能把清單拉回去。
    new ResizeObserver(() => {
      const b = document.activeElement;
      if (this.menuOn && groups.contains(b)) b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      scroll();
    }).observe(groups);
    const group = (name, cls) => {
      const e = h('section', cls, this.groups); e.setAttribute('aria-label', name); return e;
    };
    const rides = group(translate("騎乘"), 'rides'), settings = group(translate("畫面"), 'settings'), audio = group(translate("聲音"), 'audio');
    const go = v => {
      g.toggleMenu(false);
      if (v !== (g.story.on ? 'story' : g.mode) || g.trial) g.setMode(v);
    };
    this.row(rides, translate("模式"), [['story', english ? 'Story' : translate("順風行")], ['journey', translate("全程騎行")], ['roam', translate("自由探索")]], () => g.story.on ? 'story' : g.mode, go);
    this.row(rides, translate("計時"), TRIALS.map(t => [t.id, t.name]), () => g.mode, go);
    this.tbs = this.rows[1].bs.map(b => h('small', '', b));
    this.row(settings, translate("時刻"), [['auto', translate("隨時間")], [5.2, translate("清晨")], [12, translate("正午")], [19, translate("黃昏")], [23.4, translate("星夜")]], () => g.hourSel, v => g.setHour(v));
    this.row(settings, translate("鏡頭"), [['chase', translate("跟隨")], ['first', translate("第一人稱")], ['orbit', translate("環繞")]], () => g.cam.mode, v => g.setCam(v));
    this.row(settings, translate("畫質"), [['auto', translate("自動")], ['high', translate("高")], ['mid', translate("中")], ['low', translate("低")]], () => g.qSel, v => { g.setQuality(v); g.saveOpt(); });
    const auto = this.rows[4].bs[0]; auto.setAttribute('aria-label', translate("自動")); auto.setAttribute('aria-describedby', 'actual-quality');
    this.quality = h('small', 'current', auto); this.quality.id = 'actual-quality';
    this.row(rides, translate("風景騎行"), [['coast',translate("海岸")],['river',translate("河濱")],['forest',translate("杉林")],['glacier',translate("冰川")]], () => null, route => {
      g.saveTrip();
      location.assign('./rides.html?route=' + route);
    });
    this.starts=this.row(rides,translate("換起點"),ROAM_STARTS.map(p=>[p,p.name]),()=>null,p=>g.changeStart(p));
    this.row(audio, translate("聲音"), [[true, translate("開")], [false, translate("關")]], () => g.sound.on, v => { g.sound.on = v; g.saveOpt(); });
    const track = this.row(audio, translate("配樂"), [[true, translate("開")], [false, translate("關")]], () => g.sound.music, v => { g.sound.music = v; g.saveOpt(); });
    this.mute = h('small', 'mute', track, translate("聲音已關"));
    const actions = h('div', 'row act', panel);
    const guide = () => {
      g.toggleMenu(false);
      if (g.mode === 'journey') g.back(true);
      else { if (g.mode !== 'roam') g.setMode('roam'); g.guide(); }
    };
    this.acts = [[translate("繼續騎"), () => g.toggleMenu(false)], [translate("找下一道光"), guide],
      [translate("相片模式"), () => { g.toggleMenu(false); g.togglePhoto(); }],
      [translate("從頭開始"), () => this.restart()],
      [translate("送貨簿"), () => g.extras.book.open()]].map(([t, f]) => {
      const b = h('button', '', actions, t); b.onclick = f; return b;
    });
    this.acts[4].className = 'ex-entry';
    this.nav.push(this.acts);
    this.menuHelp = h('div', 'help', panel); this.menuHelp.setAttribute('role', 'status');
    this.menuHelp.id = 'menu-note'; this.acts[3].setAttribute('aria-describedby', this.menuHelp.id);
    this.nav.forEach((row, y) => row.forEach((b, x) => {
      const select = () => {
        if (this.at?.[0] === y && this.at[1] === x) return;
        this.at = [y, x]; this.mark();
      };
      b.onfocus = select;
      // 有些觸控瀏覽器不讓按鈕在點按後保有焦點。
      b.addEventListener('click', select, true);
    }));
    this.root.addEventListener('pointerdown', e => { g.input.device = e.pointerType === 'touch' ? 'touch' : 'key'; }, true);
    addEventListener('keydown', e => this.menuKey(e), true);
  }
  sync() {
    const g = this.g;
    this.starts.hidden=g.mode!=='roam'||!!g.trial||g.story.on||g.state!=='ride';
    for(const b of this.starts.querySelectorAll('button'))b.disabled=this.starts.hidden;
    for (const r of this.rows) {
      const c = r.cur();
      r.bs.forEach(b => {
        b.classList.toggle('on', b._v === c); b.setAttribute('aria-pressed', String(b._v === c));
      });
    }
    this.quality.textContent = g.qSel === 'auto' ? ({ high: translate("高"), mid: translate("中"), low: translate("低") })[g.qNow] : '';
    this.mute.hidden = g.sound.on || !g.sound.music;
    TRIALS.forEach((t, i) => {
      const b = g.bestOf(t.id); this.tbs[i].textContent = b ? translate("最佳 ") + fmt(b.time) : translate("還沒騎過");
    });
  }
  hide(hidden) {
    // 隱藏時也移除鍵盤焦點，避免 Enter 又點一次看不見的選貨鈕。
    if (this.root.inert !== hidden) {
      if (hidden && this.root.contains(document.activeElement)) document.activeElement.blur();
      this.root.inert = hidden;
    }
    this.root.classList.toggle('off', hidden);
  }
  setMenu(on) {
    const g = this.g, mb = this.menuBtn, d = g.story.dl;
    this.menuOn = on;
    g.sound.pause?.(on);
    this.menu.classList.toggle('show', on); this.root.classList.toggle('menu-on', on);
    this.hide(!!g.hideUI && !on);
    mb.inert = !(on || g.state === 'ride' && !g.hideUI);
    mb.classList.toggle('visible', !mb.inert);
    mb.setAttribute('aria-expanded', String(on)); mb.setAttribute('aria-label', on ? translate("關閉選單") : translate("選單"));
    this.paper.inert = on || !this.paper.classList.contains('show');
    this.cancelRestart(); this.at = null;
    if (!on) { this.mark(); if (this.root.contains(document.activeElement)) document.activeElement.blur(); return; }
    this.sync();
    this.place.textContent = g.story.on ? `${translate("順風行　第")}${NUM[d.n]}${translate("趟　")}${d.good.name}`
      : g.trial ? translate("計時　") + g.trial.T.name : g.mode === 'journey' ? translate("全程騎行　") + duration(g.jn.t)
      : `${translate("自由探索　")}${g.stage} / ${PLACES.length}`;
    if (g.story.on && !g.extras.rides.active && g.extras.records.progressUnsaved)
      this.place.textContent = translate("進度未存，請重開選單再試");
    this.acts[1].textContent = g.trial ? translate("退出計時找光") : g.mode !== 'journey' ? translate("找下一道光") : g.jn.st === 'down' ? translate("回到草徑") : translate("回到路上");
    this.acts[1].disabled = g.story.on && d.st === 'order';
    this.groups.scrollTop = 0;
    this.showControls();
    this.move(0, 0);
  }
  showControls() {
    const device = this.menuDevice = this.g.input.device;
    this.controls = { touch: translate("左側滑動轉彎　右側按住踩踏、下拉煞車"), pad: translate("十字鍵移動　A 選擇　B 返回") }[device] || translate("方向鍵移動　Enter 選擇　Esc 返回");
    if (!this.sure) this.menuHelp.textContent = this.controls;
  }
  setPhoto(on) {
    // 隱藏騎乘資訊後，仍要看得到相機操作。退出時回到原來的顯示狀態。
    if (on) { this.rideHidden = this.g.hideUI; this.g.hideUI = false; }
    else this.g.hideUI = this.rideHidden;
    this.hide(!!this.g.hideUI);
    this.root.classList.toggle('photo-on', on);
    this.paper.inert = on || !this.paper.classList.contains('show');
    this.photoBar.show(on);
    if (!on) {
      this.gridL.classList.remove('show'); this.foc.classList.remove('show');
      this.g.fx.beams.forEach(b => { b.m.material.visible = true; });
    }
  }
  syncPhoto(s, mark) {
    this.photoBar.sync(s); this.gridL.classList.toggle('show', !!s.grid);
    if (!mark) return;
    const f = this.foc; f.style.left = s.x * 100 + '%'; f.style.top = (1 - s.y) * 100 + '%';
    f.classList.remove('show'); void f.offsetWidth; f.classList.add('show'); this.focusTime = .68;
  }
  // 收據、對話及暫停時不花掉教學時間。限時動作與目前車況優先。
  action(text = '', t = 0) {
    this.hq.length = 0; this.hT = t; this.turnTip = false; this.roadTip = null;
    this.tutorial = null; this.prompt(text);
  }
  turnText() {
    const k = this.g.input.device;
    return k === 'touch' ? translate("選單裡按「回到路上」轉正") : translate("按 ") + (k === 'pad' ? 'B' : 'R') + translate(" 把車轉回去");
  }
  turn() {
    this.action(this.turnText(), 3.4);
    this.turnTip = true;
  }
  lookUp(fly, left) {
    // 越過白石線時手指可能還按在煞車上。依交割當下的狀態提示，不代替玩家放開。
    // 看清窗口後才收掉，鏡頭回到石桌才再顯示。短按、改用別的裝置時仍能讀按法。
    if (fly.look > (this.promptText ? .8 : .3) || (left < .75 && this.hT <= 0)) {
      if (this.promptText) this.action();
      return;
    }
    const key = { touch: translate("畫面"), pad: ' A' }[this.g.input.device] || translate("空白鍵");
    const text = (fly.ready ? '' : translate("放開再")) + translate("按住") + key + translate("，抬頭看");
    if (text !== this.promptText || this.hT <= 0) this.action(text, left);
  }
  pedal() {
    this.tip('go', translate("W 踩踏　A D 轉彎　S 煞車"), translate("左側滑動轉彎|右側按住踩踏"), 3.6, translate("RT 踩踏　左搖桿轉彎　LT 煞車"));
  }
  tip(id, key, touch, t = 3.6, pad = key) {
    const s = this.seen ??= {};
    if (s[id] || !({ touch, pad }[this.g.input.device] ?? key)) return;
    s[id] = 1;
    this.hq.push([key, t, touch, pad]);
  }
  prompt(text) {
    const e = this.hint;
    e.classList.toggle('show', !!text);
    if (this.promptText === text) return;
    this.promptText = text;
    if (!text) return;
    const split = text.includes('|');
    e.classList.toggle('two', split); e.textContent = split ? '' : text;
    if (split) for (const t of text.split('|')) h('span', '', e, t);
  }
  hints(dt, g, active) {
    if (this.turnTip) {
      if (!g.jn.city.across || g.W3.zone !== 'city' || g.phys.crash) this.action();
      else this.prompt(this.turnText());
    }
    if (this.hT > 0 && !this.tutorial) {
      this.hT -= dt;
      if (this.hT > 0) return;
      this.turnTip = false;
    }
    if (!active) { this.prompt(''); return; }
    if (g.story.on && g.story.dl.st === 'paid') { this.prompt(''); return; }
    if (this.contextHelp) { this.prompt(this.contextHelp); return; }
    if (this.info.msg || this.info.time || this.tT > 0) { this.prompt(''); return; }
    // 第二次復位或騎離原地就不再提示。距離沿用 Journey.respawn 的 8 公尺。
    const spot = this.roadTip;
    if (spot) {
      if (g.jn.last !== spot || g.jn.st !== 'down' || g.jn.t - spot.t >= 3.2 ||
          Math.hypot(g.phys.x - spot.x, g.phys.z - spot.z) >= 8) this.roadTip = null;
      else {
        const k = g.input.device;
        this.prompt(k === 'touch' ? translate("選單裡可以回到草徑") : translate("再按一次 ") + (k === 'pad' ? 'B' : 'R') + translate("，回到草徑"));
        return;
      }
    }
    if (g.extras.rides.active) { this.prompt(''); return; }
    if (this.hT <= 0) {
      this.tutorial = this.hq.shift();
      if (!this.tutorial) { this.prompt(''); return; }
      this.hT = this.tutorial[1];
    }
    const [key, , touch, pad] = this.tutorial;
    const text = ({ touch, pad }[g.input.device] ?? key);
    this.prompt(text);
    this.hT = text ? this.hT - dt : 0;
  }
  say(t, sec = 3.4, sub = '', low = false) {
    this.toast.classList.remove('trial-result');
    this.toast.classList.toggle('low', low);
    this.toast.replaceChildren(); h('div', '', this.toast, t);
    this.toastDevice = this.g.input.device;
    this.toastText = typeof sub === 'function' ? sub : null;
    if (sub) this.subtitle = h('small', '', this.toast, this.toastText ? sub(this.toastDevice) : sub);
    this.toast.classList.add('show'); this.tT = sec;
  }
  trialResult(time, best, saveFailed = false) {
    const gap = time - best, diff = Math.abs(gap);
    const result = best == null ? translate("第一筆紀錄") : !gap ? translate("追平最佳時間") :
      (gap < 0 ? translate("新的最佳時間，快") : translate("慢")) + (diff < .005 ? translate("不到 0.01 秒") : translate("了 ") + diff.toFixed(2) + translate(" 秒"));
    this.say(fmt(time), 9, device => result + '\n' +
      ({ touch: translate("從選單可以再騎一次"), pad: translate("B 再騎一次") }[device] || translate("R 再騎一次　Esc 換路線")));
    this.toast.classList.add('trial-result');
    if (saveFailed) {
      const warning=h('span','save-error',this.toast.firstElementChild,translate("成績未儲存"));
      warning.setAttribute('role','alert');
    }
  }
  slip(o) { this.ticket.slip(o); }
  receipt(o) { this.ticket.receipt(o); }
  speak(q) {
    const [, who, text, from] = q || [];
    if (this.lastWords === text) return;
    this.lastWords = text;
    this.g.sound?.dialogue?.say(text);
    if (text) {
      this.who.textContent = who; this.from.textContent = from || '';
      // 手機要換行時先讓整個短句下去，照說話的停頓斷。
      this.words.replaceChildren();
      for (const s of text.split(/(?<=[、，。！？])/u)) h('span', '', this.words, s);
    }
    this.caption.classList.toggle('show', !!text);
  }
  intro(t, device) {
    this.where.classList.toggle('show', t > .2 && t < 2.25);
    this.skip.classList.toggle('show', t > .3 && t < 25.3);
    const skip = { pad:translate("按 A 略過"), touch:translate("點一下略過") }[device] || translate("按任意鍵略過");
    if (t >= 0 && this.skip.textContent !== skip) this.skip.textContent = skip;
  }
  line(t, sec, card = false) {
    this.g.sound?.dialogue?.say(t);
    this.ln.classList.toggle('chapter', card); this.ln.textContent = t; this.ln.classList.add('show'); this.lT = sec;
  }
  drawRings(g, ride) {
    const touch = g.input.touch;
    let left, right;
    if (ride && g.input.device === 'touch') for (const t of touch.ids.values()) {
      if (t.left) left ??= t;
      else right ??= t;
    }
    for (let i = 0; i < this.rings.length; i++) {
      const q = this.rings[i], t = i ? right : left;
      if (q.on !== !!t) { q.on = !!t; q.e.classList.toggle('on', !!t); }
      if (!t) continue;
      q.e.classList.toggle('dim', g.phys.dist > 260);
      // 手指落在車身附近時淡化回饋，原點和實際轉向、踩踏的手勢仍一致。
      const middle = Math.abs(t.x0 - innerWidth / 2) < Math.min(100, innerWidth * .2);
      q.e.classList.toggle('soft', middle && t.y0 > innerHeight * .4);
      q.e.classList.toggle('brake', !!i && !!touch.brake);
      q.e.classList.toggle('pedal', !!i && !!touch.pedal);
      const delta = Math.max(-28, Math.min(28, (i ? t.y - t.y0 : t.x - t.x0) * .5));
      q.e.style.transform = `translate(${t.x0}px,${t.y0}px)`;
      q.i.style.transform = i ? `translate(0,${delta}px)` : `translate(${delta}px,0)`;
    }
  }
  speed(dt, g, active) {
    if (!active || g.story.on) { this.hud.classList.remove('show'); return; }
    const p = g.phys;
    const sv = p.onF || p.onR ? Math.abs(p.vf) : Math.hypot(p.vx, p.vz);
    this.sv ??= sv;
    this.sv = Math.abs(sv - this.sv) > 6 ? sv : this.sv + (sv - this.sv) * (1 - Math.exp(-9 * dt));
    const v = Math.round(this.sv * 3.6);
    const show = v > 2;
    this.hud.classList.toggle('show', show);
    if (!show) return;
    if (v !== this.last) { this.spd.textContent = v; this.last = v; }
    const f = Math.round((p.flow || 0) * 50) / 50;
    if (f !== this.lastF) {
      this.flow.style.transform = `scaleX(${f})`; this.flow.style.opacity = f > .04 ? .35 + .55 * f : 0; this.lastF = f;
    }
  }
  titleEntries() {
    const book=this.g.extras?.book;
    return [this.res,this.island,this.scenic,book?.title,book?.jobs,this.language].filter(b=>b?.offsetWidth);
  }
  stepTitle(entries,index,back) {
    const n=entries.length;
    const next=index<0?(back?n-1:0):(index+(back?-1:1)+n)%n;
    entries[next].focus({preventScroll:true});
  }
  titlePad(i) {
    if(!i.pressed.size||this.g.hideUI)return false;
    const back=i.pressed.has('PadU')||i.pressed.has('PadL');
    const move=back||i.pressed.has('PadD')||i.pressed.has('PadR');
    if(!move&&!i.pressed.has('PadA')&&!i.pressed.has('PadB'))return false;
    const entries=this.titleEntries(),index=entries.indexOf(document.activeElement);
    // 未選入口時按 A 仍直接開始第一章。移動與確認同時發生時只移動。
    if(!entries.length||(!move&&index<0&&!i.pressed.has('PadB')))return false;
    i.device='pad';
    if(i.pressed.has('PadB'))entries[index]?.blur();
    else if(move)this.stepTitle(entries,index,back);
    else entries[index].click();
    i.pressed.clear();
    i.any=false;
    return true;
  }
  titleInfo(g) {
    this.language.hidden = g.hideUI || g.state !== 'title';
    this.scenic.hidden = g.hideUI || g.state !== 'title';
    this.island.hidden = g.hideUI || g.state !== 'title' || !g.extras.records.completed;
    this.title.classList.toggle('show', !g.hideUI && g.state === 'title');
    if (g.state !== 'title') return;
    const name = g.trip0 ? g.story.name() : '', device = g.input.device;
    this.root.classList.toggle('title-keys',device==='key');
    this.root.classList.toggle('title-pad',device==='pad');
    // 自由騎乘有舊進度時，Enter 和手把 Y 會接續，不能說任意鍵。
    const choosing=document.activeElement?.matches('.res,.island-link,.scenic-link,.language,.ex-cover button');
    const s = choosing && device!=='touch'
      ? device==='pad'?translate("十字鍵切換　A 確認　B 返回"):translate("↑↓ 選擇　Enter 確認　Esc 返回")
      : name ? ({ touch: translate("點一下畫面，接續"), pad: translate("按 A 接續") }[device] || translate("按任意鍵，接續")) + name
      : g.trip ? ({ touch: translate("點空白處從山頂出發"), pad: translate("按 A 從山頂出發　十字鍵選擇") }[device] || translate("按 W 從山頂出發"))
      : { touch: translate("點一下畫面開始"), pad: translate("按 A 開始　十字鍵選擇") }[device] || translate("按任意鍵或點一下開始");
    if (s !== this.sT) this.start.textContent = this.sT = s;
    const r = g.trip ? `${translate("接續上次：")}${g.tripName()}` + ({ touch: '', pad: '　Y' }[device] ?? '　Enter') : '';
    if (r !== this.rT) { this.res.textContent = this.rT = r; this.res.classList.toggle('on', !!r); }
  }
  update(dt, g) {
    if (this.menuOn && this.menuDevice !== g.input.device) this.showControls();
    if (this.focusTime > 0 && (this.focusTime -= dt) <= 0) this.foc.classList.remove('show');
    if (this.menuOn || g.state === 'photo') return;
    const touch = g.input.device === 'touch', ride = g.state === 'ride' && !g.hideUI;
    const handoff = g.W3.zone === 'city' && g.jn.city.locked;
    const paper = this.paper.classList.contains('show'), talking = this.caption.classList.contains('show');
    const active = ride && !handoff && !paper && !talking && !g.jn.catchT;
    const ready = active && !g.phys.crash;
    this.hide(!!g.hideUI);
    this.root.classList.toggle('touchRide', touch && ride);
    this.root.classList.toggle('shipping', g.story.on);
    this.root.classList.toggle('racing', !!g.trial);
    this.root.classList.toggle('paperOn', paper);
    if (paper) this.ticket.controls();
    this.root.classList.toggle('talking', talking);
    if (this.lT > 0 && (this.lT -= dt) <= 0) this.ln.classList.remove('show');
    if (this.tT > 0 && (this.tT -= dt) <= 0) this.toast.classList.remove('show');
    if (this.tT > 0 && this.toastText && this.toastDevice !== g.input.device) {
      this.toastDevice = g.input.device;
      this.subtitle.textContent = this.toastText(this.toastDevice);
    }
    this.routeB.classList.toggle('on', touch && ready && g.trailGuide.available(g));
    this.routeB.setAttribute('aria-pressed',String(g.trailGuide.on));
    this.bellB.classList.toggle('on', touch && ride && !handoff && !g.phys.crash);
    this.bellB.classList.toggle('cool', g.W3.zone === 'city' ? g.jn.city.bell > 4.45 : g.story.cool > 0);
    this.contextHelp = ready ? (g.lakeBoundary?.message || this.info.help(g, dt)) : '';
    this.immediate = this.contextHelp || (this.hT > 0 && !this.tutorial);
    this.info.update(g, dt, active);
    this.speed(dt, g, ready);
    this.dots.classList.toggle('show', ride && g.dotT > 0 && g.mode === 'roam');
    this.dot.forEach((d, i) => d.classList.toggle('on', g.fx.beacons[i].done));
    this.titleInfo(g);
    this.drawRings(g, ready && (!g.story.on || g.story.dl.st !== 'paid'));
    // 畫面被藏起來時不攔截點一下略過、抬頭看或開始的手勢。
    if (this.menuBtn.inert === ride) this.menuBtn.inert = !ride;
    this.menuBtn.classList.toggle('visible', ride);
    this.hints(dt, g, ready);
    if (g.extras.rides.active) {
      const meter = g.extras.rides.hud;
      const covered = !!(this.promptText || this.info.msg || this.tT > 0);
      if (covered !== this.meterCovered) {
        this.meterCovered = covered;
        meter.classList.toggle('covered', covered);
      }
    }
    const tr = g.trial; this.time.style.opacity = g.trial && ride ? 1 : 0; const cn = tr?.state === 'count' ? Math.ceil(tr.c) + '' : tr?.state === 'run' && tr.t < .9 ? translate("出發") : ''; if (this.cs !== cn) { this.cs = cn; if (cn) this.cnt.textContent = cn; this.cnt.classList.toggle('show', !!cn && ride); } if (tr) { const s = fmt(tr.t); if (this.ts !== s) { this.tb.textContent = s; this.ts = s; } const run = tr.state === 'run', gp = run && tr.gap != null && tr.t > 2 ? tr.gap : null, gs = gp == null ? '' : Math.abs(gp) < .05 ? translate("並肩") : (gp < 0 ? translate("快 ") : translate("慢 ")) + Math.abs(gp).toFixed(1) + translate(" 秒"), s2 = (run ? translate("剩 ") + Math.round(tr.left / 5) * 5 + translate(" 公尺") : ''); if (this.t2 !== s2) { this.ts2.textContent = s2; this.t2 = s2; } if (this.t3 !== gs) { this.tgap.textContent = gs; this.t3 = gs; this.tgap.className = gp < 0 ? 'up' : ''; } this.time.classList.toggle('up', gp != null && gp < 0); }
  }
}
