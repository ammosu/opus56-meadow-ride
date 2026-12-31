import assert from 'node:assert/strict';
import {open} from './lib.mjs';
const {b,p,errs}=await open('?mode=story&manual=1&q=low',1120,630,{page:{hasTouch:true}});
try {
  const inspect=()=>p.evaluate(()=>{
    const g=__game.game,h=g.trailGuide;
    return [h.on,h.mesh?.visible,g.jn.st,g.mode,h.signs?.filter(s=>s.slow).length];
  });
  await p.evaluate(()=>{
    const g=__game.game;
    g.begin();g.story.sc.skip=true;g.stepBy(.1);g.story.dl.go();
    g.ui.slip(null);g.story.said=100;
    const T=g.jn.T, [x,z]=T[60],[a,b]=T[61];
    g.phys.reset(x,z,Math.atan2(a-x,z-b),5);g.cam.snap();g.stepBy(.1);
  });
  const press=async()=>{await p.keyboard.press('f');await p.evaluate(()=>__game.game.stepBy(.05))};
  await press();
  console.log(await inspect());assert.deepEqual((await inspect()).slice(0,2),[true,true]);
  await p.evaluate(()=>{const g=__game.game;for(let i=0;i<5;i++)g.draw(0)});
  await p.screenshot({path:'out/route-desktop.jpg'});
  await press();assert(await p.evaluate(()=>__game.game.trailGuide.fast));
  await press();assert.deepEqual((await inspect()).slice(0,2),[false,false]);
  await p.evaluate(()=>{const g=__game.game;g.input.padPrev[12]=true;g.input.pressed.add('PadU');g.keys();g.input.padPrev[12]=false;g.draw(0)});
  assert.deepEqual((await inspect()).slice(0,2),[true,true]);
  for(const [width,height] of [[360,740],[640,360]]){
    await p.setViewportSize({width,height});
    await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
    await p.evaluate(()=>{const g=__game.game;g.resize();g.input.device='touch';g.ui.speak();g.ui.caption.classList.remove('show');g.stepBy(.02)});
    const route=p.locator('.route-key'), bell=p.locator('.bell:not(.route-key)');
    const r=await route.boundingBox(),s=await bell.boundingBox();console.log(width,r,s);
    assert(r && r.x>=0 && r.x+r.width<s.x && r.y>=0 && r.y+r.height<=height);
    await p.evaluate(()=>{const g=__game.game;for(let i=0;i<4;i++)g.draw(0)});
    await p.screenshot({path:'out/route-'+width+'.jpg'});
    await route.tap();await p.evaluate(()=>__game.game.stepBy(.02));assert(await p.evaluate(()=>__game.game.trailGuide.fast));
    await route.tap();await p.evaluate(()=>__game.game.stepBy(.02));assert.equal((await inspect())[0],false);
    await route.tap();await p.evaluate(()=>__game.game.stepBy(.02));assert.equal((await inspect())[1],true);
  }
  await p.evaluate(()=>{const g=__game.game;g.togglePhoto();g.draw(0)});
  assert.equal((await inspect())[1],false); assert.deepEqual(errs,[]);
}finally{await b.close()}
