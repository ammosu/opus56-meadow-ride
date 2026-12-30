import {Color,Matrix4,Quaternion,Vector3} from 'three';
import {rng} from '../core/noise.js';
import {floorY} from './ground.js';
import {boulder} from './glacier-rocks.js';

// 退水後留在淺灘的碎冰。沿實際水線成群擱淺，大塊壓在外側，小塊散在礫石上。
const shapes=[boulder(1207,2),boulder(3319,2,true)];

export function strandedIce(land,a,b){
  const r=land.route,R=rng(60211+a),up=new Vector3(0,1,0),items=[[],[]];
  const shore=s=>{
    let u=r.width+4;
    while(u<30&&floorY(r,-s,-r.bend(s)-u)>.05)u+=.25;
    return u;
  };
  for(let k=0;k<4;k++){
    const mid=a+6+R()*(b-a-12),count=5+Math.floor(R()*9);
    if(Math.sin(mid*.057)+.5*Math.sin(mid*.131)<-.35)continue;
    for(let i=0;i<count;i++){
      const s=mid+(R()+R()-1)*7,size=.28+1.5*R()**2.4;
      const u=shore(s)+(R()-.62)*1.5-size*.12,x=-s,z=-r.bend(s)-u;
      const y=floorY(r,x,z);
      if(y>1.1||y<-.4*size)continue;
      const e=.4,n=new Vector3(floorY(r,x-e,z)-floorY(r,x+e,z),2*e,floorY(r,x,z-e)-floorY(r,x,z+e)).normalize();
      const q=new Quaternion().setFromUnitVectors(up,n).slerp(new Quaternion(),.35)
        .multiply(new Quaternion().setFromAxisAngle(up,R()*6.28));
      const slab=R()<.45?1:0;
      items[slab].push([new Matrix4().compose(new Vector3(x,Math.max(y,-.1)+size*.14,z),q,
        new Vector3(size*(1+R()*.6),size*(.55+R()*.45),size)),
        new Color(0x9fc4d4).lerp(new Color(0xe2ebef),R())]);
    }
  }
  items.forEach((list,i)=>land.glacier.scatter(shapes[i],land.glacier.materials.ice,list,320));
}
