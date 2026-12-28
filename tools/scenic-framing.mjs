import assert from 'node:assert/strict';
import {PerspectiveCamera,Vector3} from 'three';
import {Rig} from '../src/bike/model.js';
import {CameraRig} from '../src/game/camera.js';
import {Route,routes} from '../src/scenic/route.js';
import {Tour} from '../src/scenic/tour.js';
import {frameRide} from '../src/scenic/framing.js';

const sizes=[[360,800],[390,844],[432,768],[600,900],[768,1024],[672,840],[720,720],[900,750],[960,600],[844,390]];
if(process.argv.includes('--sweep')){
  for(let i=44;i<=145;i++) sizes.push([i*10,1000]);
}
const input={mx:0,my:0,lookX:0,lookY:0};
const dt=1/30;
const records=[];
for(const {bike} of Object.values(routes)){
  const rig=new Rig(bike);
  rig.tourDrop=bike==='road'?.09:.065;
  rig.setFirst(true);
  for(const [id,def] of Object.entries(routes)){
    if(!process.argv.includes('--all')&&bike!==def.bike)continue;
    const route=new Route(id),tour=new Tour(route);
    if(process.argv.includes('--finish'))tour.reset(route.length-46);
    const views=sizes.map(([w,h])=>{
      const camera=new PerspectiveCamera(76,w/h,.045,30000);
      const cam=new CameraRig(camera,route);
      cam.mode='first';
      cam.snap();
      return {w,h,cam,edge:0,high:1,low:0,miss:0,maxFov:0,headroom:1};
    });
    for(let i=0;i<300;i++){
      tour.step(dt,{pedal:1,brake:0,rear:0,pitch:0,sprint:i>=110,steer:0,hop:false});
      rig.update(tour.p,dt);
      rig.root.updateMatrixWorld(true);
      for(const view of views){
        const {cam}=view,camera=cam.cam;
        cam.update(dt,tour.p,rig,input);
        frameRide(cam,rig,bike,tour);
        camera.updateMatrixWorld();
        view.maxFov=Math.max(view.maxFov,camera.fov);
        for(const {c} of rig.gripL){
          const pt=c.clone().applyMatrix4(rig.fork.matrixWorld).project(camera);
          view.edge=Math.max(view.edge,Math.abs(pt.x));
          view.high=Math.min(view.high,(1-pt.y)/2);
          view.low=Math.max(view.low,(1-pt.y)/2);
        }
        const m=tour.metres+12;
        const road=new Vector3(-m,route.level(m),-route.bend(m)).project(camera);
        if(view.w===672){
          const d=tour.metres+50;
          const distant=new Vector3(-d,route.level(d),-route.bend(d)).project(camera);
          view.headroom=Math.min(view.headroom,(1-distant.y)/2);
        }
        if(Math.abs(road.x)>1||Math.abs(road.y)>1)view.miss++;
        assert(Number.isFinite(road.y)&&Number.isFinite(view.edge));
      }
    }
    for(const {w,h,edge,high,low,miss,maxFov,headroom} of views){
      records.push({id,bike,w,h,edge,high,low,miss,maxFov,headroom});
    }
  }
}
const worst=key=>records.reduce((a,b)=>a[key]>b[key]?a:b);
console.log('50m road height',records.filter(r=>r.w===672).map(r=>[r.id,r.bike,r.headroom.toFixed(3)]));
console.log(records.length,'views','outermost',worst('edge'),'lowest',worst('low'));
for(const rec of records){
  const context=JSON.stringify(rec);
  if(rec.w===672)assert(rec.headroom>.1&&rec.headroom<.39,context);
  assert(rec.edge<.95&&rec.high>.45&&rec.low<.9,context);
  assert(rec.miss===0&&rec.maxFov<=121,context);
}
