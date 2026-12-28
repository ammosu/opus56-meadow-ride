// 用同一張訂單測試按鍵和觸控切換，避免選貨後版面移動，誤點別件貨。
import assert from 'node:assert/strict';
import {open} from './lib.mjs';
const {p,b,errs}=await open('?mode=story&manual=1&q=low',390,844,{page:{hasTouch:true}});
try {
  await p.evaluate(()=>{
    const g=__game.game,s=g.story,d=s.dl;
    g.manual=true;g.begin();s.clean();g.state='ride';s.sc=null;g.input.device='touch';
    g.ui.intro(-1);g.ui.speak();g.ui.slip(null);
    d.fresh();d.opened=true;
    for(let i=0;i<2;i++){d.t=d.trip.par-70;d.settle();d.next()}
    s.stand();s.show();g.update(1/60);g.draw(0);
  });
  const options=p.locator('.slip.show .pick button');
  const tick=()=>p.evaluate(()=>{
    const g=__game.game;
    g.update(1/60);g.draw(0);
    return [g.story.dl.pick,g.phys.load?.m,g.story.dl.st];
  });
  for(const [width,height] of [[390,844],[568,320],[320,480],[844,390]]){
    await p.setViewportSize({width,height});
    await tick();
    await options.nth(0).waitFor({timeout:5000});
    const boxes=[];
    for(const i of [0,1,2]){
      await options.nth(i).tap();
      assert.deepEqual(await tick(),[i,i===1?72:48,'order']);
      const note=await p.locator('.slip.show .note').innerText();
      assert(note.includes(['下坡','24','羊毛氈'][i]),note);
      boxes.push(await options.nth(0).boundingBox());
      if(i===1)await p.screenshot({path:`out/order-${width}.jpg`,quality:90});
    }
    console.log(width,boxes.map(q=>q.y));
    assert(boxes.every(q=>Math.abs(q.y-boxes[0].y)<1),'選貨鍵移位');
    await p.keyboard.down('ArrowLeft');
    const v=await tick();await p.keyboard.up('ArrowLeft');
    assert.deepEqual(v,[1,72,'order']);
  }
  await p.keyboard.down('w');assert.deepEqual(await tick(),[1,72,'ride']);
  await p.keyboard.up('w');
  const cdp=await p.context().newCDPSession(p);
  const touch=(type,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:y?[{x:600,y,id:1}]:[]});
  for(const cancel of [false,true]){
    await touch('touchStart',292);
    await touch('touchMove',202);
    await touch(cancel?'touchCancel':'touchEnd');
    assert.equal(await p.evaluate(()=>__game.game.input.read().hop),!cancel);
    await p.evaluate(()=>__game.game.input.letGo());
  }
  await p.keyboard.down('Space');
  assert.deepEqual(await p.evaluate(()=>{
    const i=__game.game.input;
    dispatchEvent(new Event('blur'));
    return [i.pressed.size,i.k.size,i.read().hop];
  }),[0,0,false]);
  await p.keyboard.up('Space');
  assert.deepEqual(errs,[]);
} finally {await b.close()}
