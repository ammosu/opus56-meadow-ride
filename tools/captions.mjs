import assert from 'node:assert/strict';
import {open} from './lib.mjs';
import {opening} from '../src/game/words.js';
const {p,b,errs}=await open('?mode=story&manual=1&q=mid',844,390,{page:{hasTouch:true}});
try{
  await p.evaluate(()=>{
    const g=__game.game;
    g.manual=true;
    g.begin();
    if(g.story.sc?.kind!=='opening')throw Error('Missing story opening');
  });
  for(const [w,h,t] of [[844,390,5],[360,640,14],[320,568,9],[670,511,9]]){
    await p.setViewportSize({width:w,height:h});
    await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
    await p.evaluate(t=>{
      const g=__game.game;
      g.story.sc.t=t;
      g.update(1/60);
      g.draw(1/60);
      g.draw(0);
    },t);
    const caption=p.locator('.speech.show');
    await caption.waitFor({timeout:10000});
    const [,name,line,role]=opening.findLast(a=>a[0]<=t);
    const text=await caption.textContent();
    for(const value of [name,line,role].filter(Boolean))assert(text.includes(value),text);
    await p.screenshot({path:`out/caption-${w}.jpg`,quality:91});
    const box=await caption.boundingBox();
    console.log(w,text,box);
    assert(box.x>=-1&&box.y>=-1&&box.x+box.width<=w+1&&box.y+box.height<=h+1);
  }
  assert.deepEqual(errs,[]);
}finally{await b.close()}
