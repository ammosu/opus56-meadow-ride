// 用真正在桌邊等了六秒的存檔。從標題進入、再次重開、退線、等收據、翻簿。
import assert from 'node:assert/strict';
import { user,load } from './extras-job-controls.mjs';
const [tag='saved',devices='key,pad,touch',source='fixed-new/key',mode]=process.argv.slice(2);
const initial=load(source,'放好後等六秒');
const saved=JSON.parse(initial['ride.story']);
assert(saved.log[0].falls>0,'要有摔過車的這一趟才能測桌邊讀回');
for(const device of devices.split(','))await user(device,'out/extras/'+tag+'/saved-'+device,async({c,p,touch,start,read,main,snap,reload})=>{
  await reload(initial);
  const t=await snap('01-between');
  assert(t.main&&!t.read);
  await start();await c.tick(60);
  const a=await snap('02-leave');
  assert(a.st==='leave'&&a.falls===saved.log[0].falls);
  await c.pause();const state=JSON.parse((await main())['ride.story']);
  assert.equal(state.extra.falls,saved.log[0].falls);
  await reload();await start();await c.tick(60);
  assert.equal((await read()).t,a.t);
  await c.ride({brake:1});
  for(let i=0;i<65&&await p.evaluate(()=>__game.game.story.dl.st==='leave');i++)await c.tick(12);
  await c.ride();
  const paid=await snap('03-leave-line');assert(paid.st==='paid');
  await c.tick(1100);
  const next=await snap('04-next');assert(next.n===1&&next.st==='order');
  const page=JSON.parse((await main())['ride.book']).pages[0];
  assert.equal(page.count,1);assert.equal(page.last.falls,a.falls);
  assert.equal(page.last.t,a.t);assert.equal(page.last.q,a.q);
  assert.equal(page.last.trace.marks.length,saved.extra.trace.marks.length);
  await reload();
  if(touch)await c.hit('.ex-title');else await c.key('KeyL',2);
  const book=await snap('05-falls');
  assert(book.read&&book.open.includes(a.falls+' 次'));
  assert.equal(await p.locator('.ex-facts dd').last().innerText(),a.falls+' 次');
  console.log('核對桌邊讀回',saved.log[0].falls,page.last.falls,page.last.t,page.last.trace.marks.length);
  // 標題用 A、空白鍵、往上滑接著送，手還沒放開時不能先蓄力。另按一次才跳。
  const down=async()=>{
    if(touch){
      await c.send('touchStart',[{x:260,y:470,id:9}]);
      await c.send('touchMove',[{x:260,y:398,id:9}]);
    }else if(device==='pad')await c.button(0,1);
    else await p.keyboard.down('Space');
  };
  const up=()=>touch?c.send('touchEnd'):device==='pad'?c.button(0,0):p.keyboard.up('Space');
  const hops=()=>p.evaluate(()=>__game.game.stats?.hop||0);
  await reload(initial);await down();
  await p.evaluate(()=>{
    const g=__game.game;
    g.manual=false;
    try{g.update(1/60);}finally{g.manual=true;}
  });
  assert.equal((await read()).state,'ride');
  if(touch)await up();
  await c.tick(12);if(!touch)await up();
  await c.tick(12);
  const hold=await snap('06-from-title');
  const n=await hops();
  await c.ride({brake:1});await c.tick(72);
  const brake=await snap('07-back');await c.ride();
  const reverse=await p.evaluate(()=>!!__game.game.phys.back);
  console.log('CHECK',device,'按住接續跳了',n,'次，垂直位移',+(hold.y-a.y).toFixed(3),'，能退',reverse,'，退了',Math.hypot(hold.x-brake.x,hold.z-brake.z).toFixed(2));
  if(mode!=='inspect'){
    assert.equal(n,0,'接續遊戲不該跳車');
    assert(reverse&&Math.hypot(hold.x-brake.x,hold.z-brake.z)>.7,'接續後可以照提示立刻倒退');
  }
  await reload(initial);await start();await c.tick(80);
  const before=await hops();
  await down();await c.tick(12);await up();await c.tick(12);
  await snap('08-on-purpose');
  assert.equal(await hops(),before+1,'真的再按一次要能起跳');
});
