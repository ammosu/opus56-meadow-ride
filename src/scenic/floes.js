import {BufferGeometry,Color,Float32BufferAttribute,Matrix4,Vector3} from 'three';
import {rng,smooth} from '../core/noise.js';
import {haulOut} from './glacier-seals.js';
import {tourBoat} from './glacier-boat.js';

// 六種斷面，依序為桌狀、斜楔、尖塔、低平碎片、雙峰與翻覆後的圓背。
// 水線兩側預留超過最大波幅的直立面，浮動時輪廓仍吻合。
const profiles=[
  {n:14,round:1,top:(x,z)=>.42+.13*x+.05*Math.sin(5*z),peak:.5,jag:.1,inner:.72},
  {n:10,top:(x,z)=>.55+.33*z,peak:.86,jag:.14,inner:.55},
  {n:11,top:(x,z)=>.46-.2*x+.18*z,peak:1.28,jag:.24,inner:.36},
  {n:15,round:1,top:(x,z)=>.24+.07*z+.05*Math.sin(4*x+1),peak:.33,jag:.09,inner:.62},
  {n:12,top:(x,z)=>.36+.72*Math.abs(x)**1.5,peak:.4,jag:.16,inner:.52},
  {n:12,top:(x,z)=>.4+.1*z,peak:.72,jag:.04,inner:.6}
];
function fragment(kind){
  const {n,round,top,peak,jag,inner}=profiles[kind],R=rng(761+kind*37);
  const pos=[],idx=[],rim=[],rows=6;
  for(let i=0;i<n;i++){
    // 平坦的冰塊近看輪廓最明顯，邊數加多，半徑只緩緩起伏，水線仍是凸形。
    const a=(i+R()*.42)*Math.PI*2/n,r=round?.92+.06*Math.sin(2*a+kind)+.012*R():.84+.16*R();
    const x=Math.cos(a)*r,z=Math.sin(a)*r;
    rim.push(new Vector3(x,0,z));
    // 浪蝕槽略往內收，上方外懸，再接到參差的肩部與冰頂。
    const brow=.9+R()*.07,bevel=.7+R()*.18,shoulder=top(x,z)*(.72+R()*.2);
    const crown=inner*(.82+R()*.36);
    pos.push(x*.79,-.54,z*.79,x,-.13,z,x,.13,z,
      x*brow,Math.max(.17,shoulder*.62),z*brow,
      x*bevel,Math.max(.2,shoulder+R()*jag),z*bevel,
      x*crown,top(x*crown,z*crown)+(peak-top(0,0))*.55*(1-crown)+R()*jag,z*crown);
    const a0=i*rows,b0=(i+1)%n*rows;
    for(let j=0;j<rows-1;j++){
      const a=a0+j,b=b0+j;
      idx.push(a,a+1,b,b,a+1,b+1);
    }
    idx.push(rows*n,a0,b0,rows*n+1,b0+rows-1,a0+rows-1);
  }
  pos.push(0,-.62,0,.09,peak,-.05);
  const g=new BufferGeometry();
  g.setAttribute('position',new Float32BufferAttribute(pos,3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const geometry=g.toNonIndexed(),soft=geometry.attributes.normal.clone();
  geometry.computeVertexNormals();
  // 融冰的稜線已磨鈍。相鄰切面的法線融合八成，保留大面的明暗而不留寶石般的硬邊。
  const normal=geometry.attributes.normal,a=new Vector3(),b=new Vector3();
  for(let i=0;i<normal.count;i++){
    a.fromBufferAttribute(normal,i).lerp(b.fromBufferAttribute(soft,i),.82).normalize();
    normal.setXYZ(i,a.x,a.y,a.z);
  }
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
  const R=rng(698),types=profiles.map((_,i)=>fragment(i)),floes=[],rafts=[];
  function place(s,u,r){
    const center=Math.round(s)+128,span=Math.ceil(r)+2;
    if(center<span||center+span>=wall.length)return;
    for(let j=-span;j<=span;j++){
      if(u+r+3>wall[center+j].edge||u-r<land.route.bend(s+j)+30)return;
    }
    if(floes.some(o=>(s-o.s)**2+(u-o.u)**2<(r+o.r+.33)**2))return;
    const type=types[Math.floor(types.length*R())];
    const h=r*(.29+.53*R());
    const m=new Matrix4().makeRotationY(6.28*R()).scale(new Vector3(r,h,r*(.47+R()*.51)));
    m.setPosition(-s,0,-u);
    type.items.push([m,new Color(0x93bed1).lerp(new Color(0xe1edf2),R())]);
    contact(data,type.rim,m,r,h*type.peak);
    floes.push({s,u,r});
    // 除了尖塔，頂面夠平的冰塊都可供海豹上岸休息。
    if(type!==types[2])rafts.push({s,u,r,matrix:m,geometry:type.geometry});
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
  haulOut(land,rafts);
  tourBoat(land,wall,floes);
}
