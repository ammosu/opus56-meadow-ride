import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';

// 只在隔離的瀏覽器內容中注入測試資料。兩章分別讀自己的成績。
const b=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader','--mute-audio']});
try{
  const p=await b.newPage({viewport:{width:640,height:400}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await p.addInitScript(()=>localStorage.setItem('ride.book',JSON.stringify({v:1,completed:true})));
  for(const island of [false,true]){
    const url=new URL(island?'chapter2.html':'/',process.env.BASE_URL||'http://127.0.0.1:5199/');
    url.search='?manual=1&mode=roam';
    await p.goto(url.href);
    await p.waitForFunction(()=>window.__game?.ready,null,{timeout:90000});
    assert.deepEqual(await p.evaluate(()=>{
      const g=__game.game;
      g.setMode('t1');
      g.updTrial(3.1);
      return [0,59.99,59.999,60,119.999,3599.999].map(t=>{
        g.trial.t=t;
        g.ui.update(0,g);
        return g.ui.tb.textContent;
      });
    }),['0:00.00','0:59.99','1:00.00','1:00.00','2:00.00','60:00.00']);
    const report=await p.evaluate(island=>{
      const g=__game.game,prefix=island?'ride.island.':'ride.';
      const frame=[280,510,715,0,0,0,1,2];
      const results=[];
      for(const best of [
        {time:87.5},{time:84,rec:[frame,null]},{time:82,rec:[frame,[0]]},
        {time:'99',rec:[]},{time:0,rec:[]},{time:80,rec:[frame,frame]},{time:73,rec:[]}
      ]){
        const raw=JSON.stringify(best);
        localStorage.setItem(prefix+'t1',raw);
        try{
          g.setMode('t1');
          g.updTrial(3.1);g.updTrial(.01);
          const trial=g.trial;
          results.push([trial.best?.time??null,!!trial.bd,!!g.ghost?.root.visible,
            trial.state,localStorage.getItem(prefix+'t1')===raw]);
        }catch(e){results.push(e.message)}
      }
      localStorage.setItem(prefix+'roam',JSON.stringify({d:[],h:'15.5'}));
      g.setMode('roam');
      g.load();
      return {results,hour:g.hour};
    },island);
    console.log(island?'第二章':'第一章',report);
    for(const [i,time] of [87.5,84,82,null,null,80,73].entries()){
      assert.deepEqual(report.results[i],[time,i===5,i===5,'run',true]);
    }
    assert(Number.isFinite(report.hour));
    // 已追上回放後重跑，倒數不能看見停在上一趟位置的幽靈車。
    const restart=await p.evaluate(island=>{
      const g=__game.game,key=island?'ride.island.t1':'ride.t1';
      const original=localStorage.getItem(key);
      try{
        const rec=Array.from({length:32},(_,i)=>[280,510,715-i,0,0,0,i,10]);
        localStorage.setItem(key,JSON.stringify({time:3.1,rec}));
        g.setMode('t1');
        g.updTrial(3.1);g.updTrial(2);
        const ahead=[g.ghost.root.visible,g.gp.z];
        g.setMode('t1');
        g.updTrial(1.5);
        const countdown=[g.trial.state,g.ghost.root.visible];
        g.updTrial(1.6);g.updTrial(.1);
        return [ahead,countdown,[g.ghost.root.visible,g.gp.z]];
      }finally{localStorage.setItem(key,original)}
    },island);
    assert.deepEqual(restart,[[true,695],['count',false],[true,714]]);
    if(!island){
      const saves=await p.evaluate(()=>{
        const g=__game.game, key='ride.t1', write=Storage.prototype.setItem;
        localStorage.setItem(key,JSON.stringify({time:222.674}));
        const finish=time=>{
          g.setMode('t1');
          const r=g.trial;
          r.state='run';r.t=time-1/60;
          g.phys.reset(r.T.to[0],r.T.to[1],0);
          g.updTrial(1/60);
          return [r.state,JSON.parse(localStorage.getItem(key)).time,g.ui.toast.querySelector('.save-error')?.textContent??''];
        };
        const results=[];
        try{
          Storage.prototype.setItem=function(k,v){
            if(k===key)throw new DOMException('full','QuotaExceededError');
            write.call(this,k,v);
          };
          results.push(finish(222.67),finish(235));
        }finally{Storage.prototype.setItem=write}
        results.push(finish(220));
        return results;
      });
      assert.deepEqual(saves,[['done',222.674,'成績未儲存'],['done',222.674,''],['done',220,'']]);
    }
  }
  assert.deepEqual(errors,[]);
}finally{await b.close()}
