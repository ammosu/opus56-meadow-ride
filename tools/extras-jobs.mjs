// 先有 extras-tour 的整章存檔，再 node tools/extras-jobs.mjs jobs key,pad,touch play/key。
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { user,load,order,unchanged,samePose } from './extras-job-controls.mjs';
const [tag='jobs',devices='key,pad,touch',source='play/key',mode]=process.argv.slice(2);
assert(/^[\w-]+$/.test(tag));
const full=load(source);
// 先選好載重再出發。同一格向右或向左打方向，應該只改騎法。
async function weight({device,c,snap,main,slot,offer,go,add,reload}) {
  const wrong=[];
  for(const more of [0,1]){
    await reload(full);
    const original=await main();
    await offer();await go(2);
    if(more)await add();
    await c.tick(14);
    const card=await snap('load-'+more+'-before');
    assert.equal(card.load,more?72:48);
    assert.equal(card.pick,more);
    await c.ride({pedal:1,steer:more?-.7:.7});await c.tick(8);
    const on=await snap('load-'+more+'-moving');
    assert(on.st==='ride'&&on.t>0);
    await c.ride();await c.pause();
    const saved=(await slot(2)).run;
    unchanged(await main(),original);
    await reload();await offer();await go(2);await c.tick(4);
    const back=await snap('load-'+more+'-reload');
    console.log('載重',device,card.load,'→',on.load,'→',back.load,'加袋',saved.more);
    if(saved.more!==more||on.load!==card.load||back.load!==card.load)wrong.push(more);
    assert(back.st==='ride'&&back.t>on.t);
  }
  if(mode!=='weigh-before')assert.deepEqual(wrong,[]);
}
const show=async({device,touch,c,p,dir,snap,read,data,main,slot,offer,choose,action,go,close,start,add,reload})=>{
  await reload(full);
  const before=await main();
  await snap('01-title');
  if(touch)await c.hit('.ex-title');else await c.key('KeyL',2);
  await snap('02-main');
  if(touch)await c.hit('.ex-switch');else await c.key('KeyJ',2);
  for(let n=0;n<4;n++) {
    await choose(n);
    const s=await snap('03-menu-'+n);
    assert(s.main&&s.entry===order[n]&&!s.menu&&s.read);
    assert.equal(await p.locator('.ex-pin').count(),n===3?3:0);
  }
  if(touch)for(const [width,height] of [[320,568],[568,320],[844,390],[390,844]]) {
    await p.setViewportSize({width,height});await c.tick(3,true);await snap('04-size-'+width);
  }
  await go(2);
  const startSoil=await snap('05-earth');
  assert(startSoil.load===48&&startSoil.st==='order'&&startSoil.up===0&&startSoil.route==='D');
  assert(startSoil.sheet.includes('46 公斤')&&!startSoil.sheet.includes('早到'));
  await add();await snap('06-add');
  await c.ride({pedal:1});await c.tick(180);await c.ride();
  const going=await snap('07-full');
  assert(going.st==='ride'&&going.t>=2.95&&going.v>1&&going.meter.includes('公斤'));
  await c.pause();const stop=await snap('08-pause');
  assert(stop.read&&stop.menu&&stop.open.includes('繼續騎')&&stop.open.includes('回標題'));
  await c.tick(400);assert.equal((await read()).t,stop.t);
  if(touch)await action('.ex-start');else await close();
  assert(!(await read()).menu);
  await c.tick(42);await c.pause();
  const paused=await snap('09-paused');
  assert(paused.t>stop.t&&paused.rings===0);
  await action('.ex-reset');
  const confirm=await snap('10-confirm');
  assert(confirm.open.includes('再按一次')&&confirm.t===paused.t);
  await action('.ex-close');
  const left=await snap('11-title');
  assert(left.main&&left.state==='title'&&!left.menu&&!left.read);
  unchanged(await main(),before,'標題送貨挑戰不能改寫主線');
  const earth=await slot(2);
  assert.equal(earth.run.t,paused.t);assert(earth.run.more===1&&earth.run.trace.path.length>2);
  await reload();
  await offer();
  assert.equal((await read()).entry,'泥土');
  await snap('12-pending');
  await go(2);
  const resumed=await snap('13-resume');
  const ds=Math.hypot(resumed.x-paused.x,resumed.z-paused.z);
  assert(resumed.t>=paused.t&&resumed.t-paused.t<.15&&resumed.load===72&&resumed.q===paused.q);
  assert(ds<1.3,'讀回位置差 '+ds);
  console.log(device,'重開位移',ds.toFixed(3),'公尺，時間差',(resumed.t-paused.t).toFixed(3),'秒');
  await c.ride({pedal:1});await c.tick(56);await c.ride();await c.pause();
  await choose(3);await snap('14-swap');await go(3);
  const parkedEarth=await slot(2);
  assert(parkedEarth.run.t>resumed.t);
  const bell=await snap('15-bell');
  assert(bell.rings===0&&bell.route==='W'&&bell.load===1&&bell.st==='order');
  await c.ride({pedal:1});await c.tick(186);await c.ride();await c.pause();
  const bellStop=await snap('16-pair');
  assert((await slot(3)).run.t===bellStop.t);
  assert.deepEqual(await slot(2),parkedEarth);
  writeFileSync(dir+'/pair.json',JSON.stringify(await data()));
  await reload();await offer();
  const recent=await snap('16-reopen');
  if(mode!=='inspect')assert.equal(recent.entry,'車鈴','兩張未完成時先翻到最近那張');
  await go(3);
  const back=await snap('17-bell-resume');
  assert(Math.abs(back.t-bellStop.t)<.15&&back.rings===0);
  await c.pause();
  await action('.ex-reset');await action('.ex-reset');
  const restart=await snap('18-reset');
  assert(restart.st==='order'&&restart.t===0&&restart.rings===0&&restart.up===0);
  await c.pause();await action('.ex-close');
  assert.deepEqual(await slot(2),parkedEarth);
  unchanged(await main(),before,'重試不能改寫主線');
  // 有速度、正在第一趟，按暫停再換單。回來時每個物理量、輸入提示和三種存檔都要跟離開前相同。
  await start();await c.skip();await c.tick(69);
  await c.ride({pedal:1});await c.tick(226);await c.ride();await c.pause();
  const old=await snap('19-main-hold'),original=await main();
  assert(old.main&&old.v>4&&old.st==='ride'&&old.menu);
  await offer(true);await go(0);
  const different=await snap('20-side');
  assert(!different.main&&different.path===0&&different.route==='E'&&different.st==='order');
  await c.ride({pedal:1});await c.tick(225);await c.ride();await c.pause();
  await snap('21-side-hold');unchanged(await main(),original);
  await action('.ex-close');
  const now=await snap('22-main-back');
  samePose(now,old);
  for(const k of ['main','state','menu','st','n','t','i','j','q','x','y','z','v','vx','vz','yaw','up',
    'stage','clock','hour','route','cam','path','lines','alert','ct','load'])assert.equal(now[k],old[k],k+' 沒還原');
  unchanged(await main(),original,'送貨挑戰時完整保留原本的主線和車痕');
  await c.resume();
  await c.ride({brake:1});await c.tick(22);await c.ride();
  const move=await snap('23-continue');
  assert(move.t>old.t&&move.v<old.v&&move.route==='A');
  // 第五趟接單還不能開放送貨挑戰。
  await reload(load(source,'接單5'));
  if(touch)await c.hit('.ex-title');else await c.key('KeyL',2);
  const pre=await snap('24-locked');
  assert(pre.read&&!pre.open.includes('送貨挑戰')&&!pre.open.includes('空箱'));
  assert.equal(await p.locator('.ex-switch').count(),0);
};
for(const device of devices.split(','))await user(device,'out/extras/'+tag+'/jobs-'+device,async env=>{
  await weight(env);
  if(!mode?.startsWith('weigh'))await show(env);
});
