import assert from 'node:assert/strict';
import {Group,Raycaster,Vector3} from 'three';
import {Landscape} from '../src/scenic/landscape.js';
import {Route} from '../src/scenic/route.js';
import {floorY} from '../src/scenic/ground.js';

// 灌叢雖然從一點定位，八根枝條卻分散在一圈。檢查兩級模型實際畫出的根部。
for(const id of ['coast','river','forest']){
  const route=new Route(id);
  const land=new Landscape(new Group(),{landShadows:new Group(),casters:[]},route);
  const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0));
  const shrubs=new Set(land.bushes),trees=new Set(land.trees);
  const p=new Vector3();
  let count=0,maxGap=-Infinity,checked=0;
  for(const batch of land.props.batches){
    const bush=shrubs.has(batch.list[0]);
    if(!bush&&!trees.has(batch.list[0]))continue;
    const points=[];
    for(const level of [0,bush?1:2]){
      const {position,aT}=batch.main[level][0].geometry.attributes;
      const start=points.length;
      for(let i=0;i<position.count;i++){
        if(aT.getY(i)===0&&position.getY(i)<(bush?-.055:-.1))
          points.push(new Vector3().fromBufferAttribute(position,i));
      }
      assert(points.length>start,'缺少樹根頂點');
    }
    for(const [i,matrix] of batch.mats.entries()){
      const s=-batch.list[i][0];
      if(s<0||s>route.length)continue;
      for(const local of points){
        p.copy(local).applyMatrix4(matrix);
        const height=floorY(route,p.x,p.z);
        const gap=p.y-height;
        assert(gap<=0,`${id} ${s} m 根部外露 ${gap} m`);
        maxGap=Math.max(maxGap,gap);
      }
      // 抽驗地形插值，避免測試和植栽同時採用錯誤的三角面。
      if(count++%13!==0)continue;
      const chunk=land.chunks.find(c=>-p.x>=c.start&&-p.x<c.start+80);
      const kind={coast:'BLUFF',river:'BANK',forest:'DUFF'}[id];
      const floor=chunk.objects.find(m=>m.parent===land.scene&&!m.isInstancedMesh&&m.material.defines[kind]);
      assert(floor,kind+' 缺少地表網格');
      ray.ray.origin.copy(p).y+=5;
      const [hit]=ray.intersectObject(floor,false);
      assert(hit&&Math.abs(hit.point.y-floorY(route,p.x,p.z))<.0002);
      checked++;
    }
  }
  assert(count>200);
  console.log(id,'植栽',count,'根部最大高差',maxGap.toFixed(4),'m，網格抽驗',checked);
}
