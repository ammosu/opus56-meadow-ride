import { tr } from '../locale.js';
// 島面第 180 點右邊的試種地。屋前、燈桿和車都以同一個原點放置，物理不需要載入模型。
export const HOUSE = { x:-2.6, z:-10.2, w:10.4 };
export function markLawn(W) {
  const a=W.isle[180], b=W.isle[181], dx=b[0]-a[0], dz=b[1]-a[1];
  const yaw=Math.atan2(-dz,dx), c=Math.cos(yaw), s=Math.sin(yaw);
  const x=a[0]-s*12.5, z=a[1]-c*12.5;
  const put=(u,v,r,h,why)=>W.iob.push({x:x+c*u+s*v,z:z-s*u+c*v,r,h,kind:'rock',why,story:1});
  for(const u of [-3.7,-1.2,1.2,3.7]) put(HOUSE.x+u,HOUSE.z,2.3,5,tr("撞到屋子"));
  for(const i of [-1,1])put(HOUSE.x+i*5.9,HOUSE.z+3.06,.16,4,tr("撞到屋柱"));
  for(let i=0;i<7;i++)put(HOUSE.x+(i-3)*1.6,HOUSE.z+2.10,.915,3.4,tr("撞到窗台"));
  put(-.25,.35,.6,1.2,tr("撞到單車")); put(-6.35,4.35,.12,3,tr("撞到燈桿"));
  put(6.30,4.05,.12,3,tr("撞到燈桿")); put(6.15,.9,.42,.5,tr("撞到麻袋"));
  return {x,y:W.isleH(x,z),z,yaw};
}
