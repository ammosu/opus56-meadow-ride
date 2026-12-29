import assert from 'node:assert/strict';
import { open } from './lib.mjs';
import { journal } from '../src/game/words.js';
const {b,p,errs}=await open('?manual=1&mode=story&keep=1&q=low',360,640);
try {
  await p.evaluate(()=>{
    const {extras:{records:r,book}}=__game.game;
    ['seed','glass','earth','bell','box'].forEach((good,n)=>{
      r.id='test-'+n;
      r.add({good,n,q:n===3?0:1,t:221,rain:1,falls:0});
    });
    book.open();
  });
  const flip=p.locator('.ex-flip');
  assert.equal(await flip.count(),0);
  for(const [width,height] of [[360,640],[568,320],[1280,720]]){
    await p.setViewportSize({width,height});
    for(let n=0;n<5;n++){
      await p.evaluate(n=>{
        const {book,records}=__game.game.extras;
        records.completed=true;
        book.n=n;book.draw();
      },n);
      await flip.click({timeout:3000});
      const page=p.locator('.ex-journal');
      assert((await page.innerText()).includes(journal[n]));
      if(n===2)assert(await page.locator('svg').isVisible());
      if(n===3)assert((await page.innerText()).includes('鈴殼裂了'));
      if(n===2 && process.argv.includes('--shots'))await p.screenshot({path:'out/diary'+width+'.jpg'});
      await flip.click({timeout:3000});
      assert(await page.isHidden());
    }
  }
  console.log('收據正反面 15 次，通關前隱藏第五篇。');
  const results=await p.evaluate(()=>{
    const g=__game.game,S=g.story,d=S.dl;
    g.extras.book.close();
    g.manual=true;g.begin();S.sc.skip=true;g.update(.016);
    const events=[],result=[];
    g.sound.event=e=>events.push(e.type);
    for (const skip of [false,true]){
      d.fresh();d.opened=true;S.stand();
      for(let n=0;n<4;n++){
        d.t=d.trip.par+25;d.dmg=n===3?1:.52;d.settle();
        S.scene(d.res);
        S.sc.skip=skip;
        for(let i=0;S.sc && i<100;i++){
          S.updScene(.1);S.sync(false,.1);
          if(!skip && n===3 && i===64)result.push(g.ui.lastWords,g.ui.paper.innerText);
        }
      }
      result.push(d.n,d.st,S.heardReply);
      if(!skip){
        d.go();S.cool=0;S.ring();
        for(let i=0;i<34;i++)S.sync(false,.1);
        result.push(S.heardReply);
      }
    }
    return {events,result};
  });
  console.log(results);
  assert.deepEqual(results.events,['bucket','bellFar','bell','bellFar','bucket','bellFar']);
  assert.match(results.result[0],/聽見了/);
  assert.match(results.result[1],/鈴殼裂了/);
  assert.deepEqual(results.result.slice(2),[4,'order',false,true,4,'order',false]);
  assert.deepEqual(errs,[]);
} finally {await b.close()}
