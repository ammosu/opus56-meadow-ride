import {open} from './lib.mjs';
import assert from 'node:assert/strict';
const tag=process.argv[2]||'sheep';
assert(/^[a-z0-9_-]+$/i.test(tag));
const {b,p,errs}=await open('?mode=roam&manual=1&q=mid',800,500);
try{
  await p.evaluate(()=>{
    const g=__game.game,s=g.life.sheep.find(s=>s.home.x===1281&&s.sc>.9);
    const x=s.x,z=s.z,y=s.yaw;
    const u=x-4*Math.sin(y+.65),v=z-4*Math.cos(y+.65);
    __game.view('ride',{at:[u,v,0,0],sim:.05,input:{brake:1},hour:9.2,hideRig:1});
    window.subject=s;
  });
  for(const state of ['graze','look','relax','walk','flee','run']){
    const values=await p.evaluate(state=>{
      const g=__game.game,s=subject,c=g.camera;
      const walk=state==='walk',run=state==='flee'||state==='run';
      if(state!=='run'){
        s.st=state==='look'?'look':walk?'walk':run?'run':'graze';s.t=5;
        if(walk){s.tx=s.x-4*Math.sin(s.yaw);s.tz=s.z-4*Math.cos(s.yaw)}
      }
      for(let i=0;i<(state==='flee'?8:run?19:75);i++)g.update(1/60);
      const h=g.data.height(s.x,s.z),a=s.yaw+.97;
      c.position.set(s.x-2.35*Math.sin(a),h+1.02,s.z-2.35*Math.cos(a));
      c.lookAt(s.x-.15*Math.sin(s.yaw),h+.62,s.z-.15*Math.cos(s.yaw));
      c.fov=35;c.updateProjectionMatrix();c.updateMatrixWorld();
      g.rig.root.visible=false;g.hideUI=true;g.fade=1;
      g.draw(1/60);g.draw(0);
      return [s.st,s.v,s.hd,s.look,s.yaw,s.sc].map(n=>typeof n==='number'?+n.toFixed(2):n);
    },state);
    console.log(state,values);
    await p.screenshot({path:`out/${tag}-${state}.jpg`,quality:94});
  }
  assert.deepEqual(errs,[]);
}finally{await b.close()}
