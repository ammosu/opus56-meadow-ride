import { rng } from '../core/noise.js';

// 使用獨立亂數，羊的數量不會改變蘆葦、白鷺或螢火蟲的位置。
export function extendHerds(data, pasture, sheep) {
  const rand = rng(531);
  const homes = [pasture];
  for (const s of sheep) s.home = pasture;
  function flock(x, z, count) {
    const home = {x,z};
    const start = sheep.length;
    for (let i=0; i<count*15 && sheep.length-start<count; i++) {
      const a=rand()*Math.PI*2, r=2+Math.sqrt(rand())*11;
      const u=x+Math.sin(a)*r, v=z+Math.cos(a)*r;
      if (!grazable(data,u,v) || sheep.some(s=>Math.hypot(s.x-u,s.z-v)<2)) continue;
      if (data.coverAt(u,v,{}).pathDist<2.4) continue;
      sheep.push({home, x:u,z:v,tx:u,tz:v,yaw:a,v:0,ph:rand()*6,hd:1,
        t:rand()*8,st:'graze',sc:rand()<.26 ? .64 : .92+rand()*.22,look:0});
    }
    if (sheep.length>start) homes.push(home);
  }
  const trail = data.world.trail;
  if (trail) {
    for (const i of [21,67,182,319,465,590]) {
      const [x,z]=trail[i], [nx,nz]=trail[i+1];
      const k=(i%2 ? 12 : -12)/Math.max(.1,Math.hypot(nx-x,nz-z));
      flock(x+(nz-z)*k,z-(nx-x)*k,7);
    }
  } else {
    flock(-16,847,8);
    flock(18,630,7);
    flock(-226,-423,9);
  }
  flock(295,708,9);
  flock(-404,302,8);
  flock(376,222,7);
  return homes;
}

export function grazable(d,x,z) {
  if (d.water(x,z)>d.height(x,z)-.12 || d.normal(x,z,{}).y<.86) return false;
  let free=true;
  d.obstacles(x,z,.5,o=>{if(Math.hypot(o.x-x,o.z-z)<o.r+.55)free=false});
  return free;
}
