// node tools/extras-reopen.mjs reopen key,pad,touch play/key
// 只有第一個分頁帶入整章實騎存檔。未到五秒自動存檔就直接關頁，另開新分頁確認。
import { strict as assert } from 'node:assert';
import { mkdirSync, writeFileSync } from 'node:fs';
import { open } from './lib.mjs';
import { controller } from './extras-input.mjs';
import { load, keys, order, unchanged } from './extras-job-controls.mjs';

const [tag='reopen',devices='key,pad,touch',source='play/key']=process.argv.slice(2);
const save=load(source);
assert(JSON.parse(save['ride.book']).completed);
assert(/^[\w-]+$/.test(tag));
async function test(device) {
  const pad=device==='pad', touch=device==='touch', dir='out/extras/'+tag+'/reopen-'+device;
  mkdirSync(dir,{recursive:true});
  const {b,p:first,errs}=await open('?mode=story&q='+(touch?'low':'mid')+'&flow=1');
  const url=first.url();
  await first.close();
  const context=await b.newContext({hasTouch:touch,viewport:touch?{width:390,height:844}:{width:1280,height:720}});
  let p,c;
  const tabs=[],record={},prior={},mainRide={};
  const files=()=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.startsWith('ride.'))));
  async function page(firstTime=false,started=false) {
    if(p) {
      const closed=p.waitForEvent('close',{timeout:8000});
      await p.close({runBeforeUnload:true});
      await closed;
      assert.equal(context.pages().length,0);
    }
    p=await context.newPage();
    p.setDefaultTimeout(6500);
    p.on('pageerror',e=>errs.push(e.message));
    p.on('console',m=>{if(['warning','error'].includes(m.type()))errs.push(m.text());});
    if(firstTime)await p.addInitScript(data=>{
      for(const [k,v] of Object.entries(data))if(k.startsWith('ride.'))localStorage.setItem(k,v);
    },save);
    await p.goto(url,{timeout:30000});
    c=await controller(p,device,dir);
    await p.evaluate(()=>{__game.game.manual=true;document.body.classList.add('still');});
    await c.tick(5,true);
    assert.equal(await p.evaluate(()=>__game.game.state),'title');
    const data=await files();
    const main=Object.fromEntries(Object.entries(data).filter(([k])=>!k.startsWith('ride.job.')));
    if(firstTime||started)Object.assign(prior,main);
    else unchanged(main,prior);
    return data;
  }
  async function show(expected) {
    if(touch)await c.hit('.ex-jobs');
    else {
      if(pad)await c.key('KeyL',2);
      await c.key('KeyJ',2);
    }
    assert.equal(await p.locator('.ex-offer[aria-current] .ex-item-name').textContent(),order[expected]);
  }
  async function choose(n) {
    const offers=p.locator('.ex-offer');
    if(touch){
      await c.hit(offers.nth(n));
      await c.hit('.ex-start');
    }else{
      for(let i=0;i<4&&!(await offers.nth(n).getAttribute('aria-current'));i++)await c.key('ArrowRight',15);
      await c.key('ArrowDown',13);
      assert.equal(await p.locator('.ex-start:focus').count(),1);
      await c.key('Enter',0);
    }
    assert.equal(await p.evaluate(()=>__game.game.extras.rides.active?.job.good),keys[n]);
  }
  const read=()=>p.evaluate(()=>{
    const g=__game.game,d=g.story.dl,v=g.phys;
    return {t:d.t,st:d.st,x:v.x,z:v.z,load:v.load?.m,q:1-d.dmg,more:d.more,trace:g.extras.rides.trace?.data.path.length};
  });
  const start=async()=>{
    await p.evaluate(()=>{__game.game.manual=false;});
    await c.start();
  };
  try {
    await page(true);
    // 主線也實際開始重玩。中間翻簿和接試送不能蓋掉這筆進度。
    await start();await c.skip();await c.tick(90);
    await c.ride({pedal:1});await c.tick(190);
    const story=mainRide.moving=await read();
    assert(story.st==='ride'&&story.t>2);
    await c.shot('main-closed');
    const paused=await page(false,true);
    assert.equal(JSON.parse(paused['ride.story']).t,story.t);
    assert(paused['ride.book']===save['ride.book']);
    await show(0);
    for(const [n,k] of keys.entries()) {
      await choose(n);
      assert.equal((await read()).st,'order');
      if(k==='earth') {
        if(touch)await c.hit(p.locator('.pick button').nth(1));else await c.key('KeyD',15);
        assert.equal((await read()).load,72);
      }
      await c.ride({pedal:1});
      await c.tick(167+14*n);
      const moving=await read(),file='ride.job.'+k;
      assert(moving.t>2&&moving.t<4&&moving.trace>2);
      const old=JSON.parse((await files())[file]).run;
      assert(old.t+1<moving.t,'關閉前要有尚未自動存下的行程');
      await c.shot(k+'-1-closed');
      const disk=await page();
      const slot=JSON.parse(disk[file]);
      const run=slot.run;
      tabs.push({k,moving,old:old.t,saved:run.t,seq:slot.sequence});
      console.log('CHECK',device,k,'關頁前自動存檔／當下／重開',...[old.t,moving.t,run.t].map(a=>a.toFixed(3)));
      assert.equal(run.t,moving.t);
      assert.equal(run.more,moving.more);
      assert.equal(1-run.dmg,moving.q);
      assert.equal(run.trace.path.length,moving.trace);
      assert.equal(slot.count,0);
      assert.equal(slot.sequence,n+1);
      for(const [name,value] of Object.entries(record))assert(disk[name]===value,name+' 改到另一張單');
      record[file]=disk[file];
      await show(n);
      assert.equal(await p.locator('.ex-state',{hasText:'續送'}).count(),n+1);
      await c.shot(k+'-2-pages');
    }
    // 四張都中斷。從最新一張倒著取，含較早的單和選了兩袋的泥土。
    for(let n=3;n>=0;n--){
      const {k,moving}=tabs[n];
      await choose(n);
      const now=await read(),ds=Math.hypot(now.x-moving.x,now.z-moving.z);
      tabs[n].resumed=now; tabs[n].displacement=ds;
      console.log('CHECK',device,k,'接回',now.t.toFixed(3),now.load,ds.toFixed(3));
      assert(ds<1.3&&now.st==='ride'&&now.t>=moving.t&&now.t-moving.t<.15);
      assert(now.trace>=moving.trace&&now.load===moving.load&&now.q===moving.q);
      await c.shot(k+'-3-resumed');
      await c.pause();
      if(n&&!touch) {
        for(let i=0;i<12&&!await p.locator('.ex-offer:focus').count();i++)await c.key('ArrowUp',12);
        assert.equal(await p.locator('.ex-offer:focus').count(),1);
      }
    }
    const final=await page();
    for(const k of keys)assert(JSON.parse(final['ride.job.'+k]).run);
    await show(0);await c.shot('all');
    if(touch)await c.hit('.ex-close');else await c.key('Escape',1);
    await start();
    const back=mainRide.resumed=await read();
    const delta=Math.hypot(back.x-story.x,back.z-story.z);
    mainRide.displacement=delta;
    console.log('CHECK',device,'主線接回',story.t.toFixed(3),back.t.toFixed(3),delta.toFixed(3));
    assert(back.st==='ride'&&delta<1.3&&back.t>=story.t&&back.t-story.t<.2&&story.q===back.q);
    // 先取到續騎那一格的位置，另等原遊戲的短暫淡入結束才留畫面。
    await c.tick(39);await c.shot('main-restored');
    assert.deepEqual(errs,[]);
    console.log('PASS',device,'主線和四張試送中途直接關分頁，五張分開接續，console 0');
  }catch(e) {
    if(p&&!p.isClosed())await p.screenshot({path:dir+'/error.jpg',type:'jpeg'}).catch(()=>{});
    throw e;
  }finally {
    writeFileSync(dir+'/states.json',JSON.stringify({tabs,mainRide,errs},null,2));
    await b.close();
  }
}
for(const device of devices.split(','))await test(device);
