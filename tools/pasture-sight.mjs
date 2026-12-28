// 估算一般下坡視線內的羊。這裡只判斷地形，林木和車手遮擋另看實機截圖。
import {nodeTerrain} from './node-terrain.mjs';
import {Life} from '../src/world/life.js';
import {hoofHeights} from '../src/world/sheep.js';
import {Group} from 'three';
import assert from 'node:assert/strict';
const data=nodeTerrain(), trail=data.world.trail;
const life=new Life(data,{landShadows:new Group()});
let feet=0;
for(const s of life.sheep){
  const a=Math.sin(s.yaw),b=Math.cos(s.yaw);
  s.y=data.height(s.x,s.z);
  hoofHeights(s,data);
  for(const [x,z,offset] of [[-.112,-.27,s.frontL],[.112,-.27,s.frontR],[-.112,.29,s.backL],[.112,.29,s.backR]]){
    const expected=data.height(s.x+s.sc*(x*b+z*a),s.z+s.sc*(z*b-x*a));
    assert(Math.abs(s.y+offset-expected)<.0001);
    feet++;
  }
}
console.log('斜坡蹄位',feet);

function countAt(i){
  const [x,z]=trail[i], [tx,tz]=trail[i+3];
  const len=Math.hypot(tx-x,tz-z);
  const dx=(tx-x)/len,dz=(tz-z)/len;
  const y=data.height(x,z)+1.75;
  let n=0;
  for(const s of life.sheep){
    const u=s.x-x,v=s.z-z;
    const along=dx*u+dz*v,offset=Math.abs(dz*u-dx*v);
    if(along<3||along>35||offset>along*.77||offset<1.2)continue;
    const h=data.height(s.x,s.z)+.68*s.sc;
    let clear=true;
    for(let j=1;j<along;j+=1){
      const t=j/along;
      if(data.height(x+t*u,z+t*v)+.18>=y+(h-y)*t){clear=false;break}
    }
    if(clear)n++;
  }
  return n;
}
const seen=trail.slice(0,-3).map((_,i)=>countAt(i));
let from=-1;
for(let i=0;i<seen.length;i++){
  if(seen[i]>=2){if(from<0)from=i;continue}
  if(from<0)continue;
  const high=Math.max(...seen.slice(from,i));
  console.log(from,'至',i-1,'最多',high,'隻，位置',seen.indexOf(high,from));
  from=-1;
}
console.log('可看見兩隻以上的位置',seen.filter(n=>n>=2).length,'/',seen.length);
console.log('單隻三角形',life.sg.index.count/3,'全群',life.sg.index.count*life.sheep.length/3);
for(const i of [4,31,173,315,473,618]){
  const [x,z]=trail[i],p={x,z,yaw:0,speed:0};
  life.update(1,.016,p,{position:p},0);
  const near=life.sg.instanceCount,far=life.farSheep.instanceCount;
  const tris=near*life.sg.index.count/3+far*life.farSheep.index.count/3;
  console.log(i,'近景',near,'遠景',far,'三角形',tris,'視野內估計',seen[i]);
  assert.equal(life.drawnSheep,life.sheep.filter(s=>s.home.visible).length);
  assert.equal(life.drawnSheep,near+far);
  assert(tris<=life.drawnSheep*life.sg.index.count/3);
}
const s=life.sheep[0],cam={position:{x:s.x+90,z:s.z},fov:65};
const rider={...cam.position,speed:0,yaw:0};
life.update(2,.016,rider,cam,720);
assert(s.coarse);
cam.fov=12;
life.update(2,.016,rider,cam,720);
assert(!s.coarse);
