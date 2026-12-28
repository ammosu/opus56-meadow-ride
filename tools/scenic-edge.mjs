import assert from 'node:assert/strict';
import {Route,routes} from '../src/scenic/route.js';
import {Tour} from '../src/scenic/tour.js';

const pedalling={pedal:1,brake:0,rear:0,pitch:0,sprint:true,steer:0,hop:false};
for(const key of Object.keys(routes)){
  const r=new Route(key);
  for(const hz of [10,30,120]){
    const tour=new Tour(r),p=tour.p;
    let crashes=0,max=0,backward=0,previous=0;
    for(let i=0;i<hz*360&&!tour.done;i++){
      const t=i/hz;
      const braking=t%9>8.6;
      tour.step(1/hz,{...pedalling,steer:Math.sin(t*1.8)>0?1:-1,
        brake:+braking,pedal:+!braking,hop:t%3<.35,rear:+(t%6>5.74)});
      assert([p.x,p.y,p.z,p.yaw,p.speed,p.lean].every(Number.isFinite));
      max=Math.max(max,Math.abs(p.z+r.bend(tour.metres)));
      backward=Math.max(backward,previous-tour.metres);
      previous=tour.metres;
      crashes+=p.ev.filter(e=>e.type==='crash').length;
      p.ev.length=0;
    }
    console.log(key,hz,'Hz',{max,crashes,backward,metres:tour.metres});
    assert(tour.done&&max<r.width&&backward<.01);
    assert.equal(tour.metres,r.length);
  }
  // 彎道靠邊倒下，檢查滑行是否穿越護欄，起身後能否沿原路繼續。
  for(const s of [96,696,r.length-106,r.length-46]){
    const tour=new Tour(r),p=tour.p;
    tour.reset(s);
    for(let i=0;i<60;i++)tour.step(.1,{...pedalling,steer:1});
    const start=tour.metres;
    assert(!tour.done);
    p.fall(p.speed,'test','slam',1);
    let max=0;
    for(let i=0;i<600;i++){
      const last=tour.metres;
      tour.step(1/60,pedalling);
      assert(tour.metres>=last&&tour.metres<=r.length);
      max=Math.max(max,Math.abs(p.z+r.bend(tour.metres)));
    }
    assert(!p.crash&&max<=r.width-.48+1e-6&&tour.metres>start+5);
  }
  console.log(key,'four recoveries OK');
}
