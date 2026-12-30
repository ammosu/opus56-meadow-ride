// node tools/extras-storage.mjs storage key,touch play/key
// 只模擬瀏覽器拒絕寫入。接單、騎、煞車、開選單、續單與翻收據仍靠真實事件。
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { user,load,unchanged } from './extras-job-controls.mjs';
import { deliver } from './extras-input.mjs';
const [tag='storage',devices='key,touch',source='play/key',scenario,inspection]=process.argv.slice(2);
const full=load(source);

async function play({p,c,read,snap,main,slot,action,offer,go,start,reload,close,touch}){
  const deny=keys=>p.evaluate(keys=>{
    if(!window.ordinaryWrite)window.ordinaryWrite=Storage.prototype.setItem;
    Storage.prototype.setItem=function(k,v){
      if(this===localStorage&&(keys.includes(k)||keys.includes('extra')&&k==='ride.story'&&JSON.parse(v).extra))
        throw new DOMException('測試額度不足','QuotaExceededError');
      return ordinaryWrite.call(this,k,v);
    };
  },keys);
  const book=async()=>{
    if(touch)await c.hit('.ex-entry');else await c.key('KeyL',2);
  };
  await reload(full);
  const prior=await main();
  await deny(['ride.job.seed']);
  await offer();await go(0);
  await c.ride({pedal:1});await c.tick(194);await c.ride();await c.pause();
  const warning=await snap('01-side-full');
  assert(warning.open.includes('儲存失敗')&&warning.t>3&&!(await slot(0)));
  await deny([]);
  await action('.ex-start');await c.tick(35);await c.pause();
  const ok=await snap('02-side-ok');
  assert(!ok.open.includes('儲存失敗')&&(await slot(0)).run.t===ok.t);
  await action('.ex-close');unchanged(await main(),prior);
  await reload();await offer();await go(0);
  const after=await snap('03-side-reload');
  assert(Math.abs(after.t-ok.t)<.15&&after.job==='seed');
  await c.pause();await action('.ex-close');
  // 進度照常存。新的蓋章與路線都寫不下時，還能接上原本那趟。
  await reload({...load(source,'放好後等六秒'),'ride.book':full['ride.book']});
  await deny(['ride.book','extra']);await start();await c.tick(22);await c.pause();
  const old=JSON.parse((await main())['ride.story']);
  assert(old.st==='leave'&&!old.extra&&old.t>10);
  await reload();await deny(['ride.book','extra']);await start();await c.tick(20);
  const held=await snap('04-fallback');
  assert(held.st==='leave'&&held.alert.includes('白石線外')&&held.t===old.t);
  await c.ride({brake:1});
  for(let n=0;n<50&&(await read()).st==='leave';n++)await c.tick(12);
  await c.ride();
  const paid=await p.evaluate(()=>{
    const d=__game.game.story.dl;
    return {st:d.st,early:d.res.early,wait:d.wait};
  });
  assert.equal(paid.st,'paid');
  await c.tick(940);
  if(paid.early){
    // 早到交貨要等 8.2 秒才進入 8.4 秒的雨夜，先核對第 940 格的收據進度。
    const scene=await p.evaluate(()=>[__game.game.story.sc?.kind,__game.game.story.sc?.t]);
    assert.equal(scene[0],'rain');
    assert(Math.abs(scene[1]-(paid.wait+940/60-8.2))<.035);
    await c.tick(Math.ceil((8.4-scene[1])*60)+1);
  }
  assert.equal((await read()).n,1);
  await c.pause();await book();
  const bill=await snap('05-book-full');
  assert(bill.open.includes('儲存失敗'));
  await close();await deny([]);await c.resume();await c.tick(110);await c.pause();
  const next=JSON.parse((await main())['ride.story']);
  assert.equal(next.n,1);
  await book();const restored=await snap('06-space-again');
  assert(!restored.open.includes('儲存失敗'),'可寫入時應補上未存的收據');
  assert.equal(JSON.parse((await main())['ride.book']).pages[0].count,2);
  await close();await reload();await start();await c.tick(80);
  const fresh=await snap('07-story-reload');
  assert(fresh.st==='order'&&fresh.n===1);
  // 一張壞檔只使自己失效，仍能打開簿子和其他試送單。
  await reload({...full,'ride.job.earth':'{','ride.job.bell':JSON.stringify({v:1,good:'bell',run:{v:1,st:'city',n:7}})});
  await offer();await go(3);const current=await snap('08-bad-slot');
  assert(current.job==='bell'&&current.st==='order'&&!current.rings&&!current.t);
  await c.pause();await action('.ex-close');
  unchanged(await main(),prior);
}

// 用原存檔玩完第五趟，只縮小可用空間。上一個檢查是完全拒寫，這裡計算同源資料的總字元數。
async function quota({p,dir,device,c,main,slot,snap,reload,action,offer,go,start,touch}) {
  const inspect=inspection==='inspect';
  async function limit(chars) {
    await p.evaluate(chars=>{
      window.limitChars=chars;
      if(window.capacity)return;
      window.capacity=[];
      const put=Storage.prototype.setItem;
      Storage.prototype.setItem=function(k,v){
        if(this===localStorage&&k.startsWith('ride.')){
          const size=Object.entries(this).reduce((a,[n,s])=>a+(n===k||!n.startsWith('ride.')?0:n.length+s.length),k.length+v.length);
          const excess=size>window.limitChars;
          capacity.push([k,size,excess,!!this['ride.story']]);
          if(excess)throw new DOMException('測試額度不足','QuotaExceededError');
        }
        return put.call(this,k,v);
      };
    },chars);
  }
  const check=async name=>{
    const list=await p.evaluate(()=>capacity);
    const missed=list.filter(a=>a[2]);
    writeFileSync(dir+'/'+name+'.json',JSON.stringify(list));
    console.log('CHECK',device,name,'拒寫',missed.length,'最大',Math.max(...list.map(a=>a[1])),
      '簿子最後三次',JSON.stringify(list.filter(a=>a[0]==='ride.book').slice(-3)));
    assert(missed.length);
    return missed;
  };
  await reload(load(source,'接單5'));
  const old=JSON.parse((await main())['ride.book']);
  assert(!old.completed&&!old.pages[4]);
  await limit(50500);
  await start();await c.tick(46);
  await snap('09-start');
  await deliver(p,c,{stopAt:'card',max:1400});
  await snap('10-card');await c.tick(350);
  const title=await snap('11-home');
  assert(title.state==='title');
  const data=await main();
  const written=JSON.parse(data['ride.book']);
  const missed=await check('book-capacity');
  assert(missed.some(a=>a[0]==='ride.book'));
  console.log('CHECK',device,'章末能存下通關和收貨窗',written.completed,written.pages[4]?.count);
  if(!inspect)assert(written.completed&&written.pages[4]?.count===1&&!data['ride.story']);
  await reload();
  const open=await snap('12-after');
  const jobs=await p.locator('.ex-jobs:visible').count();
  console.log('CHECK',device,'重開還能試送',jobs);
  if(!inspect)assert(open.state==='title'&&jobs===1);

  // 中途試送不能寫入。先回到標題，等有空間才再次打開簿子，沒有新一格騎乘。
  await reload(full);
  const original=await main();
  await limit(1);await offer();await go(2);
  await c.ride({pedal:1});await c.tick(173);await c.ride();await c.pause();
  const blocked=await snap('13-full');
  assert(blocked.open.includes('儲存失敗')&&!await slot(2));
  await action('.ex-close');
  await limit(1000000);await offer();
  const again=await snap('14-room');
  const saved=await slot(2);
  console.log('CHECK',device,'重翻簿子後續單寫入',saved?.run.t,blocked.t);
  if(!inspect)assert(!again.open.includes('儲存失敗')&&saved?.run.t===blocked.t);
  await check('job-capacity');unchanged(await main(),original);
  await reload();await offer();
  const recovered=await snap('15-recovered');
  if(!inspect)assert(recovered.entry==='泥土'&&recovered.open.includes('接著送'));
  if(!inspect){
    await go(2);const back=await snap('16-back');
    assert(back.t>=blocked.t&&back.t-blocked.t<.15&&back.load===blocked.load);
  }
}
for(const device of devices.split(','))await user(device,'out/extras/'+tag+'/storage-'+device,scenario==='quota'?quota:play);
