import assert from 'node:assert/strict';
import {Group,PerspectiveCamera,Raycaster,Vector3} from 'three';
import {Rig} from '../src/bike/model.js';
import {CameraRig} from '../src/game/camera.js';
import {bikes,Route} from '../src/scenic/route.js';
import {Tour} from '../src/scenic/tour.js';
import {Landscape} from '../src/scenic/landscape.js';
import {frameRide} from '../src/scenic/framing.js';

const route=new Route('coast');
const scene=new Group();
const land=new Landscape(scene,{landShadows:new Group(),casters:[]},route);
const wall=land.chunks.find(c=>c.start===0).objects.find(m=>m.material.defines.MASONRY);
const ray=new Raycaster(),point=new Vector3(),left=new Vector3(0,0,1);
const dt=1/15;
const controls={pedal:1,sprint:true,steer:-1,pitch:0,brake:0,rear:0,hop:false};
for(const bike of Object.keys(bikes)){
  const rig=new Rig(bike),tour=new Tour(route);
  rig.setFirst(true);
  rig.tourDrop=bike==='road'?.09:.065;
  // 起點第一個左彎，站踩時車把擺向牆。從道路中心射向砌面，
  // 即使手已穿進牆內也能量到負間距，不能從手心向外找第二個交點。
  let clearance=Infinity,hits=0;
  for(let i=0;i<50;i++){
    tour.step(dt,controls);
    rig.update(tour.p,dt);
    rig.root.updateMatrixWorld(true);
    if(tour.metres<5)continue;
    for(const glove of rig.gloves){
      const pos=glove.geometry.attributes.position;
      const outer=new Vector3();
      let max=-Infinity;
      for(let j=0;j<pos.count;j++){
        point.fromBufferAttribute(pos,j).applyMatrix4(glove.matrixWorld);
        const u=point.z+route.bend(-point.x);
        if(u>max){max=u;outer.copy(point)}
      }
      if(max<route.width-.55)continue;
      outer.z=-route.bend(-outer.x);
      ray.set(outer,left);
      const [hit]=ray.intersectObject(wall,false);
      if(!hit)continue;
      hits++;
      clearance=Math.min(clearance,hit.distance-max);
    }
  }
  assert(hits>5&&clearance>.05,JSON.stringify({bike,hits,clearance}));

  // 直式與方形曾只看得到白浪岬塔身。檢查同一個終點機位的塔尖投影。
  tour.reset(route.length-.5);
  const finishRig=new Rig(bike);
  finishRig.setFirst(true);
  finishRig.tourDrop=rig.tourDrop;
  finishRig.update(tour.p,.00001);
  finishRig.root.updateMatrixWorld(true);
  let margin=1;
  for(const aspect of [390/844,.56,.6,.68,.8,1,1.2,1.34,1.6,844/390]){
    const camera=new PerspectiveCamera(76,aspect,.045,30000);
    const cam=new CameraRig(camera,route);
    cam.mode='first';
    cam.snap();
    cam.update(.016,tour.p,finishRig,{mx:0,my:0,lookX:0,lookY:0});
    frameRide(cam,finishRig,bike,tour);
    camera.updateMatrixWorld();
    const top=land.at(1499,17,22.7).project(camera);
    assert(Math.abs(top.x)<.95&&top.z<1&&top.z>0,JSON.stringify({bike,aspect,top}));
    margin=Math.min(margin,(1-top.y)/2);
  }
  // 平把車貼近外側護欄站踩，最後幾公尺的動態視線比靜止低。
  tour.reset(1320);
  const sprint=new CameraRig(new PerspectiveCamera(76,1.38,.045,30000),route);
  sprint.mode='first';
  sprint.snap();
  const right={...controls,steer:1};
  for(let i=0;i<900&&!tour.done;i++){
    tour.step(1/30,right);
    finishRig.update(tour.p,1/30);
    finishRig.root.updateMatrixWorld(true);
    sprint.update(1/30,tour.p,finishRig,{mx:0,my:0,lookX:0,lookY:0});
    frameRide(sprint,finishRig,bike,tour);
    sprint.cam.updateMatrixWorld();
    if(tour.metres>=1370){
      const top=land.at(1499,17,22.7).project(sprint.cam);
      assert(Math.abs(top.x)<.95&&top.z<1&&top.z>0);
      margin=Math.min(margin,(1-top.y)/2);
    }
  }
  assert(tour.done);
  // 960 × 720 的操作列下緣約 9.5%，塔尖須留在下方。
  assert(margin>.095,JSON.stringify({bike,margin}));
  console.log(bike,'貼牆衝刺最小間距',clearance.toFixed(3),'m，塔頂最小留白',(margin*100).toFixed(1)+'%');
}

// 單通道海床圖使用邊緣延伸取樣，非零邊界會把白浪拉到地平線。
const {data,width,height}=land.mats.WATER.uniforms.tCape.value.image;
for(let x=0;x<width;x++)assert.equal(data[x]+data[(height-1)*width+x],0);
for(let y=0;y<height;y++)assert.equal(data[y*width]+data[y*width+width-1],0);
assert(data.some(v=>v===255));

// 岬角網格的正面朝下。兩段都要保留植被，根部落在網格上，生長方向朝上。
const cliffs=scene.children.filter(m=>m.material?.defines?.CLIFF&&!m.isInstancedMesh);
const scrub=scene.children.filter(m=>m.material?.defines?.SCRUB);
assert.equal(scrub.length,2);
for(const [index,batch] of scrub.entries()){
  const pos=cliffs[index].geometry.attributes.position;
  const points=new Set();
  for(let i=0;i<pos.count;i++)points.add([pos.getX(i),pos.getY(i),pos.getZ(i)].join());
  assert(batch.count>0);
  for(let i=0;i<batch.count;i++){
    const m=batch.instanceMatrix.array.subarray(i*16,i*16+16);
    assert(m[5]>0);
    assert(points.has(m.subarray(12,15).join()));
  }
  console.log('岬角',index+1,'植被接地',batch.count);
}
