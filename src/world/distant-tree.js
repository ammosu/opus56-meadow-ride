import * as T from 'three';
import {worldMat} from '../render/glsl.js';

// 每個樹種只分群一次。以原模型的枝梢決定樹冠各團的位置，讓遠近輪廓接得起來。
export function distantTree(tips){
  const points=tips.map(([p])=>p);
  const centers=[points[0].clone()];
  while(centers.length<7){
    let next,far=-1;
    for(const p of points){
      let d=Infinity;
      for(const c of centers)d=Math.min(d,c.distanceToSquared(p));
      if(d>far){far=d;next=p}
    }
    if(far<.04)break;
    centers.push(next.clone());
  }
  const groups=centers.map(()=>[]);
  for(let pass=0;pass<5;pass++){
    for(const a of groups)a.length=0;
    for(const p of points){
      let k=0;
      for(let i=1;i<centers.length;i++)
        if(p.distanceToSquared(centers[i])<p.distanceToSquared(centers[k]))k=i;
      groups[k].push(p);
    }
    groups.forEach((a,i)=>{
      const c=centers[i];
      c.set(0,0,0);
      for(const p of a)c.add(p);
      c.divideScalar(a.length);
    });
  }
  const p=[],n=[],tint=[];
  const sphere=new T.IcosahedronGeometry(1).attributes.position;
  const r=new T.Vector3(),v=new T.Vector3(),normal=new T.Vector3();
  const top=Math.max(...centers.map(c=>c.y));
  centers.forEach((c,i)=>{
    r.set(0,0,0);
    for(const b of groups[i])r.add(v.subVectors(b,c).multiply(v));
    for(const axis of ['x','y','z'])r[axis]=.53+1.95*Math.sqrt(r[axis]/groups[i].length);
    for(let j=0;j<sphere.count;j++){
      v.fromBufferAttribute(sphere,j);
      normal.copy(v).divide(r).normalize();
      v.multiply(r).add(c);
      p.push(v.x,v.y,v.z);
      n.push(normal.x,normal.y,normal.z);
      tint.push(.55+.38*v.y/top+.12*Math.cos(i*5));
    }
  });
  const trunk=new T.CylinderGeometry(.14,.24,top+.3,4,1,true).toNonIndexed();
  for(let i=0;i<trunk.attributes.position.count;i++){
    v.fromBufferAttribute(trunk.attributes.position,i);
    normal.fromBufferAttribute(trunk.attributes.normal,i);
    p.push(v.x,v.y+top/2-.15,v.z);n.push(normal.x,normal.y,normal.z);tint.push(0);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(n,3));
  g.setAttribute('tone',new T.Float32BufferAttribute(tint,1));
  return g;
}

export function distantMaterial(){
  return worldMat({
    vs:`in float tone;out vec3 vW,vN;out float vTone;
    void main(){
      vTone=tone;vW=(instanceMatrix*vec4(position,1.)).xyz;
      vN=mat3(instanceMatrix)*normal;
      gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);
    }`,
    fs:`in vec3 vW,vN;in float vTone;
    void main(){
      vec3 n=normalize(vN);
      float speck=nz(vW.xz*.105+vW.y*.067).r;
      vec3 a=vTone>0.?vec3(.078,.12,.024)*vTone*(.6+.74*speck):vec3(.04,.024,.015);
      Surf s=Surf(a,n,.91,0.,.72,a*.6,vec3(0.),farShade(vW));
      oC=vec4(aerial(light(s,vW),vW),1.);
    }`
  });
}
