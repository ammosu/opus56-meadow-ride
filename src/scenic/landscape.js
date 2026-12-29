import {groundCuts,floorY} from './ground.js';
import * as T from 'three';
import {Props} from '../world/props.js';
import {rng, smooth} from '../core/noise.js';
import {material,shadow,waterMaterial} from './materials.js';
import {clearing} from './deer.js';
import {riverBridges,underDeck} from './bridges.js';
import {riverProfile} from './reflections.js';
import {buildCape} from './headland.js';
import {cedarTrunk,cedarBoughs,distantCedar} from './cedars.js';
import {lighthouse,forestStation,walkOffset} from './landmarks.js';
import {reducedMotion} from '../render/motion.js';
import {icefield,shore} from './glacier.js';
const V=(x,y,z)=>new T.Vector3(x,y,z), up=V(0,1,0);
const palette=new Map();
const trailCols=17,trailStep=.5;
function color(hex){
  if(!palette.has(hex)) palette.set(hex,new T.Color(hex));
  return palette.get(hex);
}

// One indexed strip per surface. The tiny offsets on the paint prevent z fighting at low angles.
function strip(start,end,step,cols,point) {
  const pos=[],idx=[],tint=[];
  const count=Math.ceil((end-start)/step);
  for(let i=0;i<=count;i++){
    const s=start+(end-start)*i/count;
    for(let j=0;j<cols;j++){
      const [p,c]=point(s,j);
      pos.push(p.x,p.y,p.z); tint.push(c.r,c.g,c.b);
      const a=i*cols+j;
      if(i&&j)idx.push(a-cols-1,a-1,a,a-cols-1,a,a-cols);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('tint',new T.Float32BufferAttribute(tint,3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

const shapes={
  box:new T.BoxGeometry(), rock:new T.DodecahedronGeometry(.55,0),
  cloud:new T.IcosahedronGeometry(.58,1), cedar:cedarTrunk(), foliage:cedarBoughs(),
  grove:distantCedar(),
  cone:new T.ConeGeometry(.5,1,9),
  trunkShadow:new T.CylinderGeometry(.24,.58,1,6,1,true),
  boughShadow:new T.OctahedronGeometry(.49),
  trunk:new T.CylinderGeometry(.36,.5,1,9), pole:new T.CylinderGeometry(.5,.5,1,8),
  branch:new T.CylinderGeometry(.24,.5,1,5,1,true),
  beacon:new T.CylinderGeometry(.34,.5,1,24),
  litter:new T.OctahedronGeometry(.55),
  leaf:new T.BufferGeometry(),
  sprig:new T.IcosahedronGeometry(.58),
  tuft:new T.ConeGeometry(.5,1,4)
};
// 微微捲起的乾葉，葉柄比葉尖窄，主脈兩側的折角接收不同亮度。
shapes.leaf.setAttribute('position',new T.Float32BufferAttribute([
  -.5,.12,0, -.22,.22,.42, .15,.38,.49, .5,.06,.08,
  .18,.27,-.41, -.26,.35,-.29, -.1,-.15,0, .18,-.08,.03
],3));
shapes.leaf.setIndex([0,1,6,6,1,2,6,2,7,7,2,3,3,4,7,7,4,5,7,5,6,6,5,0]);
shapes.leaf.computeVertexNormals();
// 以位置而非頂點序號擾動岩壁，讓共享稜線保留接合。礁頂略傾向海側。
function reefRock(detail=2){
  const g=new T.IcosahedronGeometry(.55,detail),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const grain=Math.sin(x*16+z*9)*Math.cos(z*11-y*6);
    const scale=1+.16*grain+.13*Math.sin(x*9+y*7);
    p.setXYZ(i,x*scale+.16*y,y*(1+.19*grain)+x*.17,z*scale);
  }
  g.computeVertexNormals();
  return g;
}
shapes.reef=reefRock();
shapes.skerry=reefRock(1);
// 倒角留一道亮邊，立柱與橫木沿同一個局部 Y 軸取木紋。
const section=new T.Shape();
section.moveTo(-.42,-.5);
for(const [x,y] of [[.42,-.5],[.5,-.42],[.5,.42],[.42,.5],[-.42,.5],[-.5,.42],[-.5,-.42]])
  section.lineTo(x,y);
section.closePath();
shapes.plank=new T.ExtrudeGeometry(section,{depth:1,bevelEnabled:false})
  .translate(0,0,-.5).rotateX(-Math.PI/2);
// 遠樹用一簇大小不一的樹葉。共用一份網格，中央的陰葉遮住外緣的孔隙。
function broadleaf(shadowOnly=false){
  const base=new T.IcosahedronGeometry(1).attributes.position;
  const p=[],n=[],R=rng(312);
  for(let j=0;j<(shadowOnly?2:6);j++){
    const a=j*2.4,r=j===0?0:.29+R()*.1;
    const x=r*Math.cos(a),z=r*Math.sin(a),y=j===0?.04:R()*.36-.21;
    const scale=j===0?(shadowOnly?.66:.51):.28+R()*.13;
    for(let i=0;i<base.count;i++){
      const dx=base.getX(i),dy=base.getY(i),dz=base.getZ(i);
      const radius=scale*(1+.15*Math.sin(dx*9+dy*14+dz*4+j));
      p.push(x+dx*radius,y+dy*radius*.88,z+dz*radius);
      n.push(dx+x,dy+y,dz+z);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(n,3));
  return g;
}
shapes.broadleaf=broadleaf();
shapes.crownShadow=broadleaf(true);
// 每節帷幕牆下窄上寬，上緣有獨立的水平檐口。
shapes.flare=new T.BoxGeometry();
{
  const p=shapes.flare.attributes.position;
  for(let i=0;i<p.count;i++){
    if(p.getY(i)<0)p.setXYZ(i,p.getX(i)*.79,p.getY(i),p.getZ(i)*.79);
  }
  shapes.flare.computeVertexNormals();
}
function leafFan(){
  const p=[],ix=[];
  for(let i=0;i<9;i++){
    const angle=i*2.399, x=Math.cos(angle),z=Math.sin(angle), n=p.length/3;
    const h=.34+i*.072,r=.32-.017*i;
    p.push(0,0,0,r*x-.063*z,h*.69,r*z+.063*x,r*x+.063*z,h*.69,r*z-.063*x,r*1.65*x,h,r*1.65*z);
    ix.push(n,n+1,n+2,n+1,n+3,n+2);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g;
}
shapes.fan=leafFan();
// 堤坡矮草按叢生長。近處用一片三角形畫一根草葉，陰影只留較高的幾根。
function bankGrass(depth=false){
  const p=[],R=rng(631);
  for(let j=0;j<9;j++){
    const x=R()-.5,z=R()-.5,h=.49+.43*R();
    for(let i=0;i<4;i++){
      const a=i*2.4+j*.72,dx=Math.cos(a),dz=Math.sin(a);
      const w=.014+.019*R(),tip=h*(1-i*.129),bend=.07+i*.054;
      if(depth&&i>0)continue;
      p.push(x-dz*w,-.36,z+dx*w, x+dz*w,-.36,z-dx*w, x+dx*bend,tip,z+dz*bend);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.computeVertexNormals();
  return g;
}
shapes.grass=bankGrass();
shapes.grassShadow=bankGrass(true);
// 水際的細葉先直長再向外垂，最長的幾莖頂端有穗。葉尖跟著岸邊的風搖動。
function reedBed(shadowOnly=false){
  const p=[],ix=[],R=rng(8196);
  for(let i=0;i<22;i++){
    const a=i*2.4,x=Math.cos(a),z=Math.sin(a),seed=i%5===0;
    const h=seed?.87+.26*R():.36+.51*R();
    const root=.08+R()*.31,bend=seed?.13:.18+.31*R();
    if(shadowOnly&&!seed&&i%3)continue;
    const point=(r,y,w)=>p.push(x*r-z*w,y,z*r+x*w);
    const n=p.length/3,w=seed?.009:.023;
    point(root,0,-w);point(root,0,w);
    point(root+bend*.32,h*.72,-w);point(root+bend*.32,h*.72,w);
    point(root+bend,h,0);
    ix.push(n,n+1,n+2,n+2,n+1,n+3,n+2,n+3,n+4);
    if(seed){
      point(root+bend+.029,h+.091,-.026);
      point(root+bend+.029,h+.091,.026);
      point(root+bend+.081,h+.16,0);
      ix.push(n+4,n+5,n+6,n+6,n+5,n+7);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);
  g.computeVertexNormals();
  return g;
}
shapes.reeds=reedBed();
shapes.reedShadow=reedBed(true);
function fern(silhouette=false){
  const p=[],ix=[],tone=[];
  for(let j=0;j<5;j++){
    const a=j*2.4, dx=Math.cos(a),dz=Math.sin(a),length=.71-.062*j;
    const point=(t,w=0)=>{
      const x=t*length*(.57+.43*t),z=w+.058*Math.sin(t*4+j)*t;
      const y=t*(1.04-.89*t)+.07*t*j-.33*Math.abs(w)+w*Math.sin(4*t+j)*.63;
      return [dx*x-dz*z,y,dz*x+dx*z];
    };
    // 葉軸從根部往外彎垂，兩列羽片錯開，最外端收尖。
    const steps=silhouette?5:9;
    for(let i=0;i<=steps;i++){
      const t=i/steps,n=p.length/3,w=.103*Math.sin(t*Math.PI)**.76;
      const r=silhouette?w*.71:.006-.005*t;
      p.push(...point(t,-r),...point(t,r));
      tone.push(1.24,1.08);
      if(i<steps)ix.push(n,n+1,n+2,n+2,n+1,n+3);
    }
    if(silhouette)continue;
    for(let i=1;i<steps;i++)for(const side of [-1,1]){
      const t=(i+side*.13)/steps,n=p.length/3;
      const w=side*.104*Math.sin(t*Math.PI)**.76*(1+.15*Math.cos(i+j));
      const fold=point(t+.091,w*.72);
      fold[1]+=.009;
      p.push(...point(t,0),...point(t+.059,0),...point(t+.043,w*.6),...fold,...point(t+.096,w));
      tone.push(.41,.76,.72,1.11,.89);
      ix.push(n,n+1,n+2,n+2,n+1,n+3,n+2,n+3,n+4);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('tone',new T.Float32BufferAttribute(tone,1));
  g.setIndex(ix);g.computeVertexNormals();return g;
}
shapes.fern=fern();
shapes.fernShadow=fern(true);

export class Landscape {
  constructor(scene,pipeline,route){
    this.route=route;
    this.scene=scene;
    this.shadows=pipeline.landShadows;
    this.depth=shadow();
    this.leafDepth=shadow(true);
    this.windDepth=shadow(false,true);
    this.mats={WATER:waterMaterial(route.river,route.glacier)};
    this.chunks=[];
    this.trees=[]; this.bushes=[];
    this.rand=rng(1229);
    this.batches=new Map();
    this.detailShadows=[];
    pipeline.casters.push({onShadow:level=>{
      for(const m of this.detailShadows){
        const levels=m.geometry===shapes.fernShadow||m.geometry===shapes.fan||m.geometry===shapes.grassShadow||m.geometry===shapes.reedShadow?2:3;
        m.visible=m.userData.inRange&&level<levels;
      }
    }});
    if(route.glacier)icefield(this,strip);
    else this.distant();
    this.flush();
    for(let start=-80;start<route.length+80;start+=80){
      this.chunk={start,objects:[]};
      this.chunks.push(this.chunk);
      this.surface(start,start+80);
      if(route.glacier)shore(this,start,start+80);
      else this.verge(start,start+80);
      if(start===route.length){
        if(route.forest)forestStation(this);
        if(route.id==='coast')lighthouse(this);
      }
      this.flush();
    }
    const vegetation={world:{trees:this.trees},logs:[],shrubs:this.bushes,height:(x,z)=>route.height(x,z)};
    this.props=new Props(vegetation,pipeline,true);
    scene.add(this.props.group);
  }
  at(s,u,h=0){ const r=this.route;return V(-s,r.ground(s,u)+h,-r.bend(s)-u); }
  place(shape,kind,p,x,y,z,hex,rotation=0){
    const key=shape+':'+kind;
    if(!this.batches.has(key))this.batches.set(key,[]);
    const q=typeof rotation==='number'?new T.Quaternion().setFromAxisAngle(up,rotation):rotation;
    if(this.route.river&&(shape==='grass'||shape==='reeds')){
      // 用草叢實際占地估算坡向，讓下坡側的根部也能埋進堤岸。
      const span=Math.max(x,z)*.4;
      const h=(dx,dz)=>floorY(this.route,p.x+dx,p.z+dz);
      const normal=V(h(-span,0)-h(span,0),2*span,h(0,-span)-h(0,span)).normalize();
      q.premultiply(new T.Quaternion().setFromUnitVectors(up,normal));
      p.y=h(0,0)-(shape==='grass'?.012:.11);
    }
    this.batches.get(key).push([new T.Matrix4().compose(p,q,V(x,y,z)),color(hex)]);
  }
  beam(a,b,d,c,shape='pole',kind='WOOD'){
    const delta=b.clone().sub(a), length=delta.length();
    this.place(shape,kind,a.clone().lerp(b,.5),d,length+.008,d,c,new T.Quaternion().setFromUnitVectors(up,delta.normalize()));
  }
  add(g,kind,items){
    const mat=this.mats[kind]??=material(kind);
    const m=items?new T.InstancedMesh(g,mat,items.length):new T.Mesh(g,mat);
    if(items)items.forEach(([matrix,c],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,c)});
    this.scene.add(m);
    this.chunk?.objects.push(m);
    if(!['WATER','ICE','RIVER_ROAD','COAST_ROAD','SOIL','TOWER','FAR','CLIFF','SCRUB','REEF','GROVE'].includes(kind)){
      const sh=m.clone(); sh.material=kind==='CROWN'?this.leafDepth:kind==='LEAF'||kind==='FERN'?this.windDepth:this.depth;
      if(g===shapes.fern)sh.geometry=shapes.fernShadow;
      if(g===shapes.reeds)sh.geometry=shapes.reedShadow;
      if(g===shapes.grass)sh.geometry=shapes.grassShadow;
      if(g===shapes.cedar||g===shapes.trunk)sh.geometry=shapes.trunkShadow;
      if(g===shapes.foliage)sh.geometry=shapes.boughShadow;
      if(kind==='MOSS')sh.geometry=shapes.rock;
      // 堤外樹冠的投影只需輪廓。保留葉隙，減少重複繪製的重疊枝葉。
      if(g===shapes.broadleaf)sh.geometry=shapes.crownShadow;
      if(g===shapes.fern||g===shapes.fan||g===shapes.reeds||g===shapes.grass||g===shapes.branch||g===shapes.sprig||g===shapes.litter||g===shapes.leaf)this.detailShadows.push(sh);
      this.shadows.add(sh);
      this.chunk?.objects.push(sh);
    }
  }
  flush(){
    for(const [key,list] of this.batches){
      const [shape,kind]=key.split(':');
      this.add(shapes[shape],kind,list);
    }
    this.batches.clear();
  }
  update(s,camera){
    const wind=reducedMotion()?0:1;
    this.windDepth.uniforms.uBreeze.value=wind;
    if(this.mats.LEAF)this.mats.LEAF.uniforms.uBreeze.value=wind;
    if(this.mats.FERN)this.mats.FERN.uniforms.uBreeze.value=wind;
    if(this.mats.ICE)this.mats.ICE.uniforms.uBreeze.value=wind;
    this.props.update(camera);
    for(const {start,objects} of this.chunks){
      const d=Math.abs(start+40-s);
      for(const m of objects){
        const g=m.geometry;
        const radius=g===shapes.leaf?66:g===shapes.fern||g===shapes.fernShadow?78:g===shapes.fan||g===shapes.litter?130:
          g===shapes.reeds||g===shapes.reedShadow||g===shapes.grass||g===shapes.grassShadow?93:
          g===shapes.branch||g===shapes.sprig?185:
          this.route.forest?324:520;
        m.visible=m.userData.inRange=d<radius;
      }
    }
  }
  surface(a,b){
    const r=this.route, w=r.width, forest=r.forest;
    const cuts=groundCuts(r);
    this.add(strip(a,b,1,cuts.length,(s,i)=>{
      const u=cuts[i];
      const c=r.glacier?0x625c58:!forest&&u>5&&!r.river?0x78796f:forest?0x47512a:r.river?0x829239:0x69853b;
      return [this.at(s,u,-.08),color(c).clone().multiplyScalar(.84+.15*Math.sin(s*.46+i*1.22))];
    }),r.glacier?'MORAINE':r.river?'BANK':'ROCK');
    if(forest){
      // 踩實的中央土徑沿路幅變化，兩邊落葉層漸深，不另外疊兩條胎痕。
      const lane=[];
      const trail=strip(a,b,trailStep,trailCols,(s,i)=>{
        const lateral=(i-8)/6;
        const u=lateral*this.trailWidth(s);
        lane.push(s,lateral,w);
        const track=.18*Math.sin(s*.36)+.14*Math.cos(s*.73);
        const wear=1-smooth(.14,.94+.12*Math.sin(s*.65),Math.abs(lateral-track));
        const soil=color(0x574329).clone().lerp(color(0xb49169),wear);
        const drop=.092*smooth(.97,1.31,Math.abs(lateral));
        return [this.at(s,u,.012-drop),soil.multiplyScalar(.93+.13*Math.sin(1.6*s+i*4.2))];
      });
      trail.setAttribute('lane',new T.Float32BufferAttribute(lane,3));
      this.chunk.trail=trail.attributes.position;
      this.add(trail,'SOIL');
      return;
    }
    // 用公尺記錄車道座標，標線跟著柏油面轉彎。
    const lane=[];
    const asphalt=strip(a,b,.8,3,(s,i)=>{
      const u=(i-1)*w;
      lane.push(s,u,w);
      return [this.at(s,u,.012),color(r.river?0x626264:0x565856)];
    });
    asphalt.setAttribute('lane',new T.Float32BufferAttribute(lane,3));
    this.add(asphalt,r.river?'RIVER_ROAD':'COAST_ROAD');
    if(r.glacier)return;
    if(!r.river){
      const wall=[[-.37,-.21],[-.37,1.05],[.37,1.05],[.37,-.21]];
      this.add(strip(a,b,.8,wall.length,(s,i)=>{
        const [x,y]=wall[i];
        return [V(-s,r.level(s)+y,-r.bend(s)+w+.39+x),color(0x92918a)];
      }),'MASONRY');
    }
    const edge=w+.3, rail=r.river?0x343c40:0x776a56;
    const stock=r.river?'pole':'plank',finish=r.river?'IRON':'TIMBER';
    const post=(s,y)=>V(-s,r.level(s)+y,-r.bend(s)-edge);
    for(let s=a;s<b;s+=2.5){
      this.beam(post(s,-.2),post(s,1.05),r.river?.068:.154,r.river?rail:0x655d50,stock,finish);
      if(r.river)this.place('box','ROCK',post(s,-.095),.23,.57,.24,0x9a968d);
      for(const y of (r.river?[.25,.49,.73,1.03]:[.46,.93]))
        this.beam(post(s,y),post(s+2.5,y),r.river?(y===1.03?.085:.032):.108,rail,stock,finish);
    }
  }
  trailWidth(s){
    return this.route.width*(1+.09*Math.sin(s*.89)+.054*Math.sin(s*2.3));
  }
  fallenLeaf(s,u,len,width,tint,yaw){
    // 依 strip 實際使用的對角線插值，讓葉片和彎道的三角面共面。
    const {trail,start}=this.chunk;
    // 不在網格邊界集中夾住散落的葉子。超出土面的留在草叢裡即可。
    const row=(s-start)/trailStep,col=8+6*u/this.trailWidth(s);
    if(row<.08||row>=trail.count/trailCols-1.08||col<1||col>15)return;
    const i=Math.floor(row)*trailCols+Math.floor(col),x=row%1,y=col%1;
    const get=j=>V(0,0,0).fromBufferAttribute(trail,j);
    const a=get(i),d=get(i+trailCols+1).sub(a),e=get(i+(x>y?trailCols:1)).sub(a);
    const normal=d.clone().cross(e).normalize();
    if(normal.y<0)normal.negate();
    a.addScaledVector(d,Math.min(x,y)).addScaledVector(e,Math.abs(x-y)).addScaledVector(normal,.003);
    const q=new T.Quaternion().setFromUnitVectors(up,normal).multiply(new T.Quaternion().setFromAxisAngle(up,yaw));
    this.place('leaf','WOOD',a,len,.012,width,tint,q);
  }
  verge(a,b){
    const r=this.route, R=this.rand, w=r.width;
    const floor=rng(782+a);
    const leaves=rng(3187+a);
    if(r.river){
      const reeds=rng(6248+a);
      for(let s=a;s<b;s+=.28+reeds()*.37){
        const density=.5+.26*Math.cos(s*.42)+.27*Math.cos(s*.95);
        if(reeds()>density+.17)continue;
        const u=w+1.3+reeds()*2.37;
        const base=this.at(s,u,-.17);
        if(base.y<-.42)continue;
        const size=.7+.62*reeds();
        this.place('reeds','LEAF',base,size,size*(.81+density*.53),size,reeds()<.38?0xb39742:0x829332,reeds()*6.28);
      }
    }
    for(let s=a;s<b;s+=.27){
      for(const sign of [-1,1]){
        const wall=sign<0&&r.id==='coast';
        const onWalk=sign<0&&s>963&&s<974;
        const u=sign*(w+(wall?1.1:.13)+R()*(r.forest?4:2.9)), size=.13+R()*.68;
        const height=size*(.6+R()*.8),light=R()>.4,yaw=R()*6;
        if(r.forest){
          const h=floor()*.4+.18;
          if(!onWalk||Math.abs(u+walkOffset(s))>.95)
            this.place('fan','LEAF',this.at(s,u,-.09),size,h*size,size,light?0x55672b:0x394d23,yaw);
        }else if(sign>0&&size>.32){
          this.place('reeds','LEAF',this.at(s,u,-.11),size,height*.83,size,light?0x637a26:0x8a9839,yaw);
        }else if(r.river){
          const lateral=sign*Math.max(w+.36,Math.abs(u));
          const patch=.57+size*.41;
          this.place('grass','LEAF',this.at(s,lateral,-.086),patch,.22+height*.37,patch,light?0x849633:0xa39831,yaw);
        }else this.place('fan','LEAF',this.at(s,u,-.1),size,height,size,light?0x617329:0x81913c,yaw);
        if(r.forest || sign<0){
          const o=sign*(w+(wall?1.1:0)+R()*1.3);
          const h=.23+R()*.3, rot=R()*6;
          if(r.river)this.place('grass','LEAF',this.at(s,Math.min(-w-.25,o),-.09),.52,h*.49,.46,0xa1aa43,rot);
          else if(!r.forest)this.place('fan','LEAF',this.at(s,o,-.1),.45,h,.45,0x97ac43,rot);
          else if(floor()<.45)this.place('litter','ROCK',this.at(s,o,-.11),.27+floor()*.54,.2+floor()*.31,.33,0x55602e,rot);
        }
      }
      if(r.forest) {
        for(const side of [-1,1]){
          const edge=side*(w+.23+R()**2*3.6), m=.75+R()*.92;
          const yard=side<0&&s>954&&s<981;
          const h=m*(1-.64*clearing(s,side))*(yard?.32:1);
          const tint=R()>.45?0x6f9131:0x366026,angle=R()*6;
          if(!yard||s<963||s>974||Math.abs(edge+walkOffset(s))>1.65)
            this.place('fern','FERN',this.at(s,edge,-.08),m,h,m,tint,angle);
        }
        const u=(R()-.5)*w*2;
        this.fallenLeaf(s,u,.048+R()*.085,.036,R()>.42?0x73583f:0xc39957,R()*6);
        // 一陣風吹落的葉子常積在路肩凹處，中央只留少量碎片。
        if(leaves()<.52){
          const edge=(leaves()<.5?-1:1)*w*(.67+leaves()*.33);
          for(let k=0;k<6;k++){
            const p=s+leaves()*.64,t=edge+(leaves()-.5)*.44;
            const len=.052+leaves()*.09;
            this.fallenLeaf(p,t,len,len*(.25+leaves()*.25),
              [0x9e713e,0x936038,0x5d492e,0xa88c54][leaves()*4|0],leaves()*6.28);
          }
        }
      }
    }
    for(let s=a;s<b;s+=2+R()*3){
      const u=(r.forest&&R()<.5?1:-1)*(w+1.8+R()*4.4);
      const yard=r.forest&&u<0&&s>947&&s<986;
      const offset=yard?-10:r.forest?Math.sign(u)*clearing(s,Math.sign(u))*5:0;
      this.bushes.push([-s,-r.bend(s)-u-offset,.45+R()*.74,R()*6,R()]);
    }
    if(r.forest){
      const trees=rng(1991+a);
      for(let s=a;s<b;s+=2.8+trees()*3.4){
        for(const offset of [39,57,76,96]){
          const x=-s-trees()*4,z=-r.bend(-x)-offset-trees()*17;
          const h=12+trees()*19,w=4+trees()*4;
          this.place('grove','GROVE',V(x,floorY(r,x,z)-.55,z),w,h,w,
            trees()>.5?0x53682e:0x3b552a,trees()*6.28);
        }
      }
      for(const sign of [-1,1]){
        for(let s=a;s<b;s+=1.7+R()*2.9){
          const yard=sign<0&&s>945&&s<987?11:0;
          const u=sign*(w+1.1+R()*3.7+clearing(s,sign)*6+yard);
          this.cedar(s,u,15+R()*11);
          this.cedar(s+1,sign*(7+R()*13+yard*.65),16+R()*16);
          this.cedar(s+1.5,sign*(21+R()*23),18+R()*12,true);
          this.place('skerry','MOSS',this.at(s,u+.45,-.21),2.4,1.24,1.8,0x505936,R()*6);
          if(R()<.19) this.beam(this.at(s,u,.3),this.at(s+5,u+sign*2,.4),.47,0x674c34,'trunk','BARK');
        }
      }
    } else {
      for(let s=a;s<b;s+=5+R()*6) this.oak(s,-w-1.25-R()*2.6,6+R()*5);
      for(let s=a;s<b;s+=2.4+R()*2){
        if(r.river){
          this.oak(s,-12-R()*19,8+R()*6,true);
        } else {
          const u=w+8+R()*19;
          this.place('skerry','REEF',V(-s,.08,-r.bend(s)-u-(s>1444?21:0)),2+R()*4,1+R()*3,2+R()*3,0x52595b,R()*6);
          this.oak(s,-10-R()*14,6+R()*8,true);
          // 矮灌木用近景葉片，避免從車道下方看見鏤空的遠樹球殼。
          this.bushes.push([-s,-r.bend(s)+w+2.2,.94+floor()*.52,R()*6,floor()]);
        }
      }
    }
  }
  cedar(s,u,h,far=false){
    const R=this.rand,base=this.at(s,u);
    base.y=floorY(this.route,base.x,base.z)-.36;
    const tip=base.clone().add(V(R()-.5,h,R()-.5));
    this.beam(base,tip,h*.033,0x674936,far?'trunk':'cedar','BARK');
    for(let j=0;j<(far?1:3);j++){
      const y=h*(far?.65:.56+j*.136);
      this.place('foliage','CROWN',base.clone().add(V(0,y,0)),(6-j),far?h*.86:h*.44,6-j,j===0?0x24432c:0x386434,R()*6);
    }
    if(far)return;
    for(let k=0;k<5;k++){
      const a=R()*6.28;
      const root=base.clone().add(V(Math.cos(a)*1.24,0,Math.sin(a)*1.24));
      root.y=floorY(this.route,root.x,root.z)-.21;
      this.beam(base.clone().add(V(0,1.36,0)),root,.38,0x4b4829,'branch','BARK');
      const b=base.clone().add(V(0,5+k*1.38,0)), end=b.clone().add(V(Math.cos(a)*2.8,1,Math.sin(a)*2.8));
      this.beam(b,end,.105,0x514131,'branch','BARK');
      this.place('sprig','CROWN',end,3,.94,2.8,0x3b6129,a);
    }
  }
  oak(s,u,h,far=false){
    if(this.route.river&&underDeck(s))s+=s%2>1?18:-18;
    if(!far){
      this.trees.push([-s,-this.route.bend(s)-u,h*.125,0,this.rand()]);
      return;
    }
    const R=this.rand,base=this.at(s,u,-.4),top=base.clone().add(V(.42,h*.46,-.62));
    this.beam(base,top,h*.057,0x594636,'trunk','BARK');
    for(let j=0;j<3;j++){
      const a=j*2.4+s*.59, p=top.clone().add(V(Math.cos(a)*h*.23,h*(.16+R()*.18),Math.sin(a)*h*.24));
      this.beam(top.clone().lerp(base,j*.07),p,h*.034,0x594636,'branch','BARK');
      this.place('broadleaf','CROWN',p,h*.49,h*.43,h*.54,[0x456e29,0x749036,0x315e23][j],a);
    }
  }
  reefs(){
    // 外礁與浪帶共用橢圓座標。合併浪帶批次，避免逐顆礁石送出繪圖指令。
    const R=rng(833),r=this.route;
    const pos=[],tint=[],idx=[];
    for(let s=74;s<r.length+150;s+=62+R()*94){
      const offshore=42+R()*38;
      for(let j=0;j<6;j++){
        const x=-s+13*Math.sin(j*1.1),z=-r.bend(s)-offshore-j*5;
        const radius=(j===2?12:3+R()*5),yaw=R()*.7;
        const cos=Math.cos(yaw),sin=Math.sin(yaw);
        // 這些離岸礁只接觸解析式著色的海面，不需要投入陸地的陰影貼圖。
        this.place('reef','REEF',V(x,-.45,z),radius*2,radius*.94,radius*1.36,0x504d47,yaw);
        this.place('reef','REEF',V(x+radius*.52,.12,z),radius*1.42,radius*.62,radius,0x736b60,yaw+1.3);
        for(let i=0;i<=18;i++){
          const a=Math.PI*i/9,dx=Math.cos(a)*radius,dz=Math.sin(a)*radius*.72;
          const n=pos.length/3;
          for(const k of [.57,1.15,1.85]){
            pos.push(x+k*(cos*dx+sin*dz),.045,z+k*(cos*dz-sin*dx));
            tint.push(k===1.85?0:1,0,0);
          }
          if(i)for(let m=n;m<n+2;m++)idx.push(m-3,m,m+1,m-3,m+1,m-2);
        }
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('tint',new T.Float32BufferAttribute(tint,3));
    g.setIndex(idx);g.computeVertexNormals();
    this.add(g,'WATER');
  }
  distant(){
    const r=this.route,R=this.rand;
    // 山脊由不同尺度的起伏疊成，越靠海的坡度越陡。
    const backdrop=r.river?2350:r.length+(r.forest?68:355);
    for(const [base,side,scale] of [[100,-1,1],[420,-1,2],[r.river?420:70,1,r.river?1.5:2],[backdrop,0,2]]){
      if(!r.forest&&!r.river&&side===1)continue;
      this.add(strip(-1000,3200,12,34,(s,i)=>{
        const u=base+i*16;
        const relief=!r.river?1:side<0?.34:side===0?.66:.49;
        const y=(r.forest?7:-15)+Math.pow(i/33,.74)*scale*relief*(134+52*Math.cos(s/88)+23*Math.cos(s/33+i*.3)+R()*14);
        // 岬角在海面收尾，保留外海的水平線。
        const cape=r.id==='coast'?smooth(-143,264,s+21*Math.sin(i*.5)):1;
        const p=side?V(-s,y,-u*side):V(-u,(y+15)*cape-15,s);
        return [p,color(i>27?0x516756:0x475d35).clone().multiplyScalar(.69+R()*.55)];
      }),'FAR');
    }
    if(r.forest)return;
    const offshore=[1,4,7,10,12,13,14,15,16,18,22,26,32,48,80,160,360,720,1540,5000];
    this.add(strip(-220,2400,2,offshore.length,(s,i)=>{
      const u=offshore[i];
      const foam=1-smooth(12,26,u);
      // 沿岸保留兩公尺間距，外海展開成扇形，側望不會露出矩形的角落。
      const spread=r.river?0:Math.max(0,u-160)*2.7;
      return [V(-s-spread*(s-1090)/1310,0,-u-r.bend(s)),new T.Color(foam,0,0)];
    }),'WATER');
    if(!r.river){
      this.reefs();
      this.mats.WATER.uniforms.tCape.value=buildCape(this,strip);
      this.add(strip(-160,160,4,49,(x,i)=>{
        const u=i*6, ridge=1-smooth(0,157,Math.abs(x));
        const y=-8+ridge*(56+13*Math.sin(x/14)+R()*9+4*Math.cos(u*.41))*Math.sin(Math.PI*i/48);
        return [V(-1510-x,y,-u-340-155*Math.sin(5.4)),color(y<3?0x797663:R()>.3?0x467332:0x638338)];
      }),'FAR');
      return;
    }
    // 對岸與河堤城市，視距保留到第二座橋。
    const city=rng(4311);
    const quay=s=>-198+6*Math.sin(s*.034);
    this.add(strip(-500,2800,5,4,(s,i)=>{
      const h=[-1,1.2,4,7][i]+.34*Math.cos(s*.032);
      const z=quay(s)-[0,2,7,17][i];
      return [V(-s,h,z),color([0x56554e,0x6f6a5a,0x556137,0x435637][i])];
    }),'FAR');
    // 河堤的樹叢留幾處空隙，從橋下轉頭也能看到水際線。
    const foliage=rng(815);
    for(let s=-450;s<2320;s+=3+city()*3){
      if(underDeck(s)||Math.sin(s*.081)+city()<-.42)continue;
      const size=4+city()*6;
      this.place('broadleaf','SCRUB',V(-s,5.3+foliage()*2,quay(s)-9-foliage()*4),size*1.32,size*(.77+foliage()*.7),size,
        city()>.36?0x38472c:0x566539,city()*6.28);
    }
    for(let i=0;i<220;i++){
      const s=R()*2100, z=-224-R()*114, h=8+R()**2*36;
      const w=12+R()*18,d=12+R()*16;
      const tint=[0x9c9990,0x918473,0x889192,0x6c787e,0xb4a290][i%5];
      this.place('box','TOWER',V(-s,h/2,z),w,h,d,tint);
      if(city()<.57){
        const top=2.4+city()*5;
        this.place('box','TOWER',V(-s+w*(city()-.5)*.34,h+top/2,z),w*.57,top,d*.65,tint);
      }
    }
    // 河對岸的竹節塔。每節向上外展，樓層相接，轉過河灣後能回望同一座塔。
    const tower=(y,w,h,c)=>this.place('box','TOWER',V(-396,y,-224),w,h,w,c);
    tower(12,22,24,0x557674);
    for(let i=0;i<8;i++){
      const y=24+i*9;
      this.place('flare','TOWER',V(-396,y+4.1,-224),14.9,8.2,14.9,0x538184);
      tower(y+8.6,15.2,.8,0x96b0a3);
    }
    tower(100,8,8,0x527071);
    tower(106,5,4,0x516661);
    this.place('pole','TOWER',V(-396,114,-224),1.4,12,1.4,0x455053);
    riverBridges(this);
    this.mats.WATER.uniforms.tProfile.value=riverProfile(r,this.batches.get('box:TOWER'),this.batches.get('flare:TOWER'));
  }
}
