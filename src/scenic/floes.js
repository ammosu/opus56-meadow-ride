import {BufferGeometry,Color,Float32BufferAttribute,Matrix4,Vector3} from 'three';
import {rng,smooth} from '../core/noise.js';

// 三種斷面。水線兩側預留超過最大波幅的直立面，浮動時輪廓仍吻合。
function fragment(kind){
  const R=rng(761+kind),n=6+kind;
  const pos=[],idx=[],rim=[];
  for(let i=0;i<n;i++){
    const a=(i+R()*.36)*Math.PI*2/n;
    const x=Math.cos(a)*(.88+.12*R()),z=Math.sin(a)*(.88+.12*R());
    rim.push(new Vector3(x,0,z));
    const bevel=.62+R()*.32;
    const slope=kind===0?.35+.14*x:kind===1?.52+.26*z:.48-.23*x+.2*z;
    pos.push(x*.79,-.54,z*.79,x,-.13,z,x,.13,z,x*bevel,slope+R()*.23,z*bevel);
    const a0=i*4,b0=(i+1)%n*4;
    for(let j=0;j<3;j++){
      const a=a0+j,b=b0+j;
      idx.push(a,a+1,b,b,a+1,b+1);
    }
    idx.push(4*n,a0,b0,4*n+1,b0+3,a0+3);
  }
  pos.push(0,-.62,0,.18,[.48,1.04,.78][kind],-.06);
  const g=new BufferGeometry();
  g.setAttribute('position',new Float32BufferAttribute(pos,3));
  g.setIndex(idx);
  const geometry=g.toNonIndexed();
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  return {geometry,rim,peak:geometry.boundingBox.max.y,items:[]};
}

// 沿每個切面投影實際水線。只在外緣留窄帶，碎冰的遮光量隨面積縮小。
function contact(data,rim,matrix,r,peak){
  const polygon=rim.map(p=>p.clone().applyMatrix4(matrix));
  const planes=polygon.map((p,i)=>{
    const q=polygon[(i+1)%polygon.length];
    const n=new Vector3(q.z-p.z,0,p.x-q.x).normalize();
    return {n,h:n.dot(p)};
  });
  const cx=128-matrix.elements[12],cy=60-matrix.elements[14],span=r+2;
  for(let x=Math.floor(cx-span);x<=cx+span;x++)for(let y=Math.floor(cy-span);y<=cy+span;y++){
    let d=-Infinity;
    for(const {n,h} of planes)d=Math.max(d,n.x*(128-x)+n.z*(60-y)-h);
    const index=(y*1600+x)*4+2;
    const coverage=(1-smooth(-.37,.86+.056*r,d))*Math.min(1,r*.82);
    data[index]=Math.max(data[index],Math.round(255*coverage));
    const height=peak*(1-smooth(-r*.43,.22,d));
    data[index+1]=Math.max(data[index+1],Math.round(24*height));
  }
}

export function driftIce(land,wall,data){
  const R=rng(698),types=[0,1,2].map(fragment),floes=[];
  function place(s,u,r){
    const center=Math.round(s)+128,span=Math.ceil(r)+2;
    if(center<span||center+span>=wall.length)return;
    for(let j=-span;j<=span;j++){
      if(u+r+3>wall[center+j].edge||u-r<land.route.bend(s+j)+30)return;
    }
    if(floes.some(o=>(s-o.s)**2+(u-o.u)**2<(r+o.r+.33)**2))return;
    const type=types[Math.floor(3*R())];
    const h=r*(.29+.53*R());
    const m=new Matrix4().makeRotationY(6.28*R()).scale(new Vector3(r,h,r*(.47+R()*.51)));
    m.setPosition(-s,0,-u);
    type.items.push([m,new Color(0x93bed1).lerp(new Color(0xe1edf2),R())]);
    contact(data,type.rim,m,r,h*type.peak);
    floes.push({s,u,r});
  }
  // 大塊先離開冰崖，再在附近排入破碎的小塊。凹灣保留寬闊水道。
  for(let i=0;i<620;i++){
    const s=1330*R()-93,near=land.route.bend(s)+34;
    const u=near+(wall[Math.round(s)+128].edge-near)*Math.sqrt(R());
    place(s,u,i<265?4.6+R()*6.6:1.1+R()*3.6);
  }
  const clusters=floes.slice();
  for(let i=0;i<1630;i++){
    const {s,u,r}=clusters[Math.floor(R()*clusters.length)];
    const angle=6.28*R(),d=r+1+R()**2*23;
    place(s+d*Math.cos(angle),u+d*Math.sin(angle),.26+R()**3*1.56);
  }
  for(const type of types)land.add(type.geometry,'ICE',type.items);
}
