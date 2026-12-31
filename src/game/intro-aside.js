// 開場岔出去的兩個鏡頭：主角一問，畫面先拉去湖中的巨像，再落到谷底石桌，最後切回騎士。
// 山頂那段的時鐘（sc.t）停在 ASIDE_AT，這裡走自己的時間。人物動作和既有鏡位都不必重排。
import * as THREE from 'three';
import { lerp, smooth } from '../core/noise.js';
import { ASIDE_AT, ASIDE_END, ASIDE_BACK, LIFT, VALLEY } from './words.js';

const CUT = .24;
const dip = (t, at) => smooth(0, CUT, Math.abs(t - at));

export class IntroAside {
  constructor(g) {
    this.g = g;
    this.t = -1;
    this.done = false;
    this.m = new THREE.Matrix4();
    this.q = new THREE.Quaternion();
    this.a = new THREE.Vector3();
  }
  get on() { return this.t >= 0; }

  // 回傳 true 時山頂的時鐘先停著。直接跳到後段時刻的鏡位不會觸發。
  step(sc, dt) {
    const c = this.g.camera;
    if (this.on) {
      this.t += dt;
      if (this.t < ASIDE_END) return true;
      sc.t = ASIDE_BACK;
      this.stop();
      return false;
    }
    if (!this.done && sc.t >= ASIDE_AT && sc.t - dt < ASIDE_AT) {
      this.done = true;
      this.t = 0;
      this.from = { p: c.position.clone(), q: c.quaternion.clone(), f: c.fov };
      this.hill = this.g.watcher.prepare();
      return true;
    }
    return false;
  }

  camera(dt) {
    const g = this.g, t = this.t, still = g.cam.reduced;
    if (t >= VALLEY) {
      this.hide();
      this.table(still ? .85 : smooth(VALLEY, ASIDE_END + .4, t));
    } else {
      // 山頂離湖兩公里多，巨像平常不畫。只在這幾秒借出來，走完就放回原地。
      this.hill.update(dt);
      this.ripple(dt);
      g.watcher.shaft.visible = false;
      g.watcher.group.visible = true;
      if (t < LIFT && !still) this.lift(t);
      else this.lake(still ? .6 : smooth(LIFT - .8, VALLEY + .8, t));
    }
    g.fade = Math.min(dip(t, still ? 0 : LIFT), dip(t, VALLEY), dip(t, ASIDE_END));
  }

  // 從騎士身旁升起，轉頭往湖面看。起點就是上一格的機位，中間沒有切點。
  lift(t) {
    const c = this.g.camera, h = this.hill, k = smooth(0, LIFT, t);
    c.position.copy(this.from.p);
    c.position.y += 16 * k;
    const goal = this.aim(this.a.set(h.x, this.g.data.lake.level + 20, h.z));
    c.quaternion.copy(this.from.q).slerp(goal, smooth(0, .72, k));
    this.lens(lerp(this.from.f, c.aspect < 1 ? 15 : 9, k));
  }

  // 站在湖南側的低空，四條腿、背上的山丘和頭環都在畫面裡。
  lake(k) {
    const c = this.g.camera, h = this.hill, y = this.g.data.lake.level, tall = c.aspect < 1;
    const a = lerp(.62, .42, k), d = lerp(230, 165, k);
    c.position.set(h.x + Math.sin(a) * d, y + lerp(20, 12, k), h.z + Math.cos(a) * d);
    c.quaternion.copy(this.aim(this.a.set(h.x, y + (tall ? 13 : 15), h.z)));
    this.lens(tall ? 46 : 27);
  }

  // 落到石桌前。高度貼著地形讓一點，不會鑽進坡裡。
  table(k) {
    const g = this.g, c = g.camera, T = g.story.world.table, tall = c.aspect < 1;
    T.localToWorld(c.position.set(lerp(-13, -2.5, k), 0, lerp(30, 5.4, k)));
    const ground = g.data.height(c.position.x, c.position.z);
    c.position.y = Math.max(ground + 1.3, T.position.y + lerp(15, 2.1, k));
    c.quaternion.copy(this.aim(T.localToWorld(this.a.set(0, tall ? .3 : .45, 0))));
    this.lens(tall ? 58 : 40);
  }

  // 腳邊的水波。watcher 看不見巨像時每格都會清掉波源，所以自己記，畫之前再填回去。
  ripple(dt) {
    const hill = this.hill, quiet = this.g.cam.reduced ? .4 : 1;
    this.waves ??= hill.legs.map((L, i) => ({ x: L.pos.x, z: L.pos.z, t: .4 + i * .9 }));
    for (const w of this.waves) w.t += dt;
    for (const e of hill.ev) if (e.type === 'step') {
      this.waves.push({ x: e.x, z: e.z, t: 0 });
      if (this.waves.length > 6) this.waves.shift();
    }
    hill.ev.length = 0;
    this.waves.forEach((w, i) => this.g.watcher.uniforms.uSteps.value[i].set(w.x, w.z, w.t, quiet));
  }

  aim(target) {
    const c = this.g.camera;
    c.up.set(0, 1, 0);
    return this.q.setFromRotationMatrix(this.m.lookAt(c.position, target, c.up));
  }
  lens(fov) {
    const c = this.g.camera;
    c.fov = fov;
    c.updateProjectionMatrix();
    c.updateMatrixWorld();
  }

  hide() {
    if (!this.hill) return;
    const { group, lake, uniforms } = this.g.watcher;
    for (const w of uniforms.uSteps.value) w.z = 10;
    // 巨像回到起步的位置，第三趟從哪裡走起，和沒看過開場時一樣。
    this.hill.t = 0;
    this.hill.reset(lake.x, lake.z, 1.9);
    group.visible = false;
    this.hill = null;
  }
  // 演完、略過、離開主線都走這裡。
  stop() {
    this.hide();
    if (this.on) this.g.fade = 1;
    this.t = -1;
  }
}
