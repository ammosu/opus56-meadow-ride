// 介面：平常只有很小的速度與七個小點；提示只在需要時出現
import { PLACES, TRIALS } from '../world/layout.js';
const duration = t => Math.floor(t / 60) + ' 分 ' + String(Math.floor(t % 60)).padStart(2,'0') + ' 秒';
const h = (t, c, p, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; p?.append(e); return e; };
export const fmt = s => s == null ? '—' : `${Math.floor(s / 60)}:${(s % 60).toFixed(2).padStart(5, '0')}`;
export class UI {
  constructor(g) {
    this.g = g; const r = this.root = document.getElementById('ui'); this.hud = h('div', 'hud', r); this.spd = h('b', '', this.hud, '0'); h('span', '', this.hud, 'km/h'); this.flow = h('i', 'flow', this.hud); this.dots = h('div', 'dots', r); this.dot = PLACES.map(() => h('i', '', this.dots)); this.time = h('div', 'time', r); this.tb = h('b', '', this.time); this.tgap = h('i', '', this.time); this.ts2 = h('small', '', this.time); this.cnt = h('div', 'count', r); this.hint = h('div', 'hint', r); this.toast = h('div', 'toast', r); this.title = h('div', 'title', r); h('h1', '', this.title, '草原騎行'); this.start = h('p', '', this.title); this.res = h('button', 'res', this.title); this.res.onclick = e => { e.stopPropagation(); g.resumeTrip(); }; this.rings = [0, 1].map(() => { const e = h('div', 'ring', r); return { e, i: h('i', '', e) }; }); this.photo = h('div', 'photo', r); this.gridL = h('div', 'grid', r); for (let i = 0; i < 4; i++) h('i', '', this.gridL); this.foc = h('div', 'foc', r); this.buildPhoto();
    this.caption = h('div', 'speech', r); this.caption.setAttribute('role', 'status');
    this.who = h('b', '', this.caption); this.from = h('small', '', this.caption); this.words = h('p', '', this.caption);
    this.where = h('div', 'where', r); h('small', '', this.where, '地上國　山頂村'); h('b', '', this.where, '送貨員的家');
    this.skip = h('div', 'skip', r);
    this.paper = h('div', 'slip', r); this.ln = h('div', 'line', r); this.lT = 0; this.bellB = h('button', 'bell', r, '鈴'); this.bellB.setAttribute('aria-label', '按鈴'); this.bellB.onpointerdown = e => { e.stopPropagation(); e.preventDefault(); g.story.ring(); }; this.menu = h('div', 'menu', r); this.menuOn = false; this.build(); this.menu.onclick = e => { if (e.target === this.menu) g.toggleMenu(false); }; this.menuBtn = h('button', 'mbtn', r, '≡'); this.menuBtn.setAttribute('aria-label', '選單'); this.menuBtn.onclick = e => { e.stopPropagation(); g.toggleMenu(); }; this.vis = 0; this.hq = []; this.hT = 0; this.tT = 0; this.last = -1;
  }
  row(label, items, cur, cb) { const d = h('div', items.length > 3 ? 'row wide' : 'row', this.menu); h('span', '', d, label); const w = h('div', 'opts', d); const bs = items.map(([v, t]) => { const b = h('button', '', w, t); b.onclick = e => { e.stopPropagation(); cb(v); this.sync(); }; b._v = v; return b; }); (this.rows ??= []).push({ bs, cur }); (this.nav ??= []).push(bs); }
  // 手把與方向鍵在選單裡移動；cur 是目前框住的按鈕
  move(dx, dy) { const N = this.nav; if (!this.at) { this.at = [N.length - 1, 0]; } else { const a = this.at; if (dy) { a[0] = (a[0] + dy + N.length) % N.length; const on = N[a[0]].findIndex(b => b.classList.contains('on')); a[1] = Math.max(0, on); } a[1] = (a[1] + dx + N[a[0]].length) % N[a[0]].length; } this.mark(); }
  mark() { this.menu.querySelector('.cur')?.classList.remove('cur'); if (!this.at) return; const b = this.nav[this.at[0]][this.at[1]]; b.classList.add('cur'); b.scrollIntoView({ block: 'nearest' }); }
  press() { if (this.at) this.nav[this.at[0]][this.at[1]].click(); }
  build() { const g = this.g; const go = v => { if (v !== (g.story.on ? 'story' : g.mode) || g.trial) g.setMode(v); g.toggleMenu(false); }; this.row('騎法', [['story', '順風行'], ['journey', '自由騎'], ['roam', '漫遊']], () => g.story?.on ? 'story' : g.mode, go); this.row('計時', TRIALS.map(t => [t.id, t.name]), () => g.mode, go); this.tbs = this.rows[1].bs.map(b => h('small', '', b)); this.row('時刻', [['auto', '隨時間'], [5.2, '清晨'], [12, '正午'], [19.0, '黃昏'], [23.4, '星夜']], () => g.hourSel, v => g.setHour(v)); this.row('鏡頭', [['chase', '跟隨'], ['first', '第一人稱'], ['orbit', '環繞']], () => g.cam.mode, v => g.setCam(v)); this.row('畫質', [['auto', '自動'], ['high', '高'], ['mid', '中'], ['low', '低']], () => g.qSel, v => { g.setQuality(v); g.saveOpt(); }); this.row('聲音', [[true, '開'], [false, '關']], () => g.sound.on, v => { g.sound.on = v; g.saveOpt(); }); this.row('配樂', [[true, '開'], [false, '關']], () => g.sound.music, v => { g.sound.music = v; g.saveOpt(); }); const d = h('div', 'row act', this.menu), D = []; for (const [t, f] of [['繼續騎', () => g.toggleMenu(false)], ['找下一道光', () => { g.toggleMenu(false); if (g.mode === 'journey') g.back(true); else { if (g.mode !== 'roam') g.setMode('roam'); g.guide(); } }], ['相片模式', () => { g.toggleMenu(false); g.togglePhoto(); }], ['從頭開始', () => { /* 會清掉亮過的光或這一趟的進度，要按兩次 */ const S = g.story.on && g.story.dl.n > 0, J = S || g.mode === 'journey' && !g.jn.done && g.jn.t > 25; if ((g.stage || J) && !this.sure) { this.sure = 1; D[3].textContent = S ? '再按一次，從第一趟重來' : J ? '再按一次，回山頂重來' : `再按一次，${g.stage} 道光會熄掉`; return; } g.toggleMenu(false); g.restart(); }]]) { const b = h('button', '', d, t); b.onclick = e => { e.stopPropagation(); f(); }; D.push(b); } this.nav.push(D); this.acts = D; }
  // 相片列：每個功能都有按鈕，後面括號是鍵盤鍵
  buildPhoto() { const g = this.g, P = this.photo, tip = this.phTip = h('p', '', P), bar = h('div', 'bar', P); const btn = (t, f) => { const b = h('button', '', bar, t); b.onclick = e => { e.stopPropagation(); f(); }; return b; }, hold = (t, code, lab) => { const b = h('button', 'hold', bar, t); b.setAttribute('aria-label', lab); b.onpointerdown = e => { e.preventDefault(); g.input.k.add(code); }; b.onpointerup = b.onpointerleave = b.onpointercancel = () => g.input.k.delete(code); }; const lab = t => h('span', '', bar, t);
    hold('◂', 'BracketLeft', '時刻往前'); lab('時刻'); hold('▸', 'BracketRight', '時刻往後'); hold('◂', 'KeyZ', '往左傾'); lab('傾斜'); hold('▸', 'KeyX', '往右傾'); this.phB = { dof: btn('', () => g.photoSet('dof')), grid: btn('構圖線', () => g.photoSet('grid')), beams: btn('光柱', () => g.photoSet('beams')) }; btn('存圖', () => g.savePhoto()).className = 'main'; btn('離開', () => g.togglePhoto()); this.phTip = tip; }
  setPhoto(on) { this.photo.classList.toggle('show', on); if (on) { this.toast.classList.remove('show'); this.hint.classList.remove('show'); this.tT = this.hT = 0; this.phTip.textContent = { touch: '單指轉向　雙指縮放與平移　點畫面對焦', pad: '搖桿移動與轉向　A 存圖　View 離開' }[this.g.input.device] || 'WASD QE 移動　拖曳轉向　滾輪變焦　點畫面對焦　[ ] 時刻　Z X 傾斜　V 景深　G 構圖線　B 光柱　Enter 存圖　P 離開'; this.syncPhoto(this.g.shot); } else { this.gridL.classList.remove('show'); this.g.fx.beams.forEach(b => { b.m.material.visible = true; }); } }
  syncPhoto(s, mark) { this.phB.dof.textContent = '景深　' + ['關', '弱', '中', '強'][s.lv]; this.phB.dof.classList.toggle('on', s.lv > 0); this.phB.grid.classList.toggle('on', !!s.grid); this.phB.beams.classList.toggle('on', s.beams); this.gridL.classList.toggle('show', !!s.grid); if (mark) { const f = this.foc; f.style.left = s.x * 100 + '%'; f.style.top = (1 - s.y) * 100 + '%'; f.classList.remove('show'); void f.offsetWidth; f.classList.add('show'); } }
  sync() { for (const r of this.rows) { const c = r.cur(); r.bs.forEach(b => b.classList.toggle('on', b._v === c)); } TRIALS.forEach((t, i) => { const b = this.g.bestOf(t.id); this.tbs[i].textContent = b ? '最佳 ' + fmt(b.time) : '還沒騎過'; }); }
  setMenu(on) { this.menuOn = on; this.menu.classList.toggle('show', on); this.root.classList.toggle('menu-on', on); if (on) { this.sync(); this.sure = 0; this.acts[3].textContent = '從頭開始'; this.acts[1].textContent = this.g.mode !== 'journey' ? '找下一道光' : this.g.jn.st === 'down' ? '回到草徑' : '回到路上'; this.menu.scrollTop = 0; this.at = null; if (this.g.input.device === 'pad') this.move(0, 0); else this.mark(); } }
  // 交割、轉正等限時操作當下就要用。不要排在教學後面，也不能因為上次玩過就省略。
  action(text = '', t = 0) {
    this.hq.length = 0; this.hT = t; this.turnTip = null;
    this.hint.classList.remove('two'); this.hint.classList.toggle('show', !!text);
    this.hint.textContent = text;
  }
  turn() {
    const k = this.g.input.device;
    this.action(k === 'touch' ? '選單裡按「回到路上」轉正' : '按 ' + (k === 'pad' ? 'B' : 'R') + ' 把車轉回去', 3.4);
    this.turnTip = this.hint.textContent;
  }
  // 同一句話三種寫法：鍵盤、觸控、手把；這種裝置沒有的動作就留空，不會顯示
  tip(id, key, touch, t = 3.6, pad = key) { const s = this.seen ??= {}, x = { touch, pad }[this.g.input.device] ?? key; if (s[id] || !x) return; s[id] = 1; this.hq.push([x, t]); }
  say(t, sec = 3.4, sub = '', low = false) { this.toast.classList.toggle('low', low); this.toast.innerHTML = ''; h('div', '', this.toast, t); if (sub) h('small', '', this.toast, sub); this.toast.classList.add('show'); this.tT = sec; }
  // 訂單：一張小紙條，夾在畫面左邊；出發就收起來
  slip(o) { const P = this.paper; P.inert = !o; if (!o) { P.classList.remove('show'); return; } P.innerHTML = ''; P.className = 'slip show'; h('small', '', P, '順風行　' + o.head); h('b', o.main.length>6?'long':'', P, o.main); h('span', '', P, o.unit); if (o.note) for (const t of [].concat(o.note)) h('p', '', P, t); if (o.rules) { const r = h('ol', '', P); o.rules.forEach(t => h('li', '', r, t)); } if (o.par) h('div', 'term', P, '早到　' + duration(o.par) + '前送到\n貨要有七成完好');
    if (o.requested) h('p','asked',P,'請同一個人送');
    if (o.picks?.length > 1) { const w = h('div', 'pick', P); o.picks.forEach(i => { const b = h('button', o.pick === i ? 'on' : '', w, ['照單', '多載一袋', '鋪羊毛氈'][i]); b.onclick = e => { e.stopPropagation(); this.g.story.pick(i); }; }); } h('em', '', P, o.go); }
  // 收據：蓋章、貨的狀況、付來的雨
  receipt(o) {
    const P = this.paper; P.inert = false; P.innerHTML = ''; P.className = 'slip show paid';
    h('small', '', P, '順風行　' + o.head); h('b', '', P, o.main);
    h('span', '', P, o.state + (o.late ? '，遲了' : ''));
    if (o.t != null) h('div', 'term', P, duration(o.t) + '　完好 ' + Math.floor(o.q * 100 + 1e-8) + '%');
    const d = h('div', 'drops', P);
    for (let i = 0; i < 6; i++) h('i', i < o.drops ? 'on' : '', d);
    h('div','pay',d,o.early ? '今晚多下雨' : '今晚的雨');
    if (o.tip) h('p', 'tip', P, '小費　' + o.tip + '，下趟換上');
    h('u', '', P, o.early ? '早到' : '已收');
  }
  speak(q) {
    const [, who, text, from] = q || [];
    if (this.lastWords === text) return;
    this.lastWords = text;
    if (text) {
      this.who.textContent = who; this.from.textContent = from || '';
      // 手機要換行時先讓整個短句下去，照說話的停頓斷。
      this.words.replaceChildren();
      for (const s of text.split(/(?<=[、，。！？])/u)) h('span', '', this.words, s);
    }
    this.caption.classList.toggle('show', !!text);
  }
  intro(t, device) {
    this.where.classList.toggle('show', t > .35 && t < 4.1);
    this.skip.classList.toggle('show', t > .3 && t < 25.3);
    const skip = { pad:'按 A 略過', touch:'點一下略過' }[device] || '按任意鍵略過';
    if (t >= 0 && this.skip.textContent !== skip) this.skip.textContent = skip;
  }
  line(t, sec, card = false) { this.ln.classList.toggle('chapter', card); this.ln.textContent = t; this.ln.classList.add('show'); this.lT = sec; }
  drawRings(g, ride) { const F = { true: null, false: null }; if (ride && g.input.device === 'touch') for (const t of g.input.touch.ids.values()) F[t.left] ??= t; [F.true, F.false].forEach((t, i) => { const q = this.rings[i], on = !!t && !this.menuOn; if (q.on !== on) { q.on = on; q.e.classList.toggle('on', on); } if (!on) return; if (!q.dim && g.phys.dist > 260) { q.dim = 1; q.e.classList.add('dim'); } const X = Math.max(-34, Math.min(34, (t.x - t.x0) * .55)), Y = Math.max(-34, Math.min(34, (t.y - t.y0) * .55)); q.e.style.transform = `translate(${t.x0}px,${t.y0}px)`; q.i.style.transform = i ? `translate(0,${Y}px)` : `translate(${X}px,0)`; }); }
  update(dt, g) {
    // 車停在收貨窗時，手還在螢幕上也先收起觸控圈，不要蓋住箱子和客人的手。
    const handoff = g.W3.zone === 'city' && !!g.jn.city.meet;
    this.root.classList.toggle('touchRide', g.input.device === 'touch' && g.state === 'ride');
    this.root.classList.toggle('paperOn', this.paper.classList.contains('show'));
    if (this.lT > 0 && (this.lT -= dt) <= 0) this.ln.classList.remove('show'); this.root.classList.toggle('talking', this.caption.classList.contains('show')); this.bellB.classList.toggle('on', g.input.device === 'touch' && g.state === 'ride' && !this.menuOn); this.bellB.style.opacity = (g.W3.zone === 'city' ? g.jn.city.bell > 4.45 : g.story?.cool > 0) ? .3 : .8; const ph = g.phys, sv = ph.onF || ph.onR ? Math.abs(ph.vf) : Math.hypot(ph.vx, ph.vz); this.sv = Math.abs(sv - (this.sv ?? sv)) > 6 ? sv : (this.sv ?? sv) + (sv - (this.sv ?? sv)) * (1 - Math.exp(-9 * dt)); const v = Math.round(this.sv * 3.6), st = g.state; if (v !== this.last) { this.spd.textContent = v; this.last = v; } { const f = Math.round((ph.flow || 0) * 50) / 50; if (f !== this.lastF) { this.flow.style.transform = `scaleX(${f})`; this.flow.style.opacity = f > .04 ? .35 + .55 * f : 0; this.lastF = f; } } const ride = st === 'ride' && !g.hideUI; this.root.classList.toggle('off', !!g.hideUI); this.hud.style.opacity = ride && !handoff && !this.paper.classList.contains('show') ? (v > 1 ? .8 : .25) : 0; this.dots.style.opacity = ride && g.dotT > 0 && g.mode === 'roam' ? .9 : 0; this.dot.forEach((d, i) => d.classList.toggle('on', g.fx.beacons[i].done)); this.title.classList.toggle('show', st === 'title' && !g.hideUI); if (st === 'title') { const N = g.trip0 ? g.story.name() : '', s = N ? ({ touch: '點一下畫面，接續', pad: '按任意鈕，接續' }[g.input.device] || '按任意鍵，接續') + N : { touch: '點一下畫面開始', pad: '按任意鈕開始' }[g.input.device] || '按任意鍵開始'; if (s !== this.sT) this.start.textContent = this.sT = s; const r = g.trip ? `接續上次：${g.tripName()}` + ({ touch: '', pad: '　Y' }[g.input.device] ?? '　Enter') : ''; if (r !== this.rT) { this.res.textContent = this.rT = r; this.res.classList.toggle('on', !!r); } } this.drawRings(g, ride && !handoff);
    // 開場、收據、回望不能開選單。隱藏的按鈕也不能攔下點一下略過或開始的手勢。
    if (this.menuBtn.inert === ride) this.menuBtn.inert = !ride;
    this.menuBtn.style.opacity = !ride ? 0 : g.input.device === 'touch' ? .85 : .5;
    if (this.turnTip) {
      if (this.hint.textContent !== this.turnTip) this.turnTip = null;
      else if (g.W3.zone !== 'city' || !g.jn.city.across || !this.hT) {
        this.hT = 0; this.turnTip = null; this.hint.classList.remove('show');
      }
    }
    if (this.hT > 0) { this.hT -= dt; if (this.hT <= 0) this.hint.classList.remove('show'); } else if (this.hq.length && ride && !this.menuOn) { const [t, s] = this.hq.shift(); const two = t.split('|'); this.hint.textContent = two[1] ? '' : t; this.hint.classList.toggle('two', !!two[1]); if (two[1]) two.forEach(x => h('span', '', this.hint, x)); this.hint.classList.add('show'); this.hT = s; } if (this.tT > 0) { this.tT -= dt; if (this.tT <= 0) this.toast.classList.remove('show'); }
    const tr = g.trial; this.time.style.opacity = g.trial && ride ? 1 : 0; const cn = tr?.state === 'count' ? Math.ceil(tr.c) + '' : tr?.state === 'run' && tr.t < .9 ? '出發' : ''; if (this.cs !== cn) { this.cs = cn; if (cn) this.cnt.textContent = cn; this.cnt.classList.toggle('show', !!cn && ride); } if (tr) { const s = fmt(tr.t); if (this.ts !== s) { this.tb.textContent = s; this.ts = s; } const run = tr.state === 'run', gp = run && tr.gap != null && tr.t > 2 ? tr.gap : null, gs = gp == null ? '' : Math.abs(gp) < .05 ? '並肩' : (gp < 0 ? '快 ' : '慢 ') + Math.abs(gp).toFixed(1) + ' 秒', s2 = (run ? '剩 ' + Math.round(tr.left / 5) * 5 + ' 公尺' : ''); if (this.t2 !== s2) { this.ts2.textContent = s2; this.t2 = s2; } if (this.t3 !== gs) { this.tgap.textContent = gs; this.t3 = gs; this.tgap.className = gp < 0 ? 'up' : ''; } this.time.classList.toggle('up', gp != null && gp < 0); }
  }
}
