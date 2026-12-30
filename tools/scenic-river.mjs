// node tools/scenic-river.mjs
import assert from 'node:assert/strict';
import {Group,Matrix4,PerspectiveCamera,Raycaster,Triangle,Vector3} from 'three';
import {Rig} from '../src/bike/model.js';
import {trimCityBell} from '../src/scenic/city-bell.js';
import {Route} from '../src/scenic/route.js';
import {Landscape} from '../src/scenic/landscape.js';
import {crossings} from '../src/scenic/bridges.js';
import {Tour} from '../src/scenic/tour.js';
import {CameraRig} from '../src/game/camera.js';
import {frameRide} from '../src/scenic/framing.js';

const rig=new Rig('city');
const original=rig.thumb.g.map(g=>g.attributes.position.clone());
trimCityBell(rig);
assert.deepEqual(rig.thumb.g[0].attributes.position.array,original[0].array);
for(const [pose,g] of rig.thumb.g.entries()){
  const {position,normal}=g.attributes;
  const p=new Vector3();
  let rim=Infinity,paddle=Infinity;
  for(let i=0;i<position.count;i++){
    p.fromBufferAttribute(position,i).sub(rig.bellAt);
    const dx=Math.abs(p.x+.018)-.0075,dy=Math.abs(p.y-.013)-.003,dz=Math.abs(p.z-.027)-.005;
    paddle=Math.min(paddle,Math.max(dx,dy,dz));
    rim=Math.min(rim,Math.max(Math.hypot(p.x,p.z)-.0256,.010-p.y,p.y-.025));
  }
  assert(rim>0,'拇指穿過鈴緣');
  assert(pose===2?paddle>=-.0005&&paddle<.001:paddle>0,'撥片接觸時機錯誤');
  const a=new Triangle(),b=new Triangle(),n=new Vector3();
  let changed=0;
  for(let i=0;i<g.index.count;i+=3){
    const x=g.index.getX(i),y=g.index.getX(i+1),z=g.index.getX(i+2);
    a.setFromAttributeAndIndices(original[pose],x,y,z);
    b.setFromAttributeAndIndices(position,x,y,z);
    if(a.equals(b)||a.getArea()<1e-10)continue;
    changed++;
    assert(b.getNormal(n).dot(p.fromBufferAttribute(normal,x))>0,'伸指時手部三角形翻面');
  }
  console.log('姿勢',pose,'鈴緣／撥片 mm', (rim*1000).toFixed(2),(paddle*1000).toFixed(2),'檢查變形三角形',changed);
}

const scene=new Group(),route=new Route('river');
const land=new Landscape(scene,{landShadows:new Group(),casters:[]},route);
const lots=[],m=new Matrix4(),v=new Vector3();
const banks=scene.children.filter(o=>o.material?.defines.FAR);
const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0));
let shrubs=0;
for(const mesh of scene.children){
  if(!mesh.isInstancedMesh)continue;
  const {TOWER,SCRUB}=mesh.material.defines;
  if(!TOWER&&!SCRUB)continue;
  for(let i=0;i<mesh.count;i++){
    mesh.getMatrixAt(i,m);
    const [w,,,,,h,,,,,d,,x,y,z]=m.elements;
    if(TOWER&&y-h*.5<.001){
      for(const lot of lots){
        assert(Math.abs(lot.x-x)>(lot.w+w)*.5||Math.abs(lot.z-z)>(lot.d+d)*.5,'樓體穿插');
      }
      for(const s of crossings)assert(Math.abs(x+s)>w*.5+5.3,'樓體擋住橋頭');
      lots.push({x,z,w,d});
    }
    if(SCRUB){
      ray.ray.origin.set(x,30,z);
      const [hit]=ray.intersectObjects(banks,false);
      const p=mesh.geometry.attributes.position;
      let bottom=Infinity;
      for(let j=0;j<p.count;j++)bottom=Math.min(bottom,v.fromBufferAttribute(p,j).applyMatrix4(m).y);
      assert(hit&&bottom<hit.point.y,'對岸樹叢底部高於中心下方的河堤');
      shrubs++;
    }
  }
}
assert(lots.length>180&&shrubs>400);
console.log('樓體間隔及橋頭',lots.length,'對岸灌叢',shrubs);

const {data,width}=land.mats.WATER.uniforms.tProfile.value.image;
const sample=(u,v,c)=>data[(Math.floor(v)*width+Math.floor(u))*4+c];
assert(sample((396+32)*.9,116,0)>0,'缺少塔尖倒影');
for(const [i,s] of crossings.entries()){
  const u=[73,37,96][i];
  const height=[31,40,37][i];
  const col=i*640+(64+route.bend(s)+u)*2;
  assert(sample(col,2*height,3)>0,'橋拱或斜張塔未寫入倒影');
  assert.equal(sample(col,10,3),0,'橋下應交給立體求交');
}
console.log('三座橋與塔尖倒影輪廓通過');

let posts=0,plants=0,minGap=Infinity;
for(const mesh of scene.children){
  if(!mesh.isInstancedMesh)continue;
  const {LEAF,ROCK}=mesh.material.defines;
  if(!LEAF&&!ROCK)continue;
  const p=mesh.geometry.attributes.position;
  for(let i=0;i<mesh.count;i++){
    mesh.getMatrixAt(i,m);
    if(ROCK&&m.elements[5]<.4)continue;
    const s=-m.elements[12];
    if(s<0||s>route.length)continue;
    if(LEAF)plants++;else posts++;
    const water=-m.elements[14]>route.bend(s);
    for(let j=0;j<p.count;j++){
      v.fromBufferAttribute(p,j).applyMatrix4(m);
      if(LEAF&&v.y<route.level(-v.x)-.024)continue;
      const offset=Math.abs(v.z+route.bend(-v.x))-route.width;
      const gap=offset-(water?.47:.18);
      if(LEAF)minGap=Math.min(minGap,gap);
      else assert(water&&offset>0&&gap<-.02,'欄杆基座超出收邊');
    }
  }
}
assert(posts===481&&plants>14000&&minGap>.05,'路緣草木未留風擺空間');
console.log('欄杆基座',posts,'草叢',plants,'最小間距 mm',(minGap*1000).toFixed(1));

// 首次啟用反向深度會重建投影。也要確認從第一人稱切回跟隨時清除取景偏移。
const dt=1/30,input={mx:0,my:0,lookX:0,lookY:0};
rig.tourDrop=.065;
rig.setFirst(true);
for(const sprint of [false,true]){
  const tour=new Tour(route),cam=new CameraRig(new PerspectiveCamera(76,736/340,.045,30000),route);
  const camera=cam.cam;
  cam.mode='first';
  cam.snap();
  let top=Infinity,low=0;
  for(let tick=0;tour.metres<135&&tick<1400;tick++){
    tour.step(dt,{pedal:1,brake:0,rear:0,pitch:0,sprint,steer:0,hop:false});
    rig.update(tour.p,dt);
    rig.root.updateMatrixWorld(true);
    cam.update(dt,tour.p,rig,input);
    frameRide(cam,rig,'city',tour);
    camera.updateMatrixWorld();
    const before=camera.projectionMatrix.clone();
    camera.updateProjectionMatrix();
    assert(camera.projectionMatrix.equals(before),'重算投影後畫面跳動');
    const tower=v.set(-396,120,-224).project(camera);
    top=Math.min(top,(1-tower.y)*170);
    assert(Math.abs(tower.x)<.95,'橫式首彎塔尖越界');
    for(const {c} of rig.gripL){
      const pt=v.copy(c).applyMatrix4(rig.fork.matrixWorld).project(camera);
      low=Math.max(low,(1-pt.y)*.5);
    }
  }
  console.log(sprint?'站踩':'巡航','橫式首彎最小留白 px',top.toFixed(1),'握把最低',low.toFixed(3));
  assert(tour.metres>=135&&top>59&&low<.9);
  cam.mode='chase';
  frameRide(cam,rig,'city',tour);
  assert(!camera.view?.enabled);
}
