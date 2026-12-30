import assert from 'node:assert/strict';
import {buildCape} from '../src/scenic/headland.js';
import {strip} from '../src/scenic/landscape.js';
import {rng,smooth} from '../src/core/noise.js';

const parts=[];
const counts={};
const land={
  rand:rng(5683),
  flush(){},
  add:grid=>parts.push(grid),
  place:(shape,kind,pos)=>{
    assert(Number.isFinite(pos.x+pos.y+pos.z));
    if(kind==='SCRUB')assert(pos.y>=4);
    counts[kind]=(counts[kind]||0)+1;
  }
};
const {data,width,height}=buildCape(land,strip).image;
assert.equal(parts.length,3);
for(const grid of parts){
  const p=grid.attributes.position;
  let shore=0,peak=0;
  for(let i=0;i<p.count;i++){
    const x=-p.getX(i),y=p.getY(i),z=32-p.getZ(i);
    assert(x>0&&x<width-1&&z>0&&z<height-1);
    const value=data[z*width+x];
    assert.equal(value,Math.round(255*smooth(-5.6,.5,y)),[x,y,z,i].join());
    if(value&&value<255)shore++;
    peak=Math.max(peak,y);
  }
  console.log({shore,peak});
  assert(peak>30&&shore>100);
}
for(let i=0;i<width;i++)assert.equal(data[i]+data[(height-1)*width+i],0);
for(let i=0;i<height;i++)assert.equal(data[i*width]+data[(i+1)*width-1],0);
assert(counts.SCRUB>0&&counts.REEF>0);
console.log('三區海岸高度與浪帶一致',counts);
