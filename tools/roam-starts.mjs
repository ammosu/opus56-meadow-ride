import assert from 'node:assert/strict';
import {open} from './lib.mjs';
import {ROAM_STARTS} from '../src/world/layout.js';
const {p,b,errs}=await open('?manual=1&mode=roam&q=low',390,844,{page:{hasTouch:true}});
try{
  await p.evaluate(()=>{
    const g=__game.game;
    g.begin();g.manual=true;g.state='ride';g.auto=false;
    g.fx.beacons[0].done=true;g.stage=1;g.setHour(12);
    g.update(1/60);g.draw(0);g.toggleMenu(true);
  });
  const start=p.getByRole('group',{name:'換起點'});
  const option=i=>start.getByRole('button',{name:ROAM_STARTS[i].name});
  await option(1).scrollIntoViewIfNeeded();
  await p.screenshot({path:'out/roam-starts.jpg',quality:94});
  for(const i of [1,2,0]){
    if(i===2){
      await p.setViewportSize({width:844,height:390});
      for(let n=0;n<12&&!await start.evaluate(e=>e.contains(document.activeElement));n++)
        await p.keyboard.press('ArrowDown');
      await p.keyboard.press('ArrowRight');await p.keyboard.press('ArrowRight');
      assert(await option(i).evaluate(e=>e===document.activeElement));
      await p.keyboard.press('Enter');
    }else await option(i).tap();
    const state=await p.evaluate(()=>{
      const g=__game.game,p=g.phys;
      const state={x:p.x,z:p.z,v:p.speed,done:g.fx.beacons[0].done,stage:g.stage,h:g.hourSel,menu:g.ui.menuOn};
      for(let n=0;n<25;n++)g.update(1/60);
      g.draw(1/60);g.draw(0);return state;
    });
    console.log(i,state);
    assert.equal(state.x,ROAM_STARTS[i].x);
    assert.equal(state.z,ROAM_STARTS[i].z);
    assert(state.done&&state.stage===1&&!state.menu&&state.v===0&&state.h===12);
    await p.screenshot({path:'out/roam-choice-'+i+'.jpg',quality:94});
    await p.keyboard.down('w');
    const run=await p.evaluate(()=>{
      const g=__game.game,p=g.phys,x=p.x,z=p.z;
      let d=0;
      for(let n=0;n<1250&&!p.crash&&d<110;n++){
        g.update(1/60);d=Math.hypot(p.x-x,p.z-z);
      }
      return {d,crash:p.crash,stage:g.stage};
    });
    await p.keyboard.up('w');
    console.log(run);
    assert(run.d>=110&&!run.crash&&run.stage===1);
    await p.evaluate(()=>__game.game.toggleMenu(true));
  }
  for(const label of ['風口俯衝','全程騎行','回聲驛']){
    await p.getByRole('button',{name:new RegExp(label)}).first().tap();
    const scene=await p.evaluate(()=>__game.game.story.sc?.kind);
    console.log(label,scene||'ride');
    if(scene==='opening'){
      await p.keyboard.press('Space');
      await p.evaluate(()=>__game.step(1.6));
    }
    await p.evaluate(()=>__game.game.toggleMenu(true));
    assert(await p.locator('.menu.show').isVisible(),label+' 選單');
    assert(await start.isHidden(),label+' 不應顯示起點');
    if(label==='風口俯衝'){
      const exit=p.getByRole('button',{name:'退出計時找光'});
      assert(await exit.isVisible());
      assert(await exit.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    }
    for(let i=0;i<10;i++){
      await p.keyboard.press('ArrowDown');
      assert(await p.evaluate(()=>!!document.activeElement.closest('.menu')&&document.activeElement.offsetWidth>0));
    }
  }
  assert.deepEqual(errs,[]);
}finally{await b.close()}
