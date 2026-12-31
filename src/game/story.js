import { airSigns } from '../world/cloud-fin.js';
import { BellPhrase, echoHint } from './bell-phrase.js';
import { tr } from '../locale.js';
// 《回聲驛》的現場：訂單紙條、五趟的時刻與天氣、雨、過場、鈴、騎出來的路。規則在 delivery.js，這裡只管看到與聽到的。
import * as THREE from 'three'; import { U } from '../render/glsl.js'; import { SUMMIT, DOCK } from '../world/layout.js'; import { Worn, WS } from '../world/worn.js'; import { GoodsWorld, buildCargo } from '../world/goods.js'; import { Delivery, TRIPS, NUM, eveningRain, fare } from './delivery.js'; import { clamp, damp, lerp, sat, smooth } from '../core/noise.js';
import { LakeGuide } from './lake-guide.js';
import { PayWindow } from '../world/pay-window.js';
import { listenForBell, hearLake } from '../world/herds.js';
import { Tips } from '../world/tips.js';
import { Village } from '../world/village.js';
import { RELEASE } from './city-ride.js';
import { IntroAside } from './intro-aside.js';
import { INTRO, ASIDE_BACK, opening, aside, meeting, home, atTime, orderWords, cliff } from './words.js';
const KP = 'ride.paths', KS = 'ride.story';
export class Story {
  constructor(g) {
    this.g = g; this.lakeGuide=new LakeGuide(g); const T = g.data.trk, w = this.worn = g.data.worn = new Worn(T); this.on = false; this.bellT = 9; this.cool = 0; this.B = null; this.answer = 0; this.sc = null; this.lu = .42; this.wx = { cloud: 0, haze: 0, mist: 0, rain: 0, dim: 0 };
    this.tex = new THREE.DataTexture(w.a, w.w, w.h, THREE.RedFormat, THREE.UnsignedByteType); this.tex.unpackAlignment = 1; this.tex.minFilter = THREE.LinearMipmapLinearFilter; this.tex.magFilter = THREE.LinearFilter; this.tex.generateMipmaps = true; this.tex.needsUpdate = true; U.tWn.value = this.tex; U.uWn.value.set(w.x0, w.z0, 1 / (w.w * WS), 1 / (w.h * WS)); this.src = new THREE.DataTexture(w.a, w.w, w.h, THREE.RedFormat, THREE.UnsignedByteType); this.src.unpackAlignment = 1; this.upT = 0;
    this.cargo = buildCargo(g.rig); U.uBw.value = 1; this.world = new GoodsWorld(g.W3, g.P, g.fx, g.rig); g.scene.add(this.world.group); this.tips = new Tips(g.rig,this.cargo,this.world); this.window = new PayWindow(this.world.group); this.dl = new Delivery(g.jn, (k, a) => this.event(k, a)); g.phys.load = null; /* 進了送貨（enter）才有貨；漫遊與自由騎是空車 */ this.near(); this.keep = !g.manual || g.q.has('keep'); if (this.keep) this.loadPaths();
  }
  // 這趟的近路入口在草徑的第幾點
  near() { const T = this.g.jn.T; this.ct = this.g.data.cutsOn(T).map(c => T.reduce((b, p, i) => { const e = Math.hypot(p[0] - c[0][0], p[1] - c[0][1]); return e < b[0] ? [e, i] : b; }, [1e9, 0])[1]); }
  // ---- 存檔 ----
  loadPaths() { try { this.worn.load(JSON.parse(localStorage.getItem(KP))); } catch { } }
  savePaths(part) { if (this.g.extras?.rides.active || !this.keep || this.g.auto && !this.g.q.has('keep')) return; try { localStorage.setItem(KP, JSON.stringify(this.worn.save(part))); } catch { } }
  peek() { if (!this.keep) return null; try { const o = JSON.parse(localStorage.getItem(KS)); return o && o.v === 1 && Number.isInteger(o.n) && o.n >= 0 && o.n < 5 && (o.n > 0 || o.opened || o.st !== 'order') && !o.over ? o : null; } catch { return null; } }
  save() { if (this.g.extras.rides.active) return this.g.extras.rides.save(); /* 還在開場時不能存：會把上次的進度蓋掉 */ if (!this.on || !this.keep || this.g.state === 'title' || this.g.trip0 || this.sc || this.dl.over || this.g.auto && !this.g.q.has('keep')) return; this.g.extras.records.save(KS, this.dl.save(this.g.hour)); if (document.hidden || (this.sv = (this.sv || 0) + 1) % 6 === 0) this.savePaths(true); }
  name() { const o = this.peek(); return o ? `${tr("第")}${NUM[o.n]}${tr("趟")}` : ''; }
  // ---- 開場與對白 ----
  open() {
    const g = this.g, d = this.dl;
    if (!this.on || d.opened || d.n || d.st !== 'order') return false;
    g.sound.dialogue?.preloadGroup('intro-', 'heard');
    this.village ??= new Village(g);
    g.state = 'scene'; this.sc = { kind: 'opening', t: 0 };
    this.aside?.stop(); this.aside = new IntroAside(g);
    g.blend = null; g.input.pressed.clear(); g.ui.slip(null); g.ui.speak(); g.rig.setFirst(false);
    return true;
  }
  intro(dt) {
    const g = this.g, s = this.sc, far = this.aside;
    if (!far.on) s.t += dt;
    if (!s.skip && far.step(s, dt)) {
      far.camera(dt); g.ui.intro(s.t, g.input.device);
      g.ui.speak(atTime(aside, far.t));
      g.input.pressed.clear();
      return;
    }
    const t = s.t;
    if (far.done) g.fade = smooth(0, .24, t - ASIDE_BACK);
    this.village.camera(t); g.ui.intro(t, g.input.device);
    if (t>=.35 && !s.buckle) { s.buckle=true; g.sound.event({type:'buckle'}); }
    if (t>=9.8 && !s.tight) { s.tight=true; g.sound.event({type:'buckle'}); }
    g.ui.speak(atTime(opening, t));
    g.input.pressed.clear();
    if (t < INTRO && !s.skip) return;
    far.stop(); g.fade = 1;
    g.ui.intro(-1); g.ui.speak(); this.sc = null; this.dl.opened = true;
    if (g.input.device === 'touch') g.input.letGo();
    g.state = 'ride'; this.stand(); this.show(); this.save();
  }
  talk(dt) {
    const g = this.g, d = this.dl, meet = g.jn.city.meet;
    let q;
    if (d.st === 'order') {
      if (!this.lines) g.sound.dialogue?.preloadGroup(`run${d.n+1}-`);
      const a = this.lines ??= { t: 0, said: d.said, words: orderWords(d.n, d.said) };
      q = atTime(a.words, a.t += dt);
      if (!d.n && !d.said && q) g.sound.event({type:'bucket', knock:true});
      const n = a.said + a.words.indexOf(q) + 1;
      if (q?.[1] && n > d.said) { d.said = n; this.save(); }
    } else if (meet) q = atTime(meeting, meet);
    if (this.auntReply>0 && d.st==='ride' && !d.n) {
      this.auntReply-=dt;
      if (this.auntReply>0 && this.auntReply<=2.75) q=[0,tr("阿桂嬸"),tr("聽到啦！慢慢騎啊！")];
    }
    g.ui.speak(q);
  }
  clean() {
    const g = this.g;
    this.aside?.stop();
    this.lakeGuide.reset(); this.heardReply = false; this.auntReply = 0; this.greeted = false; this.lines = null; this.fly?.o?.removeFromParent(); this.fly = null; this.answer = 0;
    g.ui.speak(); g.ui.action(); g.ui.intro(-1); g.rig.root.visible = true;
    if (this.village) { this.village.root.visible = false; this.village.work(0,false); this.village.rain(null,0); }
  }
  // ---- 開始與接續 ----
  enter(o) { this.clean(); const g = this.g, d = this.dl; this.village ??= new Village(g); g.W3.story = this.on = true; this.sc = null; d.fresh(); if (!o || !d.load(o)) d.fresh(); this.lu = d.lush; g.jn.pad = d.n < 4; if (d.j && g.jn.resume({ ...d.j })) { g.jn.gone = d.st === 'leave' || d.st === 'paid'; if (g.jn.gone) this.fly = { t: d.wait, k: d.trip.good, more: d.more }; g.hour = Number.isFinite(o.h) && o.h >= 0 && o.h < 24 ? o.h : d.trip.hour; d.j = null;
      if (g.jn.city.returning) { g.jn.city.missed = true; g.jn.on('missed'); }
      if (d.n===4 && (g.jn.city.received || g.jn.city.meet>=RELEASE)) d.p.load=null;
    } else { if (d.st !== 'order') d.setup(); this.stand(); } g.extras.enter(o); this.near(); this.sync(true); g.cam.snap(); g.phys.ev.length = 0; this.show(); }
  leave() { this.clean(); this.on = false; this.sc = null; this.wx.rain = this.wx.dim = U.uRn.value = 0; this.world.uR.value = 0; this.g.sound.rain = 0; this.g.jn.pad = false; this.g.jn.setRoute('A'); this.dl.p.load = null; this.dl.p.upgrades = 0; this.g.ui.slip(null); this.flush(); this.sync(true); }
  stand() { this.lakeGuide.reset(); this.heardReply = false; this.auntReply = 0; this.greeted = false; this.lines = null; const g = this.g, d = this.dl; g.jn.pad = d.n < 4; g.jn.start(); g.W3.zone = 'ground'; g.hour = d.trip.hour; g.look = null; g.cam.mode = 'chase'; g.cam.snap(); g.phys.crank = .9; this.old = 0; }
  // 一趟結束：車轍收進長期紀錄
  flush() { this.worn.end(); this.savePaths(); }
  show() {
    if (this.g.extras.rides.active) return this.g.extras.rides.show();
    const d = this.dl, u = this.g.ui;
    if (d.st !== 'order' || this.g.state !== 'ride') { u.slip(null); return; }
    const t = d.trip, k = d.good;
    u.slip({
      storyTrip: d.n, head: `${tr("第")}${NUM[d.n]}${tr("趟")}`, main: t.order || k.name,
      unit: t.order ? tr("帶空箱到城裡的收貨窗") : d.n===2 ? tr("一大袋・48 公斤") : k.unit,
      note: t.order ? (d.requested ? '' : tr("請騎車下山的那位來。")) + t.note :
        d.more ? [t.note, tr("多載 24 公斤土，騎穩多賺運費")] :
        d.felt ? [t.note, tr("村裡送的羊毛氈，防震")] : t.note,
      rules: t.rules, par: d.n < 4 && t.par,
      requested: d.requested, pick: d.pick, picks: d.picks
    });
  }
  // ---- 每格 ----
  input(o) {
    if (!this.on || this.g.state !== 'ride') return o; const d = this.dl, i = this.g.input; if (d.st === 'paid') {
      const f=this.fly;
      if (f && (d.res?.early || this.echoStop())) {
        const down=o.hop || i.device==='touch' && i.touch.ids.size>0;
        if(!down) f.ready=true;
        f.looking=!!(down && f.ready);
      }
      return { ...o, pedal: 0, brake: .45, steer: o.steer * .4, hop: false, sprint: false };
    } if (d.st !== 'order') return o; this.standT = (this.standT || 0) + 1 / 60; const P = d.picks; if (P.length > 1) { const m = i.take('KeyD') || i.take('ArrowRight') || i.take('PadR') ? 1 : i.take('KeyA') || i.take('ArrowLeft') || i.take('PadL') ? -1 : 0, v = P[clamp(P.indexOf(d.pick) + m, 0, P.length - 1)]; if (v !== d.pick && (!this.g.extras.rides.active || o.pedal <= .3)) this.pick(v); }
    if (o.pedal > .3 && (!this.g.auto || this.standT > 1.15)) { d.go(); return o; } return { ...o, pedal: 0, brake: 1, steer: 0, hop: false, sprint: false, back: false };
  }
  pick(v) { this.dl.setPick(v); this.save(); this.g.sound.event({ type: 'bump' }); this.show(); }
  event(k, a) {
    if (this.g.extras.event(k, a)) return;
    const g = this.g, u = g.ui, s = g.sound;
    if (k === 'go') {
      if (!this.dl.n) s.dialogue?.preloadGroup('heard');
      if (this.dl.n < 4) s.dialogue?.preloadGroup('home-');
      else s.dialogue?.preloadGroup('south-', 'call');
      u.speak(); u.slip(null); this.standT = 0; this.save();
      if (this.dl.n === 0 && !this.g.extras.rides.active) {
        u.pedal();
      }
    }
    if(k==='cargoBell'){
      s.event({type:'cargoBell'});
      if(a===1)u.tip('cargoBell',tr("車鈴晃響了，入彎前先收腳"),tr("車鈴晃響了，入彎前先收腳"),3);
    }
    if(k==='carve' && a===1 && !u.info?.msg)u.say(tr("流暢過彎"),1.65,tr("出彎借力，順勢加速"));
    if(k==='gust') u.say(a>0?tr("風從左邊來"):tr("風從右邊來"),3.6,tr("順著雲鰭獸的尾流滑行"));
    if(k==='footstep'){
      if(g.watcher.hill)hearLake(g.life.sheep,g.phys,g.watcher.hill,g.time);
      s.event({type:'watcherSteps',near:false});
      u.say(tr("巨像踏步了"),3,tr("放慢、煞車或跳過震波"),true);
    }
    if(k==='stepClean')u.say(tr("穩穩越過震波"),2);
    if(k==='tide')u.say(tr("重力流"),3.6,tr("跟著亮紋騎，連續乘流會加速"));
    if (k === 'hurt') { if (a > .02) s.event({ type: this.dl.trip.good === 'glass' ? 'clink' : 'jolt', k: a }); }
    if (k === 'near') { /* 還沒傷到，但差不多了：貨在架上跳一下 */ s.event({ type: 'rattle', k: a, glass: this.dl.trip.good === 'glass' }); if (a > .7) g.input.rumble(.2 * a, 60); }
    if (k === 'strain') { /* 前輪快滑了：綁帶吱一聲，貨往外扯 */ s.event({ type: 'strain', k: a, glass: this.dl.trip.good === 'glass' }); g.input.rumble(.18 + .3 * a, 90); }
    if (k === 'drop') { g.jn.gone = true; this.fly?.o?.removeFromParent(); this.fly = { t: 0, k: this.dl.trip.good, more: this.dl.more }; s.event({ type: 'jolt', k: .1 }); u.action(); this.save(); }
    if (k === 'line') { u.action(); if (this.echoStop()) { this.cool=0; u.say(echoHint(g.input.device),3.6); } s.event({ type: 'beacon' }); this.save(); }
    if (k === 'paid') this.scene(a);
  }
  update(dt, ev) {
    const g = this.g, p = g.phys, d = this.dl; this.cool = Math.max(0, this.cool - dt); if (g.W3.zone === 'ground' && g.state !== 'title' && !p.crash && p.onR && p.speed > .8) this.worn.add(p.x, p.z);
    if (this.on && g.state === 'ride') {
      const before = d.unsteady;
      d.update(dt, ev);
      if (before < 1 && d.unsteady >= 1) {
        const hint = tr("土袋晃得厲害，入彎前先減速，保住多載的獎勵");
        g.ui.tip('extraSway',hint,hint,4);
      }
      this.talk(dt);
    }
    /* 路太顛：到受傷門檻的六成就開始響，越接近越密。過了才會傷 */
    if (this.on && d.st === 'ride' && g.state === 'ride' && d.rat > .6 && (this.rt = (this.rt || 0) - dt) < 0) { this.rt = lerp(.42, .10, sat((d.rat - .6) / .6)); g.sound.event({ type: 'rattle', k: sat(d.rat - .3), glass: d.trip.good === 'glass' }); }
    /* 第二趟起，快到近路的入口時提一次：鈴聲照得出來 */ if (this.on && d.n > 0 && d.st === 'ride' && g.jn.st === 'down' && this.ct?.some(i => g.jn.i > i - 14 && g.jn.i < i - 3)) g.ui.tip('near', tr("按 E 響鈴，找找附近的捷徑"), tr("按鈴找找附近的捷徑"), 4, tr("按 X 響鈴，找找附近的捷徑"));
    if (this.on && !this.sc) this.shower(dt);
    /* 第一次騎上自己以前的線，提一次 */ if (this.on && d.n > 0 && d.st === 'ride' && g.jn.st === 'down' && !p.crash) { this.wt = (p.cv?.worn || 0) > .25 && p.speed > 4 ? (this.wt || 0) + dt : 0; if (this.wt > 1.2) g.ui.tip('worn', tr("沿著舊車轍騎，貨比較穩。"), tr("沿著舊車轍騎，貨比較穩。"), 4); }
    if (this.on && g.state === 'ride') g.extras.ride(dt, ev);
    this.sync(false, dt);
  }
  // 途中的陣雨：騎到半路下起來，再騎一段就停
  shower(dt) { const g = this.g, w = this.dl.trip.wx.shower, j = g.jn, u = j.i / j.T.length, want = w && j.st === 'down' ? smooth(w[0], w[0] + .05, u) * (1 - smooth(w[1] - .06, w[1], u)) * w[2] : 0, r = this.wx.rain = Math.abs(want - this.wx.rain) < .002 ? want : damp(this.wx.rain, want, 1.2, dt); this.wx.dim = r * .75; this.world.uR.value = r * .8; g.sound.rain = r * .7; if (r > .02) U.uRn.value = Math.min(1, U.uRn.value + dt * r / 9); }
  sync(now, dt = 0) {
    const g = this.g, d = this.dl, on = this.on, w = this.worn; g.data.tk = on ? g.data.tkOn : 1; /* 結局回望：原本的草徑退到幾乎看不見，山上剩下玩家自己的線 */ U.uTk.value = on && g.look ? .10 : g.data.tk; this.lu = now ? d.lush : damp(this.lu, this.sc?.lush ?? d.lush, 2, dt); const oldRain = eveningRain(d.n-1), extra = this.sc?.kind === 'rain' ? lerp(oldRain, eveningRain(this.sc.res.n), smooth(2, 5.8, this.sc.t)) : oldRain;
    airSigns(g,d,on && !d.job && d.st==='ride' && !this.sc);
    U.uDew.value = on ? extra : 0; U.uLu.value = on ? (this.lu < .42 ? 2.2 : 1) * (this.lu - .42) + extra * .32 : 0; if (!this.sc && U.uRn.value) U.uRn.value = now && !dt ? U.uRn.value : Math.max(0, U.uRn.value - dt / 45); /* 出發時草還是濕的，慢慢才乾 */
    /* 踩出來的路：變了就只送那一小塊到顯示卡，順便重做粗的層級 */ if (w.full) { this.tex.needsUpdate = true; w.full = false; w.box = null; } else if (w.box && (this.upT -= dt) < 0) { this.upT = .12; const b = w.box; w.box = null; g.P.r.copyTextureToTexture(this.src, this.tex, new THREE.Box2(new THREE.Vector2(b[0], b[1]), new THREE.Vector2(b[2] + 1, b[3] + 1)), new THREE.Vector2(b[0], b[1])); }
    if (this.village) this.village.root.visible = on && g.W3.zone === 'ground' && g.state !== 'title' && Math.hypot(g.phys.x - SUMMIT.x, g.phys.z - SUMMIT.z) < 180;
    if (this.village) this.village.work(this.sc?.kind === 'opening' ? this.sc.t + Math.max(0, this.aside.t) : g.time, this.sc?.kind === 'opening', this.sc?.insert);
    this.village?.rain(this.sc,this.world.uR.value);
    // 綁在車上的貨
    const C = this.cargo, held = on && !g.jn.city.received && g.jn.city.meet < RELEASE && (d.st === 'order' || d.st === 'ride'), k = d.trip.good; C.root.visible = on; for (const n in C.M) C.M[n].g.visible = held && (n === k || n === 'more' && !!d.more || n === 'felt' && !!d.felt || n === k + 'S' && d.dmg <= .30 || n === k + 'X' && d.dmg > .30); if (held) { C.M.more.g.position.y = k === 'earth' ? .10 : -.17; C.M.more.g.position.z = k === 'earth' ? 0 : -.139; C.M.bell.g.position.z = d.more ? .082 : 0; C.load.rotation.set(0, d.sh.r * .8, clamp((g.phys.sw || 0) * lerp(.35, 1.5, sat(d.good.m / 48)) - d.sh.r * .35 + (d.str || 0) * d.ties * .16 * Math.sign(g.phys.lean || 0), -.36, .36)); C.M.felt.g.visible = !!d.felt; const y0 = this.ly ??= C.load.position.y, j = g.phys.crash ? 0 : d.ties * sat((d.rat - .45) / .6), T = d.t * 60; /* 快要受傷前，貨先在架上抖；落地時彈一下 */ C.load.position.y = y0 + Math.min(.06, d.ky) + j * .006 * Math.abs(Math.sin(T * .71)); C.load.position.x = d.sh.x + j * .004 * Math.sin(T * .53); C.load.rotation.x = -Math.min(.10, d.ky * 1.8) + j * .012 * Math.sin(T * .47); }
    // 交割台上的貨：退到線外，光把它接走
    const W = this.world, f = this.fly; W.lawn.visible = g.W3.story = on; W.old.visible = true; W.back.visible = on && d.n === 2 && (d.st === 'order' || d.st === 'ride' && g.jn.i < 30); if (f && on) { if (!f.o) { f.o = new THREE.Group(); const m = new THREE.Mesh(C.M[f.k].m.geometry, C.M[f.k].m.material); m.frustumCulled = false; m.position.copy(C.load.position).setX(0).negate(); f.o.add(m); if (f.k === 'glass') { const s = new THREE.Mesh(C.M[d.dmg > .30 ? 'glassX' : 'glassS'].m.geometry, m.material); s.frustumCulled = false; s.position.copy(m.position); f.o.add(s); } if (f.more) { const e = new THREE.Mesh(C.M.more.m.geometry, m.material); e.frustumCulled = false; e.position.copy(m.position).add(new THREE.Vector3(.5, -.17, 0)); f.o.add(e); } W.table.add(f.o); f.o.position.set(0, .68, 0); } if (d.st === 'paid') f.t = d.wait; const u = f.t; W.uRay.value = smooth(0, .7, u) * (1 - smooth(3.0, 4.2, u)); f.o.visible = u < 3.95; f.o.position.y = .68 + smooth(.8, 4.0, u) ** 2 * 34; f.o.rotation.y = 1.2 * smooth(.4, 3.4, u); } else if (f) { f.o?.removeFromParent(); this.fly = null; }
    { const u = f && on ? f.t : -1; this.tips.update(d,held,u,on);
      const echo=f && this.echoStop() && g.state==='ride';
      this.window.update(u>0 ? (echo ? d.n+1 : d.res?.clue||0) : 0,u);
      if (echo) {
        const phrase=f.phrase??=new BellPhrase();
        if (phrase.update(u,dt)) {
          if (d.n===3) g.sound.event({type:'bellFar',cracked:d.res.q===0});
          this.reply(.12);
          if (phrase.next===1) {
            const text=d.n===1
              ? (phrase.automatic ? tr("〔窗邊亮了一盞燈〕") : tr("〔窗燈跟著你的鈴聲閃了〕"))
              : (phrase.automatic ? tr("〔雲上也響了一聲〕") : tr("〔雲上傳來一模一樣的節奏〕"));
            g.ui.say(text,2.6);
          }
        }
        if (phrase.flash>0) this.window.light.z+=phrase.flash*(d.n===1 && d.res.q<.7 ? 2 : 6);
      }
      if(f && d.st==='paid' && (d.res?.early || echo)) {
        f.look=damp(f.look||0,f.looking?1:0,5.6,dt);
        if (u>=1.85 && u<5.75 && !g.auto && g.state==='ride') g.ui.lookUp(f, 5.75-u);
        if(u>=4.8 && !f.rest && d.res.tip){ f.rest=true;g.sound.event({type:'jolt',k:.17});g.input.rumble(.09,44); }
      }
      const down = d.res?.tip ? smooth(2.6,3.6,u)*(1-smooth(4.7,5.9,u)) : 0;
      // 光點在桌面上方換方向。相位從退線那格算，讀檔和玩了半小時的速度相同。
      W.uFlow.value = d.res?.tip ? u-1.85*Math.max(0,u-3.12) : u;
      W.uDrop.value=down; W.uRay.value=Math.max(W.uRay.value,down*.85);
      W.ray.visible = u > 0 && (u < 4.2 || down>0); if (!W.ray.visible) W.uRay.value = 0; W.uPad.value = u < 0 ? .04 : lerp(.55, 1.6, smooth(0, .8, u)) * (1 - .92 * smooth(3, 4.4, u)) + .88 * down; /* 屋前掛幾盞燈，看第二趟的燈罩剩下多少 */ const q = d.log?.[1]?.q ?? 1, n = 2 + Math.round(6 * q); W.lamps.forEach((l, i) => { l.visible = (i * 5) % 8 < n; }); if (W.uAns.value > 0 && dt) W.uAns.value = Math.max(0, W.uAns.value - dt * .24 * Math.max(1, W.uAns.value)); W.ans.visible = W.uAns.value > .001; }
    // 鈴聲沿草面推開
    const B = this.B; if (B && dt) { B.t += dt; U.uBw.value = B.w || 1; U.uBell.value.set(B.x, B.z, Math.min(B.R, B.t * (B.v || 24)), (1 - smooth(B.f || 3.6, B.f ? 3.1 : 6.2, B.t)) * (B.k || 1) * lerp(3.1 / U.uExposure.value, .9, U.uNight.value)); if (B.t > 6.2) { this.B = null; U.uBell.value.w = 0; } }
    if (this.answer > 0 && dt) { this.answer -= dt; if (this.answer <= 0) { g.sound.event({ type: 'bellFar' }); if (!this.heardReply && this.on && d.n===4 && d.st==='ride' && !g.extras.rides.active) {
        this.heardReply=true;
        g.ui.say(tr("〔雲上也響了一聲〕"),2.8,'');
      }
      g.islands.finale = Math.max(g.islands.finale, .55); this.reply(lerp(.30, .065, U.uNight.value)); } }
    W.update(on && f, this.tips.gifts);
  }
  // 島上有人按了那個車鈴：小草地旁一點暖光，光沿著草傳過來
  watch(c,dt) {
    if(this.on && this.dl.n===2 && !this.g.extras.rides.active){
      if(this.dl.st==='ride' && this.g.jn.st==='down')this.lakeGuide.ride(c,dt);
      else this.lakeGuide.reset();
    }
    const f=this.fly;
    if(!this.on || this.dl.st!=='paid' || !f) return;
    const rig=this.g.cam;
    // 跟車鏡頭原本就轉向石桌。沒在拖鏡頭才稍微收窄取景，讓下來的東西避開騎士。
    if(this.dl.res?.tip && rig.mode==='chase'){
      const k=smooth(2.98,4.58,f.t)*smooth(0,.72,rig.idle)*(1-smooth(.04,.45,Math.abs(rig.ox)));
      if(k>0){
        const target=this.world.table.position.clone();target.y+=1.22;
        const q=this.window.aim.setFromRotationMatrix(this.window.frame.lookAt(c.position,target,c.up));
        c.quaternion.slerp(q,k*.82); c.fov=lerp(c.fov,c.aspect<1?41:32,k);
        c.updateProjectionMatrix();c.updateMatrixWorld();
      }
    }
    if(f.look) this.window.look(c,smooth(.01,.987,f.look));
  }
  reply(k) { const A = this.world.lawnAt, near = this.g.W3.zone === 'isle'; this.world.ans.material.uniforms.uA.value.set(A.x, A.y + (near ? 2.4 : 6), A.z); this.world.uAns.value = near ? .25 : lerp(5, 1, U.uNight.value); this.B = near ? { x: A.x, z: A.z, t: 0, R: 90 } : { x: A.x, z: A.z, t: 0, R: 2600, v: 430, w: 26, k }; }
  // 按鈴：停下或慢行時傳得遠，騎快了只照得到眼前
  echoStop() {
    const d=this.dl;
    return this.on && !this.g.extras.rides.active && d.st==='paid' && (d.n===1 || d.n===3);
  }
  ring() { const g = this.g, p = g.phys;
    if (g.state==='ride' && this.echoStop() && this.fly && !p.crash) {
      const phrase=this.fly.phrase??=new BellPhrase();
      if (phrase.tap(this.dl.wait)) {
        g.rig.ring(); g.sound.event({type:'bell'}); g.input.rumble(.16,40);
      }
      return;
    }
    if (g.state !== 'ride' || p.crash || (g.W3.zone === 'city' ? g.jn.city.bell > 4.45 : this.cool > 0)) return;
    if (g.W3.zone === 'city') { const r = g.jn.city; r.ring(); if (r.across) g.ui.turn(); g.sound.event({ type: 'bell',city:r }); g.rig.ring(); g.input.rumble(.2, 50); return; }
    if (g.watcher.near) g.watcher.echo = 1.4;
    if (this.on && !g.extras.rides.active && this.dl.n===0 && this.dl.st==='ride' &&
        g.jn.st==='down' && g.jn.i<g.jn.T.length*.35 && !this.greeted) {
      this.greeted=true;
      this.auntReply=3.35;
    }
    this.cool = 5; if (g.extras.rides.active) g.extras.rides.ring(); const slow = 1 - smooth(2.5, 9, p.speed); this.B = { x: p.x, z: p.z, t: 0, R: lerp(13, 52, slow) }; listenForBell(g.life.sheep,this.B); g.sound.event({ type: 'bell' }); g.rig.ring(); g.input.rumble(.2, 50); if (this.on && this.dl.n === 4 && this.dl.st === 'ride') { this.answer = 3.1; this.B.f = 2.2; } /* 第四趟之後，島會回應 */ }
  // ---- 過場：雨 ----
  scene(res) { const g = this.g; this.flush(); g.state = 'scene'; const d = this.dl, lush = d.harvest; this.sc = { kind: 'rain', words: home({...res,before:res.t<d.trip.par}), t: 0, res, lush: d.lush, to: lush, h0: [18.82, 19.26, 19.46, 21.6][d.n], h1: [19.44, 19.76, 20.3, 23.2][d.n] }; g.input.pressed.clear(); }
  updScene(dt) {
    if (this.sc?.kind === 'opening') return this.intro(dt);
    const g = this.g, c = g.camera, s = this.sc, f = s.t += dt, r = s.res, END = r.n === 3 ? 9.6 : 8.4; g.ui.speak(atTime(s.words, f)); if (f > 1.6 && f < END - .7 && ((s.skip || g.input.pressed.size) && !g.simInput)) s.t = END - .7; g.input.pressed.clear(); g.fade = f < .7 ? 1 - smooth(0, .6, f) : smooth(.8, 1.5, f) * (1 - smooth(END - .7, END, f));
    if (f > .7) { if (!s.in) { s.in = 1; g.phys.reset(SUMMIT.x, SUMMIT.z, SUMMIT.yaw); g.W3.zone = 'ground'; g.rig.root.visible = false; g.ui.receipt({ storyTrip:r.n, head: `${tr("第")}${NUM[r.n]}${tr("趟")}`, main: this.dl.good.name, unit:this.dl.good.unit, state: r.q > .92 ? tr("完好") : r.q > .6 ? tr("有損傷") : r.q > 0 ? tr("破損") : tr("全毀"), late: r.late, t: r.t, q: r.q, early: r.early, tip: r.tip,
        skill:r.skill, fare: fare(r) }); }
      const wet = eveningRain(r.n); /* 雨漸漸停了，看到山上濕草的反光 */ this.wx.rain = smooth(.8, 1.9, f) * (1 - (r.n === 3 ? smooth(3.4, 4.8, f) : smooth(5.0, 6.6, f))); this.wx.dim = this.wx.rain * lerp(.42, 1, wet); this.world.uR.value = g.sound.rain = this.wx.rain * wet; U.uRn.value = smooth(1.2, 3, f) * (1 - .55 * smooth(5.4, 8, f)) * wet; s.lush = lerp(this.dl.lush, s.to, smooth(2.2, 5.6, f)); g.hour = lerp(s.h0, s.h1, smooth(.7, END, f));
      s.insert=!!r.tip && f<3.27;
      if (s.insert) this.village.parcel(r.tip,f);
      else if (r.n===2 && f>=3.27 && g.watcher.hill) this.lakeGuide.evening(c);
      else if (r.n===3 && f>=5.95 || r.n===1 && f>=4.85) this.village.night(3,smooth(4.85,END,f));
      else if (r.n < 3) this.village.night(r.n,smooth(.7,END,f)); else { /* 第四趟夜裡：山頂往下看，島在左邊，鈴聲從那裡回來 */ const p = g.phys, k = smooth(.7, END, f), b = .20 + .06 * k, bk = lerp(30, 24, k), sd = -8, gy = g.data.height(p.x, p.z); c.position.set(p.x - Math.sin(b) * bk + Math.cos(b) * sd, gy + 21, p.z + Math.cos(b) * bk + Math.sin(b) * sd); c.lookAt(c.position.x + Math.sin(b) * 100, c.position.y - 15, c.position.z - Math.cos(b) * 100); c.fov = c.aspect < 1 ? 62 : 48; c.updateProjectionMatrix(); c.updateMatrixWorld(); }
      if (r.n===2 && f>=4.85 && s.words[1][1]===tr("主角")) g.ui.paper.classList.add('reveal');
      if(r.n===0 && f>1.25 && !s.drip){s.drip=true;g.sound.event({type:'bucket'});}
      if (r.n === 3 && f > 4.5 && !s.rang) { /* 島上有人按了那個車鈴：一點暖光，然後聲音沿著整片谷地的草推過來。跟玩家自己按鈴是同一種光 */ s.rang = 1; g.sound.event({ type: 'bellFar', cracked:r.q===0 }); this.reply(.048); } }
    if (f >= END) { g.ui.speak(); this.wx.rain = this.wx.dim = 0; this.world.uR.value = 0; g.sound.rain = 0; g.rig.root.visible = true; this.dl.next(); this.sc = null; this.fly?.o?.removeFromParent(); this.fly = null; g.state = 'ride'; this.stand(); this.near(); this.standT = 0; g.upT = .55; g.ui.slip(null); this.show(); this.sync(true); this.save(); }
  }
  // 天氣：每趟不同，雨天雲厚
  weather(wx) { wx.dim = 0; if (!this.on) return; const t = this.dl.trip.wx, r = this.wx.rain; wx.dim = this.wx.dim || 0; wx.cloud = clamp(wx.cloud + (t.cloud || 0) + .60 * r, 0, .97) + .22 * wx.dim; wx.haze += (t.haze || 0) + 2.2e-5 * r; wx.mist += (t.mist || 0) + .003 * r; }
  hourAt(j) { const d = this.dl, t = d.trip; if (j.st === 'down' || j.st === 'pad') return t.hour + t.span * j.i / j.T.length; return null; }
  // ---- 結局 ----
  ending(dt) { const g = this.g, L = g.look, f = L.t;
    const script=L.letter??=cliff(this.dl.log,this.worn.rides);
    const line=atTime(script,f);
    if (line && L.lastLine!==line) {
      L.lastLine=line;
      g.ui.line(line[1],line[2]);
    }
    if (f>=11 && !L.s1) { L.s1=1;this.flush(); }
    if (f > 20.5) { /* 最後一格：主角按下車鈴 */ const p = g.phys, c = g.camera, R = g.rig, k = smooth(20.5, 30, f); /* 從騎士胸前往前看：拇指、車鈴，後面是山和那條線。機位跟著鈴算，停車的角度不同也對得上 */ R.root.updateMatrixWorld(true); const B = R.fork.localToWorld(R.bellAt.clone()).add(new THREE.Vector3(0, .03, 0)), q = R.root.localToWorld(new THREE.Vector3(-.19, .772 - .007 * k, lerp(-.048, -.078, k))), d = B.sub(q), y = Math.atan2(d.x, -d.z), e = Math.atan2(d.y, Math.hypot(d.x, d.z)) + .27; R.thumb.reach = f > 22.1 && f < 24.4 ? 1 : 0; c.position.copy(q); c.up.set(0, 1, 0); c.lookAt(q.x + Math.sin(y) * Math.cos(e), q.y + Math.sin(e), q.z - Math.cos(y) * Math.cos(e)); c.fov = c.aspect < 1 ? 66 : 56; c.updateProjectionMatrix(); c.updateMatrixWorld(); g.fade = f < 21 ? smooth(20.5, 21, f) : 1 - smooth(28.5, 30, f); if (f > 23.2 && !L.s2) { L.s2 = 1; g.rig.ring(); g.sound.event({ type: 'bell' }); this.B = { x: p.x, z: p.z, t: 0, R: 60, k: .55 }; } if (f > 24.9 && !L.s3) { L.s3 = 1; g.sound.event({ type: 'bellFar' });
        g.ui.say(tr("〔山下傳來一聲回鈴〕"),2);
        g.sound.event({ type: 'watcherCall' });
        if (!g.cam.reduced) g.input.rumble(.65, 680);
      }
      if (f>=25.1 && !L.callCaption) {
        L.callCaption=true;
        g.ui.line(tr("湖心傳來一聲長鳴。腳下的城，動了。"), 3.6);
      }
      if (f > 25 && f < 26.4 && !g.cam.reduced) {
        const shake = Math.sin((f-25)*Math.PI/1.4);
        c.position.y += .009 * Math.sin((f-25)*4.49) * shake;
        c.rotateZ(.012 * Math.sin((f-25)*4.49) * shake);
        c.updateMatrixWorld();
      }
      if (f > 30 && !L.card) { L.card = 1; g.ui.line(tr("第一章　回聲驛　完"), 4.6, true);
        this.dl.over = true;
        const saved=this.g.extras.records.finish();
        // 通關記號和接續點至少保留一份。這次仍可透過 history 進第二章。
        if (saved && this.keep) {
          try { localStorage.removeItem(KS); } catch { }
          // 若剛才只存得下通關記號，釋出接續點空間後再補寫末張收據。
          if (g.extras.records.unsaved) g.extras.records.write();
        }
      }
      if (f > 31.74 && !L.pawl) { L.pawl = true; g.sound.event({ type: 'freewheel' }); }
      if (f > 35.4) {
        if (!g.manual && !g.auto) {
          if (this.done) return true;
          this.done = true;
          // 即使瀏覽器禁止寫入送貨簿，這次通關仍能接著玩。
          history.pushState({ fromMeadow: true }, '', './chapter2.html');
          location.reload();
          return true;
        }
        this.done = true; this.leave(); g.look = null; g.setMode('roam'); g.reset(5.3); g.setMode('story', true); g.state = 'title'; g.ui.slip(null); g.fade = 1; } return true; }
    if (f > 20) g.fade = 1 - smooth(20, 20.5, f); return false; }
}
