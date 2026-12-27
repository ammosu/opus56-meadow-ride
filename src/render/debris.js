// 效果共用現有的輪下接點、物理事件和實際含水量，不回寫抓地力或速度。
import { rng, sat, smooth, clamp } from '../core/noise.js';
import { U } from './glsl.js';
import { Contact } from './contact.js';
import { ParticleCloud, DUST, LEAF, CLOD, DROP, SPRAY } from './particles.js';

export class Debris extends ParticleCloud {
  constructor() {
    super();
    this.R = rng(429);
    this.contact = new Contact();
    this.dust = this.scatter = this.film = 0;
  }
  update(p, rig, grass, props, dt, rain, height) {
    const c = this.contact, zone = p.t.zone;
    // 復位或換空間不留下上一段的水花。車在城內時外景點雲完全休息。
    if (zone !== c.zone || Math.abs(p.x - this.x) + Math.abs(p.z - this.z) > 5) {
      this.clear(); c.clear();
      this.dust = this.scatter = this.film = 0;
    }
    this.x = p.x; this.z = p.z;
    if (zone === 'city') { rig.mTire.uniforms.uFilm.value = 0; c.zone = zone; return; }
    c.update(p, rig, grass, dt);
    const moist = c.soil ? Math.max(U.uRn.value, rain, U.uWet.value * smooth(.04, .25, p.grass) * .59, p.wetK || 0) : 0;
    const water = smooth(.01, .12, p.depth || 0);
    this.film = Math.max(0, this.film - dt * (.105 + .021 * p.speed),
      c.front.on || c.rear.on ? Math.max(moist * .77, water) : 0);
    rig.mTire.uniforms.uFilm.value = this.film;
    if (c.soil) {
      for (const e of p.ev) {
        if (e.type === 'splash') this.splash(p, props, e.depth);
        else if (e.type === 'land' || e.type === 'crash' || e.type === 'slide' || e.type === 'thud')
          this.impact(p, e, moist);
      }
      if (c.rear.on && p.speed > 1.2 && p.surf !== 'water') this.ride(p, dt, moist);
    }
    this.step(dt, height);
  }
  ride(p, dt, moist) {
    const a = this.contact.rear, R = this.R, slip = a.slip, v = Math.min(16, p.speed);
    const soil = p.surf !== 'grass', leaf = smooth(.03, .23, p.grass);
    const x = a.x, y = a.y + .056 + .20 * p.grass, z = a.z;
    const hx = Math.sin(p.yaw), hz = -Math.cos(p.yaw);
    // 鎖後輪時有一道朝彎外拋的泥土扇面。濕路留下深色泥粒，沒有乾塵。
    const lateral = clamp(p.vl, -3, 3) * .74;
    const dry = 1 - smooth(.04, .30, Math.max(moist, this.film * .58));
    this.dust += dt * dry * ((soil ? Math.min(18, v * 1.8) : 0) + (soil ? 22 : 10) * slip);
    while (this.dust >= 1 && dry > 0) {
      this.dust--;
      const out = (R() - .5) * (1.1 + slip) + lateral, f = v * (.1 + .17 * R());
      this.spawn(x, y, z, f * hx - hz * out, .3 + R() * .54 + .4 * slip, f * hz + hx * out,
        .64 + R() * .45, .18 + R() * .16 + .18 * slip, DUST, .36, .27, .17,
        dry * (soil ? .17 + .09 * slip : .11), .78 + slip * .36);
    }
    const wet = Math.max(moist, this.film);
    this.scatter += dt * Math.min(104, v * (1.68 * leaf + 6.1 * slip + 1.9 * wet) + (p.bush || 0) * 29);
    while (this.scatter >= 1) {
      this.scatter--;
      const out = lateral + (R() - .5) * (1.7 + 3.4 * slip);
      const f = v * (.11 + R() * (.27 + slip * .36)), vx = hx * f - hz * out, vz = hz * f + hx * out;
      const up = .98 + R() * (1.9 + 1.2 * slip);
      if (wet > .13 && R() < wet * (.87 - .43 * slip)) {
        this.spawn(x, y + .035, z, vx, up * .86, vz, .19 + R() * .22, .044 + .039 * R(), DROP, .68, .79, .85, .52);
      } else this.fragment(x, y, z, vx, up, vz, R() < Math.min(1, leaf * 1.45) * (1 - .62 * slip), moist, slip);
    }
  }
  fragment(x, y, z, vx, up, vz, leaf, wet, force) {
    const R = this.R, spin = (R() < .5 ? -1 : 1) * (5 + 15 * R());
    if (leaf) {
      const k = .64 + .8 * R();
      this.spawn(x, y + .05, z, vx, up, vz, .42 + .26 * R(), .062 + R() * .048, LEAF,
        .13 * k, .185 * k, .036, .93, 0, spin);
    } else {
      const k = (.61 + R() * .86) * (1 - .47 * wet);
      this.spawn(x, y, z, vx, up, vz, .24 + .107 * up, .026 + R() ** 2 * (.019 + .034 * force),
        CLOD + .95 * R(), .083 * k, .056 * k, .029 * k, 1, 0, spin);
    }
  }
  splash(p, props, depth) {
    const { front, rear } = this.contact;
    if (!front.on && !rear.on) return;
    const R = this.R, hx = Math.sin(p.yaw), hz = -Math.cos(p.yaw);
    const v = Math.min(12, p.speed), k = sat((v - 1) / 8) * smooth(.012, .17, depth);
    // 取各輪正下方的水面。前輪推開一對弧形水簾，後輪只帶起較低的水絲。
    for (let w = 0; w < 2; w++) {
      const a = w ? rear : front;
      if (!a.on) continue;
      const wl = p.t.water(a.x, a.z);
      if (!(wl > a.y - .015) || !Number.isFinite(wl)) continue;
      if (p.t.zone === 'ground') props.wake(a.x, a.z, (.30 + .68 * k) * (w ? .68 : 1));
      for (let side = -1; side <= 1; side += 2) {
        const n = Math.ceil(1 + k * (w ? 2.6 : 4.7));
        const rate = (.33 + .8 * k) * (w ? .76 : 1);
        const x = a.x - hz * side * .07, z = a.z + hx * side * .07;
        for (let i = 0; i < n; i++) {
          const u = (i + R()) / n, out = (.61 + u * 2.35) * rate * side;
          const up = (.76 + (1 - u * u) * 2.32 + R() * .49) * rate;
          const f = v * ((w ? .27 : .66) + R() * .23 - u * .26);
          this.spawn(x, wl + .03, z, hx * f - hz * out, up, hz * f + hx * out,
            Math.min(.52, .085 + .15 * up), .048 + .068 * R() ** 2, DROP, .81, .90, .98, .52 + .37 * R());
        }
        if (!w && k > .24) this.spawn(x, wl + .045, z,
          hx * v * .41 - hz * side * rate, .52 + .63 * k, hz * v * .41 + hx * side * rate,
          .36, .23, SPRAY, .71, .86, .94, .15 * rate, 1.13);
      }
    }
  }
  impact(p, e, moist) {
    const R = this.R, { front, rear } = this.contact;
    const slide = e.type === 'slide', land = e.type === 'land', crash = e.type === 'crash';
    const force = slide ? e.k : sat((e.imp || e.v || 0) / 6.5);
    const n = Math.ceil(slide ? 1 + 4 * force : crash ? 16 + 8 * force : 4 + 13 * force);
    const wet = Math.max(moist, this.film * .72), leafy = smooth(.03, .28, p.grass || 0);
    const hx = Math.sin(p.yaw), hz = -Math.cos(p.yaw);
    // 摔車時隨後的身體著地事件有自己的落點，第一下只打散輪邊一小片。
    const x = e.x ?? p.x, z = e.z ?? p.z, y = p.t.height(x, z), wl = p.t.water(x, z);
    if (wl > y + .025) {
      if (!slide && !land) for (let i = 0; i < n; i++) {
        const a = R() * 6.283, s = (.7 + R()) * (1 + force);
        this.spawn(x, wl + .03, z, Math.cos(a) * s, 1 + R() * 3.5 * force, Math.sin(a) * s,
          .32 + .2 * R(), .05 + .06 * R(), DROP, .83, .93, .98, .79);
      }
      return;
    }
    for (let i = 0; i < n; i++) {
      const wheel = slide || (land && (!rear.on || i % 2)) ? front : rear;
      const at = (land || slide) && wheel.on;
      const a = R() * 6.283, s = (.75 + 1.75 * force) * (.39 + .81 * R());
      const sideways = land ? (i & 2 ? 1 : -1) * (.65 + .88 * force) : slide ? -clamp(p.lean * 3.2, -1.7, 1.7) : crash ? (p.crashSide || 0) * .9 : 0;
      const vx = Math.cos(a) * s - hz * sideways, vz = Math.sin(a) * s + hx * sideways;
      const spread = land ? .10 : .068;
      const px = (at ? wheel.x : x) + vx * spread, pz = (at ? wheel.z : z) + vz * spread;
      const py = (at ? wheel.y : y) + .066 + .2 * (p.grass || 0);
      if (wet < .25 && i % (leafy > .5 ? 5 : 3) === 0) {
        this.spawn(px, py, pz, vx, .25 + .59 * R(), vz, .56 + .32 * R(), .14 + .23 * R(),
          DUST, .35, .26, .165, (.17 + force * .11) * (1 - wet * 4), .86);
      } else if (R() < wet * .69) {
        this.spawn(px, py, pz, vx, 1 + 2 * R(), vz, .31, .07, DROP, .72, .79, .84, .57);
      } else this.fragment(px, py, pz, vx, 1.15 + R() * (1.4 + force) + (land ? .48 : 0), vz, R() < leafy, moist, force);
    }
  }
  beacon(x, y, z) {
    const R = this.R;
    for (let i = 0; i < 10; i++) {
      const a = R() * 6.28, s = .3 + R(), j = .15 + R() * .45;
      const dx = Math.cos(a), dz = Math.sin(a);
      this.spawn(x + dx * j, y + .04, z + dz * j, dx * s, .2 + R() * .5, dz * s,
        .8 + R() * .9, .10 + R() * .16, DUST, .42, .33, .22, .22, .98);
      if (i & 1) this.spawn(x, y + .1, z, dx * s * 1.5, 1.5 + R() * 2, dz * s * 1.5,
        .7 + R() * .5, .056, LEAF, .13, .16, .05, .9, 0, 9);
    }
  }
}
