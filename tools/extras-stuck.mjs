// node tools/extras-stuck.mjs stuck key,pad,touch send/send-key [inspect]
// 騎到髮夾彎岩壁前。為了在相同位置換裝置，前三段一律用鍵盤，抵達才換。
import assert from 'node:assert/strict';
import { user,load,unchanged } from './extras-job-controls.mjs';
import { controller,deliver } from './extras-input.mjs';
const [tag='stuck',devices='key',source='send/send-key',inspect]=process.argv.slice(2);
const data=load(source,'late');
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);

for(const device of devices.split(','))await user(device,'out/extras/'+tag+'/stuck-'+device,async({c,p,reload,main,snap,read,action,slot})=>{
  await reload(data);
  const original=await main();
  const k=device==='key'?c:await controller(p,'key');
  await k.key('KeyJ');await k.hit(p.locator('.ex-offer').nth(1));
  await k.hit('.ex-start');await k.tick(114);
  assert.equal((await read()).job,'glass');
  await k.ride({pedal:1});await c.tick(504);await k.ride();
  await k.pause();await k.hit('.ex-back');await k.tick(2);
  // 只踩直走其實能離開。照原來的修正方向騎，車輪會在岩壁前來回彈。
  const text={key:'R',pad:'B',touch:'選單'}[device];
  const samples=[];
  let a;
  const watch=async m=>{
    if(m.t<81)return;
    if(!a){
      a=await snap('01-rock');
      assert(a.i===160&&Math.hypot(a.x+213,a.z-1255.5)<1,'沒有騎到相同的岩壁');
      await k.ride();
    }
    const n=samples.length+1;
    if(m.t<a.t+n-.01)return;
    const s=[3,9,20].includes(n)?await snap('02-push-'+n):await read();
    samples.push(s);
    assert.equal(s.device,device);
    return n===20;
  };
  // 整段都用相同的轉向決策，81 秒之後分別經鍵盤、手把、觸控操作。
  const rider=Object.create(k);
  // 目前跟線會直接繞過岩壁。第 71.57 秒鬆開方向 0.3 秒，
  // 第 78.47 秒再按左 0.1 秒，讓前輪進入路點 160 原本的石縫。
  let command=0;
  rider.ride=m=>{
    command++;
    if(command>=632&&command<635)return k.ride({...m,steer:0});
    if(command===701)return k.ride({...m,steer:-1});
    return (a?c:k).ride(m);
  };
  await deliver(p,rider,{max:115,watch});
  const end=samples.at(-1);
  const hints=samples.map((m,i)=>m.alert.includes(text)?i+1:0).filter(Boolean);
  console.log('CHECK',device,'位移',distance(end,a),'秒數',end.t-a.t,'提示出現時刻',hints.join(','));
  assert(distance(end,a)<1.5&&end.v<1.5);
  if(!inspect)assert(samples.slice(-6).every(m=>m.alert.includes(text)),'持續踩不出去時沒有提示');
  await c.pause();const start=(await read()).t;await c.tick(420);
  const waited=await snap('03-menu');
  assert.equal(waited.t,start);
  await action('.ex-start');await c.tick(90);
  const once=await snap('04-wait');
  if(!inspect)assert(!once.alert.includes(text),'放開後應該收起');
  if(device==='touch'){
    await c.pause();await action('.ex-back');
  }else{
    await c.key('KeyR',1);await c.key('KeyR',1);
  }
  const freed=await snap('06-road');
  assert(freed.q===once.q&&freed.t>=once.t&&freed.t-once.t<.3,'回草徑不洗掉受損或時間');
  await c.ride({pedal:1});await c.tick(124);await c.ride();
  const next=await snap('07-move');
  assert(distance(next,freed)>3&&!next.alert.includes('卡住'));
  await c.pause();
  const saved=await slot(1);
  assert(saved.run.dmg>=1-once.q-1e-8&&saved.run.t>=next.t);
  unchanged(await main(),original);
  console.log('CHECK',device,'回到草徑移動',distance(freed,once),'重起步',distance(next,freed));
});
