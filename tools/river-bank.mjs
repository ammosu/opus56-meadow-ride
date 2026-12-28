import assert from 'node:assert/strict';
import {Group,Matrix4,Vector3} from 'three';
import {floorY} from '../src/scenic/ground.js';
import {Landscape} from '../src/scenic/landscape.js';
import {Route} from '../src/scenic/route.js';

const scene=new Group(),route=new Route('river');
new Landscape(scene,{landShadows:new Group(),casters:[]},route);
const matrix=new Matrix4(),p=new Vector3();
const bases={count:0,above:0,max:-Infinity},blades={...bases},reeds={...bases};
function check(stat){
  const diff=p.y-floorY(route,p.x,p.z);
  stat.count++;
  stat.above+=+(diff>0);
  stat.max=Math.max(stat.max,diff);
}
scene.traverse(m=>{
  if(!m.isInstancedMesh)return;
  const g=m.geometry,pos=g.attributes.position;
  const concrete=g.type==='BoxGeometry'&&m.material.defines.ROCK;
  if(!concrete&&!m.material.defines.LEAF)return;
  for(let i=0;i<m.count;i++){
    m.getMatrixAt(i,matrix);
    if(concrete){
      if(Math.abs(matrix.elements[5]-.57)>.0001)continue;
      for(const x of [-.5,.5])for(const z of [-.5,.5]){
        p.set(x,-.5,z).applyMatrix4(matrix);
        check(bases);
      }
    }else{
      for(let j=0;j<pos.count;j++){
        if(pos.getY(j)>0)continue;
        p.fromBufferAttribute(pos,j).applyMatrix4(matrix);
        check(g.index?reeds:blades);
      }
    }
  }
});
console.log({bases,blades,reeds});
for(const stat of [bases,blades,reeds])assert(stat.count>1000&&!stat.above);
