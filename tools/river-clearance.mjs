import assert from 'node:assert/strict';
import {Route} from '../src/scenic/route.js';
import {crossings,riverBridges} from '../src/scenic/bridges.js';
import {riverProfile} from '../src/scenic/reflections.js';
import {Matrix4} from 'three';

const route=new Route('river');
const tier=new Matrix4().makeScale(15,8,15).setPosition(-396,94,-224);
const profile=riverProfile(route,[224,268,316].map(z=>[new Matrix4().makeScale(14,90,14).setPosition(-396,45,-z)]),[[tier]]);
const {width,data}=profile.image;
const read=(u,v,c)=>data[(width*Math.floor(v)+Math.floor(u))*4+c];
for(let layer=0;layer<3;layer++){
  assert.equal(read((396+32)*.9,85,layer),255);
  assert.equal(read((396+32)*.9,94,layer),layer===0?255:0);
  assert.equal(read((396+32)*.9,102,layer),0);
  assert.equal(read((410+32)*.9,52,layer),0);
}
const edge=Math.floor((396+32+7.4)*.9);
assert.equal(read(edge,90,0),0);
assert.equal(read(edge,97,0),255);
for(const [i,s] of crossings.entries()){
  const x=(64+route.bend(s)+80)*2+i*640;
  // 橋面改以立體交點處理，遮罩只保留上方的拱、塔與纜索。
  assert.equal(read(x,21,3),0);
  let pixels=0;
  for(let u=i*640;u<(i+1)*640;u++)for(let y=24;y<profile.image.height;y++){
    if(read(u,y,3)>0)pixels++;
  }
  assert(pixels>100);
  assert.equal(read(x,8,3),0);
}
console.log('three skyline layers and three bridge profiles OK');
const boxes=[];
riverBridges({route,
  place(shape,kind,p,w,h,d){
    assert(['box','plank','flare'].includes(shape),shape);
    boxes.push({p,w,h,d});
  },
  beam(a,b,d){assert(Math.min(a.y,b.y)-d/2>8)}
});
for(const mid of crossings){
  let horizontal=Infinity,vertical=Infinity;
  for(let i=-100;i<=100;i++){
    const s=mid+i*.05;
    for(const {p,w,h,d} of boxes){
      if(Math.abs(p.x+s)>w/2)continue;
      const gap=Math.abs(p.z+route.bend(s))-d/2-route.width-.5;
      const height=p.y-h/2-route.level(s);
      if(height<3)horizontal=Math.min(horizontal,gap);
      if(gap<=0)vertical=Math.min(vertical,height);
    }
  }
  console.log(mid,'護欄外',horizontal.toFixed(2),'m 橋下',vertical.toFixed(2),'m');
  assert(horizontal>=2 && vertical>5);
}
