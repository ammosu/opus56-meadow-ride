import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';

const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader','--mute-audio']});
const base=process.env.BASE_URL||'http://127.0.0.1:'+(process.env.PORT||5199)+'/';
const book=JSON.stringify({v:1,completed:true}), legacy=JSON.stringify({d:[],h:16});
try{
  const p=await browser.newPage({viewport:{width:844,height:430},hasTouch:true});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await p.addInitScript(({book,legacy})=>{
    if(!localStorage.getItem('ride.book')){
      localStorage.setItem('ride.book',book);
      localStorage.setItem('ride.island.roam',legacy);
    }
  },{book,legacy});
  const ready=async()=>{
    await p.waitForFunction(()=>window.__game?.ready,null,{timeout:120000});
    return p.evaluate(()=>{
      const g=__game.game;
      // 暫停自動繪製，讓下方各次 update 保留正式版存檔行為。
      g.manual=true;
      return [g.ui.start.textContent,g.hour];
    });
  };
  const run=async(action,n=0)=>p.evaluate(([action,n])=>{
    const g=__game.game,q=g.quest;
    g.manual=false;
    try{
      if(action==='start') g.begin();
      if(action==='valve') q.col.hit(q.col.weak[n],2);
      if(action==='reset') g.restart();
      if(action==='restart-site') q.load(1);
      if(action==='resume'){
        g.reset();g.state='title';g.load();g.begin();
      }
      const frames=action==='step'?n:1;
      for(let i=0;i<frames;i++) g.update(1/60);
      g.draw(1/60);
      return {site:q.site.id,open:q.col.weak.map(w=>w.hp),phase:q.phase,stage:g.stage,
        prior:q.cols[0].c.settled,off:q.off,cols:q.cols.length,state:g.state,
        distant:q.cols[1]?.c.weak.map(w=>w.hp),save:JSON.parse(localStorage.getItem('ride.island.quest')),
        x:g.phys.x,z:g.phys.z,water:g.data.water(g.phys.x,g.phys.z)-g.phys.y,
        errors:q.cols.some(({c})=>c.bones.some(b=>!b.m.elements.every(Number.isFinite)))};
    }finally{g.manual=true}
  },[action,n]);
  const capture=async name=>p.screenshot({path:'out/island-save-'+name+'.jpg',quality:94,animations:'disabled'});
  await p.goto(new URL('chapter2.html?q=low',base).href);
  const [label,h]=await ready();
  assert.match(label,/接單/);
  assert(Math.abs(h-16)<.1);
  await run('start');
  const a=await run('valve',1);
  console.log('負丘',a.save);
  assert.deepEqual(a.save.open,[1]);
  await p.reload();
  assert.match((await ready())[0],/繼續第二章/);
  await capture('title');
  await run('start');
  const b=await run('step',135);
  console.log('重載',b);
  assert.deepEqual(b.open,[1,0,1]);
  assert(!b.off&&!b.errors&&b.water<0);
  await capture('hill');
  await run('valve',0);
  await run('valve',2);
  assert.equal((await run('resume')).phase,'fall');
  const c=await run('step',1700);
  console.log('下一座',c);
  assert.equal(c.save.site,'canal');
  assert.deepEqual(c.save.open,[]);
  assert.equal((await run('resume')).phase,'travel');
  await run('step',145);
  await capture('travel');
  await run('valve',2);
  await p.reload();
  assert.match((await ready())[0],/繼續第二章/);
  await run('start');
  const d=await run('step',133);
  console.log('長渠',d);
  assert.equal(d.site,'canal');
  assert.deepEqual(d.open,[1,1,0]);
  assert(d.prior&&!d.off&&!d.errors&&d.water<0&&d.stage===4);
  await capture('canal');
  await run('valve',0);
  await run('valve',1);
  const all=await run('resume');
  assert.equal(all.phase,'fall');
  assert.equal(all.save.open.length,3);
  const finale=await run('step',2100);
  assert.equal(finale.state,'finale');
  assert(finale.save);
  const done=await run('step',2450);
  console.log('回信之後',done);
  assert.equal(done.state,'ride');
  assert.equal(done.save,null);
  assert(!done.errors);
  const e=await run('reset');
  assert.equal(e.save,null);
  assert.equal(e.cols,1);
  assert.deepEqual((await run('restart-site')).distant,[1,1,1]);
  assert.deepEqual(await p.evaluate(()=>['ride.book','ride.island.roam'].map(k=>localStorage.getItem(k))),[book,legacy]);
  assert.deepEqual(errors,[]);
  console.log('重玩、舊檔、章節紀錄通過');
}finally{await browser.close()}
