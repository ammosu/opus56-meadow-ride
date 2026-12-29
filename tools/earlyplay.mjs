// 真正的鍵盤、Chromium 觸控事件、模擬 Gamepad API。從石桌兩側測放貨與退線，含收貨中途重開。
import assert from 'node:assert/strict';
import { open } from './lib.mjs';
import { PAD, TIPS } from '../src/game/delivery.js';
import { home } from '../src/game/words.js';
const {b,p,errs}=await open('?manual=1&mode=story&keep=1&q=mid',1280,720,{page:{hasTouch:true}});
const tag=process.argv[2], chip=await p.context().newCDPSession(p);
const snap=async k=>{ if(tag) await p.screenshot({path:'shots/'+tag+'_'+k+'.jpg',animations:'disabled',type:'jpeg',quality:90}); };
const run=async t=>p.evaluate(t=>__game.step(t),t);
const state=()=>p.evaluate(()=>{
  const g=__game.game,S=g.story,d=S.dl;
  return { step:g.state,n:d.n,st:d.st,ready:S.fly?.ready,up:g.phys.upgrades,wait:d.wait,tip:d.res?.tip,clue:d.res?.clue,light:S.window.light.z,
    fov:g.camera.fov,trail:g.ui.hint.classList.contains('show')?g.ui.hint.textContent:'',order:g.ui.paper.innerText,show:g.ui.paper.classList.contains('show'),
    gifts:S.tips.gifts.map(o=>o.visible),pads:S.tips.pads.every(o=>o.visible),tires:S.tips.wheels.every(o=>o.visible),
    ties:Object.values(S.tips.ties).some(o=>o.visible),words:g.ui.lastWords,side:g.input.device };
});
async function pad(n,early,cam,angle) {
  await p.evaluate(({n,early,cam,angle,PAD})=>{
    const g=__game.game,S=g.story,d=S.dl,p=g.phys,j=g.jn;
    g.setMode('story',true);g.blend=null;g.simInput=null;g.auto=false;
    for(let i=0;i<n;i++){d.t=d.trip.par-64;d.settle();d.next();}
    S.stand();d.opened=true;d.go();d.dmg=early?0:.38;d.t=d.trip.par-56;
    g.hour=d.trip.hour+d.trip.span; p.reset(PAD.stop.x,PAD.stop.z,angle);
    j.i=j.T.length-4; j.st='pad';g.cam.mode=cam;g.cam.snap();
  },{n,early,cam,angle,PAD});
  await run(.83); assert.equal((await state()).st,'leave');
  await p.evaluate(({PAD,angle})=>{
    const g=__game.game;g.phys.reset(PAD.stop.x+Math.sin(angle)*12,PAD.stop.z-Math.cos(angle)*12,angle);
    g.cam.snap();
  },{PAD,angle});
  await run(.31);assert.equal((await state()).st,'paid');
}
const key=async (dev,down)=>{
  if(dev==='pad') await p.evaluate(down=>{
    Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>down==null?[]:[{axes:[0,0,0,0],buttons:Array.from({length:17},(_,i)=>({value:+(i===0&&down),pressed:i===0&&down}))}]});
  },down);
  else if(dev==='touch') await chip.send('Input.dispatchTouchEvent',{type:down?'touchStart':'touchEnd',touchPoints:down?[{x:159,y:463}]:[]});
  else await p.keyboard[down?'down':'up']('Space');
};
try {
  let deliveries=0, signals=0, resumed=0;
  for(const [n,cam,ang,device] of [[0,'chase',1.73,'keyboard'],[1,'first',.6,'pad'],[2,'orbit',-.75,'touch'],[3,'chase',-2.7,'keyboard']]){
    await p.setViewportSize(device==='touch'?{width:390,height:844}:{width:1280,height:720});
    await pad(n,true,cam,ang);
    if(device==='keyboard')await p.keyboard.press('KeyS');
    if(device==='pad'){await key(device,true);await run(.05);await key(device,false);}
    if(device==='touch'){await key(device,true);await run(.05);await key(device,false);}
    await run(2.9);
    let s=await state();assert.equal(s.up,Math.min(3,n));assert.equal(s.tip,TIPS[n]??null);
    assert(s.light>.99&&s.clue===n+1);assert(s.fov>42);assert(s.trail.includes('抬頭')&&s.trail.includes(({touch:'畫面',keyboard:'空白鍵',pad:'A'})[device]),s.trail);signals++;
    await snap('desk'+n);
    if(n===0) {
      await p.evaluate(()=>__game.game.story.save());
      await p.reload();await p.waitForFunction(()=>!!window.__game?.ready);
      await p.evaluate(()=>__game.game.begin());await run(.15);
      const a=await state();assert(a.st==='paid'&&a.clue===1&&a.up===0&&Math.abs(a.wait-s.wait-.15)<.02); resumed++;
    }
    await key(device,true);await run(1.65);
    s=await state();assert(s.fov<17.1&&s.light>.98,JSON.stringify(s));assert.equal(s.gifts.filter(Boolean).length,+(n<3));
    if(n<3) assert(s.gifts[n]);await snap('light'+n);
    await key(device,false);await run(1.65);
    s=await state();assert(s.fov>23);await snap('paid'+n);
    if(device==='pad') await key(device,null);
    await run(1.54);assert.equal((await state()).light,0);
    await run(2.7);s=await state();
    assert(s.show&&s.step==='scene'&&s.order.includes('早到'),s.order);
    assert(s.words.includes(home({early:true,n})[0][2]),s.words);
    if(n<3)assert(s.order.includes(TIPS[n]));else assert(!s.order.includes('小費'));
    await snap('paper'+n);
    await run(n===3?7.55:6.35);s=await state();assert.equal(s.n,n+1);assert.equal(s.up,Math.min(3,n+1));assert(s.pads);
    assert.equal(s.tires,n>=2);assert.equal(s.ties,n>=1);assert.equal(s.order.includes('請同一個人送'),n>=1);
    assert(!s.order.includes('天上人'));await snap('order'+n);
    console.log('通過',n+1,cam,device,'看窗',n+1,'零件數',s.up,'指名',n>=1);deliveries++;
  }
  // 同一頁送過再重玩，動作提示不該因上一趟看過而省略。在提示中換裝置。
  await pad(2,true,'chase',1.63);await run(2.06);
  assert((await state()).trail.includes('空白鍵'),'重玩時少了抬頭鍵');
  await key('touch',true);await run(.08);await key('touch',false);
  assert((await state()).trail.includes('按住畫面'),'交割中改用觸控');
  await key('pad',true);await run(.08);await key('pad',null);
  assert((await state()).trail.includes('按住 A'),'交割中改用手把');
  await p.keyboard.press('KeyS');await run(.08);
  assert((await state()).trail.includes('空白鍵'),'交割中改回鍵盤');
  await p.evaluate(()=>__game.game.setMode('roam'));await run(.14);
  assert(!(await state()).trail.includes('抬頭'),'切換騎法還在提示抬頭');
  console.log('同頁重玩 1 次，交割中換裝置 3 次，切換漫遊 1 次。');
  await pad(0,false,'chase',2.26);await run(1.88);await key('keyboard',true);await run(.90);await key('keyboard',false);
  const miss=await state();assert(miss.light===0&&miss.clue===0&&!miss.tip&&miss.fov>42&&miss.gifts.every(v=>!v));
  await run(2.66);const broken=await state();assert(!broken.order.includes('早到')&&broken.words.includes('沒保住七成'));
  await p.evaluate(()=>__game.game.setMode('roam'));await run(.14);
  const idle=await state();assert(!idle.up&&!idle.pads&&!idle.ties&&!idle.tires);
  assert(!errs.length && deliveries===4 && signals===4 && resumed);
  console.log('通過',deliveries,'次早到',signals,'次手動抬頭',resumed,'次交割中途重開，提前貨壞不送，漫遊歸零。console',errs.length);
} finally {await b.close();}
