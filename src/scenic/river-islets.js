import * as T from 'three';
import {rng,fbm} from '../core/noise.js';

// 退潮時露出的泥灘。里程、離岸距離、半長、半寬，避開橋墩與主要光路的正中央。
export const islets=[
  [58,13.6,7.5,2.1],[137,11.8,5.2,1.7],[205,15.4,8.6,2.5],[343,13.2,6.4,1.9],[421,16.6,9.2,2.6],
  [493,12.4,5.6,1.7],[580,15,7.4,2.2],[741,12.9,6.8,2],[823,16.2,8.8,2.5],[905,12.6,5.4,1.8],
  [1002,14.7,8,2.3],[1088,12.2,5.8,1.8]
];
const crest=.27;
export function isletHeight(i,a,q){
  const [s,u]=islets[i];
  // 邊緣不成正橢圓，頂面只高出水面二十多公分。
  const x=Math.cos(a)*q,z=Math.sin(a)*q;
  return crest*(1-q**2.4)-.09*q+.11*fbm(s+x*2.1,u+z*2.3,3,519)*(1-q*.6);
}
export function isletPoint(route,i,a,q){
  const [s,u,length,width]=islets[i];
  const r=q*(1+.17*Math.sin(a*2+s)+.1*Math.sin(a*5+u));
  // 灘地沿著流向，也跟著河彎轉向。
  const along=s+Math.cos(a)*length*r,across=u+Math.sin(a)*width*r;
  return new T.Vector3(-along,isletHeight(i,a,q),-route.bend(along)-across);
}
// 拋石與灘上的石塊。二十面體擾動出不等長的稜線，平面著色，遠處不再繪製。
export const riprap=(()=>{
  const g=new T.IcosahedronGeometry(.55),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const k=1+.2*Math.sin(x*7.1+z*4.3)+.16*Math.cos(y*8.7-x*5.2);
    p.setXYZ(i,x*k,y*(.94+.1*Math.sin(z*9)),z*k);
  }
  g.computeVertexNormals();
  // 朝下的底面埋在土裡，不必繪製。
  const n=g.attributes.normal,keep=[];
  for(let i=0;i<p.count;i+=3)if(n.getY(i)>-.6)keep.push(i,i+1,i+2);
  const out=new T.BufferGeometry();
  for(const [name,a] of Object.entries(g.attributes)){
    out.setAttribute(name,new T.Float32BufferAttribute(keep.flatMap(i=>
      Array.from({length:a.itemSize},(_,k)=>a.getComponent(i,k))),a.itemSize));
  }
  out.userData.reach=130;
  return out;
})();

// 任一水面位置的灘地高度。不在灘地上時傳回負無限大。
export function isletGround(route,x,z){
  let y=-Infinity;
  for(const [i,[s,u,length,width]] of islets.entries()){
    const along=(-x-s)/length,across=(-z-route.bend(-x)-u)/width;
    const a=Math.atan2(across,along),q=Math.hypot(along,across)/(1+.17*Math.sin(a*2+s)+.1*Math.sin(a*5+u));
    if(q<=1)y=Math.max(y,isletHeight(i,a,q));
  }
  return y;
}

const sedge=(()=>{
  const p=[],paint=[],index=[],R=rng(3391);
  for(let i=0;i<15;i++){
    const a=i*2.4,r=.04+R()*.2,h=.5+R()*.55,lean=.12+R()*.34,w=.012;
    const x=Math.cos(a),z=Math.sin(a),n=p.length/3;
    const put=(d,y,side,c)=>{
      p.push(x*d-z*side,y,z*d+x*side);
      paint.push(.10+.21*c,.155+.19*c,.045+.05*c,.55);
    };
    put(r,0,-w,0);put(r,0,w,0);put(r+lean*.3,h*.62,-w,.6);put(r+lean*.3,h*.62,w,.6);put(r+lean,h,0,1);
    index.push(n,n+1,n+2,n+1,n+3,n+2,n+2,n+3,n+4);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('paint',new T.Float32BufferAttribute(paint,4));
  g.setIndex(index);g.computeVertexNormals();
  g.userData.reach=170;
  return g;
})();

// 靠近時才需要細節，因此每座灘地隨所在路段收放。
export function riverIslets(land,a,b,scatter){
  const r=land.route,p=[],tint=[],index=[],grass=[],tall=[],R=rng(6127+a);
  const rings=6,spokes=30;
  for(const [i,[s]] of islets.entries()){
    if(s<a||s>=b)continue;
    const n=p.length/3,center=isletPoint(r,i,0,0);
    p.push(center.x,center.y,center.z);tint.push(.17,.15,.075);
    for(let k=1;k<=rings;k++)for(let j=0;j<spokes;j++){
      const q=k/rings*1.08,v=isletPoint(r,i,j*Math.PI*2/spokes,q);
      p.push(v.x,k===rings?-.3:v.y,v.z);
      const green=.72+.4*R();
      tint.push(.17*green,.15*green+(k<4?.035:0),.075*green);
    }
    for(let j=0;j<spokes;j++){
      const m=(j+1)%spokes;
      index.push(n,n+1+j,n+1+m);
      for(let k=0;k<rings-1;k++){
        const c=n+1+k*spokes;
        index.push(c+j,c+spokes+j,c+m,c+m,c+spokes+j,c+spokes+m);
      }
    }
    // 水草集中在上游半邊，另一端留給水鳥。
    for(let j=0;j<46;j++){
      const angle=Math.PI+(R()-.5)*3.5,q=R()**.6*.83,v=isletPoint(r,i,angle,q);
      const size=.7+R()*.65,turn=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),R()*6.28);
      const m=new T.Matrix4().compose(v.setY(v.y-.045),turn,new T.Vector3(size,size*(.75+.5*R()),size));
      if(R()<.14)tall.push([m,new T.Color(1,1,1).multiplyScalar(.8+R()*.3)]);
      else grass.push([m,new T.Color(1,1,1).multiplyScalar(.72+R()*.55)]);
    }
    for(let j=0;j<15;j++){
      const q=.5+R()*.5,v=isletPoint(r,i,R()*6.28,q),size=.12+R()*.3;
      land.place('riprap','ROCK',v.setY(v.y-.02),size*1.5,size*.62,size,[0x6b6459,0x7c7568,0x55524b][R()*3|0],R()*6.28);
    }
  }
  if(!index.length)return tall;
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('tint',new T.Float32BufferAttribute(tint,3));
  g.setIndex(index);g.computeVertexNormals();
  g.userData.reach=300;
  const mesh=new T.Mesh(g,land.mats.BANK);
  land.scene.add(mesh);land.chunk.objects.push(mesh);
  scatter(land,sedge,grass,{center:a+40});
  // 芒草交回去，和岸上的同一批繪製。
  return tall;
}
export const isletSedge=sedge;
