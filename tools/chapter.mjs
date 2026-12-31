// 在同一個無頭瀏覽器穿過標題、開場和存檔邊界。城裡按一次重新整理，另含交貨與升降途中。
import assert from 'node:assert/strict';
import { open } from './lib.mjs';
import { ASIDE_AT,ASIDE_BACK,ASIDE_END } from '../src/game/words.js';
const { b,p,errs } = await open('?manual=1&mode=story&keep=1&q=mid',1136,640);
const ready=async () => p.waitForFunction(() => !!window.__game?.ready);
const begin=async () => p.evaluate(()=>__game.game.begin());
const state=async () => p.evaluate(()=>{
  const g=__game.game,d=g.story.dl, c=g.W3.city, r=g.jn.city;
  const caption=[g.ui.who.textContent,g.ui.from.textContent,g.ui.words.textContent,g.ui.caption.classList.contains('show')];
  return { n:d.n, st:d.st, step:g.state, scene:g.story.sc?.kind, text:g.ui.lastWords || '', caption, zone:g.W3.zone, pos:[g.phys.x,g.phys.y,g.phys.z], s:c.s, lift:r.lift, meet:r.meet, received:r.received, load:g.phys.load?.m, said:d.said };
});
const run=async n=>p.evaluate(n=>__game.step(n),n);
try {
  await begin(); await run(6); const a=await state();
  assert.equal(a.scene,'opening');
  assert.deepEqual(a.caption,['老闆','順風行掌櫃','老規矩。到了山下，貨往石桌上一擱……',true]);
  // 岔出去看巨像和石桌多 12.6 秒，見 words.js 的 ASIDE_*。
  await run(20.72+ASIDE_AT-ASIDE_BACK+ASIDE_END);const o=await state();assert(o.st==='order'&&o.said===1);
  assert.deepEqual(o.caption,['阿桂嬸','隔壁種菜的','今天送什麼？',true]);
  await p.reload();await ready();await begin();await run(.68);
  const r=await state();console.log('完整開場 38.6 秒 → 訂單 → 重開讀到第',r.said,'句',r.text);assert.equal(r.said,2);assert.notEqual(r.text,o.text);
  assert.deepEqual(r.caption,['主角','','種子。妳要種喔？',true]);
  await p.keyboard.down('w');await run(.0333);await p.keyboard.up('w');assert.equal((await state()).st,'ride');
  let kept=0;
  for(const view of ['cWellHigh','cWellLow','cGarden','cMeet','cExit','cLift']){
    await p.evaluate(n=>{__game.view(n);__game.game.story.save();},view);
    const before=await state();
    if(!kept){await p.reload();await ready();await begin();}
    else await p.evaluate(()=>{const g=__game.game,S=g.story; g.jn.pad=true; g.state='ride'; S.enter(S.peek());});
    const initial=await state();
    const restored=Math.hypot(...before.pos.map((v,i)=>v-initial.pos[i]));
    assert(restored<.06,'重開位置偏離 '+view+' '+restored);
    await run(.05);const after=await state();
    const dist=Math.hypot(...before.pos.map((v,i)=>v-after.pos[i]));
    console.log(view,'接續',after.s.toFixed(2),'m，原地誤差',restored.toFixed(3),'m，0.05 秒後位移',dist.toFixed(3),'m，貨',after.load??0,'kg');
    assert(after.zone==='city'&&after.n===4&&after.received===before.received);
    assert.equal(after.load,before.load);assert(Math.abs(after.s-before.s)<.05&&dist<(before.lift?.5:.08));
    assert(Math.abs(after.lift-before.lift)<.09&&Math.abs(after.meet-before.meet)<.09);
    kept++;
  }
  assert.equal(kept,6);
  // 正式存到南口之後，騎到崖邊。回望中間重新整理仍能看到章末。
  await p.evaluate(()=>{
    const g=__game.game,j=g.jn,L=g.W3.isle, [x,z]=L.at(-3);
    j.resume({...j.save(),st:'isle',q:[x,z,1.42],visited:true});
    g.simInput=null;g.state='ride';g.cam.snap();
  });
  await run(14);await p.evaluate(()=>__game.game.story.save());
  const pos=await state();assert.equal(pos.step,'look');
  await p.reload();await ready();await begin();await run(.6);
  const cliff=await state();
  assert.equal(cliff.step,'look');assert(cliff.received&&!cliff.load);
  await run(31.6);
  const atEnd=await p.evaluate(()=>({card:__game.game.ui.ln.textContent,pawl:__game.game.look.pawl,save:localStorage.getItem('ride.story')}));
  assert(atEnd.card==='第一章　順風行　完'&&atEnd.pawl&&!atEnd.save);
  await run(4);assert.equal((await state()).step,'title');
  console.log('崖頂回望 14 秒重開，交貨已完成，字卡、尾聲、回標題、清除本章存檔皆通過');
  assert(!errs.length);console.log('通過，重載 3 次，城內接續',kept,'次，console 錯誤',errs.length);
} finally {await b.close();}
