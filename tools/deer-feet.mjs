import {Group,Mesh,MeshBasicMaterial,DoubleSide,Raycaster} from 'three';
import {Landscape} from '../src/scenic/landscape.js';
import {ForestDeer,glades} from '../src/scenic/deer.js';
import {Route} from '../src/scenic/route.js';
import assert from 'node:assert/strict';

const route=new Route('forest'),ray=new Raycaster();
const material=new MeshBasicMaterial({side:DoubleSide});
const ground=Object.assign(Object.create(Landscape.prototype),{
  route,chunk:{},add(g){this.faces.push(new Mesh(g,material))}
});
let worst=0,minNose=Infinity,maxNose=-Infinity,feet=0;
for(const h of glades){
  ground.faces=[];
  ground.surface(h.s-6,h.s+9);
  const deer=new ForestDeer(new Group(),new Group(),route);
  const oval=deer.oval;
  let standing=true;
  deer.oval=function(p,w,height,d,...args){
    if(w===.055||w===.045){
      ray.ray.origin.copy(p).y+=3;
      ray.ray.direction.set(0,-1,0);
      const [hit]=ray.intersectObjects(ground.faces,false);
      assert(hit);
      const gap=p.y-hit.point.y;
      if(w===.055&&standing){
        worst=Math.max(worst,Math.abs(gap-.031*this.scale));
        feet++;
      }
      if(w===.045){
        minNose=Math.min(minNose,gap-height*this.scale);
        if(standing)maxNose=Math.max(maxNose,gap-height*this.scale);
      }
    }
    return oval.call(this,p,w,height,d,...args);
  };
  for(let i=0;i<90;i++){
    standing=i<20;
    deer.update(h.s-5,i/15,0,i===20);
  }
}
console.log({feet,worst,minNose,maxNose});
assert(feet===480&&worst<.001&&minNose>0);
