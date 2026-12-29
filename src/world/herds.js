import { rng } from '../core/noise.js';

// 使用獨立亂數，羊的數量不會改變蘆葦、白鷺或螢火蟲的位置。
export function extendHerds(data, pasture, sheep) {
  const rand = rng(531);
  const homes = [pasture];
  pasture.radius=56;
  for (const s of sheep) s.home = pasture;
  function flock(x, z, count, spread=11, bearing) {
    const home = {x,z,radius:23};
    const start = sheep.length;
    for (let i=0; i<count*15 && sheep.length-start<count; i++) {
      const a=rand()*Math.PI*2, r=2+Math.sqrt(rand())*spread;
      let u=x+Math.sin(a)*r, v=z+Math.cos(a)*r;
      // 沿坡等高處散開，盡量讓一家羊在路的同一側。
      if(bearing!==undefined){
        const along=r*Math.cos(a),across=r*.42*Math.sin(a);
        u=x+along*Math.cos(bearing)-across*Math.sin(bearing);
        v=z+along*Math.sin(bearing)+across*Math.cos(bearing);
      }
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
      const k=(i%2 ? 8 : -8)/Math.max(.1,Math.hypot(nx-x,nz-z));
      flock(x+(nz-z)*k,z-(nx-x)*k,7,10,Math.atan2(nz-z,nx-x));
    }
  } else {
    flock(-16,847,8);
    flock(18,630,7);
    flock(-226,-423,9);
  }
  flock(295,708,9);
  flock(-404,302,8);
  flock(376,222,7);
  if(trail){
    for(const [i,side] of [[9,-1],[477,-1],[632,-1]]){
      const [x,z]=trail[i], [nx,nz]=trail[i+1];
      const k=side*6/Math.max(.1,Math.hypot(nx-x,nz-z));
      flock(x-(nz-z)*k,z+(nx-x)*k,6,6,Math.atan2(nz-z,nx-x));
    }
  }
  // 風口避開陡側，巨石原留在石群的草地。從主線沿用相同的讓車與跟隨行為。
  flock(1281,309,8,10,1.34);
  flock(698,-1286,7,9,.34);
  flock(255,-510,6,8,.55);
  if(trail){
    flock(-1168,1054,8,12,1.06);
    flock(-804,1169,7,12,.32);
    flock(-978,799,6,9,.77);
    flock(-724,1371,8,11,1.02);
    // 山坡各留一處林間草地，羊群沿著緩坡分散，避開山稜與石群。
    flock(1084,544,9,14,1.2);
    flock(766,892,7,13,.36);
    flock(972,-1280,6,11,.78);
    flock(1298,-218,7,10,-.27);
    flock(525,999,6,9,1.12);
  }
  // 東坡出林後的上坡側草地。離開騎行線，保留一段讓車空間。
  flock(141,592,8,7,.59);
  pairLambs(sheep);
  return homes;
}

// 鈴聲愈遠，聽見的羊愈少。小羊跟著成羊走、轉向避障及讓車時都不打斷。
export function listenForBell(sheep,bell){
  for(const [i,s] of sheep.entries()){
    const d=Math.hypot(s.x-bell.x,s.z-bell.z);
    const sensitivity=.73+.23*Math.sin(1.82*i+1.4);
    if(d>Math.min(38,bell.R*sensitivity)||s.st!=='graze'||s.detour>0)continue;
    s.hearIn=.09+.33*Math.abs(Math.sin(4.31*i)) + d*.008;
  }
}

// 近處的羊先停下來。仍由原本的避車和跟群狀態決定能否抬頭。
export function hearLake(sheep,p,hill,time){
  for(const [i,s] of sheep.entries()){
    const d=Math.hypot(s.x-p.x,s.z-p.z);
    if(d>72 || s.detour>0 || !['graze','walk','look'].includes(s.st))continue;
    const start=time+.06+(i%5)*.12+(s.sc<.8?.23:0);
    s.lake={start,end:start+3.2+.5*Math.sin(i),x:hill.x,z:hill.z};
  }
}

export function lakeAttention(s,t){
  const a=s.lake;
  if(!a || t<a.start)return false;
  if(t>=a.end || s.detour>0 || !['graze','walk','look'].includes(s.st)){
    s.lake=null;
    return false;
  }
  s.st='look';s.t=a.end-t;
  return true;
}

export function hearBell(s,dt,distance){
  if(!(s.hearIn>0))return;
  s.hearIn-=dt;
  if(s.hearIn>0)return;
  if(distance>42||s.st!=='graze'||s.detour>0)return;
  s.st='look';s.alerted=true;
  s.t=1.4+.63*Math.abs(Math.cos(s.ph));
}

// 車道上的羊提早往側邊讓路。路旁的羊視車速與個體警覺度決定何時跑開。
export function avoidBike(s,i,speed,d,fw,sd){
  const passing=fw>0&&fw<3+speed*1.35&&Math.abs(sd)<2.8;
  const radius=3.3+Math.min(speed,14)*.48+.9*Math.sin(1.7*i);
  if(s.st==='run'){
    if(s.t<=0 && (speed<.5 || (!passing && d>radius+3.5))){
      s.st='look';s.t=2.4+Math.cos(i*1.2);
    }
  }else if(speed>.45 && (passing || d<radius)){
    s.st='run';s.t=.95+.5*Math.abs(Math.sin(i*2.14));
  }else if(d>46){
    s.alerted=false;
  }else if(!s.alerted && s.st==='graze' && d<24+11*Math.sin(i*2.1) && speed>1.2){
    s.alerted=true;
    s.st='look';
    s.t=2.2+1.1*Math.cos(i*3.7);
  }
}

export function pairLambs(sheep){
  for(const lamb of sheep){
    if(lamb.sc>=.84)continue;
    let best=Infinity;
    for(const adult of sheep){
      if(adult.home!==lamb.home||adult.sc<.84)continue;
      const d=(lamb.x-adult.x)**2+(lamb.z-adult.z)**2;
      if(d<best){best=d;lamb.adult=adult}
    }
  }
}

// 追上後再停下來吃草。起步和停下的距離不同，避免在臨界點來回踏步。
export function followFlock(s){
  if(s.st==='run'||s.detour>0)return;
  const a=s.adult;
  const homeDistance=(s.x-s.home.x)**2+(s.z-s.home.z)**2;
  const limit=s.home.radius;
  if(homeDistance>limit*limit || (s.st==='return' && homeDistance>(limit*.65)**2)){
    s.st='return';s.tx=s.home.x;s.tz=s.home.z;s.t=1;
    return;
  }
  if(a){
    const d=(a.x-s.x)**2+(a.z-s.z)**2;
    if(d>(s.st==='follow'?2.6:6)**2){
      s.st='follow';s.tx=a.x;s.tz=a.z;s.t=1;
      return;
    }
  }
  if(s.st==='follow'||s.st==='return'){s.st='graze';s.t=3+s.sc}
}

export function grazable(d,x,z) {
  if (d.water(x,z)>d.height(x,z)-.12 || d.normal(x,z,{}).y<.86) return false;
  let free=true;
  d.obstacles(x,z,.5,o=>{if(Math.hypot(o.x-x,o.z-z)<o.r+.55)free=false});
  return free;
}
