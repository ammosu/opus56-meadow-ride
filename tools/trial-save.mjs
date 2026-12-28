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
  }
  assert.deepEqual(errors,[]);
}finally{await b.close()}
