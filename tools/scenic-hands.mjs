// 握把中心在畫面內時，急彎外側的指節仍可能越界。用實際兩手網格檢查。
// node tools/scenic-hands.mjs [--full]，預設重現站踩、連續選線、減少動態效果。
import assert from 'node:assert/strict';
import {BufferGeometry,Matrix4,PerspectiveCamera,Vector3} from 'three';
import {Rig} from '../src/bike/model.js';
import {Tour} from '../src/scenic/tour.js';
import {Route,bikes} from '../src/scenic/route.js';
import {frameRide} from '../src/scenic/framing.js';

const motion={matches:false};
globalThis.matchMedia=query=>{
  assert.equal(query,'(prefers-reduced-motion: reduce)');
  return motion;
};
const {CameraRig}=await import('../src/game/camera.js');
const full=process.argv.includes('--full');
const spans={glacier:[548,610],forest:[333,454],coast:[270,330],river:[64,120]};
const sizes=[[320,740],[390,844],[410,600],[600,900],[768,1024],[708,600],[960,600],[844,390]];
const input={mx:0,my:0,lookX:0,lookY:0},dt=1/30;
const clip=new Matrix4(),p=new Vector3();
function checkPart(camera,geometry,world,context){
  clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(world);
  // 凸包圍盒全部在畫面內就不用逐點做透視除法。
  const {min,max}=geometry.boundingBox;
  let inside=true;
  for(const x of [min.x,max.x])for(const y of [min.y,max.y])for(const z of [min.z,max.z]){
    p.set(x,y,z).applyMatrix4(clip);
    if(!(Math.abs(p.x)<.99&&Math.abs(p.y)<1&&Math.abs(p.z)<1))inside=false;
  }
  if(inside)return;
  const pos=geometry.attributes.position;
  for(let i=0;i<pos.count;i++){
    p.fromBufferAttribute(pos,i).applyMatrix4(clip);
    if(!(Math.abs(p.x)<.99&&Math.abs(p.y)<1&&Math.abs(p.z)<1))assert.fail(context()+' 越界 '+p.toArray());
  }
}
for(const [id,[start,end]] of Object.entries(spans)){
  const route=new Route(id);
  for(const bike of full?Object.keys(bikes):['trail']){
    const rig=new Rig(bike);
    rig.tourDrop=bike==='road'?.09:.065;
    rig.body.fitSleeves=true;
    rig.setFirst(true);
    assert.equal(rig.gloves.length,2);
    for(const m of rig.gloves)m.geometry.computeBoundingBox();
    // 從前叉實際網格取出下彎把尾段，不用相機補償的包圍球當作判定依據。
    const ends=[];
    if(bike==='road'){
      const pos=rig.mFork.geometry.attributes.position;
      for(const side of [-1,1]){
        const points=[];
        for(let i=0;i<pos.count;i++){
          p.fromBufferAttribute(pos,i);
          if(side*p.x>.2&&p.z>.065&&p.y<.075)points.push(p.clone());
        }
        assert(points.length>30,'找不到下彎把端塞');
        const end=new BufferGeometry().setFromPoints(points);
        end.computeBoundingBox();
        ends.push(end);
      }
    }
    let frames=0;
    for(const [sprint,turn,quiet] of [[true,false,false],[false,true,false],[false,true,true],[true,true,true]]){
      motion.matches=quiet;
      const tour=new Tour(route);
      tour.reset(full?0:start);
      const views=sizes.map(([w,h])=>{
        const cam=new CameraRig(new PerspectiveCamera(76,w/h,.045,30000),route);
        cam.mode='first';
        cam.snap();
        assert.equal(cam.reduced,quiet);
        return {w,h,cam};
      });
      let ticks=0;
      while(!tour.done&&(full||tour.metres<end)){
        assert(++ticks<12000);
        const steer=turn?Math.sin(tour.metres*.17):0;
        tour.step(dt,{pedal:1,brake:0,rear:0,pitch:0,sprint,steer,hop:false});
        if(tour.done)break;
        rig.update(tour.p,dt);
        for(const {w,h,cam} of views){
          cam.update(dt,tour.p,rig,input);
          frameRide(cam,rig,bike,tour);
          cam.cam.updateMatrixWorld();
          const context=()=>JSON.stringify({id,bike,w,h,sprint,turn,quiet,m:tour.metres});
          for(const mesh of rig.gloves)checkPart(cam.cam,mesh.geometry,mesh.matrixWorld,()=>context()+' 手套');
          for(const end of ends)checkPart(cam.cam,end,rig.mFork.matrixWorld,()=>context()+' 把端');
          frames++;
        }
      }
    }
    // 起步、停車和再度單腳撐地。在彎道與終點前取樣。
    motion.matches=false;
    {
      const tour=new Tour(route);
      tour.reset({glacier:778,forest:934,coast:304,river:96}[id]);
      const views=[[320,740],[390,844],[672,840],[844,390]].map(([w,h])=>{
        const cam=new CameraRig(new PerspectiveCamera(76,w/h,.045,30000),route);
        cam.mode='first';cam.snap();
        return {w,h,cam};
      });
      for(let i=0;i<530;i++){
        tour.step(1/60,{pedal:+(i>=120&&i<275),brake:+(i>=275),rear:0,hop:false,sprint:false,steer:0,pitch:0});
        rig.update(tour.p,1/60);
        for(const {w,h,cam} of views){
          cam.update(1/60,tour.p,rig,input);
          frameRide(cam,rig,bike,tour);
          cam.cam.updateMatrixWorld();
          const context=()=>JSON.stringify({id,bike,w,h,i});
          for(const m of rig.gloves)checkPart(cam.cam,m.geometry,m.matrixWorld,context);
          for(const end of ends)checkPart(cam.cam,end,rig.mFork.matrixWorld,context);
          if(i===274)assert(tour.p.speed>1,context());
          if(i===119||i===529){
            assert(rig.st.foot>.99&&tour.p.speed<.01,context());
            if(w>=400)continue;
            // 窄直幅的髖部應留在下方，避免上移遮住車架。
            p.copy(rig.J.hip).applyMatrix4(rig.root.matrixWorld).project(cam.cam);
            assert((1-p.y)/2>.85,context()+' 髖部過高');
          }
        }
      }
    }
    console.log(route.name,bikes[bike],frames,'組雙手投影通過，另測起步及煞停');
  }
}

// 固定 60 Hz，快速反向轉把，量相鄰兩步的畫面位移差（像素）。
// 只守邊界、每幀選較低的那一手會在兩手等高時突然改變鏡頭速度。
motion.matches=false;
for(const [id,start] of [['river',65],['forest',341],['glacier',540],['coast',275]]){
  const route=new Route(id);
  for(const bike of Object.keys(bikes)){
    const tour=new Tour(route),rig=new Rig(bike);
    rig.tourDrop=bike==='road'?.09:.065;
    rig.setFirst(true);
    rig.body.fitSleeves=true;
    tour.reset(start);
    const cam=new CameraRig(new PerspectiveCamera(76,960/600,.045,30000),route);
    cam.mode='first';cam.snap();
    const prev=[];
    let peak=0;
    for(let frame=0;frame<540;frame++){
      tour.step(1/60,{pedal:1,brake:0,rear:0,pitch:0,sprint:false,steer:frame%90<45?1:-1,hop:false});
      rig.update(tour.p,1/60);
      cam.update(1/60,tour.p,rig,input);
      frameRide(cam,rig,bike,tour);
      cam.cam.updateMatrixWorld();
      for(const [j,{c}] of rig.gripL.entries()){
        p.copy(c).applyMatrix4(rig.fork.matrixWorld).project(cam.cam);
        const x=p.x*480,y=p.y*300;
        const last=prev[j],dx=last?x-last.x:0,dy=last?y-last.y:0;
        if(frame>=2)peak=Math.max(peak,Math.hypot(dx-last.dx,dy-last.dy));
        prev[j]={x,y,dx,dy};
      }
    }
    assert(peak<9,JSON.stringify({id,bike,peak}));
    console.log(route.name,bikes[bike],'反向轉把位移差峰值',peak.toFixed(2),'px');
  }
}
