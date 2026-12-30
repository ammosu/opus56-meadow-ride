import {BufferGeometry,Float32BufferAttribute,Quaternion,Vector3} from 'three';
import {rng,smooth} from '../core/noise.js';
import {floorY} from './ground.js';

// 沿節理剝落的板狀岩塊，從埋入土中的底圈到風化折邊。
export function ledge(){
  const pos=[],idx=[],R=rng(194),n=8;
  for(let i=0;i<n;i++){
    const a=2*Math.PI*i/n+.21*R();
    const x=Math.cos(a)*(.49+.14*R()),z=Math.sin(a)*(.46+.1*R());
    const y=.28+.35*x-.16*z+.176*R();
    pos.push(.84*x,-.47,.76*z,x,.09*R()-.07,z,.96*x,y-.14,.92*z,.76*x,y,.73*z);
    const j=i*4,k=(i+1)%n*4;
    for(let m=0;m<3;m++)idx.push(j+m,j+m+1,k+m,k+m,j+m+1,k+m+1);
    idx.push(4*n,j,k,4*n+1,k+3,j+3);
  }
  pos.push(0,-.51,0,-.11,.45,.17);
  const mesh=new BufferGeometry();
  mesh.setAttribute('position',new Float32BufferAttribute(pos,3));
  mesh.setIndex(idx);
  const g=mesh.toNonIndexed();
  g.computeVertexNormals();
  return g;
}

// 大型漂礫先就位，碎石填在空隙。石頭可部分嵌進岩盤，但各自的中心要錯開。
export function moraine(land,a,b){
  const R=rng(5718+a),r=land.route;
  const upAxis=new Vector3(0,1,0);
  const taken=land.rocks=land.rocks?.filter(o=>-o.x>a-26)??[];
  const sites=[],fans=[];
  for(let i=0;i<302;i++){
    const s=a+R()*(b-a),sign=R()<.56?-1:1;
    const d=R()**2*18,w=(.09+d*(.18+R()*.45))*(sign>0?.48:1);
    const u=sign*(r.width+.4+d);
    sites.push({s,u,w});
  }
  sites.sort((a,b)=>b.w-a.w);
  for(const {s,u,w} of sites){
    const p=land.at(s,u),radius=w*.94;
    if(u>0){
      const m=4*Math.round(s/4);
      if(Math.hypot(s-m,-p.z-r.bend(m)-r.width-.37)<radius+.17)continue;
      if(u<r.width+.37+radius+.15)continue;
    }
    if(taken.some(o=>(p.x-o.x)**2+(p.z-o.z)**2<((radius+o.radius)*.56+.035)**2))continue;
    const h=w*(.49+R()*.65),width=w*(.92+R()*.39);
    const color=R()<.46?0x49464a:R()<.63?0x73675d:0x93836e,yaw=R()*6.28;
    const span=.38*w;
    const dx=floorY(r,p.x-span,p.z)-floorY(r,p.x+span,p.z);
    const dz=floorY(r,p.x,p.z-span)-floorY(r,p.x,p.z+span);
    const steep=smooth(.25,1.4,Math.hypot(dx,dz)/(2*span));
    const slab=w>1.2&&yaw<2.43+steep;
    const height=h*(slab?.71:1);
    // 讓大石的底面順著局部坡度，陡坡的下緣也能留在岩層內。
    const normal=new Vector3(dx,2.38*span,dz).normalize();
    const orient=new Quaternion().setFromUnitVectors(upAxis,normal);
    const angle=new Quaternion().setFromAxisAngle(upAxis,slab?.53*(yaw-1.5):yaw);
    const burial=(.145+.16*steep)/Math.max(.57,normal.y);
    p.y=floorY(r,p.x,p.z)-height*burial;
    land.place(slab?'ledge':'skerry','MORAINE',p,width,height,w,color,orient.multiply(angle));
    taken.push({x:p.x,z:p.z,radius});
    if(u<0&&w>1.2&&w<5.6&&s>a+3&&s<b-3)fans.push({s,u,w,color});
  }
  // 崩落的碎片在坡腳聚成扇形，離母岩越遠越細。預留平直路肩。
  const chips=[];
  for(const {s,u,w,color} of fans){
    const foot=Math.max(-u-w*.73-r.width-.65,0);
    const count=6+Math.floor(R()*12);
    for(let i=0;i<count;i++){
      const t=R(),across=-r.width-.65-foot*(1-t);
      const m=s+(2*R()-1)*(.64+t*1.91);
      const p=land.at(m,across),size=(.1+R()*.34)*(1-.62*t);
      const radius=size*.65;
      if(taken.some(o=>(p.x-o.x)**2+(p.z-o.z)**2<(.57*o.radius+radius)**2))continue;
      if(chips.some(o=>(p.x-o.x)**2+(p.z-o.z)**2<(o.radius+radius)**2))continue;
      p.y=floorY(r,p.x,p.z)-size*.061;
      land.place('scree','MORAINE',p,size*1.18,size*(.35+R()*.44),size,R()<.7?color:0x504945,R()*6.28);
      chips.push({x:p.x,z:p.z,radius});
    }
  }
  // 最後從湖岸的實際交線往外找淺灘。避開分段邊界，保留原有路旁石群。
  const water=land.mats.WATER.uniforms.tShore.value.image.data;
  const shelf=rng(7317+a),shelves=[];
  for(let i=0;i<32;i++){
    const s=a+9+Math.round(shelf()*(b-a-18));
    if(Math.sin(s*.069)+.62*Math.sin(s*.172)<-.31)continue;
    const w=3.1+shelf()*6.1;
    const z=36-water[128+s]/2.5-shelf()*3.1;
    if(-z-r.bend(s)+w>29)continue;
    const radius=w*.89;
    const close=o=>(s+o.x)**2+(z-o.z)**2<((radius+o.radius)*.61)**2;
    if(taken.some(close)||shelves.some(close))continue;
    const y=floorY(r,-s,z);
    if(y<-.27*w||y>.22*w)continue;
    const p=new Vector3(-s,y+.12*w,z);
    land.place('ledge','MORAINE',p,w*1.31,w*(.83+shelf()*.86),w,shelf()<.45?0x4c4441:0x746558,shelf()-.5);
    shelves.push({x:p.x,z:p.z,radius});
  }
}
