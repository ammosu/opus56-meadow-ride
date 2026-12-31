import { smooth } from '../core/noise.js';
import { SIZE, N, SUMMIT } from './layout.js';

// 沿東西向收近山腰，保留路點序號、谷底與湖景直線。外圍漸回原地圖，
// 山頂村附近留出原寬，避免改變出門的位置和方向。
function extent(x,z) {
  return smooth(670,990,z)*smooth(2000,1720,z)*smooth(1500,900,Math.abs(x));
}
export function mountainEast(x,z) {
  const top = smooth(900,1390,z);
  const dx = x + 180 - (SUMMIT.x+180)*top;
  return x - .258*extent(x,z)*(dx - top*Math.max(-26,Math.min(26,dx)));
}
function elevation(x,z,h) {
  return h - .30*Math.max(0,h-95)*smooth(600,750,z)*smooth(2010,1800,z)*smooth(1500,900,Math.abs(x));
}

// 舊檔的車頭也隨地形轉向。新檔直接讀世界座標。
export function mountainPosition([x,z,yaw]) {
  const X = mountainEast(x,z), dz = -Math.cos(yaw);
  return [X,z,X===x ? yaw : Math.atan2(mountainEast(x+Math.sin(yaw),z+dz)-X,-dz)];
}

// 高度與地表貼圖共用同一個單調座標轉換，逐列反查舊格點，僅在載入時做一次。
function reshape(grid,n,channels) {
  const cell=SIZE/n, row=grid.slice(0,n*channels);
  for(let j=0;j<n;j++){
    const z=(j+.5)*cell-SIZE/2;
    if(z<=600 || z>=2010)continue;
    const offset=j*n*channels;
    row.set(grid.subarray(offset,offset+row.length));
    let i=0;
    const at=k=>mountainEast((k+.5)*cell-SIZE/2,z);
    let left=at(0), right=at(1);
    for(let k=0;k<n;k++){
      const x=(k+.5)*cell-SIZE/2;
      while(right<x){left=right; right=at(++i+1)}
      const f=(x-left)/(right-left), source=(i+f+.5)*cell-SIZE/2;
      for(let c=0;c<channels;c++){
        const a=i*channels+c, v=row[a]+(row[a+channels]-row[a])*f;
        grid[offset+k*channels+c]=channels===1 ? elevation(source,z,v) : Math.round(v);
      }
    }
  }
}

export function shapeMountain(world,height,cover) {
  reshape(height,N,1);
  reshape(cover,world.coverN,4);
  const move=([x,z,...rest])=>[mountainEast(x,z),z,...rest];
  const path=T=>T.map(([x,z,h,w,s])=>[mountainEast(x,z),z,elevation(x,z,h),w,s]);
  // 出彎後延長濕草帶約六公尺，讓路況提醒先於湖景旁白。
  const zones = world.zones.map(move);
  zones.push([160, 595, 4.5, 1]);
  return {...world, zones, trail:path(world.trail),
    alts:Object.fromEntries(Object.entries(world.alts).map(([id,T])=>[id,path(T)])),
    cuts:world.cuts.map(T=>T.map(move)), ditches:world.ditches.map(T=>T.map(move)),
    ...Object.fromEntries(['trees','rocks','logs','haz','bumps'].map(key=>[key,world[key].map(move)]))};
}
