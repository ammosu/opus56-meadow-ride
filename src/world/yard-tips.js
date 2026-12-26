// 當晚把石桌上的小費帶回屋簷下。只有收據裡有的那包會出現在工作桌上。
import * as THREE from 'three';
import { Lot } from './yard-mesh.js';
import { V } from './build.js';
import { HOUSE } from './yard.js';
import { TIPS } from '../game/delivery.js';
import { smooth, rng } from '../core/noise.js';

const at=V(-3.511,HOUSE.h+.806,-.357);
const cloth=0x53767a, cream=0xdfc593;
function blanket(n){
  const b=new Lot(), R=rng(423+n);
  // 摺了三層的舊布。用零件底面到布的距離，先算日光照不進去的地方。
  const edge=(x,z)=>n===0? Math.max(Math.abs(x)-.115,Math.abs(z)-.071):
    n===1?Math.hypot(Math.abs(x)-.088,z)-.088:
      Math.min(Math.abs(Math.hypot(x,z*1.52)-.198)*.82-.024,
               Math.max(Math.abs(x)-.024,Math.abs(z)-.154));
  const dark=[.061,.126,.15],warm=[.66,.452,.201];
  const Z=[-.204,-.198,-.184,-.18,-.168,-.158];
  for(let i=0;i<22;i++)Z.push(-.149+.014*i);
  Z.push(.158,.164,.172,.178,.191,.195,.20,.208);
  const cols=35;
  for(let j=0;j<Z.length;j++){
    const stripe=[1,3,29,31,33].includes(j);
    for(let i=0;i<=cols;i++){
      const t=i/cols, x=(t-.5)*.542,z=Z[j];
      const e=Math.max(.88-3.9*(.27-Math.abs(x)),.98-7.8*(.199-Math.abs(z)),0);
      const u=x+.003*Math.cos(z*48),v=z+.0037*Math.sin(x*38+.5);
      const h=.013+e*(.0021*Math.sin(x*68+z*41)+.0013*Math.cos(x*59+z*32));
      const k=(.84+.25*R())*(.24+.76*smooth(-.011,.041,edge(u,v)));
      const p=b.v(V(u,h,v),V(0,1,0),(stripe?warm:dark).map(q=>q*k),0);
      if(i&&j)b.ix.push(p-cols-2,p-1,p,p,p-cols-1,p-cols-2);
    }
  }
  for(let i=0;i<3;i++)b.block(.002*R(),.0021+i*.0039,-.001,.535+.006*R(),.004,.395+R()*.011,i===1?0x2a4648:cloth);
  for(const a of [-1,1]) for(let i=0;i<29;i++) {
    const z=-.187+i*.0131+.002*R();
    b.log(V(a*.262,.011,z),V(a*(.273+.012*R()),.003,z+.004*R()),.002,.002,R()>.73?cream:cloth);
  }
  return b.result(.984);
}
export function homeTips(g,root) {
  const groups=g.story.tips.gifts.map((o,i)=>{
    const parent=new THREE.Group();parent.name='桌上的'+TIPS[i];root.add(parent);
    parent.position.copy(at);parent.rotation.y=-.063;
    const pad=new THREE.Mesh(blanket(i),g.story.cargo.M.seed.m.material);
    const m=new THREE.Mesh(o.geometry,o.material);
    m.position.y=.013;
    parent.add(pad,m);parent.visible=false;
    return parent;
  });
  return scene=>{
    const n=scene?.kind==='rain' && scene.t>=.7 ? TIPS.indexOf(scene.res.tip) : -1;
    groups.forEach((m,i)=>m.visible=n===i);
  };
}
// 和原本的收據同一段時間，紙在左側或上方，零件在另一邊。
export function homeView(c,root,tip,sec) {
  const n=TIPS.indexOf(tip), v=c.aspect, tall=v<=1, k=smooth(.69,3.27,sec);
  const size=[.82,.98,1.23][n], low=innerHeight<554;
  // 以物件為原點，構圖的上和右都在像平面內。轉窄時先保留前後兩塊字的空間。
  const reach=tall?(innerHeight<510?2.56:low?1.84:innerHeight<690?1.54:1.275):Math.max(.639,1.09/v);
  const h=reach*size*(1.096-.096*k), dx=tall?0:Math.min(.178*h*v,.263*size);
  const dy=h*(tall?(innerHeight<510?.126:low?.103:.084):(innerHeight<345?-.131:-.083));
  const axis=V(.485-.035*k,.628,.648).normalize();
  const right=V(axis.z,0,-axis.x).normalize(), up=axis.clone().cross(right);
  const b=V(0,[.076,.054,.082][n],0).add(at).addScaledVector(right,-dx).addScaledVector(up,dy);
  // 小螢幕往後退會撞到屋簷。保留屋簷下的實體機位，額外的留白用視角取得。
  const length=Math.min(1.19-Math.max(dy,0)*.69,Math.max(.859*size,h*.786));
  const a=b.clone().addScaledVector(axis,length);
  c.position.copy(root.localToWorld(a));c.up.set(0,1,0);
  c.lookAt(root.localToWorld(b));
  c.fov=THREE.MathUtils.radToDeg(2*Math.atan(.5*h/length));
  c.updateProjectionMatrix();c.updateMatrixWorld();
}
