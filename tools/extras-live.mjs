// node tools/extras-live.mjs live key,pad,touch play/key [inspect]
// 正常 requestAnimationFrame 和真實時間。不用逐格推進，不直接叫遊戲的暫停、回草徑或拍照方法。
import assert from 'node:assert/strict';
import {user,load,unchanged} from './extras-job-controls.mjs';
const [tag='live',devices='key,pad,touch',source='play/key',mode]=process.argv.slice(2);
const full=load(source);

async function play({c,p,device,touch,pad,snap,read,main,slot,reload}){
  await reload(full);
  const original=await main();
  const session=await p.context().newCDPSession(p);
  await session.send('Emulation.setFocusEmulationEnabled',{enabled:false});
  const {windowId}=await session.send('Browser.getWindowForTarget');
  const change=windowState=>session.send('Browser.setWindowBounds',{windowId,bounds:{windowState}});
  const wait=fn=>p.waitForFunction(fn);
  const tick=()=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  const press=async(code,n)=>{
    if(pad){
      await c.button(n,1);
      await p.waitForFunction(i=>__game.game.input.padPrev[i],n);
      await c.button(n,0);
      await p.waitForFunction(i=>!__game.game.input.padPrev[i],n);
    }else await p.keyboard.press(code);
    await tick();
  };
  const hit=async selector=>{
    if(touch){await p.locator(selector).tap();return tick();}
    for(let i=0;i<15&&!await p.locator(selector+':focus').count();i++)await press('ArrowUp',12);
    assert(await p.locator(selector+':focus').count(),'無法選到 '+selector);
    return press('Enter',0);
  };
  const pause=async()=>{
    if(touch)await p.locator('.mbtn').tap();else await press('Escape',9);
    await p.locator('.ex-start').waitFor();
  };
  await p.evaluate(()=>{
    __game.game.manual=false;document.body.classList.remove('still');
    window.natural=[];
    for(const name of ['blur','focus'])addEventListener(name,e=>{if(e.isTrusted)natural.push(name);},true);
  });
  await tick();
  await snap('01-title');
  if(touch)await p.locator('.ex-jobs').tap();
  else{
    if(pad)await press('KeyL',2);
    await press('KeyJ',2);
  }
  await p.locator('.ex-start').waitFor();
  const pick=await snap('02-direct');
  assert(pick.main&&pick.state==='title'&&pick.entry==='種子');
  if(!touch)await press('ArrowDown',13);
  await hit('.ex-start');
  await wait(()=>__game.game.story.dl.st==='order'&&__game.game.state==='ride');
  await c.ride({pedal:1});
  await wait(()=>__game.game.story.dl.t>1.65);
  const moving=await snap('03-moving');
  assert(moving.job==='seed'&&moving.v>3&&moving.meter);
  if(pad){
    await p.evaluate(()=>{testPad.connected=false;});
    await wait(()=>__game.game.ui.menuOn);
  }else{
    if(device==='key')await press('KeyH');
    await change('minimized');
    await p.waitForFunction(()=>__game.game.ui.menuOn,null,{polling:50});
    await c.ride();
    await change('normal');await p.bringToFront();
    await wait(()=>natural.includes('blur')&&natural.includes('focus'));
  }
  const stop=await snap('04-pause');
  assert(stop.read&&stop.menu&&!stop.meter&&stop.open.includes(pad?'手把已斷線':'已暫停'));
  const saved=(await slot(0)).run;
  assert.equal(saved.t,stop.t);
  if(pad){
    await p.evaluate(()=>{testPad.connected=true;});
    await wait(()=>document.querySelector('.ex-pause').textContent.includes('先放開'));
  }
  // 實際經過半秒也不能讓時間、車、貨或存檔往前跑。
  await p.waitForTimeout(550);
  const held=await snap('05-hold');
  for(const k of ['x','y','z','t','q','clock','i','v'])assert.equal(held[k],stop[k],k);
  if(pad){
    await c.ride();await tick();
    await c.ride({brake:1,steer:.25});
  }
  await tick();
  await hit('.ex-start');
  await wait(()=>!__game.game.ui.menuOn);
  if(pad){
    const active=await p.evaluate(()=>{
      const g=__game.game;
      return {...g.input.out,hops:g.stats.hop||0};
    });
    console.log('CHECK 試送按 A 時 LT、轉向、跳躍',active.brake,active.steer,active.hops);
    await snap('05-turn');
    await c.ride();
    if(mode!=='inspect')assert(active.brake===1&&active.steer>.2&&!active.hops,'試送正常繼續要能同時煞車轉向');
  }
  if(device==='key'){
    assert(await p.evaluate(()=>__game.game.hideUI));await press('KeyH');
  }
  await wait(()=>__game.game.story.dl.t>3);
  const ride=await snap('06-resume');
  assert(ride.t>stop.t&&ride.meter&&!ride.read);
  await pause();
  if(device==='key'){
    // 空白鍵可選送貨簿上的「繼續騎」。模擬鍵盤長按的連續 keydown，只有第一次是新的。
    const hops=()=>p.evaluate(()=>{const g=__game.game;return [g.stats.hop||0,!!g.input.out.hop];});
    await p.evaluate(()=>{
      window.heldSpace=0;
      addEventListener('keydown',e=>{if(e.isTrusted&&e.code==='Space'&&e.repeat)heldSpace++;},true);
    });
    assert(await p.locator('.ex-start:focus').count());
    const a=await hops();
    await p.keyboard.down('Space');await wait(()=>!__game.game.ui.menuOn);
    await p.waitForTimeout(390);
    for(let n=0;n<8;n++){await p.keyboard.down('Space');await tick();}
    const b=await hops();
    await snap('06-space-held');
    await p.keyboard.up('Space');await tick();await p.waitForTimeout(160);
    const d=await hops(),repeats=await p.evaluate(()=>heldSpace);
    await snap('06-space-up');
    console.log('CHECK 空白鍵確認後長按',repeats,a,b,d);
    assert.equal(repeats,8);
    if(mode!=='inspect')assert(!b[1]&&d[0]===a[0],'選繼續騎的空白鍵不能變成跳躍');
    await p.waitForTimeout(620);
    await p.keyboard.down('Space');await tick();await p.waitForTimeout(120);
    const fresh=await hops();
    await p.keyboard.up('Space');await tick();await p.waitForTimeout(160);
    const end=await hops();
    await snap('06-jump');
    console.log('CHECK 鬆開後再按一次',fresh,end);
    assert(fresh[1]&&end[0]>d[0],'重新按下才起跳');
    await pause();
  }
  if(mode==='inspect'){
    const paused=await snap('07-tools');
    console.log(device,'有回到草徑',paused.open.includes('回到草徑'),'能拍照',paused.open.includes('拍照'));
    await hit('.ex-start');
    if(touch)await p.keyboard.press('KeyP');
    else await press('KeyP',8);
  }else{
    await hit('.ex-back');
    const back=await snap('07-back');
    assert(!back.menu&&!back.read&&back.job==='seed'&&back.v<2);
    await pause();await hit('.ex-photo');
  }
  await wait(()=>__game.game.state==='photo');
  const photo=await snap('08-photo');
  assert(!photo.read&&!photo.meter);
  if(touch)await p.getByRole('button',{name:'離開',exact:true}).tap();
  else await press('KeyP',8);
  await wait(()=>__game.game.state==='ride'&&!document.querySelector('.ex-meter').hidden);
  await pause();await hit('.ex-close');
  await wait(()=>__game.game.state==='title');
  const back=await snap('09-home');
  assert(back.main&&!back.menu&&!back.read&&!back.meter);
  unchanged(await main(),original);
  await reload();
  const run=(await slot(0)).run;
  assert(run.t>=ride.t&&run.st==='ride');
  console.log('CHECK',device,'實時中斷與繼續',stop.t.toFixed(2),run.t.toFixed(2));
}
for(const device of devices.split(','))await user(device,'out/extras/'+tag+'/live-'+device,play);
