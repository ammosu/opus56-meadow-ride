// 回聲驛在山頂草徑起點的左手邊。局部座標 x 往右，z 往後，人物不靠近鏡頭。
import * as THREE from 'three';
import { villagers } from './yard-people.js';
import { homeTips, homeView } from './yard-tips.js';
import { eve } from './yard-rain.js';
import { buildYard } from './yard-mesh.js';
import { SUMMIT } from './layout.js';
import { lerp, smooth } from '../core/noise.js';
const V = (x, h, z) => new THREE.Vector3(x, h, z);
export class Village {
  constructor(g) {
    const { x,z,yaw } = SUMMIT;
    this.g = g; this.root = new THREE.Group(); this.root.position.set(x,g.data.height(x,z),z);
    this.root.rotation.y = -yaw; g.scene.add(this.root); this.root.updateMatrixWorld();
    buildYard(g, this.root);
    this.work = villagers(g, this.root);
    const light = eve(g,this.root), tips = homeTips(g,this.root);
    this.rain = (s,r) => { light(s,r); tips(s); };
  }
  parcel(tip,sec) { homeView(this.g.camera,this.root,tip,sec); }
  night(n,k) {
    const c=this.g.camera, tall=c.aspect<1;
    const [a,b,h,v]=[
      [V(2.04-.71*k,1.35+.11*k,-5.9+.58*k),V(-3.27,1.37,-1.2),41,65],
      [V(-11.8+k*.79,1.76+.32*k,-9.23),V(-7.54,1.25,-2.74),48,71],
      [V(5.5-1.76*k,6.2+k,-10.4-.9*k),V(-6.3,1.27,-1.5),45,61],
      [V(-.6-.45*k,1.89,2.6),V(-3.91,1.7,1.06),43,64]
    ][n];
    c.position.copy(this.root.localToWorld(a));c.up.set(0,1,0);
    c.lookAt(this.root.localToWorld(b));c.fov=tall?v:h;c.updateProjectionMatrix();c.updateMatrixWorld();
  }
  camera(t) {
    const cam = this.g.camera, tall = cam.aspect < 1;
    const shot = (p,q,h,v) => {
      cam.position.copy(this.root.localToWorld(p));
      cam.up.set(0,1,0); cam.lookAt(this.root.localToWorld(q));
      cam.fov = tall ? v : h; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    };
    if (t < 4.2) {
      const k = t / 4.2;
      if (tall) shot(V(9.3 - 1.6*k,9.4 - 1.8*k,-15.9 + k),V(-4.68,1.23,-1.66),47,72);
      else shot(V(5 - 1.3*k,6.8 - 1.7*k,-11 + k),V(-5.4,1.2,-1.75),47,67);
    } else if (t < 9) {
      const k = (t-4.2) / 4.8;
      shot(V((tall?4.81:4.25)-.6*k,1.94,tall?3.42:2.86),V(tall?-1.92:-2.7,1.32,tall?.118:.51),39,64);
    } else if (t < 13.7) {
      const k = (t-9) / 4.7;
      shot(V(tall?-.85:-.79,1.44 + .06*k,(tall?1.54:1.43) - .09*k),V(tall?-.30:-.23,1.08,.61),37,67);
    } else if (t < 19.9) {
      const k = (t-13.7)/6.2;
      shot(V(-2.4 + k,1.84 - .32*k,4.55),V(-.25,1.02,-.08),42,62);
    } else {
      const k = smooth(20,25.9,t), y = lerp(1.45,2.85,k);
      shot(V(.75 - 1.5*k,y,-2.55 - k*.47), V(-7.75 - 2*k,y - .68 + 1.45*k,1.08 - (tall?8.54:7.2)*k),46,65);
    }
  }
}
