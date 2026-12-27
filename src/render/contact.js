// 車輪和草地的視覺接觸。只讀避震、地面法線與這一格已擺好的車架。
import { WR } from '../bike/physics.js';
import { sat } from '../core/noise.js';

function wheel() { return { on: false, x: 0, y: 0, z: 0, slip: 0 }; }

function printWheel(grass, i, trace, part, p, down, slip) {
  const before = trace.on;
  trace.on = !!down;
  if (!down) return;
  // 把朝地面的向量投到輪圈平面，轉把、壓彎、懸吊行程都跟著輪軸走。
  const a = part.matrixWorld.elements, n = p.n;
  const d = a[0] * n.x + a[1] * n.y + a[2] * n.z;
  const r = WR / Math.sqrt(Math.max(.04, 1 - d * d));
  const x = a[12] + (a[0] * d - n.x) * r, z = a[14] + (a[2] * d - n.z) * r;
  const dx = x - trace.x, dz = z - trace.z, l = Math.hypot(dx, dz);
  const join = before && l < 2, moving = join && l > .003;
  const vx = moving ? dx / l : Math.sin(p.yaw), vz = moving ? dz / l : -Math.cos(p.yaw);
  trace.slip = sat(slip) * sat((p.speed - .7) * .7);
  if (!join || l > .0003) grass.stamp(i, join ? trace.x : x, join ? trace.z : z, x, z,
    vx, vz, .226 + .079 * trace.slip, 1 + trace.slip);
  trace.x = x; trace.y = a[13] + (a[1] * d - n.y) * r; trace.z = z;
}

export class Contact {
  constructor() {
    this.front = wheel(); this.rear = wheel();
    this.clear();
  }
  clear() {
    this.zone = null; this.soil = this.body = this.front.on = this.rear.on = false;
  }
  update(p, rig, grass, dt) {
    const world = p.t, zone = world.zone;
    if (zone !== this.zone) {
      this.clear(); this.zone = zone;
      // 井下、光路和島上共用平面座標，不共用地面的壓痕。
      grass.old.set(1e6, 1e6);
    }
    const soil = this.soil = rig.root.visible && (zone === 'ground'
      ? !(world.ramp && world.rampH(p.x, p.z) > -1e8)
      : zone === 'isle' && (p.cv.grass > .01 || p.depth > .01));
    if (!soil) { this.body = this.front.on = this.rear.on = false; return; }
    const riding = !p.crash;
    printWheel(grass, 0, this.front, rig.wF, p, riding && p.onF, (p.wash - .1) * 2.1);
    printWheel(grass, 1, this.rear, rig.wR, p, riding && p.onR, (p.skid - .38) * 1.7);
    const hx = Math.sin(p.yaw), hz = -Math.cos(p.yaw);
    if (p.crash && p.rag) {
      const P = p.rag.P, sd = p.crashSide * .5;
      const low = p.crashT < 1.8 && P[1] - world.height(P[0], P[2]) < .75;
      if (low) {
        const x = this.body ? this.bx : P[0], z = this.body ? this.bz : P[2];
        grass.stamp(2, x, z, P[0], P[2], P[0] - x + hx * .01, P[2] - z + hz * .01, .84, .78);
        this.bx = P[0]; this.bz = P[2];
      }
      this.body = low;
      if (p.ground > .4) grass.stamp(3, p.x, p.z, p.x - hz * sd, p.z + hx * sd, -hz * sd, hx * sd, .75, .72);
    } else {
      this.body = false;
      if (p.foot > .5 && p.ground > .4) grass.stamp(2, p.x + hz * .3, p.z - hx * .3,
        p.x + hz * .3, p.z - hx * .3 + .01, hz, -hx, .19, .86);
      // 只有兩輪間的長草被腳踏和車架撥開，這一段不印泥，也不在空中連線。
      if (this.front.on && this.rear.on && p.grass > .06)
        grass.stamp(3, this.rear.x, this.rear.z, this.front.x, this.front.z,
          hx, hz, .43 + .21 * sat(p.grass), .685 + .22 * sat(p.grass));
    }
    grass.trample(p.x, p.z, dt);
  }
}
