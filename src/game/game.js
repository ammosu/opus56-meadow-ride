import { tr } from '../locale.js';
import { Extras } from './extras/index.js';
import { cueOf } from './music.js';
import { TrailGuide } from './trail-guide.js';
import { LakeBoundary } from './lake-boundary.js';
import { firstDeliveryTips } from './first-delivery.js';
import { LakeWatcher } from '../world/lake-watcher.js';
import * as THREE from 'three';
import { roomView } from './city-camera.js';
import { CityWorld } from '../world/city-world.js';
import { Clouds } from '../render/clouds.js'; import { Pipeline, QUALITY } from '../render/pipeline.js'; import { U } from '../render/glsl.js'; import { loadTerrain } from '../world/terrain-data.js'; import { Terrain } from '../world/terrain.js'; import { Grass } from '../world/grass.js'; import { Islands } from '../world/islands.js'; import { Props } from '../world/props.js'; import { FX } from '../world/fx.js'; import { Life } from '../world/life.js'; import { START, SUMMIT, DOCK, PLACES, TRIALS, TRAIL_SECS, placeEntry } from '../world/layout.js'; import { SkyWorld, WELL } from '../world/skyway.js'; import { SkyProps } from '../world/skyprops.js'; import { Journey } from './journey.js'; import { Story } from './story.js';
import { BikePhysics, DT } from '../bike/physics.js'; import { Rig } from '../bike/model.js'; import { ghostMode, ghostPrepass } from '../bike/mesh.js'; import { CameraRig } from './camera.js'; import { Input } from './input.js'; import { UI, fmt } from './ui.js'; import { Sound } from './audio.js'; import { VIEWS, runView } from './views.js'; import { clamp, damp, lerp, sat, smooth } from '../core/noise.js';
// 自動畫質的階梯：每一階都比上一階省，[畫質, 解析度倍率]
const LADDER = [['high', 1], ['high', .86], ['mid', 1], ['mid', .86], ['low', 1], ['low', .85], ['low', .72]];
const V = (x, y, z) => new THREE.Vector3(x, y, z), NEUTRAL = { pedal: 0, brake: 0, rear: 0, steer: 0, sprint: false, hop: false, pitch: 0 };
const CHANGES = [tr("窗燈一排排亮起"), tr("巨環開始轉動"), tr("龍骨的燈帶點亮"), tr("水閘打開，瀑布加寬"), tr("副島的環一起動了"), tr("核心恢復呼吸"), tr("艇群離港巡航")];
const DAY = [5.3, 6.2, 7.4, 9.2, 12, 15.4, 17.7, 18.7]; // 亮了幾道光時，天色至少走到幾點
import {trialRecord} from './trial-record.js';
export class Game {
  prepareRide() {
    const { r, main, black } = this.P, warm = new THREE.Scene();
    this.watcher.prepare();
    const items = [this.fx.debris.pts, this.story.world.panel, this.story.window.o, ...this.watcher.group.children];
    if (main.samples) items.push(this.props.lakeSurface, this.props.twigSample, this.life.reeds[0]?.m, this.life.fl, ...this.life.em);
    const seen = new Set();
    for (const item of items) {
      if (!item || seen.has(item.material)) continue;
      seen.add(item.material);
      const mesh = item.isInstancedMesh ? new THREE.InstancedMesh(item.geometry, item.material, 1) : item.clone(false);
      mesh.visible = true;
      mesh.frustumCulled = false;
      warm.add(mesh);
    }
    if (!main.samples) return r.compile(warm, this.camera, this.scene);
    // 多重取樣的第一次實際繪製仍會停頓。用同樣的取樣數畫一個像素，保留標題畫面。
    const previous = r.getRenderTarget(), target = black.clone();
    target.depthBuffer = true;
    target.samples = main.samples;
    try {
      r.setRenderTarget(target);
      r.render(warm, this.camera);
    } finally {
      r.setRenderTarget(previous);
      target.dispose();
      for (const m of warm.children) if (m.isInstancedMesh) m.dispose();
    }
  }
  async init() {
    // 和地形、音效一起載入。若紙單逾時，這次遊戲沿用後備字型，避免騎到一半換字。
    const paper = document.fonts?.load('16px "Ride Paper"', tr("回聲驛")).catch(() => null);
    this.sound = new Sound(); const sounds = this.sound.prep();
    const q = this.q = new URLSearchParams(location.search), cv = document.getElementById('view'); this.manual = q.has('manual') || q.has('view'); const P = this.P = new Pipeline(cv); this.data = await loadTerrain(); const d = this.data; this.W3 = new SkyWorld(d); /* 要比樹石早：島上的樹石由它加進清單 */ P.post.push(this.clouds = new Clouds(P)); this.scene = new THREE.Scene(); this.camera = new THREE.PerspectiveCamera(58, 1, .05, 60000);
    this.watcher = new LakeWatcher(d.lake, this.scene);
    this.lakeBoundary = new LakeBoundary(d);
    this.trailGuide = new TrailGuide();
    this.terrain = new Terrain(P.r, d); this.grass = new Grass(P.r, d); this.islands = new Islands(); this.props = new Props(d, P, false, this.watcher.uniforms); this.fx = new FX(d); this.life = new Life(d, P); this.clouds.after = this.fx.beamScene; this.clouds.afterU = this.fx.beamU; this.rig = new Rig(); this.jn = null; this.scene.add(this.terrain.group, this.grass.group, this.islands.group, this.props.group, this.fx.group, this.life.group, this.rig.root, P.sky.mesh);
    this.sky3 = new SkyProps(this.W3, P, this.fx); this.phys = new BikePhysics(this.W3); this.jn = new Journey(this.W3, this.phys, (k, a) => this.onJourney(k, a)); this.story = new Story(this); this.city = new CityWorld(this);
    this.shadowCopies = this.rig.meshes.filter(m => m.material.shadowMat && !m.isInstancedMesh && m !== this.rig.body.fp).map(m => { const s = new THREE.Mesh(m.geometry, m.material.shadowMat); s.matrixAutoUpdate = false; s.frustumCulled = false; P.shScene.add(s); return [m, s]; }); /* 車手的影子只送到用得到的那幾層 */ P.casters.push({ visible: true, onShadow: i => { const d = this.camera.position.distanceTo(this.rig.root.position), on = this.rig.root.visible && i <= (d < 22 ? 1 : d < 100 ? 2 : 3); for (const [m, s] of this.shadowCopies) s.visible = on && m.visible && m.parent.visible && (!m.parent.parent || m.parent.parent.visible) && (!m.parent.parent?.parent || m.parent.parent.parent.visible); } });
    this.scene.add(this.sky3.group); this.input = new Input(cv,this.phys); this.cam = new CameraRig(this.camera, this.W3); this.time = 0; this.acc = 0; this.state = 'title'; this.mode = ['view', 'place', 'stage'].some(k => q.has(k)) || q.get('mode') && !['journey', 'story'].includes(q.get('mode')) ? 'roam' : 'journey'; const story = this.mode === 'journey' && q.get('mode') !== 'journey'; this.hourSel = 'auto'; this.qSel = 'auto'; this.hour = 5.3; this.stage = 0; this.dotT = 0; this.wx = { cloud: .37, mist: 0, haze: 2.6e-5 }; this.fx.onFlush = () => this.sound.event({ type: 'flush' }); this.life.onWings = q => { const p = this.phys, d = Math.hypot(q.x - p.x, q.z - p.z); this.sound.event({ type: 'wings', k: 1 / (1 + d / 14), pan: clamp(((q.x - p.x) * Math.cos(p.yaw) + (q.z - p.z) * Math.sin(p.yaw)) / (d + 3), -.9, .9) }); }; this.trial = null; this.fade = 1; this.finT = 0; this.ft = []; this.ui = new UI(this); this.input.gesture = () => { if (!this.manual) this.sound.start(); }; document.addEventListener('visibilitychange', () => { this.sound.sleep(document.hidden); if (document.hidden) { this.input.letGo(); this.save(); this.saveTrip(); } }); /* 手機切走再回來可能丟掉繪圖環境：進度已存，重新載入最可靠 */ cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.save(); this.saveTrip(); this.lost = true; }); cv.addEventListener('webglcontextrestored', () => location.reload()); if (this.manual) document.body.classList.add('still');
    this.extras = new Extras(this);
    this.setQuality(this.manual ? q.get('q') || 'auto' : this.loadOpt(q.get('q'))); this.reset(+(q.get('h') || 5.3)); addEventListener('resize', () => this.resize()); this.resize();
    const G = window.__game = { three: THREE.REVISION, game: this, views: Object.keys(VIEWS), view: (n, o) => runView(this, n, o), step: (s = 1 / 60) => this.stepBy(s), quiet: true }; if (!this.manual && this.mode === 'roam' && !['place', 'stage', 'autoplay'].some(k => q.has(k))) this.load(); if (q.get('place')) this.goto(q.get('place')); if (q.get('cam')) this.setCam(q.get('cam')); if (q.get('stage')) this.setStage(+q.get('stage'), true); if (q.get('mode') && !['story', this.mode].includes(q.get('mode'))) this.setMode(q.get('mode')); if (story) { this.trip0 = this.story.peek(); this.story.enter(q.has('keep') && q.has('autoplay') ? this.trip0 : null); if (q.has('autoplay') && q.has('keep')) this.trip0 = null; } if (!this.manual && !q.has('autoplay') && this.mode === 'journey' && !story) this.trip = this.loadTrip(); this.flow = q.has('flow');
    // 存在島上或城內，按「接續」後就得看得到。只有這些進度在載入時先準備城。
    const saves = [this.trip0?.j || this.story.peek()?.j, this.trip || !this.manual && this.loadTrip()];
    if (saves.some(o => o && (o.st === 'isle' || o.st === 'city' || o.st === 'cross' && o.s > this.W3.len - 700)))
      await this.city.preload();
    if (!(await Promise.race([paper, new Promise(resolve => setTimeout(resolve, 1500))]))?.length)
      document.documentElement.classList.add('paper-fallback');
    /* 測試用：手動推進時也讓時刻流動 */ if (q.has('autoplay')) { this.auto = true; this.begin(); } if (q.get('view')) runView(this, q.get('view')); else { const warm = !this.manual && !this.ghost && TRIALS.some(t => this.bestOf(t.id)?.rec); if (warm) this.makeGhost(); /* 有紀錄的人遲早會叫出幽靈車：躲在載入畫面後面先做好、畫一次，計時開始才不會頓 */ this.update(1 / 60); this.draw(1 / 60); if (warm) this.ghost.root.visible = false; }
    // 起騎時才編譯這幾個材質會卡住。借用原本的材質，不移動場景內的物件。
    if (!this.manual) this.prepareRide();
    await Promise.all([sounds, this.city.surface()]);
    G.ready = true; let last = performance.now(); const loop = now => { requestAnimationFrame(loop); if (this.manual) { last = now; return; } const dt = Math.min(.1, Math.max(0, (now - last) / 1000)); last = Math.max(last, now); /* 第一格的時間戳可能早於初始化完成 */ if (document.hidden || this.lost) return; this.update(dt); this.draw(dt); this.adapt(dt); }; requestAnimationFrame(loop);
  }
  resize() { const s = this.forceSize, w = s ? s[0] : innerWidth, h = s ? s[1] : innerHeight, r = s ? 1 : Math.min(devicePixelRatio || 1, 2) * this.P.q.scale * (this.dyn || 1); this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); this.P.setSize(w * r, h * r); }
  setQuality(v) { this.qSel = v; const m = v === 'auto' ? (matchMedia('(pointer:coarse)').matches ? 'low' : 'high') : v; this.lv = LADDER.findIndex(l => l[0] === m); this.top = v === 'auto' && m === 'low' ? 2 : 0; this.need = 13; this.good = this.hold = 0; this.ft = []; this.applyQ(m); }
  applyQ(m, dyn = 1) { this.qNow = m; const Q = this.P.q = QUALITY[m] || QUALITY.high; this.grass.k = Q.grass; if (this.P.shN !== Q.shadow) this.P.makeShadow(Q.shadow); this.dyn = dyn; if (window.__game) this.resize(); }
  // 自動畫質：每 90 格看一次第 67 百分位的影格時間。撐不住就往下一階；穩定一陣子才試著往上，試失敗下次要等更久
  adapt(dt) {
    if (this.qSel !== 'auto' || this.state === 'photo' || this.ui.menuOn) return; const F = this.ft; F.push(dt); if (F.length < 90) return; const s = F.sort((a, b) => a - b), a = s[60], b = s[80]; this.ft = [];
    if (this.hold > 0) { this.hold--; return; } /* 剛換階那一輪含重建與編譯，不算 */ const go = n => { this.lv = clamp(n, this.top, LADDER.length - 1); const [q, k] = LADDER[this.lv]; if (q !== this.qNow) this.applyQ(q, k); else { this.dyn = k; this.resize(); } this.hold = 1; this.good = 0; };
    if (a > 1 / 48) { if (this.lv >= LADDER.length - 1) return; if (this.tried === this.lv) this.need = Math.min(this.need * 3, 240); this.tried = -1; go(this.lv + (a > 1 / 22 ? 2 : 1)); }
    else if (a < 1 / 56 && b < 1 / 45) { if (++this.good < this.need || this.lv <= this.top) { if (this.good > 12 && this.tried === this.lv) this.tried = -1; return; } go(this.lv - 1); this.tried = this.lv; }
    else this.good = 0;
  }
  reset(hour = 5.3) { if (!this.manual) this.islands.wx = this.islands.wz = undefined; this.W3.zone = 'ground'; this.W3.open = this.W3.ramp = 0; this.phys.gv = null; if (this.mode === 'journey') this.jn.start(); else this.phys.reset(START.x, START.z, START.yaw); this.fx.only = this.mode === 'journey' ? '-' : null; this.look = null; this.cam.snap(); this.cam.mode = 'chase'; this.hour = hour; this.setStage(0, true); this.finT = 0; this.islands.finale = this.fx.finale = 0; this.trial = null; this.phys.ev.length = 0; this.phys.crank = .9; }
  // 漫遊進度：亮了哪幾道光、幾點鐘。回來時從稜線出發，天上的島停在上次的樣子
  // 畫質、聲音、配樂記在瀏覽器裡，下次開還是一樣
  cue() { return cueOf(this); }
  saveOpt() { if (this.manual || this.auto) return; try { localStorage.setItem('ride.opt', JSON.stringify({ q: this.qSel, s: this.sound.on, m: this.sound.music })); } catch { } }
  loadOpt(q) { try { const o = JSON.parse(localStorage.getItem('ride.opt')) || {}; if (typeof o.s === 'boolean') this.sound.on = o.s; if (typeof o.m === 'boolean') this.sound.music = o.m; return q || (['auto', 'high', 'mid', 'low'].includes(o.q) ? o.q : 'auto'); } catch { return q || 'auto'; } }
  save() { if (this.manual || this.auto || !this.input || this.extras?.rides.active) return; try { const d = this.fx.beacons.filter(b => b.done).map(b => b.P.id); d.length && d.length < PLACES.length ? localStorage.setItem('ride.roam', JSON.stringify({ d, h: +this.hour.toFixed(2) })) : localStorage.removeItem('ride.roam'); } catch { } }
  load() { let s; try { s = JSON.parse(localStorage.getItem('ride.roam')); } catch { } if (!Array.isArray(s?.d)) return; let n = 0; for (const b of this.fx.beacons) if (s.d.includes(b.P.id)) { b.done = true; b.k = 1; n++; } this.stage = n; this.islands.anim.fill(0).fill(1, 0, n); if (Number.isFinite(s.h) && s.h >= 0 && s.h < 24) this.hour = s.h; }
  restart() { this.finaleDone = false; if (this.story.on) { this.reset(6.1); try { localStorage.removeItem('ride.story'); } catch { } this.state = 'ride'; this.story.enter(null); this.story.open(); return; } if (this.mode !== 'journey') this.setMode('roam'); this.reset(this.mode === 'journey' ? 6.2 : this.hour); this.save(); if (this.mode === 'journey' && !this.manual) try { localStorage.removeItem('ride.trip'); } catch { } this.state = 'ride'; }
  begin() { if (this.state !== 'title') return; if (this.trip0) return this.resumeTrip(); /* 送貨有進度就接著送；要重來從選單 */ this.state = 'ride'; if (this.story.open()) return; if (this.story.on) this.story.show(); this.cam.snap(); this.blend = { p: this.camera.position.clone(), q: this.camera.quaternion.clone(), r: new THREE.Quaternion(), f: this.camera.fov, t: 0 }; if (this.auto) this.blend = null; else this.ui.pedal(); this.dotT = 6; this.guideAt = this.time + 7; }
  // 主線進度：每 5 秒、切到背景、開選單時存一次；走完或從頭開始就清掉
  saveTrip() { if (this.story?.on) return this.story.save(); if (this.manual || this.auto || this.mode !== 'journey' || this.state === 'title') return; const j = this.jn; try { if (j.done) localStorage.removeItem('ride.trip'); else if (j.t > 0) localStorage.setItem('ride.trip', JSON.stringify({ ...j.save(), h: +this.hour.toFixed(2) })); } catch { } }
  loadTrip() { try { const o = JSON.parse(localStorage.getItem('ride.trip')); return o && ['down', 'dock', 'launch', 'cross', 'isle', 'city'].includes(o.st) && Number.isFinite(o.t) && o.t > 0 && Number.isFinite(o.i) ? o : null; } catch { return null; } }
  tripName() { const o = this.trip, T = this.data.world.trail; return `${o.st === 'down' ? TRAIL_SECS[T[clamp(o.i | 0, 0, T.length - 1)][4]].name : { dock: tr("繫泊台"), launch: tr("繫泊台"), cross: tr("重力流通道"), isle: tr("錨島"), city: tr("城裡") }[o.st]}，${Math.floor(o.t / 60)}${tr(" 分 ")}${Math.floor(o.t % 60)}${tr(" 秒")}`; }
  resumeTrip() { if (this.trip0) { const s = this.trip0; this.trip0 = null; this.state = 'ride'; this.story.enter(s); this.upT = .55; this.sound.start?.(); return; } const o = this.trip; this.trip = null; if (!o) return; if (this.mode !== 'journey') this.setMode('journey', true); if (!this.jn.resume(o)) this.jn.start(); else if (Number.isFinite(o.h) && o.h >= 0 && o.h < 24) this.hour = o.h; this.state = 'ride'; this.phys.ev.length = 0; this.cam.snap(); this.upT = .55; this.sound.start?.(); }
  // 回到最近的路上：R、手把 B、選單
  back(road) {
    if (this.story.on && this.story.dl.st === 'order') return;
    // 問了路或車頭轉反時，按 R 也把環繞鏡頭轉回車後。正常繞著看不改角度。
    if (this.W3.zone === 'city' && !this.jn.city.locked && (this.jn.city.across || this.jn.city.bell)) {
      this.cam.ox = 0; this.cam.oy = .1; this.cam.snap();
    }
    this.jn.respawn(road);
    this.ui.roadTip = this.jn.st === 'down' && this.input.device !== 'touch' ? this.jn.last : null;
  }
  setStage(n, instant) { this.stage = n; this.fx.beacons.forEach((b, i) => { if (instant) { b.done = i < n; b.k = b.done ? 1 : 0; } }); if (instant) this.islands.anim.fill(0).fill(1, 0, n); }
  setHour(v) { this.hourSel = v; if (v !== 'auto') this.hourT = v; }
  setCam(m) { this.cam.mode = m; this.cam.first = true; this.rig.setFirst(m === 'first'); }
  goto(id) { const p = PLACES.find(p => p.id === id); if (p) { const {x,z,yaw}=placeEntry(p); this.phys.reset(x,z,yaw); this.cam.snap(); this.state = 'ride'; } }
  changeStart({x,z,yaw,name}) {
    if(this.mode!=='roam'||this.trial||this.story.on||this.state!=='ride')return;
    this.toggleMenu(false);
    this.guideAt=0;
    this.blend=this.look=this.pul=null;
    this.phys.reset(x,z,yaw);
    this.phys.ev.length=0;
    this.cam.snap();
    this.ui.info.reset();
    this.ui.say(name,2.6);
  }
  toggleMenu(on = !this.ui.menuOn) { if (this.state === 'title' || this.state === 'scene' || this.state === 'finale' || this.state === 'look') return; this.saveTrip(); this.extras.menu(on); }
  togglePhoto() { const i = this.input; if (this.state === 'photo') { this.state = 'ride'; this.extras.controls.photo(false); this.shot = null; this.fx.hideBeams = this.hb0; this.cam.leavePhoto(); this.ui.setPhoto(false); } else if (this.state === 'ride') { this.state = 'photo'; this.extras.controls.photo(true); i.pressed.clear(); this.hb0 = this.fx.hideBeams; this.shot = { x: .5, y: .5, lv: 0, beams: true }; this.cam.enterPhoto(); this.ui.setPhoto(true); } }
  // 相片模式的開關：景深（關、弱、中、強）、構圖線、光柱
  photoSet(k) { const s = this.shot; if (!s) return; if (k === 'dof') s.lv = (s.lv + 1) % 4; if (k === 'grid') s.grid = !s.grid; if (k === 'beams') { s.beams = !s.beams; this.fx.beams.forEach(b => { b.m.material.visible = s.beams; }); } this.ui.syncPhoto(s); }
  savePhoto() { this.draw(0); this.P.r.domElement.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `${tr("草原騎行_")}${Date.now()}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, 'image/png'); }
  // ---- 計時 ----
  bestOf(id) { return trialRecord('ride.' + id); }
  makeGhost() { if (this.ghost) return; ghostMode(true); this.ghost = new Rig(); ghostMode(false); ghostPrepass(this.ghost.root); this.scene.add(this.ghost.root); this.gp = new BikePhysics(this.data); }
  // ---- 主線 ----
  onJourney(k, a) { const s = this.sound, u = this.ui; if (!u || this.state === 'title') return; const SO = this.story.on; if (k === 'charge') { s.event({ type: 'charge', k: a }); this.cam.shake = Math.max(this.cam.shake, .35); } if (k === 'hoop') { s.event({ type: 'hoop', k: a }); this.cam.passHoop(); this.input.rumble?.(.35, 120); } if (k === 'dock') u.say(tr("繫泊台"), 5, this.story.on ? tr("今天不用卸貨。順著燈，繞石環加速。") : tr("沿著石環加速繞圈，為跳板充能")); if (k === 'open') { s.event({ type: 'beacon' }); s.event({ type: 'gate' }); this.cam.shake = 1.2; this.ring(this.phys.x, this.phys.z); u.say(tr("重力流啟動"), 5, device => tr("石環東側的跳板升起了，") + ({ touch: tr("加速衝上去"), pad: tr("按住 RB 衝上去") }[device] || tr("按住 Shift 衝上去"))); } if (k === 'cross') { s.event({ type: 'beacon' }); u.tip('way', tr("光帶裡沒有上坡，放心往前騎"), tr("光帶裡沒有上坡，放心往前騎"), 4); } if (k === 'isle') { s.event({ type: 'go' }); if (!SO) u.say(tr("錨島"), 4, tr("沿著草徑繞到南邊的崖頂")); else { this.story.flush(); u.say(tr("浮游城"), 5, tr("雲海上的城市")); u.tip('isle', tr("沿草徑騎進井邊的門"), tr("沿草徑騎進井邊的門"), 4); } } if (k === 'up' && a > 6) { /* 遠距離才切鏡頭，移動當格就要暗下來 */ this.cam.snap(); this.upT = .55; this.fade = .2; } if (k === 'caught' || k === 'catch') { if (k === 'caught') this.cam.snap(); } if (k === 'city') { this.cam.sideT = 0; u.tip('city', tr("按 E，窗燈會幫你帶路"), tr("按鈴，窗燈會幫你帶路"), 4, tr("按 X，窗燈會幫你帶路")); }
    if (k === 'tap') s.event({ type: 'doorbell',city:this.jn.city });
    if (k === 'missed') u.say(tr("還沒交貨"), 5, tr("沿草徑折返，騎進井邊的門"));
    // 升降台和島面相連，讓取景和平移沿用追尾鏡頭的緩動。
    if (k === 'exit') u.tip('exit', tr("沿著草徑去南邊的崖頂"), tr("沿著草徑去南邊的崖頂"), 4);
    if (k === 'end') this.look = { t: 0, h: this.hour }; }
  // 島緣回望：鏡頭繞到車手身後，看剛騎下來的整座山
  updLook(dt) {
    // 鏡頭往後往上升，越過島緣的承環，整座山才會露出來。
    const f = this.look.t += dt, p = this.phys, c = this.camera, j = this.jn, a = Math.atan2(SUMMIT.x + 60 - p.x, -(SUMMIT.z - 330 - p.z)), k = smooth(0, 9, f);
    // 窄畫面收小側移，後退一點留住車輪，讓山路和騎士同時入鏡。
    const narrow = smooth(1.35, .6, c.aspect);
    const D = lerp(3.6 + 1.5 * narrow, 21, k), side = -lerp(1.2 - 1.04 * narrow, 5.5 - 3.8 * narrow, k);
    let d = a - p.yaw;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    if (p.speed < 1) p.yaw += d * (1 - Math.exp(-1.2 * dt));
    const x = p.x - Math.sin(a) * D + Math.cos(a) * side, z = p.z + Math.cos(a) * D + Math.sin(a) * side;
    c.position.set(x, Math.max(p.y + lerp(.5, 11.5, k), this.W3.height(x, z) + 1.3), z);
    // 主線下方還有兩行字幕。全程騎行的成績在左側，橫向可多留天空。
    let el = lerp(-.14 - .07 * narrow, -.20 - .15 * narrow, k);
    if (this.story.on) {
      // 按字幕佔畫面的比例預留輪下空間，整段平滑拉遠，換句時不跳鏡。
      const h = this.forceSize?.[1] || innerHeight;
      const w = h * c.aspect, lines = 1 + smooth(700, 560, w);
      // 對應 scene.css 的 .line 字級，超寬螢幕也要算進放大的字。
      const font = clamp(.02 * w, 18, 32);
      const room = clamp((32 * lines + font - 18) / h, .035, .20);
      // 南口舊檔可能斜停，開頭另留近側車輪的高度。
      el = lerp(-.28 - room, -.35 - Math.max(0, room - .06) * .8, k);
    }
    const aim = a - .06 + .05 * narrow;
    c.lookAt(x + Math.sin(aim) * 100, c.position.y + el * 100, z - Math.cos(aim) * 100); c.fov = lerp(56, 42, k); c.updateProjectionMatrix(); c.updateMatrixWorld(); this.rig.setFirst(false);
    if (this.story.on) { this.story.ending(dt); return; } if (f > 2.2 && !this.look.said) { this.look.said = 1; let b; try { b = JSON.parse(localStorage.getItem('ride.journey')); } catch { } const m = s => `${Math.floor(s / 60)}${tr(" 分 ")}${Math.floor(s % 60)}${tr(" 秒")}`, nb = !b || j.t < b.t; if (nb && !this.auto && !this.manual) try { localStorage.setItem('ride.journey', JSON.stringify({ t: j.t, n: j.falls })); } catch { } this.ui.say(tr("從山頂到這裡"), 10, `${m(j.t)}${tr("　摔了 ")}${j.falls}${tr(" 次")}` + (b ? nb ? tr("　比上次快") : `${tr("　最快 ")}${m(b.t)}` : ''), true); }
    if (f > 15 || (f > 6 && this.input.pressed.size)) { this.state = 'ride'; this.look = null; this.cam.mode = 'chase'; this.cam.snap(); this.blend = { p: c.position.clone(), q: c.quaternion.clone(), r: new THREE.Quaternion(), f: c.fov, t: 0 }; this.ui.tip('free', tr("島上可以隨意騎；選單的「從頭開始」回到山頂"), tr("島上可以隨意騎；選單可以再來一趟"), 6); } this.input.pressed.clear(); }
  setMode(m, fresh) { if (m === 'story') { if (this.mode !== 'journey') this.setMode('journey', true); const s = this.story.peek(); this.state = 'ride'; this.trip0 = null; this.story.enter(fresh ? null : s); if (!fresh) this.story.open(); return; } if (this.story.on) { this.saveTrip(); this.story.leave(); if (m === 'journey') { this.reset(6.2); this.state = 'ride'; if (!fresh && !this.manual && (this.trip = this.loadTrip())) this.resumeTrip(); return; } this.jn.t = 0; this.jn.done = false; /* 送貨的進度另外存，不要寫進自由騎 */ } const was = this.mode; if (was === 'journey' && m !== was) this.saveTrip(); this.mode = m; const T = TRIALS.find(t => t.id === m); if (m === 'journey' || was === 'journey') { if (T) { this.W3.zone = 'ground'; this.W3.open = this.W3.ramp = 0; this.phys.gv = null; this.setStage(0, true); } else { this.reset(m === 'journey' ? 6.2 : this.hour); if (m === 'roam') this.load(); if (m === 'journey' && was !== m && !fresh && this.state !== 'title' && !this.manual && (this.trip = this.loadTrip())) this.resumeTrip(); /* 從漫遊、計時回來：接著騎 */ } if (this.state !== 'title') this.state = 'ride'; } if (!T) { this.trial = null; this.fx.only = m === 'journey' ? '-' : null; if (this.ghost) this.ghost.root.visible = false; return; } const yaw = Math.atan2(T.to[0] - T.from[0], -(T.to[1] - T.from[1])); this.phys.reset(T.from[0], T.from[1], yaw); this.cam.snap(); this.state = 'ride'; const best = this.bestOf(m); this.trial = { T, state: 'count', c: 3, t: 0, rec: [], best, next: 0, bi: 0, gap: null, left: Math.hypot(T.to[0] - T.from[0], T.to[1] - T.from[1]) }; if (best?.rec) { let m = 1e9; this.trial.bd = best.rec.map(a => m = Math.min(m, Math.hypot(a[0] - T.to[0], a[2] - T.to[1]))); } this.fx.only = PLACES.reduce((a, b) => Math.hypot(b.x - T.to[0], b.z - T.to[1]) < Math.hypot(a.x - T.to[0], a.z - T.to[1]) ? b : a).id; this.ui.say(T.name, 3.4, best ? tr("最佳 ") + fmt(best.time) + (best.rec ? tr("，追上淡藍色的自己") : tr("，這次沒有回放")) : tr("朝光柱騎，走哪條路都可以")); if (best?.rec) this.makeGhost(); if (this.ghost) this.ghost.root.visible = false; // 倒數時別顯示上一趟的位置
  }
  updTrial(dt) { const r = this.trial, p = this.phys; if (!r) return; if (r.state === 'count') {
      // 第一次跑計時，等起點穩定後再背景編譯，重跑不用在出發時等幽靈車。
      if (!this.ghost && r.c <= 2.25 && r.c > 2 && this.P.r.extensions.has('KHR_parallel_shader_compile')) {
        this.makeGhost();
        this.ghost.root.visible = false;
        this.P.r.compileAsync(this.ghost.root, this.camera, this.scene);
      }
      const a = Math.ceil(r.c); r.c -= dt; if (r.c <= 0) { r.state = 'run'; r.t = 0; this.sound.event({ type: 'go' }); } else if (Math.ceil(r.c) !== a || !r.beep) { r.beep = 1; this.sound.event({ type: 'count' }); } return; } if (r.state === 'run') { r.t += dt; if (r.t >= r.next) { r.next += .1; r.rec.push([p.x, p.y, p.z, p.yaw, p.pitch, p.lean, p.crank, p.speed].map(v => Math.round(v * 1000) / 1000)); } r.left = Math.hypot(p.x - r.T.to[0], p.z - r.T.to[1]); /* 跟最佳紀錄比：同樣離終點這麼遠時，當時用了幾秒 */ if (r.bd) { while (r.bi < r.bd.length - 1 && r.bd[r.bi] > r.left) r.bi++; while (r.bi > 0 && r.bd[r.bi - 1] <= r.left) r.bi--; const a = r.bd[r.bi - 1], b = r.bd[r.bi]; r.gap = r.t - .1 * (r.bi - (a > b ? clamp((r.left - b) / (a - b), 0, 1) : 0)); } if (r.left < 9) { r.state = 'done'; this.fx.beacons.forEach(b => { if (b.P.id === this.fx.only) b.flash = 2.2; }); this.ring(p.x, p.z); this.sound.event({ type: 'beacon' });
      let saveFailed = false;
      if (!r.best || r.t < r.best.time) {
        try { localStorage.setItem('ride.' + r.T.id, JSON.stringify({ time: r.t, rec: r.rec })); }
        catch { saveFailed = true; }
      }
      this.ui.trialResult(r.t, r.best?.time, saveFailed);
    }
  }
    if (r.best?.rec && this.ghost) { const a = r.best.rec, f = r.t / .1, i = Math.min(a.length - 2, f | 0), k = clamp(f - i, 0, 1), A = a[i], B = a[i + 1], g = this.gp; if (A && B) { const L = j => lerp(A[j], B[j], k); Object.assign(g, { x: L(0), y: L(1), z: L(2), yaw: L(3), pitch: L(4), lean: L(5), crank: L(6), speed: L(7), cad: 60, foot: 0, wheelF: r.t * 12, wheelR: r.t * 12 }); this.ghost.root.visible = true; this.ghost.update(g, dt); } } }
  // ---- 引導：最近一道還沒點亮的光在哪裡 ----
  ring(x, z) { this.pul = { x, z, t: 0 }; }
  guide(sec = 5) { if (this.mode === 'journey') return this.trailGuide.toggle(this); if (this.mode !== 'roam' || this.state !== 'ride') return; const p = this.phys, L = this.fx.beacons.filter(b => !b.done); if (!L.length) { this.ui.say(tr("七道光都亮了"), sec, tr("草原還很大，想去哪就去哪")); return; } const D = b => Math.hypot(b.P.x - p.x, b.P.z - p.z), b = L.reduce((a, c) => D(c) < D(a) ? c : a), m = D(b); let e = Math.atan2(b.P.x - p.x, -(b.P.z - p.z)) - p.yaw; e = Math.atan2(Math.sin(e), Math.cos(e)); const k = ((Math.round(e / (Math.PI / 4)) % 8) + 8) % 8, w = [tr("正前方"), tr("右前方"), tr("右手邊"), tr("右後方"), tr("正後方"), tr("左後方"), tr("左手邊"), tr("左前方")][k]; b.flash = Math.max(b.flash || 0, 1.6); this.dotT = Math.max(this.dotT, sec); this.ui.say(b.P.name, sec, `${w}　${m > 950 ? (m / 1000).toFixed(1) + tr(" 公里") : Math.round(m / 10) * 10 + tr(" 公尺")}`); }
  // ---- 自動騎：朝目標走，避開樹石 ----
  autoInput() { if (this.mode === 'journey') return this.jn.auto('careful'); const p = this.phys, o = { ...NEUTRAL, pedal: 1 }; const order = [0, 4, 5, 2, 6, 3, 1]; let tx, tz; if (this.trial) [tx, tz] = this.trial.T.to; else { const i = order.find(i => !this.fx.beacons[i].done); if (i == null) return NEUTRAL; tx = PLACES[i].x; tz = PLACES[i].z; } let a = Math.atan2(tx - p.x, -(tz - p.z)); const look = 5 + p.speed * 1.6; this.data.obstacles(p.x + Math.sin(p.yaw) * look * .6, p.z - Math.cos(p.yaw) * look * .6, look * .6, b => { const dx = b.x - p.x, dz = b.z - p.z, f = dx * Math.sin(p.yaw) - dz * Math.cos(p.yaw), s = dx * Math.cos(p.yaw) + dz * Math.sin(p.yaw); if (f > 0 && Math.abs(s) < b.r + 1.3) a += (s > 0 ? -1 : 1) * (1.2 * (1 - f / (look * 1.3))); }); let e = a - p.yaw; e = Math.atan2(Math.sin(e), Math.cos(e)); o.steer = clamp(e * 2.2, -1, 1); if (Math.abs(e) > .9 && p.speed > 6) { o.brake = .5; o.pedal = 0; } o.hop = p.speed > 8 && Math.sin(this.time * 1.3) > .93; return o; }
  keys() { const i = this.input; if (this.ui.menuOn) return; if (i.take('Escape') || i.take('Tab')) this.state === 'photo' ? this.togglePhoto() : this.toggleMenu(); if (this.state === 'ride' && i.take('KeyC')) this.setCam({ chase: 'first', first: 'orbit', orbit: 'chase' }[this.cam.mode]); if (i.take('KeyP')) this.togglePhoto(); /* 開場按任意鍵，不要順便把下一張訂單藏起來。 */ if (i.take('KeyH') && this.state !== 'title' && this.story.sc?.kind !== 'opening') this.hideUI = !this.hideUI; if (i.take('KeyM')) { this.sound.on = !this.sound.on; this.saveOpt(); } if (i.take('KeyE') || i.take('PadX')) this.story.ring(); if (i.take('KeyF') || i.padPrev[12] && i.take('PadU')) this.guide(); if (this.state === 'ride' && (i.take('KeyR') || i.take('PadB'))) { if (this.trial) this.setMode(this.mode); else { if (this.mode === 'journey') this.back(); else { const s = this.phys.safe; this.phys.reset(s.x, s.z, s.yaw); this.cam.snap(); } } } if (i.take('KeyT') && this.state === 'ride') { const L = [5.2, 12, 19, 23.4], k = L.findIndex(h => h > this.hour + .3); this.setHour(L[k < 0 ? 0 : k]); } if (this.state === 'photo') { if (i.k.has('BracketLeft')) this.hour = (this.hour + 23.98) % 24; if (i.k.has('BracketRight')) this.hour = (this.hour + .02) % 24; if (i.take('KeyV')) this.photoSet('dof'); if (i.take('KeyG')) this.photoSet('grid'); if (i.take('KeyB')) this.photoSet('beams'); if (i.tap) { const s = this.shot; [s.x, s.y] = i.tap; if (!s.lv) s.lv = 2; this.ui.syncPhoto(s, true); } if (i.take('Enter') || i.take('PadA')) this.savePhoto(); } i.tap = null; }
  update(dt) {
    const p = this.phys, inp = this.input;
    // 一格只讀一次。最上層介面即使在本格關閉，也不讓同一個按鍵落到下一層。
    this.extras.controls.poll();
    let o = inp.read(dt);
    if (this.extras.book.before()) return;
    if (this.state==='title' && this.ui.titlePad(inp)) return;
    if (this.ui.menuOn) {
      this.ui.menuPad(inp);
      inp.pressed.clear(); inp.any = false;
      this.ui.update(0, this);
      return;
    }
    if (this.state === 'photo') {
      this.ui.photoBar.update(inp);
      if (this.state !== 'photo') { this.extras.controls.clear(); return; }
    }
    this.keys();
    if (this.ui.menuOn) return;
    if (this.upT > 0) { this.upT = Math.max(0, this.upT - dt); this.fade = 1 - .8 * smooth(0, 1, this.upT / .55); }
    const frozen = this.state === 'photo';
    if (!frozen) {
      this.time += dt;
      this.watcher.update(dt, this.phys, this);
    }
    const t = this.time;
    if (this.simInput) o = this.simInput; if (this.auto && this.state === 'ride') o = this.autoInput(); o = this.story.input(o); if (this.mode === 'journey') o = this.jn.input(o);
    if (!frozen) o = this.lakeBoundary.ride(this, o, dt);
    if (this.state === 'scene' && inp.any && this.story.sc && !this.simInput) this.story.sc.skip = true;
    if (this.state === 'title') { if (inp.any && !this.manual) {
      if (!this.ui.scenic.hidden && inp.take('Digit3')) return this.ui.scenic.click();
      if (!this.ui.island.hidden && inp.take('Digit2')) return this.ui.island.click();
      this.sound.start(); if ((this.trip || this.trip0) && (inp.pressed.has('Enter') || inp.device === 'pad' && inp.pressed.has('KeyC'))) { inp.pressed.clear(); this.resumeTrip(); } else this.begin(); } o = NEUTRAL; } inp.any = false; if (this.state === 'finale' || this.state === 'look' || this.state === 'scene') o = { ...NEUTRAL, brake: 1 }; if (this.trial?.state === 'count') o = { ...NEUTRAL, brake: 1 };
    if (!frozen) { this.acc += dt; let n = 0; const J = this.mode === 'journey'; while (this.acc >= DT && n < 60) { p.hard = J; if (J) this.jn.pre(); p.step(o); this.acc -= DT; n++; } if (n >= 60) this.acc = 0; if (J && this.state !== 'title') { this.jn.update(dt, p.ev); this.story.update(dt, p.ev); if (this.look && this.state === 'ride') this.state = 'look'; if ((this.svT = (this.svT || 0) + dt) > 5) { this.svT = 0; this.saveTrip(); } } else this.story.update(dt, []); }
    const pv = this.pv ??= Object.create(p); Object.setPrototypeOf(pv, p); pv.x = p.x + p.vx * this.acc; pv.y = p.y + p.vy * this.acc; pv.z = p.z + p.vz * this.acc; pv.yaw = p.yaw + p.yawV * this.acc; pv.lean = p.lean + p.leanV * this.acc; pv.pitch = p.pitch + p.pitchV * this.acc; pv.crank = p.crank + p.cad / 60 * Math.PI * 2 * this.acc; { /* 光帶轉彎時整面側傾：物理照平路算，畫面上車與鏡頭跟著傾 */ const W = this.W3, on = W.zone === 'way'; if (on) { const q = W.near(p.x, p.z); this.bkr = W.bankAt(q.s); this.bkl = clamp(q.lat, -5, 5); } this.bkw = damp(this.bkw || 0, on ? 1 : 0, 5, dt); pv.roll = this.bkw * (this.bkr || 0); pv.dy = -Math.tan(pv.roll) * (this.bkl || 0); pv.y += pv.dy; } /* 不到一步的零頭也外推，影格不穩時才不會抖 */
    const ST = this.stats ??= {}; for (const e of p.ev) { ST[e.type] = (ST[e.type] || 0) + 1; this.sound.event(e, p); if (e.type === 'land') { inp.rumble(e.imp / 9, 90 + e.imp * 14); this.cam.kick(e.imp, e.clean); } if (e.type === 'clean' && !this.story.on && (this.mode !== 'journey' || this.jn.st === 'down')) { if (e.turns) this.ui.tip('spun', e.turns > 1 ? tr("轉滿兩圈，落地更快") : tr("轉滿一圈，落地更快"), '', 2.6); else this.ui.tip('clean', tr("落地很穩，速度也保住了"), tr("落地很穩，速度也保住了"), 2.6); if (!e.turns && e.T > .85 && this.ui.seen?.clean && inp.device !== 'touch' && !this.auto && !this.simInput) this.ui.tip('spin', inp.device === 'pad' ? tr("跳得夠高時，空中按住 A＋左右：轉一圈") : tr("跳得夠高時，空中按住 Space＋A D：轉一圈"), '', 4); } if (e.type === 'bump') inp.rumble(.3, 70); if (e.type === 'thud') { inp.rumble(sat(e.v / 7), 140); this.cam.kick(e.v * .55); } if (e.type === 'slide') { inp.rumble(.25 + .5 * e.k, 60); } if (e.type === 'crash') { inp.rumble(1, 320); this.cam.shake = 1.1; this.cam.kick(5 + Math.min(3, e.v * .3)); } if (e.type === 'sink' && this.mode === 'journey') this.onJourney('up', e.far); else if (e.type === 'up' && e.far || e.type === 'sink') this.cam.snap(); /* 原地站起來就讓鏡頭自己跟上，不硬切 */ }
    // 時間與天氣
    if (!frozen && (!this.manual || this.flow)) { if (this.hourSel === 'auto') { const h = this.hour, gold = h > 18.2 && h < 20.4 || h > 4.2 && h < 7 ? .45 : h > 21 || h < 3.6 ? 1.6 : 1; let r = gold / 95; /* 漫遊時每亮一道光，天色就往前走一段：清晨出發、黃昏抵達最後一道；走在前面就放慢，不會停 */ if (this.mode === 'roam' && this.stage < PLACES.length && h > 4.5 && h < 19.6) { const lag = DAY[this.stage] - h, over = h - DAY[this.stage + 1]; if (lag > 0 && lag < 5) r += Math.min(lag, 1.2) / 26; else if (over > -.6) r *= lerp(1, .3, smooth(-.6, .2, over)); } if (this.mode === 'journey' && !this.jn.done) { /* 清晨出發、傍晚登島：天色跟著路程走 */ const j = this.jn, w = { down: 6.0 + 7.5 * j.i / j.T.length, dock: 14, launch: 14.6, cross: 14.6 + 2.6 * this.W3.s / this.W3.len, isle: 18.2, city: 18.2, end: 18.7 }[j.st], e = (this.story.on ? this.story.hourAt(j) ?? w : w) - h; r = clamp(.004 + e * .03, .0008, .05); } if (this.state === 'scene') r = 0; this.rate = damp(this.rate ?? r, r, .8, dt); this.hour = (h + dt * this.rate) % 24; } else { let d = this.hourT - this.hour; d -= Math.round(d / 24) * 24; this.hour = (this.hour + clamp(d, -dt * 1.6, dt * 1.6) + 24) % 24; } } const h = this.hour, wx = this.wx; wx.cloud = .40 + .09 * Math.sin(t * .006 + 1) + .03 * Math.sin(t * .017); const dawn = smooth(3.4, 5, h) * (1 - smooth(6.2, 8.6, h)); wx.mist = dawn * .010 + smooth(20.6, 22.5, h) * .0016; wx.haze = 2.3e-5 + dawn * 1.8e-5 + smooth(17, 19, h) * (1 - smooth(20.5, 22, h)) * 1.7e-5; this.story.weather(wx); U.uMistH.value = 36; U.uWet.value = Math.max(dawn, this.story.wx.rain); U.uWind.value.z = .75 + .3 * Math.sin(t * .013) + .5 * sat((p.x - 900) / 400); U.uCloud.value.y = t * 6.5; U.uCloud.value.z = t * 4.2; U.uTime.value = t;
    if (this.state !== 'finale') this.islands.finale = damp(this.islands.finale, this.finT > 0 ? .8 : 0, .3, dt); this.fx.finale = this.islands.finale; { const s = this.mode === 'journey' && this.jn ? this.jn.st : ''; this.islands.aim = s === 'cross' || s === 'isle' || s === 'city' || s === 'end' ? { a: this.W3.ringAt, now: s === 'end' } : null; } this.islands.update(t, frozen ? 0 : dt, p, this.stage); if (this.state === 'finale') this.updFinale(dt); else if (this.pul) { const q = this.pul; if (!frozen) q.t += dt; U.uPulse.value.set(q.x, q.z, q.t * (16 + q.t * 9), (1 - smooth(2.2, 5, q.t)) * smooth(0, .15, q.t) * lerp(3.4 / U.uExposure.value, .75, U.uNight.value)); if (q.t > 5) { this.pul = null; U.uPulse.value.w = 0; } }
    if (!frozen) this.updTrial(dt);
    this.rig.update(pv, frozen ? 1e-5 : dt, this.W3.zone==='city' ? 1.075*smooth(.8,2.6,this.jn.city.meet)*smooth(13.5,12.1,this.jn.city.meet) : 0); if (this.rig.root.visible) { const gl = this.W3.height(p.x - Math.cos(p.yaw) * .33, p.z - Math.sin(p.yaw) * .33) - (pv.y - pv.dy - .79); this.rig.groundLocal = clamp(gl, -.2, .25); }
    // 鏡頭
    if (this.state === 'title') { const a = this.cam.reduced ? 0 : t * .02, c = this.camera, gy = this.data.height(p.x, p.z), J = this.mode === 'journey', Y = p.yaw, cy = Math.cos(Y), sy = Math.sin(Y), sx = -1.75 + Math.sin(a) * .25, bk = 4.3, x = p.x + cy * sx - sy * bk, z = p.z + sy * sx + cy * bk; c.position.set(x, Math.max(gy + (J ? 1.75 : .92), this.data.height(x, z) + (J ? 1.5 : .7)), z); c.lookAt(p.x + cy + sy * 6, gy + (J ? 1.15 : 1.95), p.z + sy - cy * 6); if (J) { /* 主線開場：升到人頭上方，小路一路彎到谷底、錨座與錨島都在同一個方向 */ const P = c.aspect < 1, b = (P ? .87 : .53) + Math.sin(a) * .03, bk = 34, sd = P ? 2 : -8, h = P ? 28 : 26; /* 橫幅的機位是逐一試出來的：山頂、六段草徑、錨座、錨島同時看得到 */ c.position.set(p.x - Math.sin(b) * bk + Math.cos(b) * sd, gy + h, p.z + Math.cos(b) * bk + Math.sin(b) * sd); c.lookAt(c.position.x + Math.sin(b) * 100, c.position.y - (P ? 36 : 29), c.position.z - Math.cos(b) * 100); } c.fov = c.aspect < 1 ? J ? 62 : 66 : 50; c.updateProjectionMatrix(); c.updateMatrixWorld(); this.rig.setFirst(false); } else if (this.state === 'look') this.updLook(dt); else if (this.state === 'scene') this.story.updScene(dt); else if (this.state !== 'finale') { { const J = this.mode === 'journey' ? this.jn.st : '', dx = DOCK.x - p.x, dz = DOCK.z - p.z, D = Math.hypot(dx, dz), r = (dx * Math.cos(p.yaw) + dz * Math.sin(p.yaw)) / (D || 1); this.cam.climb = J === 'cross'; this.cam.high = J === 'down' || J === 'dock' || J === 'cross'; /* 繞著錨座騎：鏡頭往外側讓一點、朝內看，裝置才在畫面裡 */ this.cam.sideT = J === 'dock' && D < 46 && p.speed > 1.5 ? clamp(r * 1.4, -1, 1) * .50 : 0; this.cam.up = 0; this.cam.sideK = 0; /* 退到線外：多半是背對石桌騎走的，鏡頭繞過來看光把貨接走 */ if (this.story.on && this.story.dl.st === 'paid') { const T = this.story.world.table.position, d = Math.atan2(T.x - p.x, -(T.z - p.z)) - p.yaw; this.cam.sideT = clamp(Math.atan2(Math.sin(d), Math.cos(d)), -2.7, 2.7); this.cam.sideK = 3.4; if(this.story.dl.res?.tip)this.cam.up=1.25; } this.cam.room = J === 'city' ? this.jn.city : null; if (this.cam.room) roomView(this.cam, this.cam.room, p); if (J === 'isle') { /* 島上兩個看點：核心井與溢流口 */ const L = this.W3.brook[this.W3.brook.length - 12]; for (const [x, z, R, k, up] of [[WELL.x, WELL.z, 58, .52], [L[0], L[1], 62, .42], ...(this.story.on ? [[this.story.world.lawnAt.x, this.story.world.lawnAt.z, 46, 1.14, 1]] : [])]) { const ex = x - p.x, ez = z - p.z, e = Math.hypot(ex, ez), rr = (ex * Math.cos(p.yaw) + ez * Math.sin(p.yaw)) / (e || 1), f = (ex * Math.sin(p.yaw) - ez * Math.cos(p.yaw)) / (e || 1); if (e < R && (up || p.speed > 1.5)) this.cam.sideT = clamp(rr * 1.4, -1, 1) * k * smooth(R, R - 14, e) * smooth(-.75, -.2, f); if (up && e < R) this.cam.up = 1.1 * smooth(R - 6, 22, e) * smooth(-.75, -.2, f); } } } this.cam.update(dt, pv, this.rig, inp); if (this.state === 'ride') this.story.watch(this.camera,dt); if (!frozen && this.blend) { const b = this.blend, c = this.camera; b.t += dt / 1.7; const k = smooth(0, 1, b.t); c.position.lerpVectors(b.p, c.position, k); c.quaternion.copy(b.r.copy(b.q).slerp(c.quaternion, k)); /* 不能用 slerpQuaternions(b.q, c.quaternion)：目標與輸入是同一個，角度會停在起點，最後硬跳 */ c.fov = lerp(b.f, c.fov, k); c.updateProjectionMatrix(); c.updateMatrixWorld(); if (b.t >= 1) this.blend = null; } }
    if (!frozen) {
      this.fx.debris.update(p, this.rig, this.grass, this.props, dt, this.story.wx.rain, this.P.H || 1080);
      if (this.W3.zone !== 'city') {
        this.fx.update(t, dt, p, this.camera, this.islands.corePos(), this.P.H || 1080);
        this.life.update(t, dt, p, this.camera, this.P.H || 1080);
      }
      this.dotT -= dt;
    }
    p.ev.length = 0;
    this.sky3.update(dt, this.jn, this.camera, this.islands, this.grass); if (this.state === 'ride') this.checkBeacons(); this.tips(p,dt); this.sound.update(dt, p, { rest: this.restK = damp(this.restK || 0, this.mode === 'journey' && this.state === 'ride' && this.jn.st === 'down' && this.jn.sec === 2 ? 1 : 0, .8, dt), gust: .35 + .3 * Math.sin(t * .31) * Math.sin(t * .17 + 1), night: U.uNight.value, dusk: smooth(16.6, 18.45, h) * (1 - smooth(18.75, 20.1, h)), eaves: this.story.sc?.kind === 'rain', cold: dawn * .8, finale: Math.max(this.islands.finale, this.swell = damp(this.swell || 0, this.mode !== 'journey' || this.state !== 'ride' ? 0 : this.jn.st === 'dock' ? this.jn.ch * .5 : this.jn.st === 'launch' ? .5 : this.jn.st === 'cross' ? .65 : this.jn.st === 'isle' ? .5 * smooth(95, 38, Math.hypot(p.x - WELL.x, p.z - WELL.z)) : 0, .8, dt)) /* 充能與過島時，低鳴與和聲漸強 */, ...(this.W3.zone==='city'?{city:this.jn.city}:this.hear(dt,p)), card:this.story.on&&this.look?.t>29, cue: this.cue(), duck: this.story.on && this.look?.t > 20.5 ? .55 : 1, mute: this.quietAudio }); this.ui.update(dt, this);
    inp.pressed.clear();
  }
  // 附近聽得到什麼：水在哪一邊、最近的羊在哪一邊。每 0.25 秒探一次就夠
  hear(dt, p) { const H = this.ear ??= { t: 0, nearWater: 0, waterPan: 0, sheep: null }; H.t -= dt; if (H.t > 0 || !this.sound.ctx) return H; H.t = .25; const D = this.W3.zone === 'isle' ? this.W3 : this.data, wet = (x, z) => D.water(x, z) > D.height(x, z), pan = (x, z) => ((x - p.x) * Math.cos(p.yaw) + (z - p.z) * Math.sin(p.yaw)) / (Math.hypot(x - p.x, z - p.z) + 4); let k = 0, s = 0, n = 0; if (wet(p.x, p.z)) k = 1; else for (const r of [5, 11, 19, 30]) { for (let i = 0; i < 10; i++) { const a = i * .628 + r, x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r; if (wet(x, z)) { n++; s += pan(x, z); } } if (n) { k = Math.exp(-r / 12); break; } } H.nearWater = k; H.waterPan = n ? s / n * .8 : 0; H.sheep = null; if (this.life.homes.some(h => Math.hypot(p.x-h.x,p.z-h.z)<170)) { let b = 1e9, q; for (const e of this.life.sheep) { const d = Math.hypot(e.x - p.x, e.z - p.z); if (d < b) { b = d; q = e; } } if (b < 120) H.sheep = { k: 1 / (1 + b / 16), pan: pan(q.x, q.z) }; } return H; }
  tips(p,dt) { if (this.state !== 'ride' || this.auto || this.simInput) return;
    if (this.mode === 'journey' && this.jn.st === 'city') { this.offT = 0; return; }
    if (this.mode === 'journey') { /* 主線：用得到的時候才教，一段路最多教一件事；錨座之後只看風景，要說的在階段文字裡 */ const u = this.ui, j = this.jn, d = p.dist, s = j.sec, off = p.crash || this.look ? 0 : j.st === 'down' && j.off > 13 && p.speed < 3 || this.input.out.pedal > .5 && p.speed < .5; this.offT = off ? (this.offT || 0) + dt : 0; if (this.offT > 3 && (!this.story.on || j.off > 13)) u.tip('back', tr("R 扶起單車，連按兩次回到草徑"), tr("選單裡可以回到草徑"), 4, tr("B 扶起單車，連按兩次回到草徑")); if (j.st !== 'down') return; if (!this.story.on && d > 25) u.tip('tb', '', tr("|往下拉：煞車"), 3.6, ''); if (!this.story.on && d > 80) u.tip('brake', tr("進彎前先減速，邊轉邊煞容易打滑"), tr("進彎前先減速，邊轉邊煞容易打滑"), 4.5); if(this.story.on){
        // 送貨時優先說明保護貨物的方法。蓄力放開會起跳，不能只教按住過彎。
        const delivery=this.story.dl;
        if(delivery.st!=='ride'||delivery.job)return;
        if(delivery.n===0)firstDeliveryTips(u,p,j,delivery);
        if(d>45&&delivery.n>0&&delivery.n<4){
          const advice=delivery.trip.good==='glass'?tr("燈罩怕震，遇到碎石先減速"):
            delivery.good.sway>.5?tr("貨重容易晃，進彎前先減速"):tr("入彎前先減速，轉彎時鬆開煞車");
          u.tip('load-'+delivery.trip.good,advice,advice,4);
        }
        if(s>1&&d>1150)u.tip('cam',tr("C 換鏡頭　P 拍照"),tr("從選單換鏡頭或拍照"),3.6,tr("Y 換鏡頭　View 拍照"));
        return;
      }
      if (s > 0 && (p.flow || 0) > .3) u.tip('flow', tr("騎順了，過彎更穩"), tr("騎順了，過彎更穩")); if (s > 1) u.tip('hop', tr("Space 按住再放開：跳"), tr("|往上推：跳"), 3.6, tr("A 按住再放開：跳")); if (s > 1 && d > 1150) u.tip('cam', tr("C 換鏡頭　P 拍照"), tr("右上角可換鏡頭與時刻"), 3.6, tr("Y 換鏡頭　View 拍照")); if (s > 3) u.tip('crouch', tr("按住 Space 蹲低，放開會起跳"), '', 3.6, tr("按住 A 蹲低，放開會起跳")); if (s > 4) u.tip('skid', tr("X 只煞後輪，邊轉邊按會甩尾"), '', 3.6, tr("LB 只煞後輪，邊轉邊按會甩尾")); return; }
    if (p.dist > 60) this.ui.tip('sprint', tr("Shift 站起來衝刺"), tr("|往下拉：煞車"), 3.6, tr("RB 站起來衝刺")); if (p.dist > 160) this.ui.tip('hop', tr("Space 按住再放開：跳"), tr("|往上推：跳"), 3.6, tr("A 按住再放開：跳")); if (p.dist > 330) this.ui.tip('cam', tr("C 換鏡頭　P 拍照"), tr("右上角可換鏡頭與時刻"), 3.6, tr("Y 換鏡頭　View 拍照")); if (p.dist > 1000 && this.input.device !== 'touch') this.ui.tip('skid', this.input.device === 'pad' ? tr("LB 只煞後輪，邊轉邊按會甩尾") : tr("X 只煞後輪，邊轉邊按會甩尾"), ''); if (this.mode==='roam' && p.dist>600 && this.stage<PLACES.length) this.ui.tip('guide',tr("按 F 找最近的一道光"),tr("從選單選「找下一道光」"),3.6,tr("按十字鍵 ↑ 找最近的一道光")); }
  checkBeacons() { if (this.mode !== 'roam') return; const p = this.phys; if (this.guideAt && this.time > this.guideAt) { this.guideAt = 0; if (this.stage < PLACES.length) this.guide(5); } this.fx.beacons.forEach((b, i) => { if (b.done || Math.hypot(p.x - b.P.x, p.z - b.P.z) > 13) return; /* 早一點觸發，才看得到花瓣在眼前張開 */ b.done = true; b.flash = 2.6; this.ring(b.P.x, b.P.z); this.guideAt = this.time + 6.5; this.ui.say(b.P.name + tr("的光亮了"), 5, tr("島上：") + CHANGES[this.stage]); this.stage++; this.save(); this.input.rumble(.35, 260); this.dotT = 7; this.sound.event({ type: 'beacon' }); this.fx.debris.beacon(b.P.x, b.y + .6, b.P.z); if (this.stage >= PLACES.length) this.finaleAt = this.time + 5.5; }); if (this.finaleAt && this.time > this.finaleAt) { this.finaleAt = 0; this.state = 'finale'; this.finT = .001; this.finH = this.hour; } }
  // 結局的機位：車手一定在畫面裡；樹與大石頭可以當邊框，但不能擋住主島。原地怎麼擺都擋，就趁轉暗時把車手移到附近看得開的地方
  planFinale() {
    const p = this.phys, c = this.camera, W = this.data.world, core = this.islands.corePos(V(0, 0, 0)), O = [...W.trees.filter(t => t[5] == null).map(t => [t[0], t[1], 4.6 * t[2]]), ...W.rocks.filter(r => r[2] > 1.2).map(r => [r[0], r[1], r[2] * 1.2])].filter(o => Math.hypot(o[0] - p.x, o[1] - p.z) < 120), hf = Math.atan(Math.tan((c.aspect < 1 ? 74 : 54) * Math.PI / 360) * c.aspect), ov = (b, r, h) => Math.max(0, Math.min(b + r, h) - Math.max(b - r, -h)) / (2 * h), H = (x, z) => this.data.height(x, z), g0 = H(p.x, p.z);
    let best = 1e9; const spots = [[0, 0]]; for (const r of [14, 24, 36]) for (let i = 0; i < 12; i++) spots.push([Math.cos(i * .5236) * r, Math.sin(i * .5236) * r]);
    for (const [sx, sz] of spots) { const X = p.x + sx, Z = p.z + sz, moved = Math.hypot(sx, sz), a = Math.atan2(core.x - X, -(core.z - Z)); let base = moved ? .22 + moved * .003 : 0; if (moved) { if (this.data.water(X, Z) > H(X, Z) - .1 || Math.hypot(H(X + 3, Z) - H(X - 3, Z), H(X, Z + 3) - H(X, Z - 3)) / 6 > .22) continue; let near = 0; this.data.obstacles(X, Z, 3, () => near = 1); if (near) continue; } /* 前方地勢要低，島才不會被坡擋掉 */ for (const q of [20, 45, 90]) base += Math.max(0, H(X + Math.sin(a) * q, Z - Math.cos(a) * q) - H(X, Z) - 1.2 - q * .03) * .12;
      for (const s of [-1.6, 1.6, -3.2, 3.2, -4.8, 4.8]) for (const E of [9.5, 7, 5]) { if (Math.atan2(Math.abs(s), E) > hf * .72) continue; const x = X - Math.sin(a) * E + Math.cos(a) * s, z = Z + Math.cos(a) * E + Math.sin(a) * s; let m = base + Math.abs(s) * .012 + (9.5 - E) * .02; for (const [ox, oz, r] of O) { const dx = ox - x, dz = oz - z, d = Math.hypot(dx, dz); let e = Math.atan2(dx, -dz) - a; e = Math.atan2(Math.sin(e), Math.cos(e)); const w = d < r ? 1.6 : Math.asin(r / d); m += ov(e, w, hf) * .5 + ov(e, w, Math.min(hf, .34)) * 5 + (d < r * .5 ? 2 : 0); } if (m < best) { best = m; this.finSide = s; this.finD = E; this.finGo = moved ? { x: X, z: Z, a } : null; } } }
  }
  // 結局：快轉到黃昏與星夜，全部光束匯向核心，群島完全甦醒
  updFinale(dt) {
    const f = this.finT += dt, p = this.phys, c = this.camera, H0 = this.finH, d = ((19.12 - H0) % 24 + 24) % 24; this.hour = (H0 + d * smooth(0, 9, f) + .37 * smooth(10, 27, f)) % 24; this.hourSel = 'auto'; this.islands.finale = smooth(7, 17, f) * 1.6;
    const core = this.islands.corePos(V(0, 0, 0)), a = Math.atan2(core.x - p.x, -(core.z - p.z)), g = this.data.height(p.x, p.z), k = smooth(0, 16, f);
    if (this.finSide == null) this.planFinale(); if (this.finGo) { this.fade = 1 - smooth(0, .5, f); if (f > .55) { const q = this.finGo; this.finGo = null; p.reset(q.x, q.z, q.a, 0); this.rig.reset?.(); this.finGo2 = 1; return; } } else if (this.finGo2) { this.fade = smooth(.6, 1.5, f); if (f > 1.5) this.finGo2 = 0; }
    const D = lerp(4.5, this.finD, k), side = this.finSide * lerp(.5, 1, k), x = p.x - Math.sin(a) * D + Math.cos(a) * side, z = p.z + Math.cos(a) * D + Math.sin(a) * side; c.position.set(x, Math.max(g + lerp(1.4, 2.2, k), this.data.height(x, z) + .9), z); const el = lerp(.03, .155, smooth(3, 14, f)), aim = a - Math.atan2(side, 60) * .6 * (Math.abs(side) > 3 ? 1.6 : .6); c.lookAt(c.position.x + Math.sin(aim) * 100, c.position.y + el * 100, c.position.z - Math.cos(aim) * 100); c.fov = lerp(58, c.aspect < 1 ? 74 : 54, k); c.updateProjectionMatrix(); c.updateMatrixWorld(); this.rig.setFirst(false);
    U.uPulse.value.set(p.x, p.z, Math.max(0, f - 12) * 46, lerp(3.2 / U.uExposure.value, 1.2, U.uNight.value) * smooth(12, 12.6, f) * lerp(1, .22, smooth(12.8, 15, f)) * (1 - smooth(20, 27, f))); this.fx.flare = smooth(10.5, 12.4, f) * lerp(1, .30, smooth(12.6, 16, f)) * (1 - smooth(26, 29, f)); if (f > 13 && !this._said) { this._said = 1; this.ui.say(tr("群島醒了"), 6, tr("草原還很大"), true); }
    if (f > 29 || (f > 16 && this.input.pressed.size)) { this.state = 'ride'; this.cam.mode = 'chase'; this.cam.snap(); this.blend = { p: c.position.clone(), q: c.quaternion.clone(), r: new THREE.Quaternion(), f: c.fov, t: 0 }; this._said = 0; this.finSide = null; U.uPulse.value.w = 0; this.fx.flare = 0; this.finaleDone = true; } this.input.pressed.clear();
  }
  draw(dt) {
    this.trailGuide.update(this);
    const c = this.camera, P = this.P; for (const [m, s] of this.shadowCopies) { s.matrix.copy(m.matrixWorld); s.matrixWorld.copy(m.matrixWorld); } const { deep, vista, rim } = this.city.update();
    P.sky.update(this.hour, this.wx, this.time);
    if (!deep || vista || rim) this.terrain.update(c.position, rim);
    if (!deep) {
      const rider = this.props.rider, bike = this.phys;
      if (this.state === 'ride' && this.cam.mode === 'chase') {
        const body = bike.crash && bike.crashT < 1.8 && bike.rag?.P;
        if (body) rider.set(body[0], body[1] + .18, body[2], 1);
        else rider.set(bike.x, bike.y + .25, bike.z, 1);
      } else rider.w = 0;
      this.props.push.set(this.phys.x, this.phys.z, this.phys.y + .35, Math.min(1, .25 + this.phys.speed / 4)); this.props.update(c); this.grass.update(c, P.H); } P.render(this.scene, c, { focus: V(this.phys.x, this.phys.y, this.phys.z), fade: this.fade, dof: this.shot?.lv ? { x: this.shot.x, y: this.shot.y, k: [0, .004, .009, .018][this.shot.lv] } : null, pre: (P2, cam) => !deep && (this.islands.shadow(P2.r, P2.q.rays === 0), this.props.reflect(P2, this.scene, cam, [this.terrain.group, this.islands.group], this.islands.small)), rig: this.rig.root.visible ? this.rig.root.matrixWorld : null });
  }
  // 外部給時間：以 1/60 s 逐格推進，最後畫一張
  stepBy(s) { this.manual = true; const n = Math.max(1, Math.round(s * 60)); for (let i = 0; i < n; i++) this.update(s / n); this.draw(s); const p = this.phys; return { t: +this.time.toFixed(2), state: this.state, stage: this.stage, x: +p.x.toFixed(1), z: +p.z.toFixed(1), kmh: +(p.speed * 3.6).toFixed(1), hour: +this.hour.toFixed(2) }; }
}
