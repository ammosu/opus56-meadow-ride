import { tr } from '../locale.js';
// 第一章只在湖岸遠望。以實際水線為準，保留沿岸騎行和離開的自由。
export class LakeBoundary {
  constructor(data) {
    this.data = data;
    this.message = '';
    this.hold = 0;
  }

  ride(g, input, dt) {
    const p = g.phys, lake = this.data.lake;
    this.message = '';
    if (g.state !== 'ride' || g.W3.zone !== 'ground' || !lake) {
      if (g.state !== 'photo') this.hold = 0;
      return input;
    }
    const x = p.x - lake.x, z = p.z - lake.z, r = Math.hypot(x, z);
    if (r > lake.r + 125) { this.hold = 0; return input; }
    const nx = r ? x/r : 1, nz = r ? z/r : 0;
    const height = d => this.data.height(lake.x + nx*d, lake.z + nz*d) - lake.level;
    // 水線凹凸幅度超過五十公尺，實際測量這個方向的岸。只在湖邊取樣。
    let lo = 0, hi = lake.r + 90;
    for (let i=0; i<10; i++) {
      const mid = (lo+hi)/2;
      if (height(mid)>0) hi=mid;
      else lo=mid;
    }
    const gap = r-hi;
    const inward = -(nx*p.vx + nz*p.vz);
    const facing = nz*Math.cos(p.yaw) - nx*Math.sin(p.yaw);
    this.hold = Math.max(0,this.hold-dt);
    // 即使衝過岸邊、從水中舊檔進入，也不能停在巨像腳下。
    if (gap < -1 && height(r) < 0) {
      const bank = hi+8;
      const {dist,peak} = p;
      p.reset(lake.x+nx*bank, lake.z+nz*bank, Math.atan2(nx,-nz));
      p.dist=dist; p.peak=peak;
      g.cam.snap();
      this.hold=3.5;
    }
    if (this.hold>0) {
      this.message=tr("湖水太深，已回到岸上");
      return input;
    }
    if (gap>65 || p.crash || (inward<.3 && (p.speed>1 || facing<.35))) return input;
    this.message=gap>22 ? tr("巨像就在湖心，留在岸上看吧") : tr("水太深了，快沿著湖岸轉彎");
    if (gap>Math.min(22, 2+inward*inward/12) || inward<1 || facing<.35) return input;
    return {...input,pedal:0,sprint:false,brake:Math.max(input.brake,.72),back:false};
  }
}
