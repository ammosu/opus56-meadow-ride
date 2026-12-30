import {Landscape} from '../src/scenic/landscape.js';
import {Route} from '../src/scenic/route.js';
import {rng} from '../src/core/noise.js';
import {Vector3,Mesh,MeshBasicMaterial,Raycaster,DoubleSide} from 'three';
import assert from 'node:assert/strict';

// 對實際三角網格向下投射，包含根部跨過分段邊界的情況。
const soil=new Map(),ends=[];
const material=new MeshBasicMaterial({side:DoubleSide});
const forest=Object.assign(Object.create(Landscape.prototype),{
  route:new Route('forest'),rand:rng(1229),bushes:[],trees:[],
  add(g,kind){
    if(kind==='ROOT'){
      // 每條根的最後一排頂點都必須埋入實際三角網格。
      const pos=g.attributes.position;
      let start=0;
      let index=0;
      while(start<pos.count){
        const cols=g.index.getX(index+2)-start;
        assert(cols===4||cols===6);
        index+=6*(cols-1)*(cols===6?7:3);
        start+=cols*(cols===6?8:4);
        for(let j=start-cols;j<start;j++)ends.push(new Vector3().fromBufferAttribute(pos,j));
      }
      assert.equal(start,pos.count);
    }
    if(kind==='DUFF')soil.set(this.chunk.start,new Mesh(g,material));
  },
  place(){},
  beam(a,b,d,c,shape){
    if(shape==='cedar'||(shape==='trunk'&&b.y-a.y>12))ends.push(a);
  }
});
for(let s=-80;s<=forest.route.length;s+=80){
  forest.chunk={start:s};
  forest.surface(s,s+80);
  forest.verge(s,s+80);
}
let gaps=0,worst=-Infinity,count=0;
const ray=new Raycaster();
ray.ray.direction.set(0,-1,0);
for(const p of ends){
  if(-p.x<0||-p.x>forest.route.length)continue;
  const g=soil.get(Math.floor(-p.x/80)*80);
  ray.ray.origin.copy(p).add(new Vector3(0,8,0));
  const [hit]=ray.intersectObject(g,false);
  assert(hit);
  const diff=p.y-hit.point.y;
  if(diff>0)gaps++;
  worst=Math.max(worst,diff);
  count++;
}
console.log('地表接合',count,'高於表面',gaps,'最高差值',worst);
assert(count>6000&&gaps===0);
