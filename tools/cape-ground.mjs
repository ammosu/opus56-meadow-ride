import assert from 'node:assert/strict';
import {buildCape} from '../src/scenic/headland.js';
import {smooth} from '../src/core/noise.js';

const parts=[];
const counts={};
const land={
  flush(){},
  add:grid=>parts.push(grid),
  place:(shape,kind,pos)=>{
    assert(Number.isFinite(pos.x+pos.y+pos.z));
    if(kind==='SCRUB')assert(pos.y>=4);
    counts[kind]=(counts[kind]||0)+1;
  }
};
const map=buildCape(land,(a,b,step,n,fn)=>{
  assert.equal((b-a)/step,n-1);
  return Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>fn(a+step*i,j)[0]));
});
const {data,width,height}=map.image;
assert.equal(parts.length,2);
assert.equal(width,parts[0].length+parts[1].length);
assert.equal(height,parts[0].length);
let offset=0;
for(const grid of parts){
  const n=grid.length;
  let shore=0,peak=0;
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
    const v=grid[i][j],value=data[j*width+offset+i];
    assert.equal(value,Math.round(255*smooth(-5.6,.5,v.y)));
    if(!i||!j||i===n-1||j===n-1)assert.equal(value,0);
    if(value&&value<255)shore++;
    peak=Math.max(peak,v.y);
  }
  console.log({n,shore,peak});
  assert(peak>30&&shore>100);
  offset+=n;
}
assert(counts.SCRUB>0&&counts.CLIFF>0);
console.log('海岸高度與浪帶一致，兩區邊界皆為水面',counts);
