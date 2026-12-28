import {open} from './lib.mjs';
import assert from 'node:assert/strict';

const {p,b,errs}=await open('?mode=roam&manual=1&q=mid',900,520);
try{
  await p.evaluate(()=>{
    const g=__game.game;
    const x=-1168,z=1054;
    __game.view('ride',{at:[x-12,z+4,1.2,0],sim:.12,input:{brake:1},hour:8.6});
    g.auto=false;
    window.flock=g.life.sheep.filter(s=>s.home.x===x);
    window.frameFlock=steps=>{
      for(let i=0;i<steps;i++)g.update(1/60);
      const c=g.camera;
      c.position.set(x-16,g.data.height(x-16,z+6)+3.4,z+6);
      c.lookAt(x,g.data.height(x,z)+.85,z);
      c.fov=38;c.updateProjectionMatrix();c.updateMatrixWorld();
      g.hideUI=true;g.fade=1;g.rig.root.visible=false;
      g.draw(1/60);g.draw(0);
      return {bell:g.story.cool,waiting:flock.filter(s=>s.hearIn>0).length,
        looking:flock.filter(s=>s.st==='look').length};
    };
  });
  for(const [tag,n] of [['before',1],['ring',3],['listen',50],['rest',210]]){
    if(tag==='ring')await p.keyboard.press('e');
    const state=await p.evaluate(n=>frameFlock(n),n);
    console.log(tag,state);
    await p.screenshot({path:'out/flock-'+tag+'.jpg',quality:94});
    if(tag==='ring')assert(state.bell>4&&state.waiting>0);
    if(tag==='listen')assert(state.looking>0);
    if(tag==='rest')assert.equal(state.waiting,0);
  }
  assert.deepEqual(errs,[]);
}finally{await b.close()}
