import {Group,Matrix4,Vector3} from 'three';
import {Landscape} from '../src/scenic/landscape.js';
import {Route} from '../src/scenic/route.js';
import {floorY} from '../src/scenic/ground.js';

// 從騎士眼睛向前方土徑連線，逐公尺記錄樹幹、灌叢和坡面各自遮住多少路面。
const route=new Route('forest'),scene=new Group();
const land=new Landscape(scene,{landShadows:new Group(),casters:[],q:{grass:1}},route);
const m4=new Matrix4(),trunks=[],shrubs=[];
for(const m of scene.children){
  if(!m.isInstancedMesh||!m.material.defines.CEDAR)continue;
  for(let i=0;i<m.count;i++){
    m.getMatrixAt(i,m4);
    const e=m4.elements;
    if(e[5]<10)continue;
    trunks.push({x:e[12],z:e[14],r:Math.hypot(e[0],e[1],e[2])*.55});
  }
}
const known=new Set(land.bushes);
for(const b of land.props.batches){
  if(!known.has(b.list[0]))continue;
  const g=b.main[0][1].geometry;
  g.computeBoundingBox();
  const {min,max}=g.boundingBox;
  for(const mat of b.mats){
    const e=mat.elements,k=Math.hypot(e[0],e[1],e[2]);
    shrubs.push({x:e[12],z:e[14],y:e[13]+e[5]*(min.y+max.y)*.5,
      r:k*(max.x-min.x)*.42,h:e[5]*(max.y-min.y)*.42});
  }
}
const eye=new Vector3(),p=new Vector3();
const total={trunk:0,shrub:0,slope:0,clear:0},bad=[];
for(let s=0;s<route.length-30;s++){
  eye.set(-s,route.level(s)+1.5,-route.bend(s));
  const near=o=>o.x<-s+1&&o.x>-s-36;
  const T=trunks.filter(near),B=shrubs.filter(near);
  let reach=30;
  for(let d=5;d<=30;d++){
    let why='clear';
    // 左緣、中線、右緣三點都要看得到，任一被擋就算遮住。
    const seen=[-1.2,0,1.2].every(u=>{
      p.set(-s-d,route.level(s+d)+.05,-route.bend(s+d)-u);
      const dx=p.x-eye.x,dy=p.y-eye.y,dz=p.z-eye.z,l=Math.hypot(dx,dz);
      const hit=o=>{
        const t=((o.x-eye.x)*dx+(o.z-eye.z)*dz)/(l*l);
        if(t<.02||t>1)return Infinity;
        return Math.hypot(eye.x+dx*t-o.x,eye.z+dz*t-o.z)/o.r;
      };
      if(T.some(o=>hit(o)<1)){why='trunk';return false}
      if(B.some(o=>{
        const h=hit(o);
        if(h>=1)return false;
        const t=((o.x-eye.x)*dx+(o.z-eye.z)*dz)/(l*l);
        return h*h+((eye.y+dy*t-o.y)/o.h)**2<1;
      })){why='shrub';return false}
      for(let k=1;k<20;k++){
        const t=k/20;
        if(floorY(route,eye.x+dx*t,eye.z+dz*t)>eye.y+dy*t){why='slope';return false}
      }
      return true;
    });
    total[seen?'clear':why]++;
    if(!seen&&reach===30&&d<30){reach=d;bad.push([s,d,why])}
  }
}
const n=Object.values(total).reduce((a,b)=>a+b);
console.log('前方 5–30 m 路面',Object.fromEntries(Object.entries(total).map(([k,v])=>[k,(100*v/n).toFixed(2)+'%'])));
const near=bad.filter(b=>b[1]<18&&b[2]!=='slope');
console.log('18 m 內被植物遮住的里程',near.length,near.map(b=>b.join(':')).join(' '));
console.log('樹',trunks.length,'灌叢',shrubs.length);
if(process.argv.includes('--check')&&(near.length>4||total.trunk+total.shrub>n*.03)){
  console.error('彎道遮擋超出預算');process.exitCode=1;
}
