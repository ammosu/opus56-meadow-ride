import {Group} from 'three';
import assert from 'node:assert/strict';
import {Landscape} from '../src/scenic/landscape.js';
import {Route,routes} from '../src/scenic/route.js';

for(const key of Object.keys(routes)){
  const scene=new Group(),landShadows=new Group();
  const unique=new Set();
  let copies=0;
  new Landscape(scene,{landShadows,casters:[]},new Route(key));
  function check(obj){
    const g=obj.geometry;
    if(!g)return;
    const label=key+' '+Object.keys(obj.material.defines).join(' ');
    if(obj.instanceMatrix){
      copies+=obj.count;
      assert(obj.instanceMatrix.array.every(Number.isFinite),label+' 位置');
      assert(obj.count<=obj.instanceMatrix.count,label+' 容量');
    }
    if(unique.has(g))return;
    unique.add(g);
    const n=g.getAttribute('position').count;
    assert(Number.isInteger(n),label+' 頂點');
    for(const [name,attr] of Object.entries(g.attributes)){
      if(!attr.isInstancedBufferAttribute)assert.equal(attr.count,n,label+' '+name);
      assert(attr.array.every(Number.isFinite),label+' '+name);
    }
    if(g.index)assert(g.index.array.every(i=>i<n),label+' 索引');
    g.computeBoundingSphere();
    assert(Number.isFinite(g.boundingSphere.radius),label+' 半徑');
  }
  scene.traverse(check);
  landShadows.traverse(check);
  console.log(key,'景觀與陰影',unique.size,'種網格',copies,'個實例');
}
