import {open} from './lib.mjs';
import assert from 'node:assert/strict';

const {p,b,errs}=await open('?mode=roam&manual=1&q=mid',960,540);
try{
  await p.evaluate(()=>{
    const g=__game.game;
    __game.view('ride',{at:[-1173,1065,.15,0],sim:.18,input:{brake:1},hour:9.2});
    g.auto=false;
    g.simInput=null;
    g.hideUI=true;
    g.fx.fl.st='ground';
    g.fx.fl.c.set(-1169,0,1049);
    g.update(1/60);
  });
  await p.keyboard.down('w');
  for(const [label,n] of [['rest',0],['launch',42],['climb',55],['above',63]]){
    const info=await p.evaluate(steps=>{
      const g=__game.game;
      for(let i=0;i<steps;i++)g.update(1/60);
      const F=g.fx.fl;
      g.fade=1;
      const focus=g.fx.birds[4].p.clone().project(g.camera);
      g.draw(1/60);
      const at=g.fx.birds.map(b=>b.p.clone().project(g.camera));
      return {state:F.st,count:g.fx.birds.filter(b=>b.fl).length,
        focus:focus.toArray(),mesh:g.fx.bird.visible,group:g.fx.group.visible,
        inView:at.filter(v=>Math.abs(v.x)<1&&Math.abs(v.y)<1&&Math.abs(v.z)<1).length,
        finite:at.every(v=>Number.isFinite(v.x+v.y+v.z)),speed:g.phys.speed};
    },n);
    console.log(label,info);
    assert(info.finite);
    await p.screenshot({path:'out/meadow-birds-'+label+'.jpg',quality:94});
    if(label==='rest')assert.equal(info.state,'ground');
    if(label==='climb')assert.equal(info.count,42);
    if(label==='above'){
      const r=await p.evaluate(()=>{
        const g=__game.game,c=g.camera,at=g.fx.birds[4].p;
        c.position.copy(at);c.position.z+=9;c.position.y-=1.8;
        c.lookAt(at);c.fov=27;c.updateProjectionMatrix();c.updateMatrixWorld();
        g.draw(0);
        return {at:at.toArray(),camera:c.position.toArray(),gpu:Array.from(g.fx.fA.array.slice(16,20))};
      });
      console.log(r);
      await p.screenshot({path:'out/meadow-birds-focus.jpg',quality:97});
    }
  }
  await p.keyboard.up('w');
  assert.deepEqual(errs,[]);
}finally{await b.close()}
