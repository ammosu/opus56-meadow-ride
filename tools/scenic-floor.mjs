import {Vector3,Raycaster,Mesh,MeshBasicMaterial,DoubleSide} from 'three';
import {Landscape} from '../src/scenic/landscape.js';
import {Route} from '../src/scenic/route.js';
import {rng} from '../src/core/noise.js';
import assert from 'node:assert/strict';

const land=Object.assign(Object.create(Landscape.prototype),{
  route:new Route('forest'),rand:rng(1229),bushes:[],trees:[],
  add(g,kind){if(kind==='SOIL')this.floor=new Mesh(g,material)},
  place(shape,kind,p,w,h,d,tint,rotation){
    if(shape!=='leaf')return;
    const up=new Vector3(0,1,0).applyQuaternion(rotation);
    assert(up.y>.6);
    ray.set(p,up.negate());
    const [hit]=ray.intersectObject(this.floor,false);
    assert(hit,`缺少路面 ${p.toArray()}`);
    const diff=Math.abs(hit.distance-.003);
    const dot=Math.abs(hit.face.normal.dot(up));
    if(dot<=.9999){
      const {a,b,c}=hit.face;
      const va=i=>new Vector3().fromBufferAttribute(this.chunk.trail,i);
      const edge=Math.min(...[[a,b],[b,c],[c,a]].map(([i,j])=>{
        const u=va(i),v=va(j).sub(u).normalize();
        return hit.point.clone().sub(u).cross(v).length();
      }));
      assert(edge<1e-6,`法線差異 ${dot}，離邊 ${edge}，落點 ${p.toArray()}`);
      boundaries++;
    }
    assert(diff<1e-5,`離地差異 ${diff}`);
    worst=Math.max(worst,diff);count++;
  }
});
const ray=new Raycaster(),material=new MeshBasicMaterial({side:DoubleSide});
let count=0,worst=0,boundaries=0;
for(let s=0;s<=land.route.length;s+=80){
  land.chunk={start:s};
  land.surface(s,s+80);
  land.verge(s,s+80);
}
assert(count>10000);
console.log('林道乾葉',count,'片，最大高度誤差',worst,'公尺，共邊異向',boundaries);
