import {Route,routes} from '../src/scenic/route.js';
import {Tour} from '../src/scenic/tour.js';
import assert from 'node:assert/strict';
const input={pedal:1,steer:0,brake:0,rear:0,sprint:false,hop:false,pitch:0};
for(const key in routes){
  const r=new Route(key), tour=new Tour(r),p=tour.p;
  let max=0, crashes=0;
  for(let i=0;i<60*600 && !tour.done;i++){
    tour.step(1/60,{...input,steer:Math.sin(i/97),sprint:i%400<80});
    if(p.ev.some(e=>e.type==='crash'))crashes++;
    p.ev.length=0;
    max=Math.max(max,Math.abs(p.z+r.bend(-p.x)));
    assert(Number.isFinite(p.y+p.vx+p.vz+p.yaw+p.lean));
  }
  console.log(key,tour.metres,max,crashes,p.speed);
  assert(tour.done && max<r.width && !crashes);
}
