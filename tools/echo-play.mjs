import assert from 'node:assert/strict';
import {open} from './lib.mjs';
const {p,b,errs}=await open('?manual=1&mode=story&q=low&lang=zh',960,540);
try{
  const run=t=>p.evaluate(t=>__game.step(t),t);
  const ring=async()=>{await p.keyboard.down('e');await run(.04);await p.keyboard.up('e');};
  await p.evaluate(()=>{const g=__game.game;g.begin();g.story.sc.skip=true;__game.step(.12);});
  await p.keyboard.down('w');await run(.15);await p.keyboard.up('w');
  await ring();await run(.88);
  assert.match(await p.evaluate(()=>__game.game.ui.lastWords||''),/聽到啦/);
  for(const view of ['cCurtain','cCloudy']){
    await p.evaluate(view=>{
      __game.view(view);
      const g=__game.game,s=g.story,d=s.dl;
      d.wait=.4; s.fly.t=.4; s.fly.phrase=null;g.simInput=null;
      const event=g.originalEvent??=g.sound.event.bind(g.sound);
      g.rings=[];
      g.sound.event=e=>{if(e.type==='bellFar')g.rings.push(d.wait);event(e)};
    },view);
    await ring(); await run(.34); await ring(); await run(.62); await ring();
    await run(1.56);
    const out=await p.evaluate(()=>{
      const g=__game.game,s=g.story;
      return {n:s.dl.n,beats:s.fly.phrase?.beats,flash:s.window.light.z,stage:s.dl.st};
    });
    console.log(view,out);assert.equal(out.beats?.length,3);assert(out.flash>1);
    await run(1.25);
    const result=await p.evaluate(()=>({next:__game.game.story.fly.phrase.next,rings:__game.game.rings}));
    console.log(result); assert.equal(result.next,3);
    assert.equal(result.rings.length,view==='cCloudy'?3:0);
    if(result.rings.length)for(let i=1;i<3;i++)assert(Math.abs(result.rings[i]-result.rings[0]-out.beats[i]+out.beats[0])<.05);
    await run(5);
    const receipt=await p.evaluate(()=>__game.game.ui.paper.textContent);
    assert.match(receipt,/回聲驛/);assert.match(receipt,/運費/);
  }
  assert.deepEqual(errs,[]);
}finally{await b.close()}
