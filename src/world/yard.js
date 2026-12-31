import { tr } from '../locale.js';
// 村子的地基。x 朝山頂出發方向的右手邊，z 朝車尾。西坡的路要從田和車棚之間穿出去。
import { SUMMIT } from './layout.js';
export const HOUSE = { x: -8, z: 1.12, w: 6.8, d: 6.6, h: .64 };
export const SHED = { x: 8.5, z: 5.9, w: 6.8, d: 5.3, h: 3.12 };
export const BEDS = [-4.12,-5.74,-7.36];
// 肩膀和頭會轉，兩腳始終站在同一對木板上。廊下的陰影跟擺人的位置共用。
export const WORKERS = [
  { x:-2.974,z:-.71,yaw:1.42,size:1 },
  { x:-3.92,z:1.13,yaw:-.18,size:.924 }
];
export const boot = k => ({ x:.116*k, z:.074*k-.05 });
const C = Math.cos(SUMMIT.yaw), S = Math.sin(SUMMIT.yaw);
const point = (x,z) => ({ x: SUMMIT.x + C * x - S * z, z: SUMMIT.z + S * x + C * z });
export function yardBlocks() {
  const a = [];
  const add = (x,z,r,h) => a.push({ ...point(x,z), r, h, kind:'rock', why:tr("撞到矮牆") });
  for (const H of [HOUSE, SHED]) {
    const n = H === HOUSE ? 6 : 5;
    for (let j = 0; j < n; j++) for (let i = 0; i < 6; i++)
      add(H.x + H.w * ((i + .5) / 6 - .5), H.z + H.d * ((j + .5) / n - .5), .65, 6);
  }
  for (let i = 0; i < 8; i++) add(-3.82, HOUSE.z - 2.95 + i * .84, .81, 2);
  for (let i = 0; i < BEDS.length; i++) for (let j = 0; j < 6; j++) add(-12.5 + j * .92 - i * .39, BEDS[i], .67, 1);
  add(-2.42,-2.47,.45,.64);
  return a;
}
