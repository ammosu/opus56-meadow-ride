// node tools/extras-switch.mjs switch key,pad,touch play/key desk,city,rain [前一輪/key]
// 同一個人的通關簿和下一輪的主線同時存在。前一輪、下一輪都取自實騎存檔。
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { user,load,samePose,unchanged } from './extras-job-controls.mjs';
import { deliver } from './extras-input.mjs';
const [tag='switch',devices='key',source='play/key',cases='desk,city',previous=source]=process.argv.slice(2);
const book=load(previous)['ride.book'];
const fields=['main','state','menu','st','n','t','i','j','q','x','y','z','v','vx','vz','yaw','up','falls','crash',
  'stage','clock','hour','route','cam','path','lines','alert','ct','load','zone','weather','voice','sheet','world'];

async function play({device,c,p,snap,read,data,main,offer,go,action,reload,start,dir,slot}){
  const diffs=[];
  // 城內是否顯示橋面由 draw 的 city.update 決定。兩邊都先畫一格，物理和時鐘不前進。
  // 先前逐格快轉只每三十格繪製一次，讀到的可能是上一個房間的可見狀態。
  async function drawn(name){
    const before=await read();
    await c.tick(0,true);
    const first=await snap(name), stable=await read();
    assert.equal(first.clock,before.clock);
    assert.deepEqual(first.world,stable.world,'第一次繪製與畫面穩定後的場景應一致');
    console.log('DRAW',device,name,'橋面',before.world[0],first.world[0],stable.world[0]);
    return first;
  }
  async function begin(file) {
    await reload({...load(source,file),'ride.book':book});
    await start();
    await c.tick(43);
    assert((await read()).main);
  }
  async function detour(id,n) {
    await c.ride();await c.pause();
    const a=await drawn(id+'-a'),keep=await main();
    assert(a.menu&&a.main);
    await offer(true);await go(n);
    await c.ride({pedal:1});await c.tick(190);await c.ride();await c.pause();
    const side=await snap(id+'-b');
    assert(!side.main&&side.t>2.5&&side.read&&side.menu);
    await action('.ex-close');
    const b=await drawn(id+'-c');
    const changed=fields.filter(k=>JSON.stringify(a[k])!==JSON.stringify(b[k]));
    if(changed.length)diffs.push([id,changed]);
    console.log('CHECK',device,id,'切換後差異',changed.join('、')||'無');
    samePose(b,a);unchanged(await main(),keep);
    await c.resume();
  }
  // 完整雨天主線做兩次。對照組只按暫停，另一組在同一格暫停後先送完一整張試送。
  async function rain(side) {
    const id=side?'rain-side':'rain-main';
    await reload({...load(source,'接單3'),'ride.book':book});
    await c.start();await c.tick(43);
    assert.equal((await read()).load,48);
    const opts={style:'careful',compare:true};
    const first=await deliver(p,c,{...opts,limit:135});
    await c.pause();
    const a=await drawn(id+'-pause'), before=await main();
    assert(a.menu&&a.main&&a.n===2&&a.weather[4]>.1,'在雨中暫停');
    const line=async()=>{
      await c.tick(65);await c.ride({brake:1});
      for(let i=0;i<65&&(await read()).st==='leave';i++)await c.tick(12);
      await c.ride();
      assert.equal((await read()).st,'paid');
    };
    if(side){
      await offer(true);await go(1);
      const glass=await deliver(p,c,{style:{S:[2.2,1.8,8,3.6,2.5]},captures:[40,200]});
      await line();await c.tick(260);
      const r=await snap(id+'-glass');
      assert(r.read&&r.done&&r.job==='glass'&&r.weather[4]===0);
      assert.equal((await slot(1)).last.t,glass.seconds);
      await action('.ex-close');
    }
    const b=await drawn(id+'-return');
    samePose(b,a);unchanged(await main(),before);
    for(const k of fields)assert.deepEqual(b[k],a[k],'雨中切換後的 '+k);
    await c.resume();
    const end=await deliver(p,c,opts);
    await snap(id+'-table');await line();await c.tick(1100);
    const next=await snap(id+'-next');
    assert(next.n===3&&next.st==='order'&&next.main);
    const stored=await main();
    const {last:r,count}=JSON.parse(stored['ride.book']).pages[2];
    assert.equal(r.t,end.seconds);assert.equal(r.q,end.q);
    const result={start:first.signature,after:end.signature,measures:first.measures+end.measures,
      time:r.t,falls:r.falls,q:r.q,rain:r.rain,tip:r.tip,tracks:stored['ride.paths'],trace:r.trace,count};
    writeFileSync(dir+'/'+id+'.json',JSON.stringify(result));
    console.log('CHECK',device,id,'雨量',a.weather[4],r.rain,'完好',r.q,'秒數',r.t,'樣本',result.measures);
    return result;
  }
  if(cases.includes('desk')){
    await begin('放好後等六秒');
    const d=await read();
    assert(d.st==='leave'&&d.alert.includes('白石線'));
    await detour('01-drop',1);
    await c.tick(42);await c.ride({brake:1});
    // 從石桌內側讀回時，兩版都可能要 509 格才退得出去。和 extras-leave 一樣逐格查到 600 格。
    let braking=0;
    while(braking<600&&(await read()).st==='leave'){await c.tick(1);braking++;}
    console.log('CHECK',device,'主線復原後退線',braking,'格');
    assert.equal((await read()).st,'paid');
    await c.ride();await c.tick(38);
    assert.equal((await read()).st,'paid');
    await detour('02-paid',0);
    const early=await p.evaluate(()=>__game.game.story.dl.res.early);
    await c.tick(910);
    // 早到能手動抬頭，交割需 8.2 秒。第 910 格應仍在收據演出末尾。
    if(early){
      const [kind,t]=await p.evaluate(()=>[__game.game.story.sc?.kind,__game.game.story.sc?.t]);
      assert.equal(kind,'rain');
      assert(t>7.5&&t<7.9,'早到交割後的收據時間 '+t);
      await c.tick(Math.ceil((8.4-t)*60)+1);
    }
    const next=await snap('03-next');
    assert(next.main&&next.n===1&&next.st==='order'&&next.good==='glass');
    const old=JSON.parse(book).pages[0];
    const id=JSON.parse(load(source,'放好後等六秒')['ride.story']).extra.id;
    // 同一輪的收據重播只能算一次，另一輪的單子才累計。
    assert.equal(JSON.parse((await data())['ride.book']).pages[0].count,old.count+(old.last.id===id?0:1));
  }
  if(cases.includes('city')){
    await begin('接單5');
    const order=await snap('04-order');
    assert.equal(order.n,4);
    await detour('05-order',2);
    if(device==='key')await c.key('KeyC');
    const seen=new Set();
    const watch=async m=>{
      const id=m.meet>3?'09-meet':m.lift>2?'10-lift':m.j==='city'?'08-city':m.j==='cross'?'07-cross':m.j==='down'&&m.t>4?'06-descent':'';
      if(!id||seen.has(id))return;
      seen.add(id);
      await detour(id,seen.size%4);
      if(device==='key'&&id==='06-descent'){await c.key('KeyC');await c.key('KeyC');}
    };
    await deliver(p,c,{stopAt:'card',max:1400,watch});
    await snap('11-end');await c.tick(350);
    const title=await snap('12-title');
    assert(title.main&&title.state==='title'&&!title.sheet);
    assert.deepEqual([...seen],['06-descent','07-cross','08-city','09-meet','10-lift']);
    const save=await data();
    writeFileSync(dir+'/complete.json',JSON.stringify(save));
    assert.equal(JSON.parse(save['ride.book']).pages[4].count,2);
    assert(!save['ride.story']&&JSON.parse(save['ride.book']).completed);
  }
  if(cases.includes('rain')){
    // rain 會立刻用接單存檔重載。只更新下次載入的參數，避免中斷一次空白開局的字型預載。
    await p.evaluate(()=>history.replaceState(history.state,'',location.href+'&manual&keep'));
    const a=await rain(false),b=await rain(true);
    const changed=Object.keys(a).filter(k=>JSON.stringify(a[k])!==JSON.stringify(b[k]));
    assert.deepEqual(changed,[],'送完一整張試送再回主線，接著騎的結果也要對得上');
  }
  assert.deepEqual(diffs,[],'切換前後要一致');
}
for(const device of devices.split(','))await user(device,'out/extras/'+tag+'/switch-'+device,play);
