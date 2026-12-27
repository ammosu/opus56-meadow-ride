// 從真實章末存檔開始。在正常畫面更新中開、合送貨簿，再騎一次，核對上次與最快。
// xvfb-run -a node tools/extras-replay.mjs replay key,pad,touch play/key
import { open } from './lib.mjs';
import { controller, deliver, reloadPlayer } from './extras-input.mjs';
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const [tag='replay',devices='key,pad,touch',source='play/key']=process.argv.slice(2);
const saved=JSON.parse(readFileSync('out/extras/'+source+'/回標題.json','utf8'));
const first=JSON.parse(saved['ride.book']).pages[0].last;
assert(first.q>=.7,'對照存檔的第一趟要合格');
const SECS=t=>Math.round(t*100);
async function run(device){
  const touch=device==='touch',pad=device==='pad',dir='out/extras/'+tag+'/repeat-'+device;
  mkdirSync(dir,{recursive:true});
  const {p,b,errs}=await open('?mode=story&q='+(touch?'low':'mid')+'&flow=1',touch?390:1280,touch?844:720,{page:{hasTouch:touch}});
  const report=[];
  try{
    const c=await controller(p,device,dir);
    p.setDefaultTimeout(6000);
    const shot=async name=>{
      const s=await p.evaluate(()=>{
        const g=__game.game,d=g.story.dl,u=g.ui;
        return {state:g.state,st:d.st,n:d.n,t:d.t,x:d.p.x,z:d.p.z,q:1-d.dmg,menu:u.menuOn,
          reading:document.querySelector('.ex-book').open,txt:document.querySelector('.ex-book').innerText,
          manual:g.manual,any:g.input.any,pressed:[...g.input.pressed],e:window.trusted};
      });
      report.push([name,s]);writeFileSync(dir+'/states.json',JSON.stringify(report,null,2));
      console.log(device,name,s.state,s.st,s.n+1,s.t.toFixed(1),s.manual?'逐格':'即時',s.reading?'翻簿':'');
      if(s.manual)await c.shot(name);
      else await p.screenshot({path:dir+'/'+name+'.jpg',type:'jpeg',quality:90});
      return s;
    };
    const visit=async name=>{
      await p.evaluate(()=>{__game.game.manual=false;});
      await p.waitForFunction(()=>!document.querySelector('.ex-title').hidden);
      if(touch)await p.locator('.ex-title').tap();else if(pad)await c.button(2,1);else await p.keyboard.down('KeyL');
      await p.waitForFunction(()=>document.querySelector('.ex-book').open);
      await p.waitForTimeout(250);
      if(pad)await c.button(2,0);else if(!touch)await p.keyboard.up('KeyL');
      const open=await shot(name+'-open');
      assert(open.reading&&!open.manual&&open.state==='title');
      if(touch)await p.locator('.ex-close').tap();else if(pad)await c.button(1,1);else await p.keyboard.press('Escape');
      await p.waitForFunction(()=>!document.querySelector('.ex-book').open);
      if(pad)await c.button(1,0);
      await p.waitForTimeout(350);
      const closed=await shot(name+'-close');
      assert(!closed.reading&&!closed.any&&!closed.manual&&closed.state==='title');
    };
    const read=async(menu,name)=>{
      if(touch)await c.hit(menu?'.ex-entry':'.ex-title');else await c.key('KeyL',2);
      assert.equal(await p.locator('.ex-index-item[aria-current] .ex-number').innerText(),'第一趟','重玩也應先看到剛收到的收據');
      const last=await shot(name+'-last');
      assert(last.txt.includes('送過 2 次')&&last.txt.includes('看最快'));
      if(touch)await c.hit('.ex-toggle');
      else{
        for(let k=0;k<15&&!(await p.locator('.ex-toggle:focus').count());k++)await c.key('ArrowDown',13);
        assert(await p.locator('.ex-toggle:focus').count());
        await c.key('Enter',0);
      }
      const best=await shot(name+'-best');
      assert(best.txt.includes('看上次'));
      assert.equal(best.txt.includes('這趟貨沒受損'),first.q===1);
      const check=await p.evaluate(()=>{
        const r=__game.game.extras.records.pages[0];
        const times=document.querySelector('.ex-facts dd').textContent.split(':');
        return {time:(+times[0])*60+(+times[1]),last:r.last.t,best:r.best.t,count:r.count,
          bestId:r.best.id,events:r.last.trace.marks.length,points:r.last.trace.path.length};
      });
      assert.equal(check.count,2);
      assert.equal(check.bestId,first.id);assert.equal(check.best,first.t);
      assert.equal(SECS(check.time),SECS(first.t));assert(check.last>check.best);
      if(touch)await c.hit('.ex-toggle');else await c.key('Enter',0);
      assert.equal(await p.locator('.ex-book').innerText(),last.txt);
      if(touch)await c.hit('.ex-close');else await c.key('Escape',1);
      return check;
    };
    await reloadPlayer(p,c,saved);
    await visit('01-real-title');
    await c.start();await c.skip();await c.tick(60);
    assert.equal((await shot('02-first')).st,'order');
    // 煞著停一會兒再出發，刻意讓這次慢一點。真實時間照遊戲計時器計算。
    await c.ride({pedal:1});await c.tick(132);
    await c.ride({brake:1});await c.tick(6100);
    const start=await shot('03-wait');
    assert(start.t>99&&start.st==='ride');
    await c.ride();await c.tick(5);
    const ride=await deliver(p,c,{style:'careful',captures:[125,210,'pad'],max:700});
    console.log('交貨',ride.seconds.toFixed(2),'秒，原本',first.t.toFixed(2),'秒，完好',ride.q.toFixed(3));
    await c.tick(65);await c.ride({brake:1});
    for(let i=0;i<48&&await p.evaluate(()=>__game.game.story.dl.st==='leave');i++)await c.tick(12);
    await c.ride();
    assert.equal((await shot('04-paid')).st,'paid');
    await c.tick(100);
    await reloadPlayer(p,c);await p.evaluate(()=>{__game.game.manual=false;});
    await c.start();
    assert.equal((await shot('05-paid-return')).st,'paid');
    await c.tick(1050);
    assert.equal((await shot('06-next')).n,1);
    await c.pause();
    const a=await read(true,'07-pause');
    assert.equal(a.last,ride.seconds);
    assert(a.points>50);
    const saved2=await p.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.startsWith('ride.'))));
    writeFileSync(dir+'/replay.json',JSON.stringify(saved2));
    await reloadPlayer(p,c);
    const newer=await read(false,'08-after-reload');
    assert.deepEqual(a,newer);
    await visit('09-real-reload');
    await c.start();
    assert.equal((await shot('10-main')).n,1);
    assert.deepEqual(errs,[]);
    console.log('PASS',device,JSON.stringify(a),'console',errs.length);
  }catch(e){
    await p.screenshot({path:dir+'/error.jpg',type:'jpeg'});
    throw e;
  }finally{await b.close();}
}
for(const device of devices.split(','))await run(device);
