import {groundCuts,floorY,meshHeight} from './ground.js';
import * as T from 'three';
import {Props} from '../world/props.js';
import {rng, smooth, ridged} from '../core/noise.js';
import {material,shadow,waterMaterial} from './materials.js';
import {clearing} from './deer.js';
import {crossings,riverBridges,underDeck} from './bridges.js';
import {riverProfile} from './reflections.js';
import {basin,skyline} from './skyline.js';
import {buildCape,offshoreRidges,reefFoam} from './headland.js';
import {cedarTrunk,cedarLimb,cedarBoughs,cedarShade,cedarSpray,cedarSprayShade,distantCedar,rootFlare} from './cedars.js';
import {Understory} from './understory.js';
import {coastMaterials,coastWater,coastShrubs} from './coast-materials.js';
import {dressCoast,trimCoast,capeThicket} from './coast-verge.js';
import {lighthouse,forestStation,walkOffset} from './landmarks.js';
import {reducedMotion} from '../render/motion.js';
import {icefield,shore,lakeCable} from './glacier.js';
import {ledge} from './moraine.js';
import {riverBank} from './river-bank.js';
import {bankMaterial,crownMaterial,scrubMaterial,ironMaterial,facadeMaterial,bridgeMaterial,stoneMaterial,mendBark} from './river-ground.js';
import {riverWater} from './river-water.js';
import {roadMaterial} from './river-road.js';
import {vesselHull} from './river-boats.js';
import {riprap} from './river-islets.js';
import {fitting,roundel,lampMaterial} from './river-furniture.js';
import {clearSight} from './forest-sight.js';
import {forestMaterials} from './forest-materials.js';
import {ForestDetail,boulder,cobble,sedge,settle} from './forest-detail.js';
const V=(x,y,z)=>new T.Vector3(x,y,z), up=V(0,1,0);
const palette=new Map();
const trailCols=17,trailStep=.5;
const grassKerb=.18,railKerb=.47;
function color(hex){
  if(!palette.has(hex)) palette.set(hex,new T.Color(hex));
  return palette.get(hex);
}

// 根盤跨越陡坡時，下坡側也得埋進地面。buried 是模型原點到枝幹底端的高度。
function rootHeight(route,x,z,radius,buried){
  let base=floorY(route,x,z);
  for(let j=0;j<12;j++){
    const angle=j*Math.PI/6;
    const y=floorY(route,x+radius*Math.cos(angle),z+radius*Math.sin(angle));
    base=Math.min(base,y+buried);
  }
  return base;
}

// One indexed strip per surface. The tiny offsets on the paint prevent z fighting at low angles.
export function strip(start,end,step,cols,point) {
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
  box:new T.BoxGeometry(), rock:new T.DodecahedronGeometry(.55,0), ledge:ledge(),
  scree:new T.OctahedronGeometry(.55), lakeCable:lakeCable(),
  cloud:new T.IcosahedronGeometry(.58,1), cedar:cedarTrunk(), foliage:cedarBoughs(),
  grove:distantCedar(),
  cone:new T.ConeGeometry(.5,1,9),
  trunkShadow:new T.CylinderGeometry(.24,.58,1,6,1,true),
  boughShadow:cedarShade(),
  trunk:new T.CylinderGeometry(.36,.5,1,9), pole:new T.CylinderGeometry(.5,.5,1,8),
  branch:new T.CylinderGeometry(.24,.5,1,5,1,true),
  beacon:new T.CylinderGeometry(.34,.5,1,24),
  litter:new T.IcosahedronGeometry(.55),
  leaf:new T.BufferGeometry(),
  sprig:cedarSpray(),sprigShadow:cedarSprayShade(),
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
// 河濱欄杆首尾相接，管口不外露，不需要兩端的封面。
shapes.tube=new T.CylinderGeometry(.5,.5,1,7,1,true);
shapes.fitting=fitting;
shapes.roundel=roundel;
shapes.hull=vesselHull;
shapes.riprap=riprap;
shapes.reef=reefRock();
shapes.skerry=reefRock(1);
shapes.boulder=boulder();
shapes.cobble=cobble();
shapes.limb=cedarLimb();
shapes.sedge=sedge();
// 倒角留一道亮邊，立柱與橫木沿同一個局部 Y 軸取木紋。
const section=new T.Shape();
section.moveTo(-.42,-.5);
for(const [x,y] of [[.42,-.5],[.5,-.42],[.5,.42],[.42,.5],[-.42,.5],[-.5,.42],[-.5,-.42]])
  section.lineTo(x,y);
section.closePath();
shapes.plank=new T.ExtrudeGeometry(section,{depth:1,bevelEnabled:false})
  .translate(0,0,-.5).rotateX(-Math.PI/2);
// 遠樹用一簇大小不一的樹葉。共用一份網格，中央的陰葉遮住外緣的孔隙。
function broadleaf(clusters=6,core=.51){
  const base=new T.IcosahedronGeometry(1).attributes.position;
  const p=[],n=[],R=rng(312);
  for(let j=0;j<clusters;j++){
    const a=j*2.4,r=j===0?0:.29+R()*.1;
    const x=r*Math.cos(a),z=r*Math.sin(a),y=j===0?.04:R()*.36-.21;
    const scale=j===0?core:.28+R()*.13;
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
shapes.crownShadow=broadleaf(2,.55);
shapes.scrub=broadleaf(2,.66);
// 每節帷幕牆下窄上寬，上緣有獨立的水平檐口。
shapes.flare=new T.BoxGeometry();
{
  const p=shapes.flare.attributes.position;
  for(let i=0;i<p.count;i++){
    if(p.getY(i)<0)p.setXYZ(i,p.getX(i)*.79,p.getY(i),p.getZ(i)*.79);
  }
  shapes.flare.computeVertexNormals();
}
// 外葉平展下垂，中心的新葉比較直。第二段葉面稍微偏轉，避免側看像一排菱形。
function leafFan(shadowOnly=false){
  const p=[],ix=[],R=rng(721);
  for(let i=0;i<9;i++){
    const angle=i*2.399+R()*.57,x=Math.cos(angle),z=Math.sin(angle),n=p.length/3;
    const h=.33+i*.066+R()*.14,r=.56-.045*i+R()*.13,w=.028+R()*.026;
    if(shadowOnly&&i%2)continue;
    const point=(d,y,t)=>p.push(d*x-z*t,y,d*z+x*t);
    point(.034,-.07,0);
    point(r*.27,h*.67,-w);point(r*.27,h*.67,w);
    point(r*.69,h*.9,-w*.41);point(r*.69,h,w*1.19);
    point(r,h*(.56+i*.079),w*1.45);
    ix.push(n,n+1,n+2,n+1,n+3,n+2,n+2,n+3,n+4,n+3,n+5,n+4);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g;
}
shapes.fan=leafFan();
shapes.fanShadow=leafFan(true);
// 堤坡矮草按叢生長。近處用一片三角形畫一根草葉，陰影只留較高的幾根。
function bankGrass(depth=false){
  const p=[],R=rng(631);
  for(let j=0;j<9;j++){
    const x=R()-.5,z=R()-.5,h=.49+.43*R();
    for(let i=0;i<4;i++){
      const a=i*2.4+j*.72,dx=Math.cos(a),dz=Math.sin(a);
      const w=.009+.012*R(),tip=h*(1-i*.129),bend=.07+i*.054;
      if(depth&&i>0)continue;
      if(!depth&&i===0){
        // 最高的一根先直長再外彎，寬度到上段才收尖。
        const y=-.36+.64*(tip+.36),mx=x+dx*bend*.16,mz=z+dz*bend*.16,k=w*.83;
        const l=[x-dz*w,-.36,z+dx*w],r=[x+dz*w,-.36,z-dx*w];
        const ml=[mx-dz*k,y,mz+dx*k],mr=[mx+dz*k,y,mz-dx*k];
        p.push(...l,...r,...ml,...ml,...r,...mr,...ml,...mr,x+dx*bend,tip,z+dz*bend);
        continue;
      }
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
function reedBed(shadowOnly=false,slim=false){
  const p=[],ix=[],R=rng(8196);
  for(let i=0;i<(slim?28:22);i++){
    const a=i*2.4,x=Math.cos(a),z=Math.sin(a),seed=i%5===0;
    const h=seed?.87+.26*R():.36+.51*R();
    const root=.08+R()*.31,bend=seed?.13:.18+.31*R();
    if(shadowOnly&&!seed&&i%3)continue;
    const point=(r,y,w)=>p.push(x*r-z*w,y,z*r+x*w);
    const n=p.length/3,w=seed?.009:slim?.0085:.023,k=slim&&!seed?1.45:1;
    point(root,0,-w);point(root,0,w);
    // 河濱的葉片較細，中段最寬，折點略低，葉尖拉長。
    const y=slim&&!seed?.63:.72;
    point(root+bend*.32,h*y,-w*k);point(root+bend*.32,h*y,w*k);
    point(root+bend,h,0);
    ix.push(n,n+1,n+2,n+2,n+1,n+3,n+2,n+3,n+4);
    if(seed){
      const ear=slim?.0095:.026,lift=slim?.052:.091;
      point(root+bend+.029-(slim?.012:0),h+lift,-ear);
      point(root+bend+.029-(slim?.012:0),h+lift,ear);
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
shapes.riverReeds=reedBed(false,true);
function fern(silhouette=false,far=false){
  // leaflet 是沿羽片與跨羽片的座標，葉軸為 0。近景材質用它裁出小羽片。
  const p=[],ix=[],tone=[],leaflet=[];
  for(let j=0;j<5;j++){
    const a=j*2.4+.17*Math.sin(j*2), dx=Math.cos(a),dz=Math.sin(a),length=.71-.062*j;
    const point=(t,w=0)=>{
      const x=t*length*(.53+.47*t),z=w+.078*Math.sin(t*4+j)*t;
      const y=t*(1.17-1.05*t)+.081*t*j-.39*Math.abs(w)+w*Math.sin(4*t+j)*.84;
      return [dx*x-dz*z,y,dz*x+dx*z];
    };
    // 葉軸從根部往外彎垂，兩列羽片錯開，最外端收尖。
    const steps=silhouette?8:far?9:16-j;
    // 羽片窄而密，最長的落在下三分之一，往葉尖逐片縮短。
    // 靠根部留一段光的葉柄，叢心才不會擠成一團。
    const reach=t=>.13*Math.sin(Math.min(1,t)**.72*Math.PI)**.72*smooth(.07,.33,t);
    for(let i=0;i<=steps;i++){
      const t=i/steps,n=p.length/3;
      // 投影的輪廓寬窄交替，落在空地上看得出一片片羽片。
      const r=silhouette?.006+reach(t)*(i%2?.98:.3):.0047-.004*t;
      p.push(...point(t,-r),...point(t,r));
      tone.push(.94+.58*t,.72+.41*t);leaflet.push(0,0,0,0);
      if(i<steps)ix.push(n,n+1,n+2,n+2,n+1,n+3);
    }
    if(silhouette)continue;
    for(let i=Math.ceil(steps*.15);i<steps;i++)for(const side of [-1,1]){
      const t=(i+side*.16)/steps,n=p.length/3;
      const w=side*reach(t)*(1+.09*Math.cos(i*2.3+j));
      if(far){
        // 遠處一片羽片一個三角形，面積與近景相當，叢形和明暗維持不變。
        p.push(...point(t-.16/steps,0),...point(t+.78/steps,0),...point(t+.9/steps,w*1.08));
        tone.push(.5,.8,1.2+.2*t);leaflet.push(.524,-1,.524,1,1,0);
        ix.push(n,n+1,n+2);
        continue;
      }
      const fold=point(t+.98/steps,w*.56);
      fold[1]+=.009;
      p.push(...point(t-.08/steps,0),...point(t+.62/steps,0),...point(t+.26/steps,w*.5),...fold,...point(t+1.15/steps,w));
      tone.push(.36,.83,.54,1.21,1.12+.24*t);
      leaflet.push(.02,-1,.02,1,.5,-1,.56,1,1,0);
      ix.push(n,n+1,n+2,n+2,n+1,n+3,n+2,n+3,n+4);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('tone',new T.Float32BufferAttribute(tone,1));
  if(!silhouette)g.setAttribute('leaflet',new T.Float32BufferAttribute(leaflet,2));
  g.setIndex(ix);g.computeVertexNormals();return g;
}
shapes.fern=fern();
shapes.fernFar=fern(false,true);
shapes.fernShadow=fern(true);

export class Landscape {
  constructor(scene,pipeline,route){
    this.route=route;
    this.scene=scene;
    this.shadows=pipeline.landShadows;
    this.depth=shadow();
    this.leafDepth=shadow(true,false,route.id==='coast'||route.river||route.forest);
    this.windDepth=shadow(false,true);
    this.mats=route.river?{WATER:riverWater(route),BANK:bankMaterial(),CROWN:crownMaterial(),SCRUB:scrubMaterial(),IRON:ironMaterial(),TOWER:facadeMaterial(),BRIDGE:bridgeMaterial(),ROCK:stoneMaterial(),RIVER_ROAD:roadMaterial(),RIVER_LAMP:lampMaterial()}:{WATER:waterMaterial(route)};
    if(route.forest)Object.assign(this.mats,forestMaterials());
    if(route.id==='coast'){
      Object.assign(this.mats,coastMaterials(route));
      coastWater(this.mats.WATER);
    }
    this.chunks=[];
    this.trees=[]; this.bushes=[];
    this.rand=rng(1229);
    this.batches=new Map();
    this.detailShadows=[];
    const glacierBounds=[],frustum=new T.Frustum(),clip=new T.Matrix4();
    pipeline.casters.push({onShadow:level=>{
      for(const m of this.detailShadows){
        // 林下的落葉只有幾公釐厚，小苔團不到半公尺，細枝約十公分粗，遠層陰影圖裡都不到一兩個像素。
        const levels=route.forest&&m.geometry===shapes.leaf?1:route.forest&&(m.geometry===shapes.litter||m.geometry===shapes.branch)?2:m.geometry===shapes.fernShadow||m.geometry===shapes.fanShadow||m.geometry===shapes.grassShadow||m.geometry===shapes.reedShadow?2:3;
        m.visible=m.userData.inRange&&level<levels;
      }
      if(glacierBounds.length){
        // 狹長岸坡的外接球橫跨數個路段。直接以固定網格的世界包圍盒檢查各層投影。
        const camera=pipeline.shCam[level];
        clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
        frustum.setFromProjectionMatrix(clip,camera.coordinateSystem,camera.reversedDepth);
        for(const [m,bounds] of glacierBounds)m.visible=m.userData.inRange&&frustum.intersectsBox(bounds);
      }
    }});
    if(route.glacier)icefield(this,strip,pipeline.q);
    else this.distant();
    this.flush();
    for(let start=-80;start<route.length+80;start+=80){
      this.chunk={start,objects:[]};
      this.chunks.push(this.chunk);
      // 落日橋在直線盡頭。把可見的路面與護欄接到河灣背後，不延長可騎里程。
      const riverEnd=route.river&&start===route.length;
      this.surface(start,start+(riverEnd?240:80));
      if(route.glacier)shore(this,start,start+80,strip);
      else this.verge(start,start+80);
      if(route.river)riverBank(this,start,start+80);
      if(route.id==='coast')dressCoast(this,start);
      if(start===route.length){
        if(route.forest)forestStation(this);
        if(route.id==='coast'){lighthouse(this);capeThicket(this)}
        if(riverEnd){
          const thicket=rng(704);
          for(let s=start+82;s<start+238;s+=3+thicket()*6){
            const offset=-6-thicket()*5,h=5+thicket()*7;
            this.oak(s,offset,h,true);
            const width=3+thicket()*4;
            this.place('broadleaf','CROWN',this.at(s,offset,.62),width,width*.74,width,0x3a4b26,s);
            if(thicket()<.67)this.oak(s+2,-14-thicket()*13,9+thicket()*5,true);
          }
        }
      }
      this.flush();
    }
    if(route.glacier&&pipeline.shCam){
      for(const {objects} of this.chunks)for(const m of objects){
        if(m.parent!==this.shadows||this.detailShadows.includes(m))continue;
        glacierBounds.push([m,new T.Box3().setFromObject(m).expandByScalar(.01)]);
      }
    }
    // Props 的灌叢從半徑 .1 的一圈枝條長出，水平放大 1.5 倍。依每叢的尺寸預算種植高度。
    const bases=new Map();
    if(!route.river)for(const [x,z,size] of this.bushes){
      bases.set(x+','+z,rootHeight(route,x,z,.216*size,.088*size));
    }
    const vegetation={world:{trees:this.trees},logs:[],shrubs:this.bushes,
      height:(x,z)=>bases.get(x+','+z)??floorY(route,x,z)};
    this.props=new Props(vegetation,pipeline,true);
    if(route.river)mendBark(this.props.group);
    if(route.id==='coast')coastShrubs(this.props.group);
    scene.add(this.props.group);
    if(route.forest)this.detail=new ForestDetail(this,pipeline,{leaf:shapes.fernFar,shade:shapes.fernShadow});
  }
  at(s,u,h=0){ const r=this.route;return V(-s,r.ground(s,u)+h,-r.bend(s)-u); }
  place(shape,kind,p,x,y,z,hex,rotation=0){
    if(this.route.forest&&shape==='fan')shape='sedge';
    const key=shape+':'+kind;
    if(!this.batches.has(key))this.batches.set(key,[]);
    const q=typeof rotation==='number'?new T.Quaternion().setFromAxisAngle(up,rotation):rotation;
    if(this.route.forest&&(shape==='fern'||shape==='sedge')){
      p.y=floorY(this.route,p.x,p.z)-.018;
    }
    if((this.route.river&&(shape==='grass'||shape==='reeds'))||
      (this.route.id==='coast'&&(shape==='reeds'||shape==='fan'))){
      if(this.route.river){
        const z0=-this.route.bend(-p.x),bank=p.z<z0;
        // 包含葉片風擺，斜坡前傾時葉尖仍在收邊外。
        const margin=(bank?railKerb:grassKerb)+.055+(shape==='grass'?.84:.6)*Math.max(x,z);
        const offset=Math.max(this.route.width+margin,Math.abs(p.z-z0));
        p.z=z0+(bank?-offset:offset);
      }
      // 用草叢實際占地估算坡向，讓下坡側的根部也能埋進堤岸。
      const span=Math.max(x,z)*.4;
      const h=(dx,dz)=>floorY(this.route,p.x+dx,p.z+dz);
      const normal=V(h(-span,0)-h(span,0),2*span,h(0,-span)-h(0,span)).normalize();
      q.premultiply(new T.Quaternion().setFromUnitVectors(up,normal));
      p.y=h(0,0)-(shape==='grass'?.012:shape==='fan'?.034:.11);
    }
    this.batches.get(key).push([new T.Matrix4().compose(p,q,V(x,y,z)),color(hex)]);
  }
  beam(a,b,d,c,shape='pole',kind='WOOD'){
    const delta=b.clone().sub(a), length=delta.length();
    this.place(shape,kind,a.clone().lerp(b,.5),d,length+.008,d,c,new T.Quaternion().setFromUnitVectors(up,delta.normalize()));
  }
  add(g,kind,items,center){
    const mat=this.mats[kind]??=material(kind);
    const m=items?new T.InstancedMesh(g,mat,items.length):new T.Mesh(g,mat);
    if(center!==undefined)m.userData.center=center;
    if(items)items.forEach(([matrix,c],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,c)});
    this.scene.add(m);
    this.chunk?.objects.push(m);
    if(!['WATER','ICE','ICE_SHEET','RIVER_ROAD','COAST_ROAD','GLACIER_ROAD','SOIL','TOWER','FAR','FOREST_RIDGE','VALLEY','CLIFF','SCRUB','REEF','GROVE'].includes(kind)){
      const sh=m.clone(); sh.material=kind==='CROWN'?this.leafDepth:kind==='LEAF'||kind==='FERN'?this.windDepth:this.depth;
      if(g===shapes.fern)sh.geometry=shapes.fernShadow;
      if(g===shapes.fan||g===shapes.sedge)sh.geometry=shapes.fanShadow;
      if(g===shapes.sprig)sh.geometry=shapes.sprigShadow;
      if(g===shapes.reeds||g===shapes.riverReeds)sh.geometry=shapes.reedShadow;
      if(g===shapes.grass)sh.geometry=shapes.grassShadow;
      if(g===shapes.cedar||g===shapes.trunk)sh.geometry=shapes.trunkShadow;
      if(g===shapes.foliage)sh.geometry=shapes.boughShadow;
      if(kind==='MOSS'&&(g===shapes.skerry||g===shapes.boulder))sh.geometry=shapes.rock;
      if(g===shapes.cobble)sh.geometry=shapes.litter;
      if(g===shapes.limb)sh.geometry=shapes.branch;
      // 堤外樹冠的投影只需輪廓。保留葉隙，減少重複繪製的重疊枝葉。
      if(g===shapes.broadleaf)sh.geometry=shapes.crownShadow;
      // 河濱小件的影子在最遠一層陰影裡不到一格，只留在近處三層。
      const small=this.route.river&&g.userData.reach;
      if(small)sh.userData.reach=Math.min(110,small);
      if(small||g===shapes.boulder||g===shapes.sedge||g===shapes.limb||g===shapes.cobble||g.userData.roots||g===shapes.tube||this.route.river&&kind==='ROCK'||g===shapes.riverReeds||g===shapes.scree||g===shapes.fern||g===shapes.fan||g===shapes.reeds||g===shapes.grass||g===shapes.branch||g===shapes.sprig||g===shapes.litter||g===shapes.leaf)this.detailShadows.push(sh);
      this.shadows.add(sh);
      this.chunk?.objects.push(sh);
    }
  }
  flush(){
    for(const [key,list] of this.batches){
      const [shape,kind]=key.split(':');
      if(shape==='fern'){
        // 羽片面數多，沿里程分兩批。仍保留至少 38 公尺的完整近景與相同的投影範圍。
        const mid=this.chunk.start+40;
        const split=list.findIndex(([m])=>-m.elements[12]>=mid);
        if(split>0)this.add(shapes.fern,kind,list.slice(0,split),mid-20);
        if(split>=0)this.add(shapes.fern,kind,list.slice(split),mid+20);
        else this.add(shapes.fern,kind,list,mid-20);
      }else this.add(this.route.river&&shape==='reeds'?shapes.riverReeds:shapes[shape],kind,list);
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
    this.detail?.update(s);
    for(const {start,objects} of this.chunks){
      const d=Math.abs(start+40-s);
      for(const m of objects){
        const g=m.geometry;
                const radius=this.route.river&&g.userData.reach?m.userData.reach??g.userData.reach:g===shapes.leaf?66:g===shapes.cobble||g===shapes.litter?74:this.route.forest&&g===shapes.rock?130:g===shapes.fern||g===shapes.fernFar||g===shapes.fernShadow?58:g===shapes.litter||g===shapes.scree||g===shapes.boulder||g.userData.roots?130:
          g===shapes.sedge||g===shapes.fan||g===shapes.fanShadow||g===shapes.reeds||g===shapes.riverReeds||g===shapes.reedShadow||g===shapes.grass||g===shapes.grassShadow?93:
          g===shapes.branch||g===shapes.limb||g===shapes.sprig||g===shapes.sprigShadow?185:
          this.route.forest?324:520;
        const distance=m.userData.center===undefined?d:Math.abs(m.userData.center-s);
        m.visible=m.userData.inRange=distance<radius;
        // 整批都在 18 公尺外時換成羽片較少的蕨葉。邊界留兩公尺，來回移動不反覆切換。
        if(g===shapes.fern&&distance>39)m.geometry=shapes.fernFar;
        else if(g===shapes.fernFar&&distance<37)m.geometry=shapes.fern;
        // 林下薹草同樣換級，整段都在 20 公尺外時改用面數較少的草叢。
        else if(g===shapes.sedge&&distance>60)m.geometry=shapes.fan;
        else if(this.route.forest&&g===shapes.fan&&distance<58)m.geometry=shapes.sedge;
        else if(g===shapes.limb&&distance>64)m.geometry=shapes.branch;
        else if(g===shapes.branch&&distance<62&&m.material===this.mats.BOUGH)m.geometry=shapes.limb;
      }
    }
    this.detail?.warm();
    if(this.route.id==='coast')trimCoast(this.chunks,s);
    this.glacier?.update(s);
  }
  surface(a,b){
    const r=this.route, w=r.width, forest=r.forest;
    const cuts=groundCuts(r);
    this.add(strip(a,b,1,cuts.length,(s,i)=>{
      const u=cuts[i];
      const c=r.glacier?0x625c58:!forest&&u>5&&!r.river?0x78796f:forest?0x47512a:r.river?0x829239:0x69853b;
      return [V(-s,meshHeight(r,s,u)-.08,-r.bend(s)-u),color(c).clone().multiplyScalar(.84+.15*Math.sin(s*.46+i*1.22))];
    }),r.glacier?'MORAINE':r.river?'BANK':forest?'DUFF':'BLUFF');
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
    // 給貼邊站踩時左右擺動的手臂留出空間，標線與騎乘寬度維持原位。
    const shoulder=r.id==='coast'?.36:0;
    // 山側截水溝在柏油之外，下凹不超過兩公分，仍高於底層地形。
    const profile=shoulder?[[-w-shoulder,.012],[-w-.22,-.008],[-w-.05,.012],[0,.012],[w,.012]]:
      r.river?[[-w-grassKerb,-.19],[-w-grassKerb,-.009],[-w-grassKerb+.018,.009],
        [-w,.012],[0,.012],[w,.012],[w+railKerb-.022,.009],[w+railKerb,-.013],[w+railKerb,-.26]]:
      [[-w-.14,-.17],[-w-.07,-.012],[-w,.012],[0,.012],[w,.012],[w+.07,-.012],[w+.14,-.17]];
    const asphalt=strip(a,b,.8,profile.length,(s,i)=>{
      const [u,h]=profile[i];
      lane.push(s,u,w);
      return [V(-s,r.level(s)+h,-r.bend(s)-u),color(r.river?0x626264:0x565856)];
    });
    asphalt.setAttribute('lane',new T.Float32BufferAttribute(lane,3));
    this.add(asphalt,r.glacier?'GLACIER_ROAD':r.river?'RIVER_ROAD':'COAST_ROAD');
    if(r.glacier)return;
    if(!r.river){
      const wall=[[-.37,-.21],[-.37,.94],[-.39,.955],[-.39,1.04],[-.36,1.065],[.37,1.065],[.37,-.21]];
      const local=[];
      const blocks=strip(a,b,.8,wall.length,(s,i)=>{
        const [x,h]=wall[i];
        // 岩壁切坡段多砌一排，低緩處退一排。分段交界仍由相同里程決定高度。
        const cut=.313*(smooth(82,92,s)*smooth(178,168,s)-smooth(250,263,s)*smooth(348,335,s)
          +smooth(536,550,s)*smooth(654,640,s)-smooth(765,780,s)*smooth(882,867,s)
          +smooth(1030,1042,s)*smooth(1156,1144,s)-smooth(1342,1354,s));
        const y=h<0?h:h+cut;
        local.push(s,y,h);
        return [V(-s,r.level(s)+y,-r.bend(s)+w+.37+shoulder+x),color(0x92918a)];
      });
      blocks.setAttribute('lane',new T.Float32BufferAttribute(local,3));
      this.add(blocks,'MASONRY');
    }
    const edge=w+.3, rail=r.river?0x343c40:0x776a56;
    const stock=r.river?'tube':'plank',finish=r.river?'IRON':'TIMBER';
    const post=(s,y)=>V(-s,r.level(s)+y,-r.bend(s)-edge);
    for(let s=a;s<b;s+=2.5){
      this.beam(post(s,-.2),post(s,1.05),r.river?.068:.154,r.river?rail:0x655d50,stock,finish);
      if(r.river){
        const yaw=-r.yaw(s)-Math.PI/2;
        this.place('box','ROCK',post(s,-.095),.23,.57,.24,0x9a968d,yaw);
        this.place('box','ROCK',post(s,.196),.142,.021,.142,0x454645,yaw);
      }
      else if(s%10===0&&Math.abs(r.yaw(s+8)-r.yaw(s-8))>.105){
        // 急彎的反光片面向來車，嵌入立柱，沿用同一批次。
        const p=post(s,.71);
        p.x+=.067;
        this.place(stock,finish,p,.036,.124,.082,0xf5b94a);
      }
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
    const ferns=rng(9678+a);
    if(r.river){
      const reeds=rng(6248+a);
      for(let s=a;s<b;s+=.28+reeds()*.37){
        const density=.5+.26*Math.cos(s*.42)+.27*Math.cos(s*.95);
        if(reeds()>density+.17)continue;
        const u=w+1.3+reeds()*2.37;
        const base=this.at(s,u,-.17);
        if(base.y<-.42)continue;
        const size=.7+.62*reeds();
        this.place('reeds','LEAF',base,size,size*(.81+density*.53),size,reeds()<.38?0x9f9150:0x76883a,reeds()*6.28);
      }
    }
    for(let s=a;s<b;s+=.27){
      for(const sign of [-1,1]){
        const wall=sign<0&&r.id==='coast';
        const onWalk=sign<0&&s>963&&s<974;
        const u=sign*(w+(wall?1.1:.13)+R()*(r.forest?4:2.9)), size=.13+R()*.68;
        const height=size*(.6+R()*.8),light=R()>.4,yaw=R()*6;
        if(r.forest){
          const h=(floor()*.4+.18)*(1-.8*clearing(s,sign));
          if(!onWalk||Math.abs(u+walkOffset(s,r))>1.28)
            this.place('fan','LEAF',this.at(s,u,-.09),size,h*size,size,light?0x55672b:0x394d23,yaw);
        }else if(sign>0&&size>.32){
          this.place('reeds','LEAF',this.at(s,u,-.11),size,height*.83,size,light?0x637a26:0x8a9839,yaw);
        }else if(r.river){
          const lateral=sign*Math.max(w+.36,Math.abs(u));
          const patch=.57+size*.41;
          this.place('grass','LEAF',this.at(s,lateral,-.086),patch,.22+height*.37,patch,light?0x788a35:0x93904a,yaw);
        }else this.place('fan','LEAF',this.at(s,u,-.1),size,height,size,light?0x617329:0x81913c,yaw);
        if(r.forest || sign<0){
          const o=sign*(w+(wall?1.1:0)+R()*1.3);
          const h=.23+R()*.3, rot=R()*6;
          if(r.river)this.place('grass','LEAF',this.at(s,Math.min(-w-.25,o),-.09),.52,h*.49,.46,0x8a9844,rot);
          else if(!r.forest){
            const cover=.52+.29*Math.sin(s*.61)+.19*Math.cos(s*1.52+o);
            if(cover>.25){
              const radius=.24+cover*.38;
              this.place('fan','LEAF',this.at(s,o,-.1),radius,h*cover*1.4,radius,cover>.61?0x84993c:0x566e32,rot);
            }
          }
          else if(floor()<.45){
            const size=.14+floor()**1.5*.49,height=size*(.25+floor()*.4);
            const lateral=sign*Math.max(w+size*.61,Math.abs(o));
            if((onWalk&&Math.abs(lateral+walkOffset(s,r))<1.27)||clearing(s,sign)>.83)continue;
            const p=this.at(s,lateral);
            p.y=floorY(r,p.x,p.z)-height*.08;
            this.place('cobble','MOSS',p,size,height,.66*size,0x55602e,settle(r,p,rot,size*.45));
          }
        }
      }
      if(r.forest) {
        for(const side of [-1,1]){
          const offset=R()**2*3.6,m=.75+R()*.92;
          const edge=side*(w+.24+.41*m+offset*.87);
          const yard=side<0&&s>954&&s<981;
          const glade=clearing(s,side);
          const h=m*(1-.71*glade)*(yard?.32:1);
          const hue=R(),angle=R()*6;
          const tint=hue<.33?0x38652b:hue<.69?0x547933:hue<.91?0x779438:0x8d9037;
          // 同一片蕨叢有明顯深淺。鬆散地帶留下空隙，露出樹根與苔石。
          const density=.82+.15*Math.sin(s*.71+side)+.12*Math.sin(s*.32);
          if(ferns()>density||(glade>.84&&offset<.34&&m>1.14))continue;
          if(!yard||s<963||s>974||Math.abs(edge+walkOffset(s,r))>1.98)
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
      const size=.45+R()*.74;
      const lateral=r.forest?clearSight(r,s,u+offset,size*1.7):u+offset;
      this.bushes.push([-s,-r.bend(s)-lateral,size,R()*6,R()]);
    }
    if(r.forest){
      const trees=rng(1991+a);
      const understory=this.understory=new Understory(this,a);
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
          understory.sites.push({s,u,yaw:R()*6,log:R()<.19});
        }
      }
      understory.scatter();
      understory.tufts();
      this.add(rootFlare(r,understory.trees,a+1376),'ROOT');
    } else {
      for(let s=a;s<b;s+=5+R()*6) this.oak(s,-w-1.25-R()*2.6,6+R()*5);
      for(let s=a;s<b;s+=2.4+R()*2){
        if(r.river){
          this.oak(s,-12-R()*19,8+R()*6,true);
        } else {
          // 潮間帶沿岩肋分群。空隙留給碎浪，不沿公路排成一列等高的石頭。
          const bar=.5+.3*Math.sin(s*.091)+.2*Math.sin(s*.243);
          const u=w+11+R()*(7+bar*11);
          const p=V(-s,.08,-r.bend(s)-u-(s>1444?21:0));
          const width=2+R()*4,height=1+R()*3,depth=2+R()*3,yaw=R()*6;
          if(bar>.16){
            const size=.48+bar*.98;
            this.place('skerry','REEF',p,width*size,height*size,depth*size,0x52595b,yaw);
            reefFoam(this.mats.WATER.uniforms.tCape.value,p.x,p.z,.55*size*Math.max(width,depth),yaw);
          }
          this.oak(s,-10-R()*14,6+R()*8,true);
          // 矮灌木用近景葉片，避免從車道下方看見鏤空的遠樹球殼。
          this.bushes.push([-s,-r.bend(s)+w+2.2,.94+floor()*.52,R()*6,floor()]);
        }
      }
    }
  }
  cedar(s,u,h,far=false){
    const R=this.rand,base=this.understory.stand(s,u,h,far);
    base.y=floorY(this.route,base.x,base.z)-.36;
    const tip=base.clone().add(V(R()-.5,h,R()-.5));
    this.beam(base,tip,h*.033,0x674936,far?'trunk':'cedar','CEDAR');
    for(let j=0;j<(far?1:3);j++){
      const t=far?.724:.56+j*.136;
      this.place('foliage','CROWN',base.clone().lerp(tip,t),6-j,far?h*.71:h*.44,6-j,j===0?0x24432c:0x36592e,R()*6);
    }
    if(far)return;
    this.trunks.at(-1).tip=tip;
    const branches=rng(Math.floor(3231*s+1349*u));
    const height=4.28+branches()*2.65;
    for(let k=0;k<5;k++){
      const a=R()*6.28;
      if(k>2&&Math.abs(u)>9)continue;
      const y=height+k*(.81+h*.023)+branches()*.63;
      const len=1.92+branches()*1.31,lift=.44+branches()*.85;
      const b=base.clone().lerp(tip,y/h),end=b.clone().add(V(Math.cos(a)*len,lift,Math.sin(a)*len));
      this.beam(b,end,.062+len*.021,0x514131,'limb','BOUGH');
      this.place('sprig','CROWN',end,len,1.35*lift,len*(.81+.37*branches()),branches()<.5?0x42643a:0x567a40,-a);
    }
  }
  oak(s,u,h,far=false){
    if(this.route.river&&underDeck(s))s+=s%2>1?18:-18;
    if(!far){
      const x=-s,z=-this.route.bend(s)-u,scale=h*.125,variant=this.rand();
      const base=this.route.id==='coast'?rootHeight(this.route,x,z,(variant<.5?.48:.35)*scale,.1*scale):
        floorY(this.route,x,z);
      this.trees.push([x,z,scale,0,variant,base]);
      return;
    }
    const R=this.rand,base=this.at(s,u,-.4),top=base.clone().add(V(.42,h*.46,-.62));
    const palette=this.route.river&&s>this.route.length+80?[0x364d27,0x4f612e,0x314624]:
      this.route.river?[0x465a2b,0x6d7732,0x39502a]:[0x456e29,0x749036,0x315e23];
    this.beam(base,top,h*.057,0x594636,'trunk','BARK');
    for(let j=0;j<3;j++){
      const a=j*2.4+s*.59, p=top.clone().add(V(Math.cos(a)*h*.23,h*(.16+R()*.18),Math.sin(a)*h*.24));
      this.beam(top.clone().lerp(base,j*.07),p,h*.034,0x594636,'branch','BARK');
      this.place('broadleaf','CROWN',p,h*.49,h*.43,h*.54,palette[j],a);
    }
  }
  reefs(){
    // 外礁與浪帶共用橢圓座標，浪花直接寫進海面遮罩。
    const R=rng(833),r=this.route;
    for(let s=74;s<r.length+150;s+=62+R()*94){
      // 每組礁脊有自己的走向與主岩，低平的暗礁和較高的海蝕柱交錯。
      const offshore=46+R()*48, heading=R()*2.6-.8, count=3+Math.floor(R()*5);
      const size=7+R()*6, relief=.58+R()*.94;
      for(let j=0;j<count;j++){
        const offset=(j-1)*5;
        const x=-s+offset*Math.sin(heading)+R()*4,z=-r.bend(s)-offshore-offset*Math.cos(heading)+R()*5;
        const radius=j===1?size:2+R()*4.7,yaw=heading+R()*.92;
        const cos=Math.cos(yaw),sin=Math.sin(yaw);
        // 這些離岸礁只接觸解析式著色的海面，不需要投入陸地的陰影貼圖。
        this.place('reef','REEF',V(x,-.36,z),radius*2,radius*relief,radius*1.36,0x504d47,yaw);
        this.place('skerry','REEF',V(x+cos*radius*.52,.03,z-sin*radius*.52),
          radius*1.36,radius*(.37+R()*.41),radius,0x736b60,yaw+1.3);
        reefFoam(this.mats.WATER.uniforms.tCape.value,x,z,radius,yaw);
      }
    }
  }
  distant(){
    const r=this.route,R=this.rand;
    // 山脊由不同尺度的起伏疊成，越靠海的坡度越陡。
    const backdrop=r.river?2350:r.length+(r.forest?68:355);
    for(const [base,side,scale] of [[100,-1,1],[420,-1,2],[r.river?420:70,1,r.river?1.5:2],[backdrop,0,2]]){
      if(!r.forest&&!r.river&&side===1)continue;
      this.add(strip(-1000,3200,12,34,(s,i)=>{
        if(r.river&&side===0)return basin(s,i,R);
        const u=base+i*16;
        const relief=!r.river?1:side<0?.34:.49;
        const y=(r.forest?7:-15)+Math.pow(i/33,.74)*scale*relief*(134+52*Math.cos(s/88)+23*Math.cos(s/33+i*.3)+R()*14);
        // 岬角在海面收尾，保留外海的水平線。
        const cape=r.id==='coast'?smooth(-143,264,s+21*Math.sin(i*.5)):1;
        const p=side?V(-s,y,-u*side):V(-u,(y+15)*cape-15,s);
        if(r.forest){
          // 谷對面的支稜在低處岔開，保留山腳與原地形的交界。
          const crest=ridged(s*.012+i*.027,i*.082,4,942+side);
          p.y+=(crest-.49)*smooth(1,8,i)*58;
        }
        return [p,color(i>27?0x516756:0x475d35).clone().multiplyScalar(.69+R()*.55)];
      }),r.forest?'FOREST_RIDGE':'FAR');
    }
    if(r.forest)return;
    // 平面海水只需保留白浪漸層的節點與外海展開的轉折。
    const offshore=r.river?[1,4,7,10,12,13,14,15,16,18,22,26,32,48,80,160,360,720,1540,5000]:
      [1,12,15,18,22,26,160,360,720,1540,5000];
    this.add(strip(-220,2400,2,offshore.length,(s,i)=>{
      const u=offshore[i];
      const foam=1-smooth(12,26,u);
      // 沿岸保留兩公尺間距，外海展開成扇形，側望不會露出矩形的角落。
      const spread=r.river?0:Math.max(0,u-160)*2.7;
      return [V(-s-spread*(s-1090)/1310,0,-u-r.bend(s)),new T.Color(foam,0,0)];
    }),'WATER');
    if(!r.river){
      this.mats.WATER.uniforms.tCape.value=buildCape(this,strip);
      this.reefs();
      offshoreRidges(this,strip);
      return;
    }
    // 對岸與河堤城市，視距保留到第二座橋。
    const city=rng(4311);
    const quay=s=>-198+6*Math.sin(s*.034);
    this.add(strip(-500,2800,5,5,(s,i)=>{
      const h=[-1,1.2,4,7,6][i]+.34*Math.cos(s*.032);
      const z=quay(s)-[0,2,7,17,255][i];
      return [V(-s,h,z),color([0x56554e,0x6f6a5a,0x556137,0x435637,0x4b5b42][i])];
    }),'FAR');
    // 河堤的樹叢留幾處空隙，從橋下轉頭也能看到水際線。
    const foliage=rng(815);
    for(let s=-450;s<2320;s+=3+city()*3){
      if(underDeck(s)||Math.sin(s*.081)+city()<-.42)continue;
      const size=4+city()*6;
      const center=5.3+foliage()*2,setback=9+foliage()*4,h=size*(.77+foliage()*.7);
      const ground=4+.3*(setback-7)+.34*Math.cos(s*.032);
      const tint=city()>.36?0x38472c:0x566539,yaw=city()*6.28;
      if(crossings.some(mid=>Math.abs(s-mid)<5.4+size))continue;
      this.place('broadleaf','SCRUB',V(-s,Math.min(center,ground+.2*h),quay(s)-setback),
        size*1.32,h,size,tint,yaw);
    }
    skyline(this);
    riverBridges(this);
    this.mats.WATER.uniforms.tProfile.value=riverProfile(r,this.batches.get('box:TOWER'),
      this.batches.get('flare:TOWER'),this.batches.get('pole:TOWER'),this.batches.get('broadleaf:SCRUB'));
  }
}
