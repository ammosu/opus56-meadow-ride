import assert from 'node:assert/strict';
import {open} from './lib.mjs';
import {PLACES,START} from '../src/world/layout.js';

const [tag='meadow',...ids]=process.argv.slice(2);
const enter=ids.includes('--enter');
assert(/^[a-z0-9_-]+$/i.test(tag));
const {p,b,errs}=await open('?mode=roam&manual=1&q=mid',800,450);
try{
  for(const place of [{id:'start',...START},...PLACES]){
    if(ids.length&&!ids.includes(place.id))continue;
    const stats=await p.evaluate(({x,z,id})=>{
      const g=__game.game;
      const yaw=id==='lake'?-.96:id==='start'?.25:0;
      __game.view('ride',{at:[x,z+(id==='start'?0:29),yaw,3],hour:9.1,sim:.6,input:{pedal:1}});
      const count=(list,d)=>list.filter(q=>Math.hypot((q.x??q[0])-x,(q.z??q[1])-z)<d).length;
      return {trees:count(g.data.world.trees,100),sheep:count(g.life.sheep,100),
        total:g.life.sheep.length,trail:!!g.data.world.trail};
    },place);
    console.log(place.id,stats);
    await p.screenshot({path:`out/${tag}-${place.id}.jpg`,quality:93});
    if(enter&&place.id!=='start'){
      const ride=await p.evaluate(id=>{
        const g=__game.game;
        g.goto(id);g.hideUI=true;g.manual=true;g.auto=false;
        g.simInput={pedal:1,brake:0,hop:false,pitch:0,steer:0,rear:0,sprint:false};
        const start=g.phys;
        const x=start.x,z=start.z;
        let nearest=Infinity;
        for(let i=0;i<900;i++){
          g.update(1/60);
          const p=g.phys;
          for(const sheep of g.life.sheep)nearest=Math.min(nearest,Math.hypot(p.x-sheep.x,p.z-sheep.z));
          if(p.crash||Math.hypot(x-p.x,z-p.z)>56)break;
        }
        g.draw(1/60);g.draw(0);
        return {metres:Math.hypot(x-g.phys.x,z-g.phys.z),crash:g.phys.crash,nearest};
      },place.id);
      console.log('經選單入口',ride);
      await p.screenshot({path:`out/${tag}-${place.id}-ride.jpg`,quality:94});
      assert(!ride.crash&&ride.metres>45&&ride.nearest>.75);
      if(ids.includes('--long'))for(const target of [72,94]){
        const result=await p.evaluate(({target,metres})=>{
          const g=__game.game,p=g.phys;
          const x=p.x,z=p.z;
          for(let i=0;i<720;i++){
            g.update(1/60);
            if(p.crash||Math.hypot(x-p.x,z-p.z)+metres>target)break;
          }
          g.draw(1/60);g.draw(0);
          return {x:p.x,z:p.z,metres:Math.hypot(x-p.x,z-p.z)+metres,crash:p.crash,
            sheep:g.life.sheep.filter(s=>Math.hypot(s.x-p.x,s.z-p.z)<18).length};
        },{target,metres:ride.metres});
        console.log(target,result);
        ride.metres=result.metres;
        await p.screenshot({path:`out/${tag}-${place.id}-${target}.jpg`,quality:94});
        if(result.crash)break;
      }
    }
  }
  assert.deepEqual(errs,[]);
}finally{await b.close()}
