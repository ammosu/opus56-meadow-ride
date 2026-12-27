// 從主線石桌暫停，每一輪按實際選單接四張試送，再回同一個暫停畫面。
// node tools/extras-cycles.mjs cycles key,pad,touch play/key 10
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { user,load,keys,samePose,unchanged } from './extras-job-controls.mjs';

const [tag='cycles',devices='key',source='play/key',loops='10']=process.argv.slice(2);
const initial=load(source,'放好後等六秒');
initial['ride.book']=load(source)['ride.book'];
assert(Number.isSafeInteger(+loops)&&+loops>=5);

async function play({device,touch,c,p,dir,snap,read,main,slot,offer,choose,action,go,reload,start}){
  await reload(initial);
  await start();await c.tick(40);await c.pause();
  const a=await snap('01-main'), saved=await main(), checks=[];
  assert(a.main&&a.menu&&a.st==='leave');
  const session=await p.context().newCDPSession(p);
  const sample=async count=>{
    await c.tick(2,true);
    await session.send('HeapProfiler.collectGarbage');
    const {usedSize,backingStorageSize}=await session.send('Runtime.getHeapUsage');
    const {documents,nodes,jsEventListeners}=await session.send('Memory.getDOMCounters');
    const info=await p.evaluate(()=>{
      const g=__game.game, i=g.P.r.info, all=new Set();
      for(const scene of [g.scene,g.P.shScene])scene.traverse(o=>{if(o.geometry)all.add(o.geometry);});
      return {...i.memory,programs:i.programs.length,made:all.size,actors:g.story.world.table.children.length,
        book:document.querySelectorAll('.ex-book').length,menu:document.querySelectorAll('.ex-entry').length,
        local:Object.entries(localStorage).filter(([k])=>k.startsWith('ride.job.')).reduce((s,[,v])=>s+v.length,0)};
    });
    assert.equal(info.book,1);assert.equal(info.menu,1);
    const record={count,documents,nodes,jsEventListeners,usedSize,backingStorageSize,...info};
    checks.push(record);
    writeFileSync(dir+'/cycles.json',JSON.stringify(checks,null,2));
    console.log('CHECK',device,JSON.stringify(record));
  };
  await sample(0);
  for(let lap=1;lap<=+loops;lap++){
    for(const [n,key] of keys.entries()){
      await offer(true);await choose(n);
      if(lap===1)await go(n);
      else {
        await action('.ex-reset');
        assert.equal(await p.locator('.ex-reset').innerText(),'再按一次重來');
        await action('.ex-reset');
      }
      const order=await read();
      assert(order.job===key&&order.st==='order'&&!order.menu&&order.t===0);
      if(touch&&n%2)await p.setViewportSize({width:844,height:390});
      await c.ride({pedal:1});await c.tick(158,true);await c.ride();await c.pause();
      const side=await read();
      assert(side.read&&side.menu&&side.t>2&&side.job===key);
      assert.equal((await slot(n)).run.t,side.t);
      if(lap===1||lap===+loops)await snap('lap-'+lap+'-'+key);
      if(touch&&n%2){await p.setViewportSize({width:390,height:844});await c.tick(2);}
      await action('.ex-close');
      const back=await read();
      assert(back.main&&back.menu&&!back.read);
      samePose(back,a);unchanged(await main(),saved);
      for(const k of ['x','y','z','v','t','q','st','alert','zone','clock','path','world','weather'])
        assert.deepEqual(back[k],a[k],k+' 每次回來都要對得上');
    }
    await sample(lap*keys.length);
  }
  await snap('02-main');
  const warm=checks[2], end=checks.at(-1);
  for(const k of ['made','actors','textures','documents','programs'])assert.equal(end[k],warm[k],k+' 有變');
  assert(end.geometries-warm.geometries<=2,'反覆騎同一段仍在新增 GPU 物件');
  assert(end.local-warm.local<1024,'固定長度的重試不該一直擴充存檔');
  assert(end.usedSize-warm.usedSize<8*1024*1024,'回收後 JS 記憶體多出 8 MiB 以上');
  assert(end.backingStorageSize-warm.backingStorageSize<4*1024*1024,'緩衝區多出 4 MiB 以上');
  assert(end.nodes-warm.nodes<32&&end.jsEventListeners-warm.jsEventListeners<8,'頁面元件或事件持續增加');
  await c.resume();await c.ride({brake:1});
  for(let i=0;i<65&&(await read()).st==='leave';i++)await c.tick(12);
  await c.ride();
  const done=await snap('03-left');
  assert(done.main&&!done.menu&&done.st==='paid','重複回來仍能退線交割');
}
for(const d of devices.split(','))await user(d,'out/extras/'+tag+'/cycles-'+d,play);
