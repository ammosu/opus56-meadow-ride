import assert from 'node:assert/strict';
import {Group,Raycaster,Vector3} from 'three';
import {Landscape} from '../src/scenic/landscape.js';
import {Route} from '../src/scenic/route.js';
import {floorY} from '../src/scenic/ground.js';
import {wallCut,basinFront} from '../src/scenic/coast-verge.js';

// 跌水槽的溝底要全程露在坡面上，下端接到擋牆背後，不懸空也不被土埋住。
const route=new Route('coast'),scene=new Group(),w=route.width;
const land=new Landscape(scene,{landShadows:new Group(),casters:[]},route);
const ray=new Raycaster(),down=new Vector3(0,-1,0);
let low=Infinity,high=-Infinity,count=0;
for(let s=30;s<route.length;s+=120){
  const objects=land.chunks.find(c=>s>=c.start&&s<c.start+80).objects.filter(o=>o.parent===scene);
  const soil=objects.find(o=>!o.isInstancedMesh&&o.material.defines.BLUFF);
  const channel=objects.find(o=>o.geometry.name==='chute');
  assert(channel,'缺少跌水槽 '+s);
  const row=[];
  // 集水井由 basinFront 延伸到路緣外 1.62 公尺，前井緣寬 0.12。井緣須高於坡土與牆頂，井後才量溝底。
  // 井面兩側的坡土要低於壓頂，否則井腳會被斜切掉一角。
  for(const side of [-.5,.5]){
    ray.set(new Vector3(-s-side,route.level(s)+30,-route.bend(s)+w+basinFront(s)-.04),down);
    const [bank]=ray.intersectObject(soil,false);
    assert(bank.point.y<route.level(s)+1.065+wallCut(s),'坡土切過井面 '+s);
  }
  ray.set(new Vector3(-s,route.level(s)+30,-route.bend(s)+w+basinFront(s)+.06),down);
  const [rim]=ray.intersectObject(channel,false),[earth]=ray.intersectObject(soil,false);
  assert(rim.point.y>earth.point.y&&rim.point.y>route.level(s)+1.065+wallCut(s),'集水井低於四周 '+s);
  for(let u=-w-1.7;u>-w-7;u-=.4){
    ray.set(new Vector3(-s,route.level(s)+30,-route.bend(s)-u),down);
    const [a]=ray.intersectObject(soil,false),[b]=ray.intersectObject(channel,false);
    assert(a&&b,'取樣落空 '+s+' '+u);
    const d=b.point.y-a.point.y;
    row.push(d.toFixed(2));
    low=Math.min(low,d);high=Math.max(high,d);count++;
  }
  if(process.argv.includes('--rows'))console.log(s,row.join(' '));
}
console.log('跌水槽取樣',count,'離坡面',low.toFixed(3),'到',high.toFixed(3),'m');
assert(low>0&&high<.8);

// 里程石底部埋進砂礫，頂端低於下橫木，全部留在車道與欄杆之外。
const stones=land.chunks.flatMap(c=>c.objects).filter(o=>o.parent===scene&&o.geometry.name==='milestone');
let top=-Infinity,buried=-Infinity,inner=Infinity;
for(const mesh of stones){
  const p=mesh.geometry.attributes.position,v=new Vector3();
  for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i);
    const s=-v.x,u=-v.z-route.bend(s);
    inner=Math.min(inner,u-w);
    top=Math.max(top,v.y-route.level(s));
  }
  mesh.geometry.computeBoundingBox();
  const {min,max}=mesh.geometry.boundingBox;
  for(const x of [min.x,max.x])for(const z of [min.z,max.z])buried=Math.max(buried,min.y-floorY(route,x,z));
}
console.log('里程石',stones.length,'顆，最高',top.toFixed(3),'m，底部離地',buried.toFixed(3),'m，離車道',inner.toFixed(3),'m');
assert(stones.length===14&&top<.46&&buried<0&&inner>.4);
