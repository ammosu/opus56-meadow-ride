import { tr as translate } from '../../locale.js';
// 介面：平常只有很小的速度與七個小點；提示只在需要時出現
import { PLACES, TRIALS } from '../world/layout.js';
import { PhotoBar } from '../../ui/photo.js';
import { bindRideTap, pressMenuButton } from '../../ui/ride-tap.js';
import { trialTime as fmt } from '../../ui/format.js';
const h = (t, c, p, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; p?.append(e); return e; };
export { fmt };
export class UI {
  constructor(g) {
    this.g = g; const r = this.root = document.getElementById('ui'); this.hud = h('div', 'hud', r); this.spd = h('b', '', this.hud, '0'); h('span', '', this.hud, 'km/h'); this.dots = h('div', 'dots', r); this.dot = PLACES.map(() => h('i', '', this.dots)); this.time = h('div', 'time', r); this.tb = h('b', '', this.time); this.tgap = h('i', '', this.time); this.ts2 = h('small', '', this.time); this.cnt = h('div', 'count', r); this.hint = h('div', 'hint', r); this.toast = h('div', 'toast', r); this.title = h('div', 'title', r); h('small', '', this.title, translate("草原騎行　／　第二章")); h('h1', '', this.title, translate("島影之下")); const slip = h('section', 'last-order', this.title);
    h('strong', '', slip, translate("回聲驛　／　最後一張訂單"));
    h('div', '', slip, translate("委託人　浮游城"));
    h('div', '', slip, translate("貨　物　無"));
    h('div', '', slip, translate("目的地　守望者"));
    h('blockquote', '', slip, translate("我們想下山了。能幫牠們卸下這座城嗎？"));
    this.dialogue = h('div', 'letter-line', r);
    this.dialogue.setAttribute('role', 'status');
    this.start = h('p', '', this.title); this.rings = [0, 1].map(() => { const e = h('div', 'ring', r); return { e, i: h('i', '', e) }; }); this.photo = h('div', 'photo', r); this.gridL = h('div', 'grid', r); for (let i = 0; i < 4; i++) h('i', '', this.gridL); this.foc = h('div', 'foc', r); this.photoBar = new PhotoBar(g, this.photo, h);
    this.st = h('div', 'stam', r); this.st.innerHTML = '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26"/><circle class="v" cx="32" cy="32" r="26" pathLength="100"/><circle class="c" cx="32" cy="32" r="19" pathLength="100"/></svg>'; this.stV = this.st.querySelector('.v'); this.stC = this.st.querySelector('.c'); this.wk = h('div', 'wk', r); this.hurtE = h('div', 'hurt', r);
    this.buildPads(r); this.menu = h('div', 'menu', r); this.menuOn = false; this.build(); this.menu.onclick = e => { if (e.target === this.menu) g.toggleMenu(false); }; this.menuBtn = h('button', 'mbtn', r, '≡'); this.menuBtn.setAttribute('aria-label', translate("暫停"));
    this.menuBtn.setAttribute('aria-controls','island-menu');
    this.menuBtn.setAttribute('aria-expanded','false');
    bindRideTap(this.menuBtn,()=>!this.menuOn && !this.menuBtn.inert);
    this.menu.id='island-menu';
    this.menu.setAttribute('role','dialog');
    this.menu.setAttribute('aria-labelledby','pause-title');
    const heading=this.pauseTitle=document.createElement('h2');
    heading.id='pause-title';
    h('span','pause-label',heading,translate("暫停"));
    this.menu.prepend(heading);
    this.nav.forEach((row,y)=>row.forEach((button,x)=>{
      button.onfocus=()=>{
        this.at=[y,x];
        this.mark();
      };
      // 有些觸控瀏覽器只派送 click。先同步焦點，讓選擇其他設定能解除重玩確認。
      button.addEventListener('click',()=>{
        if(document.activeElement!==button)button.focus({preventScroll:true});
      },true);
    }));
    // 暫停時不會碰到騎行畫布，續騎後仍要沿用最後操作選單的裝置。
    const pointerDevice=e=>{
      g.input.fallback=g.input.device=e.pointerType==='touch'?'touch':'key';
    };
    this.menu.addEventListener('pointerdown',pointerDevice,true);
    this.menuBtn.addEventListener('pointerdown',pointerDevice);
    // Enter 交由遊戲的 menuKeys 處理，防止同一次按鍵又觸發原生 click。
    this.menu.addEventListener('keydown',e=>{
      if(e.code==='Enter'||e.code==='NumpadEnter')e.preventDefault();
      if(e.code==='Space'){
        e.preventDefault();
        e.stopPropagation();
        g.input.fallback=g.input.device='key';
        if(!e.repeat)this.press();
      }
    });
     this.menuBtn.onclick = e => { e.stopPropagation(); g.toggleMenu(); }; this.vis = 0; this.hq = []; this.hT = 0; this.tT = 0; this.last = -1;
  }
  // 觸控按鈕：騎車時只有「鈴」「下車」；離車後多「抓」「跳」，靠近弱點時「下車」的位置變成「桿」
  buildPads(r) {
    const g = this.g, B = g.input.btn, P = this.pads = h('div', 'pads', r), mk = (c, t, lab, dn, up) => { const b = h('button', c, P, t); b.setAttribute('aria-label', lab); b.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); try { b.setPointerCapture(e.pointerId); } catch { /* 模擬事件沒有指標 */ } b.classList.add('dn');g.input.touch.on=true;dn(); }; b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{
      if(!b.classList.contains('dn'))return;
      b.classList.remove('dn');
      if(e.type!=='pointerup'&&c==='grab')B.grabTap=false;
      up?.();
    }; b.oncontextmenu = e => e.preventDefault(); return b; };
    this.pd = { bell: mk('bell', translate("鈴"), translate("搖鈴"), () => g.quest.bell()), act: mk('use', translate("下車"), translate("下車或使用金屬桿"), () => { B.act = true; g.quest.act(); }, () => { B.act = false; }), jump: mk('jump', translate("跳"), translate("跳"), () => { g.input.touch.hopTime = .05; }), grab: mk('grab', translate("抓"), translate("抓住"), () => { B.grabTap=B.grab=true; }, () => { B.grab = false; }) }; }
  padsUpd(g, ride) {
    const D = this.pd, Q = g.quest, m = Q.man, p = g.phys, on = ride && g.input.device === 'touch' && !this.menuOn && !Q.busy, off = Q.off, c = Q.col; if (on !== this._po) { this._po = on; this.pads.classList.toggle('show', on); if(!on){
      g.input.btn.grabTap=g.input.btn.grab=g.input.btn.act=false;
      for(const b of Object.values(D))b.classList.remove('dn');
    } } if (!on) return;
    const near = Q.canMount(), tool = off && !!m.wk && m.on, a = !off ? (p.crash?'':translate("下車")) : tool ? translate("桿") : near ? translate("上車") : '', gr = m.mode === 'climb' ? translate("放") : translate("抓"), warn = off && m.on && ((c?.warn || 0) > .1 || (c?.shake || 0) > .08) && m.mode !== 'climb', s = a + gr + warn + off + tool; if (s === this._ps) return; this._ps = s;
    D.bell.setAttribute('aria-label',off?translate("搖鈴叫車"):translate("搖鈴問路"));
    D.act.setAttribute('aria-label',tool?translate("按住舉桿，放開敲擊"):a);
    D.grab.setAttribute('aria-label',gr===translate("放")?translate("鬆手"):translate("抓住"));
    D.act.textContent = a || translate("桿"); D.act.classList.toggle('no', !a); D.act.classList.toggle('hot', tool); D.jump.classList.toggle('no', !off); D.grab.classList.toggle('no', !off); D.grab.textContent = gr; D.grab.classList.toggle('hot', warn); if (!a) g.input.btn.act = false; }
  row(label, items, cur, cb) { const d = h('div', items.length > 3 ? 'row wide' : 'row', this.menu); h('span', '', d, label); const w = h('div', 'opts', d); const bs = items.map(([v, t]) => { const b = h('button', '', w, t); b.onclick = e => { e.stopPropagation(); cb(v); this.sync(); }; b._v = v; return b; }); (this.rows ??= []).push({ bs, cur }); (this.nav ??= []).push(bs); }
  // 手把與方向鍵在選單裡移動；cur 是目前框住的按鈕
  move(dx, dy) { const N = this.nav; if (!this.at) { this.at = [N.length - 1, 0]; } else { const a = this.at; if (dy) { a[0] = (a[0] + dy + N.length) % N.length; const on = N[a[0]].findIndex(b => b.classList.contains('on')); a[1] = Math.max(0, on); } a[1] = (a[1] + dx + N[a[0]].length) % N[a[0]].length; } this.mark();
    this.nav[this.at[0]][this.at[1]].focus({preventScroll:true});
  }
  mark() { this.menu.querySelector('.cur')?.classList.remove('cur'); if (!this.at) return; const b = this.nav[this.at[0]][this.at[1]]; if(this.sure&&b!==this.acts[3])this.resetRestart();
    b.classList.add('cur'); b.scrollIntoView({ block: 'nearest' }); }
  press() { if (this.at) pressMenuButton(this.nav[this.at[0]][this.at[1]]); }
  tabFocus(back) {
    this.tabShortcut=false;
    const buttons=this.nav.flat().filter(b=>!b.disabled);
    const index=buttons.indexOf(document.activeElement);
    const next=index<0?(back?buttons.length-1:0):(index+(back?-1:1)+buttons.length)%buttons.length;
    buttons[next].focus({preventScroll:true});
  }
  build() { const g = this.g; const go = v => { g.setMode(v); g.toggleMenu(false); }; this.tbs = []; this.row(translate("時刻"), [['auto', translate("隨時間")], [5.2, translate("清晨")], [12, translate("正午")], [19.0, translate("黃昏")], [23.4, translate("星夜")]], () => g.hourSel, v => g.setHour(v)); this.row(translate("鏡頭"), [['chase', translate("跟隨")], ['first', translate("第一人稱")], ['orbit', translate("環繞")]], () => g.cam.mode, v => g.setCam(v)); this.row(translate("畫質"), [['auto', translate("自動")], ['high', translate("高")], ['mid', translate("中")], ['low', translate("低")]], () => g.qSel, v => { g.setQuality(v); g.saveOpt(); }); this.row(translate("聲音"), [[true, translate("開")], [false, translate("關")]], () => g.sound.on, v => { g.sound.on = v; g.saveOpt(); }); this.row(translate("配樂"), [[true, translate("開")], [false, translate("關")]], () => g.sound.music, v => { g.sound.music = v; g.saveOpt(); }); this.row(translate("章節"), [['home', translate("回第一章標題")]], () => null, () => location.assign('./')); const d = h('div', 'row act', this.menu), D = []; for (const [t, f] of [[translate("繼續騎"), () => g.toggleMenu(false)], [translate("搖鈴"), () => { g.toggleMenu(false); g.quest.bell(); }], [translate("相片模式"), () => { g.toggleMenu(false); g.togglePhoto(); }], [translate("從頭開始"), () => { /* 只重設第二章，需再確認一次 */ if (!this.sure) { this.sure = 1; D[3].classList.add('confirm'); D[3].textContent = translate("確認重玩第二章"); return; } g.toggleMenu(false); g.restart(); }]]) { const b = h('button', '', d, t); b.onclick = e => { e.stopPropagation(); f(); }; D.push(b); } this.nav.push(D); this.acts = D; }
  setPhoto(on) {
    if (on) {
      this.rideHidden = this.g.hideUI;
      this.g.hideUI = false;
    } else this.g.hideUI = this.rideHidden;
    this.root.classList.toggle('off', !!this.g.hideUI);
    this.photoBar.show(on);
    if (on) {
      this.toast.classList.remove('show');
      this.hint.classList.remove('show');
      this.tT = this.hT = 0;
    } else {
      this.gridL.classList.remove('show');
      this.foc.classList.remove('show');
      this.g.fx.beams.forEach(b => { b.m.material.visible = true; });
    }
  }
  syncPhoto(s, mark) {
    this.photoBar.sync(s);
    this.gridL.classList.toggle('show', !!s.grid);
    if (mark) {
      const f = this.foc;
      f.style.left = s.x * 100 + '%';
      f.style.top = (1 - s.y) * 100 + '%';
      f.classList.remove('show');
      void f.offsetWidth;
      f.classList.add('show');
    }
  }
  sync() {
    for(const {bs,cur} of this.rows){
      const value=cur();
      for(const b of bs){
        b.classList.toggle('on',b._v===value);
        if(value!==null)b.setAttribute('aria-pressed',String(b._v===value));
      }
    }
  }
  resetRestart(){
    this.sure=0;
    this.acts[3].classList.remove('confirm');
    this.acts[3].textContent=translate("從頭開始");
  }
  setMenu(on){
    this.tabShortcut=false;
    // H 隱藏的是騎行畫面。暫停仍要能看見選單與焦點，續騎時再恢復。
    if(on!==this.menuOn){
      if(on){
        this.menuHidden=this.g.hideUI;
        this.g.hideUI=false;
      }else this.g.hideUI=this.menuHidden;
      this.root.classList.toggle('off',!!this.g.hideUI);
    }
    this.menuOn=on;
    this.g.sound.pause(on);
    this.menu.classList.toggle('show',on);
    this.root.classList.toggle('menu-on',on);
    this.menuBtn.setAttribute('aria-expanded',String(on));
    this.menuBtn.setAttribute('aria-label',on?translate("關閉暫停選單"):translate("暫停"));
    this.menuBtn.textContent=on?'×':'≡';
    this.pads.inert=on;
    if(on){
      this.sync();
      this.acts[0].textContent=this.g.quest.off?translate("繼續"):translate("繼續騎");
      this.resetRestart();
      this.menu.scrollTop=0;
      this.at=null;
      if(this.g.input.device==='touch')this.mark();
      else this.move(0,0);
    }else if(!this.g.hideUI&&this.g.input.device==='key')this.menuBtn.focus({preventScroll:true});
  }
  tip(id, key, touch, t = 3.6, pad = key) {
    const seen = this.seen ??= {};
    if (seen[id]) return;
    seen[id] = 1;
    const words = {key,pad,touch};
    this.hq.push([words[this.g.input.device],t,words]);
  }
  showTip(words, device) {
    this.tipWords = words;
    this.tipDevice = device;
    const text = words[device] ?? words.key;
    const parts = text.split('|');
    this.hint.classList.toggle('two',parts.length > 1);
    this.hint.textContent = parts.length > 1 ? '' : text;
    if (parts.length > 1) for (const part of parts) h('span','',this.hint,part);
    this.hint.classList.toggle('show',!!text);
  }
  dropTip() { this.hq.length = 0; if (this.hT > .01) this.hT = .01; }
  say(t, sec = 3.4, sub = '', low = false) {
    if (sub) this.g.sound.dialogue?.narrate(sub);
    this.toast.classList.toggle('low', low); this.toast.innerHTML = ''; h('div', '', this.toast, t); if (sub) h('small', '', this.toast, sub); this.toast.classList.add('show'); this.tT = sec;
  }
  // 耐力：平常看不到，用到才浮出來；弱點只在你爬上牠之後才顯示
  quest(g, ride, dt) { const Q = g.quest, m = Q.man, c = Q.col, on = ride && Q.off && !(c?.dead && m.on) && (m.stam < .985 || m.mode === 'climb' || m.charge > 0); this.stK = on ? 1.2 : Math.max(0, (this.stK || 0) - dt); this.st.style.opacity = this.stK > 0 && ride ? .92 : 0; const v = Math.round(m.stam * 100), ch = Math.round(m.charge * 100); if (v !== this._sv) { this._sv = v; this.stV.style.strokeDasharray = `${v} 200`; this.st.classList.toggle('low', v < 28); } if (ch !== this._cv) { this._cv = ch; this.stC.style.strokeDasharray = `${ch} 200`; }
    const W = c?.weak || [], sh = ride && Q.off && m.on && !c.dead, sg = sh ? W.map(w => Math.round(w.hp * 20)).join() : ''; if (sg !== this._wk) { this._wk = sg; if (sg) { this.wk.innerHTML = ''; for (const w of W) { const e = h('i', '', this.wk), b = h('b', '', e); b.style.width = w.hp * 100 + '%'; } } this.wk.style.opacity = sg ? .85 : 0; } const hu = ride ? Math.max(m.hitT * .5, (1 - m.hp) * .55) : 0; if (Math.abs(hu - (this._hu || 0)) > .01) { this._hu = hu; this.hurtE.style.opacity = hu; } }
  drawRings(g, ride) { const F = { true: null, false: null }; if (ride && g.input.device === 'touch') for (const t of g.input.touch.ids.values()) F[t.left] ??= t; if (g.quest.off) F.false = null; [F.true, F.false].forEach((t, i) => { const q = this.rings[i], on = !!t && !this.menuOn; if (q.on !== on) { q.on = on; q.e.classList.toggle('on', on); } if (!on) return; if (!q.dim && g.phys.dist > 260) { q.dim = 1; q.e.classList.add('dim'); } const X = Math.max(-34, Math.min(34, (t.x - t.x0) * .55)), Y = Math.max(-34, Math.min(34, (t.y - t.y0) * .55)); q.e.style.transform = `translate(${t.x0}px,${t.y0}px)`; q.i.style.transform = i ? `translate(0,${Y}px)` : `translate(${X}px,${g.quest.off ? Y : 0}px)`; }); }
  update(dt, g) {
    const ph = g.phys, sv = ph.onF || ph.onR ? Math.abs(ph.vf) : Math.hypot(ph.vx, ph.vz); this.sv = Math.abs(sv - (this.sv ?? sv)) > 6 ? sv : (this.sv ?? sv) + (sv - (this.sv ?? sv)) * (1 - Math.exp(-9 * dt)); const v = Math.round(this.sv * 3.6), st = g.state; if (v !== this.last) { this.spd.textContent = v; this.last = v; } const ride = st === 'ride' && !g.hideUI; this.root.classList.toggle('off', !!g.hideUI); this.hud.style.opacity = ride && !g.quest.off ? (v > 1 ? .8 : .25) : 0; this.dots.style.opacity = 0; this.quest(g, ride, dt); this.padsUpd(g, ride); this.dot.forEach((d, i) => d.classList.toggle('on', g.fx.beacons[i].done)); this.title.classList.toggle('show', st === 'title' && !g.hideUI); if (st === 'title') { const s = ({ touch: translate("點一下畫面"), pad: translate("按任意鈕") }[g.input.device] || translate("按任意鍵")) + (g.resume ? translate("繼續第二章") : translate("接單")); if (s !== this.sT) this.start.textContent = this.sT = s; } this.drawRings(g, ride); this.menuBtn.inert=!ride;
    this.menuBtn.style.opacity=ride?1:0; /* 觸控只有這個入口，要看得到 */
    // 暫停時保留閱讀時間。接手時只更新文字，沿用目前提示剩下的秒數。
    if (ride && !this.menuOn) {
      if (this.hT > 0) {
        this.hT -= dt;
        if (this.hT <= 0) this.hint.classList.remove('show');
        else if (this.tipDevice !== g.input.device) this.showTip(this.tipWords,g.input.device);
      } else if (this.hq.length) {
        const [,seconds,words] = this.hq.shift();
        this.hT = seconds;
        this.showTip(words,g.input.device);
      }
    }
    if (this.tT > 0 && !this.menuOn) { this.tT -= dt; if (this.tT <= 0) this.toast.classList.remove('show'); }
    const tr = g.trial; this.time.style.opacity = g.mode !== 'roam' && ride ? 1 : 0; const cn = tr?.state === 'count' ? Math.ceil(tr.c) + '' : tr?.state === 'run' && tr.t < .9 ? translate("出發") : ''; if (this.cs !== cn) { this.cs = cn; if (cn) this.cnt.textContent = cn; this.cnt.classList.toggle('show', !!cn && ride); } if (tr) { const s = fmt(tr.t); if (this.ts !== s) { this.tb.textContent = s; this.ts = s; } const run = tr.state === 'run', gp = run && tr.gap != null && tr.t > 2 ? tr.gap : null, gs = gp == null ? '' : Math.abs(gp) < .05 ? translate("並肩") : (gp < 0 ? translate("快 ") : translate("慢 ")) + Math.abs(gp).toFixed(1) + translate(" 秒"), s2 = (run ? translate("剩 ") + Math.round(tr.left / 5) * 5 + translate(" 公尺") : ''); if (this.t2 !== s2) { this.ts2.textContent = s2; this.t2 = s2; } if (this.t3 !== gs) { this.tgap.textContent = gs; this.t3 = gs; this.tgap.className = gp < 0 ? 'up' : ''; } this.time.classList.toggle('up', gp != null && gp < 0); }
  }
}
