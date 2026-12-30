import assert from 'node:assert/strict';
import {Group,Matrix4,Vector3} from 'three';
import {Landscape} from '../src/scenic/landscape.js';
import {Route,routes} from '../src/scenic/route.js';

// 新增的地被：貼地、讓開車道、風擺共用開關、投影與本體同步，且只出現在杉林。
const pipeline=()=>({landShadows:new Group(),casters:[],q:{grass:1}});
for(const id of Object.keys(routes)){
  if(id==='forest')continue;
  const land=new Landscape(new Group(),pipeline(),new Route(id));
  assert(!land.detail,id+' 不應載入杉林地被');
}
const route=new Route('forest'),scene=new Group(),pipe=pipeline();
const land=new Landscape(scene,pipe,route),m4=new Matrix4(),p=new Vector3(),stats={};
// 各種植株埋入地表的上限與離開土徑的最小距離，單位公尺。
const margins={seedling:.02,cushion:.02,tuft:.02,stump:.3,stem:1,crown:1.2,spray:-.1,twig:-.2,pebble:-.2,bracket:.1,nest:.2,taro:.1,curl:.1,cap:.03,drift:.9,ivy:.2,begonia:.1,bloom:.1};
for(const {mesh,shadow,a,b,reach,cast} of land.detail.meshes){
  const name=mesh.userData.detail,pos=mesh.geometry.attributes.position;
  const at=stats[name]??={count:0,batches:0,tris:0,edge:Infinity,gap:-Infinity,stations:[]};
  at.batches++;at.count+=mesh.count??0;
  at.tris=(mesh.geometry.index?.count??pos.count)/3;
  assert((mesh.count??1)>0&&a<=b&&reach<=135);
  assert.equal(!!shadow,cast>0);
  if(shadow)assert(shadow.count===mesh.count&&shadow.instanceMatrix===mesh.instanceMatrix);
  if(name==='shaft')continue;
  if(!mesh.isInstancedMesh){
    // 細根是合併網格，逐點檢查：不懸空、不進車道。
    for(let j=0;j<pos.count;j++){
      p.fromBufferAttribute(pos,j);
      at.edge=Math.min(at.edge,Math.abs(-p.z-route.bend(-p.x))-route.width);
      at.gap=Math.max(at.gap,p.y-land.detail.top(p.x,p.z));
    }
    at.count++;
    if(name==='vine')assert(at.edge>.2,'藤莖侵入車道');
    else assert(at.edge>0&&at.gap<.17,name+' 離地或侵入車道 '+at.edge+' '+at.gap);
    continue;
  }
  for(let i=0;i<mesh.count;i++){
    mesh.getMatrixAt(i,m4);
    let low=Infinity;
    p.setFromMatrixPosition(m4);
    if(['stump','curl','cap'].includes(name)&&Math.abs(-p.z-route.bend(-p.x))<2.6)at.stations.push((-p.x).toFixed(0)+(-p.z-route.bend(-p.x)>0?'右':'左'));
    for(let j=0;j<pos.count;j++){
      p.fromBufferAttribute(pos,j).applyMatrix4(m4);
      assert(Number.isFinite(p.x+p.y+p.z));
      low=Math.min(low,p.y-land.detail.top(p.x,p.z));
      at.edge=Math.min(at.edge,Math.abs(-p.z-route.bend(-p.x))-route.width);
    }
    if(name==='bloom'&&Math.abs(p.z+route.bend(-p.x))<3.2)at.stations.push(p.x.toFixed(0));
    if(['stump','stem','pebble','curl','cap','drift','begonia','bloom'].includes(name)){
      at.gap=Math.max(at.gap,low);
      assert(low<.02,name+' 離地 '+low+' @'+(-m4.elements[12]).toFixed(1));
    }
  }
  assert(at.edge>margins[name],name+' 侵入車道 '+at.edge);
}
for(const [k,v] of Object.entries(stats))
  console.log(k,{count:v.count,batches:v.batches,tris:v.tris,edge:+v.edge.toFixed(2),gap:+v.gap.toFixed(3)},v.stations.join(' '));
const breeze=land.windDepth.uniforms.uBreeze;
for(const {mesh,shadow} of land.detail.meshes)for(const o of [mesh,shadow])
  if(o?.material.uniforms.uBreeze)assert.equal(o.material.uniforms.uBreeze,breeze);
// 飄落的杉針也接同一個開關，長度乘上 uBreeze，關閉時退化到不繪製。
{
  const {material,geometry}=land.detail.falling;
  assert.equal(material.uniforms.uBreeze,breeze);
  assert(/len=[^;]*\*uBreeze;/.test(material.vertexShader)&&geometry.instanceCount<=130);
}
for(let s=0;s<=route.length;s+=3){
  land.detail.update(s);
  for(let level=0;level<4;level++){
    pipe.casters.at(-1).onShadow(level);
    for(const e of land.detail.meshes)if(e.shadow)assert.equal(e.shadow.visible,e.mesh.visible&&level<e.cast);
  }
}
console.log('地被全線檢查通過');
