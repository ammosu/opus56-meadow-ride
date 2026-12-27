// 浮游城的畫面。里程與樓層在 city.js，門、升降台與交貨狀態在 city-ride.js。
import * as THREE from 'three';
import { Kit, K, WHITE, LIGHT, METAL, DARK, COPPER, GOLD, TILE } from './city-kit.js';
import { buildGate, bridgeGrass } from './city-gate.js';
import { wellMist, mistMat } from './city-weather.js';
import { exitHall } from './city-exit.js';
import { southPort } from './city-port.js';
import { gallery } from './city-gallery.js';
import { distribution } from './city-hall.js';
import { observatory } from './city-deck.js';
import { greenhouse } from './greenhouse.js';
import { inkSheet } from './city-ink.js';
import { homes } from './city-homes.js';
import { cityMat } from './city-light.js';
import { ROAD, litShades } from './city.js';
import { roomBounce } from '../render/room-light.js';
import { U } from '../render/glsl.js';
import { smooth } from '../core/noise.js';

function lane(b, l, r, glass) {
  if (!glass) {
    b.strip(l, r, [[-3.4, 0], [3.4, 0]], TILE, K.floor);
    b.strip(l, r, [[3.4, 0], [3.4, -.16], [3, -.42], [-3, -.42], [-3.4, -.16], [-3.4, 0]], METAL, K.trim);
  }
  for (const dir of [-1, 1]) {
    const edge = (ROAD + .07) * dir, start = dir === 1 ? Math.max(6.2, l) : l;
    if (start >= r) continue;
    b.strip(start, r, [[dir * 2.9, 0], [dir * 3.1, .105], [dir * 3.34, .105], [dir * 3.4, -.02]], WHITE);
    if (glass) continue;
    b.pipe(start, r, edge, 1.1, .062, COPPER);
    // 扶手下方嵌一條磨砂燈槽，壓在地面的銅片方向與地上木箱的雙山印相同。
    b.strip(start,r,[[edge-.027,.961],[edge+.027,.961],[edge+.027,1.012],[edge-.027,1.012]],DARK,K.direction);
    for(let s=Math.ceil((start-.54)/6)*6+.54;s<r;s+=6) {
      const l=dir*2.28;
      for(let i=0;i<2;i++) for(const k of [-1,1]) {
        const u=s+i*.318;
        b.face(b.pt(u-.246,l+k*.236,.016),b.pt(u+.098,l,.016),b.pt(u+.224,l,.016),b.pt(u-.12,l+k*.236,.016),COPPER,K.direction);
      }
    }
    b.pipe(start, r, edge, .56, .025, METAL, K.trim, 5);
    b.strip(start, r, [[dir * 2.72, .009], [dir * 2.8, .009]], COPPER, K.trim);
    for (let s = Math.ceil(start / 3) * 3; s < r; s += 3) {
      b.contact(s,dir*2.99,.055,.49,.28,.46,false);
      b.unit(s, edge, .58, .095, .105, 1.04, METAL, K.trim);
      b.unit(s, edge, .18, .24, .18, .19, LIGHT);
      b.unit(s, dir * 3.15, .18, .15, .04, .093, GOLD, K.seam);
    }
  }
}
export class CityWorld {
  constructor(g) {
    this.g = g; const c = this.c = g.W3.city;
    this.group = new THREE.Group(); this.group.visible = false;
    g.scene.add(this.group);
    this.u = { uRooms: { value: new THREE.Vector4(c.hall, c.garden, c.south+30, c.deck) },
      uGuide: { value: new THREE.Vector4(0, -1, 0, 0) }, uLoad: { value: new THREE.Vector4() }, uWheel: { value: new THREE.Vector4() } };
    this.u.uHeart=g.sky3.u.uHeart;
    this.u.uStill=g.sky3.u.uStill;
    this.u.uMistSize={value:new THREE.Vector2(1280,720)};
    this.u.uHoist={value:new THREE.Vector4(c.len,c.top,c.bottom,0)};
    this.u.uShades={value:c.shades.map(a=>new THREE.Vector4(a.s,a.l,a.h,1))};
    this.u.tInk={value:null};
    this.u.uLightwell={value:c.lights.map(a=>new THREE.Vector3(a.x,a.z,a.r))};
    this.solid = cityMat(this.u); this.glass = cityMat(this.u, true); this.mist = mistMat(this.u);
    this.actors=[];
    this.warmed = new Map(); this.samples = new Map(); this.inkReady = false;
    this.pending = this.construct(); this.chunks = []; this.doors = []; this.shadows = [];
  }
  act(m,draw) { this.actors.push({m,draw}); }
  outdoor(m) {
    m.userData.surface=true;
    if(this.g.P) {
      const copy = new THREE.Mesh(m.geometry, this.g.story.world.mat.shadowMat);
      copy.visible = false; this.shadows.push([m,copy]); this.g.P.shScene.add(copy);
    }
    return m;
  }
  add(b, l, r, mat = this.solid) {
    const m = new THREE.Mesh(b.geo(), mat); m.renderOrder = mat === this.glass ? 830 : 10;
    this.group.add(m); this.chunks.push({ m, l, r }); this.sample(m);
    if(l<14&&mat===this.solid)this.outdoor(m);
    if (b.shade) {
      const a=this.add(b.shade,l,r,this.glass); a.renderOrder=816;
      m.add(a); a.name='接觸影'; a.userData.nonBlocking=true;
    }
    return m;
  }
  *construct() {
    const c = this.c;
    this.u.tInk.value=inkSheet(); yield;
    buildGate(this); yield;
    this.add(bridgeGrass(c),0,15).userData.nonBlocking = true; yield; // 草尖不擋車
    // 分段建，入城前就把路鋪好。曲線上的每點都是實際的路面座標。
    const build = (l, r, kind) => {
      const b = new Kit(c); lane(b, l, r, kind === 'deck');
      return this.add(b, l, r);
    };
    yield* homes(this);
    wellMist(this); yield;
    yield* distribution(this);
    yield* greenhouse(this);
    yield* gallery(this);
    yield* observatory(this);
    yield* exitHall(this);
    let p = 0;
    for (const [kind, end] of [['well', c.hall - 9], ['freight', c.garden], ['garden', c.south + 30], ['gallery', c.deck - 10], ['deck', c.desk + 17], ['exit', c.len - 8]]) {
      while (p < end) { const r = Math.min(end, p + 30); build(p, r, kind); p = r; yield; }
    }
    yield* southPort(this);
  }
  prepare(all = false) {
    if (!this.pending) return;
    do { if (this.pending.next().done) this.pending = null; } while (all && this.pending);
  }
  async surface() {
    // 第一格已交給顯示卡，利用還在載入的時間準備山上看不到的地表、光路和樹皮。
    const { terrain, sky3, props, life, scene, camera, P } = this.g, r = P.r;
    const before = r.getRenderTarget(), jobs = [];
    try {
      r.setRenderTarget(P.main);
      for (const o of [terrain.under, sky3.way, sky3.motes.m, props.group, life.group])
        jobs.push(r.compileAsync(o,camera,scene));
      r.setRenderTarget(P.sh);
      jobs.push(r.compileAsync(P.landShadows,camera,P.shScene));
    } finally { r.setRenderTarget(before); }
    await Promise.all(jobs);
  }
  sample(mesh) {
    // 有無法線、是否用實例都影響 Three 的程式快取，挑第一個真正用該材質的網格。
    const m = mesh.material;
    if (!this.samples.has(m)) this.samples.set(m,mesh);
  }
  // 在實際的 HDR 目標上編譯。每次只送一種材質，玻璃的正反面分別編譯。
  warm() {
    const g = this.g, P = g.P, r = P.r;
    for (const [m,sample] of this.samples) if (!this.warmed.has(m)) {
      const before = r.getRenderTarget();
      try {
        r.setRenderTarget(P.main);
        this.warmed.set(m, r.compileAsync(sample, g.camera, g.scene));
      } finally { r.setRenderTarget(before); }
      return true;
    }
    if (!this.inkReady && this.u.tInk.value) {
      this.inkReady = true; r.initTexture(this.u.tInk.value); return true;
    }
    return false;
  }
  async preload() {
    // 從島上讀檔，沒有光路可以預備。在載入頁分段建，和第一次渲染共用幾何及程式。
    do {
      const start = performance.now();
      do {
        if (!this.warm()) this.prepare();
      } while (this.pending && performance.now()-start < 16);
      if (this.pending) await new Promise(done => setTimeout(done, 0));
    } while (this.pending);
    await Promise.all(this.warmed.values());
  }
  update() {
    const { g, c, group } = this, { W3: W, phys: p, jn: j } = g, ride = j.city, inside = W.zone === 'city';
    const log=g.story.on ? g.story.dl.log : null;
    const lit=litShades(log?.[1]?.q);
    roomBounce(c,inside,ride,lit);
    const near = W.zone === 'isle' || W.zone === 'way' && W.s > W.len - 420;
    // 光路上分批鋪，島還在遠處時就好。直接使用固定鏡位時沒有進場路段。
    if (this.pending) {
      if (inside || W.zone === 'isle') this.prepare(true);
      else if (W.zone === 'way' && !this.warm()) this.prepare();
    }
    group.visible = inside || near;
    const port=c.port;
    U.uSouth.value.set(port.x,port.z,port.w,group.visible && this.lift?port.d:-100);
    if (group.visible) {
      const s = c.s, f = c.parts[0], d = W.story ? smooth(0, 1, c.door) : 1;
      this.u.uMistSize.value.set(g.P.W,g.P.H);
      for(const a of c.shades)this.u.uShades.value[a.i].w=+(a.rank<lit);
      this.u.uLoad.value.set(log?.[1]?.q ?? 1, log?.[2]?.more ? 1:0, log?.[0]?.q ?? 1, log?.[3]?.q ?? 1);
      this.u.uWheel.value.set(p.x, p.z, Math.sin(p.yaw), -Math.cos(p.yaw));
      this.u.uHoist.value.w = ride.sourceY || 0;
      this.u.uGuide.value.set(ride.source || 0, inside && ride.bell > 0 ? 5 - ride.bell : -1, d, inside ? s : -1000);
      for (const [k, o] of this.doors) o.position.set(-f.dz * k * d * 3.35, 0, f.dx * k * d * 3.35);
      if (this.lift) this.lift.position.y = inside ? c.dy : c.rise;
      for (const { m, l, r } of this.chunks) m.visible = inside ? l < s + 162 && r > s - 162 || l < c.hall && s < c.hall + 43 : l < c.hall || l > c.len - 9 || !!m.userData.surface;
      for(const {m,draw} of this.actors) if(m.visible)draw(g.time,ride);
    }
    const deep = inside && c.s > 41 && c.dy < c.rise - 7;
    for (const [m,shadow] of this.shadows) {
      shadow.visible = group.visible && m.visible && !deep;
      if (shadow.visible) { shadow.position.copy(m.position); shadow.rotation.copy(m.rotation); shadow.scale.copy(m.scale); }
    }
    const rim = deep && c.s < 142;
    const vista = deep && c.s > c.deck - 75 && c.s < c.desk + 52;
    g.P.landShadows.visible = !deep;
    g.fx.group.visible = !inside;
    g.sky3.rooms(deep, vista, c.s < c.hall + 24);
    g.grass.group.visible = g.props.group.visible = g.life.group.visible = !deep;
    g.terrain.group.visible = !deep || rim || vista;
    g.story.world.group.visible = !deep;
    g.islands.group.visible = !deep || vista;
    return { deep, vista, rim };
  }
}
