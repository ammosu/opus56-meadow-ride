import assert from 'node:assert/strict';
import {open} from './lib.mjs';
import {PLACES,START} from '../src/world/layout.js';
const [tag='wood',...places]=process.argv.slice(2);
const slopes={
  below:{x:-1175,z:1069,yaw:.08},
  elbow:{x:-1173,z:1065,yaw:.15},
  meadow:{x:-1164,z:1063,yaw:6.19},
  farbank:{x:-1179,z:1060,yaw:.52},
  needles:{x:-913,z:1188,yaw:.27},
  trunks:{x:-1003,z:844,yaw:-.12},
  trailhead:{x:-1122,z:1162,yaw:.51},
  southwest:{x:-750,z:1250,yaw:-.43},
  pass:{x:-622,z:1430,yaw:-.83},
  foot:{x:-1210,z:1040,yaw:1.87},
  overlook:{x:-1000,z:1460,yaw:.34},
  ridge:{x:1340,z:382,yaw:-.55},
  saddle:{x:1286,z:306,yaw:2.03},
  east:{x:1050,z:535,yaw:1.61},
  foothills:{x:793,z:858,yaw:-2.55},
  upland:{x:490,z:1012,yaw:1.42},
  valley:{x:1315,z:-166,yaw:-.59},
  north:{x:936,z:-1260,yaw:1.14},
  bend:{x:1562,z:548,yaw:-.59}
};
assert(/^[a-z0-9_-]+$/i.test(tag));
const {p,b,errs}=await open('?mode=roam&manual=1&q=mid',960,540);
try{
  for(const id of places.length?places:['start','lake','pasture','wind']){
    const {x,z,yaw:angle}=slopes[id]??(id==='start'?START:PLACES.find(q=>q.id===id));
    const stats=await p.evaluate(({x,z,id,angle})=>{
      const g=__game.game;
      const yaw=id==='lake'?-.96:id==='start'?.25:angle||0;
      __game.view('ride',{at:[x,z+(id==='start'||angle?0:29),yaw,3],hour:9.1,sim:.6,input:{pedal:1}});
      const tris=[],copies=[];
      let draws=0;
      for(const batch of g.props.batches.slice(0,g.props.treeBatchCount??5)){
        for(const [i,row] of batch.main.entries()){
          copies[i]=(copies[i]||0)+row[0].count;
          for(const m of row){
            if(m.visible)draws++;
            tris[i]=(tris[i]||0)+(m.geometry.index||m.geometry.attributes.position).count*m.count/3;
          }
        }
      }
      return {copies,tris,total:tris.reduce((a,b)=>a+b),draws,trees:g.data.world.trees.length};
    },{x,z,id,angle});
    console.log(id,JSON.stringify(stats));
    await p.screenshot({path:'out/'+tag+'-'+id+'.jpg',quality:94});
  }
  assert.deepEqual(errs,[]);
}finally{await b.close()}
