import assert from 'node:assert/strict';
import {Group,Matrix4,Vector3,PerspectiveCamera} from 'three';
import {Landscape} from '../src/scenic/landscape.js';
import {Route} from '../src/scenic/route.js';
import {floorY} from '../src/scenic/ground.js';
import {Rig} from '../src/bike/model.js';
import {CameraRig} from '../src/game/camera.js';
import {Tour} from '../src/scenic/tour.js';
import {frameRide} from '../src/scenic/framing.js';

const route=new Route('forest'),scene=new Group();
const pipeline={landShadows:new Group(),casters:[],q:{grass:1}};
const land=new Landscape(scene,pipeline,route);
const gap=p=>p.y-floorY(route,p.x,p.z);
const edge=p=>Math.abs(p.z+route.bend(-p.x))-route.width;
const trees=[],matrix=new Matrix4(),p=new Vector3();
let fern=0,grass=0,stones=0,logs=0,rootEdges=0,grove=0;
let worstRoot=-Infinity,worstTrunk=-Infinity,minMargin=Infinity;

function roots(g){
  // 根頸的開口在樹幹內，其餘邊界都應埋入坡面。檢查三角面方向及邊線中段。
  const pos=g.attributes.position,index=g.index.array,outline=new Map();
  const point=i=>new Vector3().fromBufferAttribute(pos,i);
  for(let k=0;k<index.length;k+=3){
    const a=index[k],b=index[k+1],c=index[k+2];
    const n=point(b).sub(point(a)).cross(point(c).sub(point(a)));
    assert(n.y>0,'杉根三角面翻折 '+point(a).x);
    for(const [i,j] of [[a,b],[b,c],[c,a]]){
      const id=Math.min(i,j)*pos.count+Math.max(i,j);
      if(outline.has(id))outline.delete(id);
      else outline.set(id,[i,j]);
    }
  }
  for(const [i,j] of outline.values()){
    if(j===i+1)continue; // 每根第一排橫切面，正向索引
    const a=point(i),b=point(j);
    for(let k=0;k<=10;k++){
      p.lerpVectors(a,b,k/10);
      if(-p.x<0||-p.x>route.length+29)continue;
      worstRoot=Math.max(worstRoot,gap(p));
      minMargin=Math.min(minMargin,edge(p));
    }
    rootEdges++;
  }
}
for(const m of scene.children){
  if(m.geometry?.userData.roots)roots(m.geometry);
  if(!m.isInstancedMesh)continue;
  const {CEDAR,FERN,LEAF,MOSS,GROVE}=m.material.defines;
  if(!CEDAR&&!LEAF&&!MOSS&&!GROVE)continue;
  const pos=m.geometry.attributes.position;
  for(let i=0;i<m.count;i++){
    m.getMatrixAt(i,matrix);
    const e=matrix.elements,s=-e[12];
    if(s<0||s>route.length+29)continue;
    p.setFromMatrixPosition(matrix);
    if(GROVE){
      for(let j=0;j<pos.count;j++)if(pos.getY(j)===0){
        p.fromBufferAttribute(pos,j).applyMatrix4(matrix);
        assert(gap(p)<0,'遠杉底座浮空 '+s);
      }
      grove++;
      continue;
    }
    if(LEAF){
      assert(gap(p)<-.01,'林下植株根部離地 '+s);
      if(FERN)fern++;else grass++;
      continue;
    }
    if(MOSS){
      let lowest=Infinity;
      for(let j=0;j<pos.count;j++){
        p.fromBufferAttribute(pos,j).applyMatrix4(matrix);
        const d=gap(p);
        lowest=Math.min(lowest,d);
        if(d>0)assert(edge(p)>0,'苔石侵入土徑 '+s);
      }
      assert(lowest<0,'苔石懸空 '+s);
      stones++;
    }else if(e[5]>10){
      trees.push({x:p.x,z:p.z,width:Math.hypot(e[0],e[1],e[2])});
      for(let j=0;j<pos.count;j++)if(pos.getY(j)<-.499){
        p.fromBufferAttribute(pos,j).applyMatrix4(matrix);
        worstTrunk=Math.max(worstTrunk,gap(p));
      }
    }else{
      const width=Math.hypot(e[0],e[1],e[2]);
      // 倒木沿軸取樣，兩端都要能接觸地表，中段不能架在溝上。
      for(let k=0;k<=32;k++){
        p.set(0,k/32-.5,0).applyMatrix4(matrix);
        const radius=width*(.5-.14*k/32);
        assert(edge(p)>radius,'倒木侵入土徑 '+s);
        const d=gap(p);
        assert(d<width*.74&&d>-radius,'倒木跨越陡坎 '+s);
        if(k===0||k===32)assert(d<radius*.9,'倒木端點離地 '+s);
      }
      logs++;
    }
  }
}
trees.sort((a,b)=>a.x-b.x);
for(let i=0;i<trees.length;i++){
  const a=trees[i];
  for(let j=i+1;j<trees.length&&trees[j].x-a.x<2;j++){
    const b=trees[j];
    assert(Math.hypot(a.x-b.x,a.z-b.z)>(a.width+b.width)*.53,'杉幹過近 '+a.x);
  }
}
assert(trees.length>1800&&rootEdges>60000&&logs>40&&stones>3000&&fern>5000&&grass>8000);
assert(worstTrunk<0&&worstRoot<0&&minMargin>.1);
assert(grove>750);
console.log({trees:trees.length,grove,rootEdges,logs,stones,fern,grass,worstTrunk,worstRoot,minMargin});

// 逐公尺檢查羽片進出顯示範圍的時機和投影，含區段交界。
const lens=new PerspectiveCamera();
const batches=scene.children.filter(m=>m.material?.defines?.FERN).map(m=>{
  const sh=pipeline.landShadows.children.find(h=>h.userData.center===m.userData.center);
  assert(sh&&sh.count===m.count);
  const stations=[];
  for(let i=0;i<m.count;i++){
    m.getMatrixAt(i,matrix);
    stations.push(-matrix.elements[12]);
  }
  return {m,sh,begin:Math.min(...stations),end:Math.max(...stations)};
});
assert(batches.length>20);
for(let s=0;s<=route.length;s++){
  lens.position.set(-s,route.level(s)+1.6,-route.bend(s));
  lens.lookAt(-s-8,route.level(s+8),-route.bend(s+8));
  land.update(s,lens);
  pipeline.casters[0].onShadow(0);
  for(const {m,sh,begin,end} of batches){
    assert.equal(m.visible,sh.visible,'蕨葉陰影時機 '+s);
    if(!m.visible)assert(begin-s>=38||s-end>=38,'過早裁切蕨葉 '+s);
  }
}
console.log('蕨叢分批',batches.length,'全程近景與投影同步');

// 山屋棧道全部踏板均應在地表上方，且與車道及木堆保持距離。
const walk=scene.children.find(m=>m.geometry?.userData.boardwalk);
assert(walk,'缺少林場棧道');
const planks=walk.geometry.attributes.position;
let clearance=Infinity,margin=Infinity,footings=0,pile=0,sleepers=0;
for(let j=0;j<planks.count;j++){
  p.fromBufferAttribute(planks,j);
  clearance=Math.min(clearance,gap(p));
  margin=Math.min(margin,edge(p));
}
assert(clearance>0&&margin>.08&&planks.count>=800);
for(const m of scene.children){
  if(!m.isInstancedMesh)continue;
  const {WOOD,BARK}=m.material.defines;
  if(!WOOD&&!BARK)continue;
  for(let i=0;i<m.count;i++){
    m.getMatrixAt(i,matrix);
    const e=matrix.elements,x=-e[12];
    if(x<963||x>974)continue;
    if(WOOD&&Math.abs(e[0]-.155)<.001&&e[5]>.14){
      p.set(0,-.5,0).applyMatrix4(matrix);
      assert(gap(p)<-.1,'棧道樁腳離地');
      footings++;
    }
    if(WOOD&&Math.abs(e[10]-3.36)<.001){
      for(const side of [-.5,0,.5]){
        p.set(0,-.5,side).applyMatrix4(matrix);
        assert(gap(p)<0,'枕木離地');
        p.set(0,.5,side).applyMatrix4(matrix);
        assert(gap(p)>.2,'枕木埋入山坡');
      }
      sleepers++;
    }
    if(BARK&&e[4]>4){
      const a=e[12]-e[4]*.5,b=e[12]+e[4]*.5;
      for(let j=0;j<planks.count;j++){
        p.fromBufferAttribute(planks,j);
        const dx=Math.max(a-p.x,0,p.x-b);
        assert(Math.hypot(dx,p.z-e[14])>.5,'木堆侵入棧道');
      }
      for(let k=0;k<=10;k++){
        p.set(a+(b-a)*k/10,e[13]-.2725,e[14]);
        assert(gap(p)>.3,'原木陷入坡面');
      }
      pile++;
    }
  }
}
assert(footings===20&&sleepers===2&&pile===12);
console.log({clearance,margin,footings,sleepers,pile});

const input={mx:0,my:0,lookX:0,lookY:0};
for(const bike of ['trail','city','road']){
  const rig=new Rig(bike);
  rig.tourDrop=bike==='road'?.09:.065;
  rig.setFirst(true);
  let roof=Infinity,left=Infinity,outer=0,low=0;
  for(const sprint of [false,true]){
    const tour=new Tour(route);
    tour.reset(914);
    const views=[[360,800],[390,844],[672,840],[960,600],[844,390]].map(([w,h])=>{
      const cam=new CameraRig(new PerspectiveCamera(76,w/h,.045,30000),route);
      cam.mode='first';cam.snap();
      return {cam,w,h};
    });
    for(let j=0;j<420&&!tour.done;j++){
      tour.step(1/30,{pedal:1,brake:0,rear:0,pitch:0,sprint,steer:0,hop:false});
      rig.update(tour.p,1/30);
      rig.root.updateMatrixWorld(true);
      for(const {cam,w,h} of views){
        cam.update(1/30,tour.p,rig,input);
        frameRide(cam,rig,bike,tour);
        const camera=cam.cam;
        camera.updateMatrixWorld();
        if(tour.metres<939)continue;
        for(const {c} of rig.gripL){
          p.copy(c).applyMatrix4(rig.fork.matrixWorld).project(camera);
          outer=Math.max(outer,Math.abs(p.x));
          low=Math.max(low,(1-p.y)*.5);
        }
        for(const side of [-1,0,1]){
          p.set(-973.65,38.6+(side?3.61:5.24),7-route.bend(978)+side*4.12).project(camera);
          roof=Math.min(roof,(1-p.y)*h*.5);
          left=Math.min(left,(1+p.x)*w*.5);
        }
      }
    }
    assert(tour.done);
    for(const {cam} of views){
      const camera=cam.cam;
      const projection=camera.projectionMatrix.clone();
      camera.updateProjectionMatrix();
      assert(camera.view?.enabled&&projection.equals(camera.projectionMatrix));
      cam.mode='chase';
      frameRide(cam,rig,bike,tour);
      assert(!camera.view.enabled);
    }
  }
  console.log(bike,{roof,left,outer,low});
  assert(roof>0&&left>0&&outer<.95&&low<.9);
}
