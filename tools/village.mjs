// 用遊戲自己的 requestAnimationFrame 從標題開始，不開 manual。縱向觸控及 Gamepad API 各跑一次。
// PORT=5278 MAXB=1 node tools/village.mjs [touch|pad] [截圖前綴] [watch]
import { open } from './lib.mjs';
import assert from 'node:assert/strict';
const [mode='touch',tag,watch]=process.argv.slice(2);
const touch=mode==='touch';
assert(touch||mode==='pad');
const {b,p,errs}=await open('?mode=story&q=low',touch?390:1366,touch?844:768,{
  page:{hasTouch:touch,isMobile:touch},
  init:()=>{
    window.buttons=[];window.taps=0;
    addEventListener('touchstart',e=>{if(e.isTrusted)taps++},{capture:true,passive:true});
  }
});
try {
  if(!touch)await p.evaluate(()=>Object.defineProperty(navigator,'getGamepads',{value:()=>[{
    axes:[0,0,0,0], buttons:Array.from({length:17},(_,i)=>({ pressed:buttons.includes(i),value:+buttons.includes(i) }))
  }]}));
  const cdp=await p.context().newCDPSession(p);
  const hold=async (act,down)=>{
    if(touch)await cdp.send('Input.dispatchTouchEvent',{type:down?'touchStart':'touchEnd',touchPoints:down?[{x:317,y:534}]:[]});
    else await p.evaluate(k=>{buttons=k<0?[]:[k];},down?act: -1);
  };
  const tap=async()=>{await hold(0,true);await p.waitForTimeout(108);await hold(0,false);};
  const snap=async k=>{if(tag)await p.screenshot({type:'jpeg',quality:92,path:'shots/'+tag+'_'+k+'.jpg'});};
  const check=()=>p.evaluate(()=>{
    const g=__game.game,u=g.ui,d=g.story.dl;
    return {scene:g.state,t:g.story.sc?.t,slip:u.paper.classList.contains('show')&&u.paper.innerText,
      st:d.st,spoken:d.said,device:g.input.device,taps,speed:g.phys.speed,words:u.lastWords,
      skip:u.skip.classList.contains('show')&&u.skip.innerText,hidden:document.hidden,auto:!!g.auto};
  });
  assert.equal((await check()).scene,'title');
  // 在原來的選單位置點開，確定透明按鈕沒有搶走手勢。
  if(touch)await p.touchscreen.tap(347,35);else await tap();
  await p.waitForFunction(()=>__game.game.story.sc?.t>.83,null,{timeout:3200});
  let a=await check();
  assert(a.scene==='scene' && a.device===mode && a.skip.includes(touch?'點一下':'按 A'));await snap('start');
  const t0=Date.now()-a.t*1e3;
  if(watch) {
    for(const [s,phrase] of [[5.37,'石桌'],[11.28,'引擎'],[15.1,'沒見過'],[18.6,'到底'],[21.33,'單來就送']]) {
      await p.waitForFunction(s=>__game.game.story.sc?.t>=s,s,{timeout:7800});
      const now=await check();
      assert(now.words?.includes(phrase),JSON.stringify(now));await snap('word'+s);
    }
  }else if(touch)await p.touchscreen.tap(347,35);else await tap();
  await p.waitForFunction(()=>__game.game.state==='ride'&&__game.game.story.dl.said===1,null,{timeout:7700});
  const elapsed=(Date.now()-t0)/1e3;
  await p.waitForTimeout(417);
  a=await check(); console.log(mode,'第一張訂單',a,'經過',elapsed.toFixed(2),'秒');
  assert(a.st==='order'&&a.slip.includes('種子')&&a.slip.includes(touch?'右側':'RT')&&a.speed<.33);
  assert(!a.auto&&a.words.includes('送貨喔')&&!a.skip);
  if(watch)assert(elapsed>25.98&&elapsed<30);
  await snap('order');
  await hold(7,true);
  await p.waitForFunction(()=>__game.game.phys.speed>2,null,{timeout:4100});
  await hold(7,false); await p.waitForTimeout(248);a=await check();
  assert(!a.slip&&a.st==='ride'&&!a.words&&a.device===mode&&!a.auto);
  if(touch)assert(a.taps>=(watch?2:3));
  await snap('left');
  console.log(mode,'第一趟',a,'console',errs.length);
  if (touch) {
    // 準備可多載的第三張訂單。用真的觸控選貨，出發後在已經消失的按鈕上轉向。
    await p.evaluate(()=>{
      const S=__game.game.story;
      S.enter({v:1,n:2,lush:.75,log:[{rain:1.2},{rain:1.6}],opened:true,st:'order'});
    });
    const more=p.getByRole('button',{name:'多載一袋',exact:true});
    await more.tap();
    await p.waitForFunction(()=>__game.game.story.dl.more===1,null,{timeout:1750});
    await hold(7,true);
    await p.waitForFunction(()=>__game.game.phys.speed>2.3,null,{timeout:4100});
    await hold(7,false);
    const pos=await p.evaluate(()=>{
      const el=__game.game.ui.paper.querySelector('button'),r=el.getBoundingClientRect();
      return {x:r.left+r.width*.5,y:r.top+r.height*.5};
    });
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[pos]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:pos.x+58,y:pos.y}]});
    await p.waitForTimeout(212);
    const sample=await p.evaluate(()=>{
      const g=__game.game;
      return { turn:g.input.touch.steer,more:g.story.dl.more,active:g.input.touch.ids.size };
    });
    await hold(0,false);
    console.log('收起的訂單',pos,sample);
    assert(sample.turn>.8&&sample.more===1&&sample.active===1);
  }
  assert(!errs.length);
}finally{await b.close();}

