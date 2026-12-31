// PORT=5308 xvfb-run -a node tools/extras-tour.mjs before key,touch,pad 5
// 實際操作→收據→下一趟→章末→重開再出門。可指定只跑前 1～4 趟，或用 before 置換成其他輸出名稱。
import { OPENING_SECONDS } from '../src/game/words.js';
import { open } from './lib.mjs';
import { controller, deliver } from './extras-input.mjs';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
const [tag='play', devices='key,touch,pad', count='5',clock='']=process.argv.slice(2);
assert(/^[\w-]+$/.test(tag)&&+count>=1&&+count<=5);
async function run(device) {
  const touch=device==='touch',pad=device==='pad';
  const dir='out/extras/'+tag+'/'+device;
  mkdirSync(dir,{recursive:true});
  const {b,p,errs}=await open('?mode=story&q='+(touch?'low':'mid')+'&flow=1'+(clock?'&manual&keep':''),touch?390:1280,touch?844:720,{page:{hasTouch:touch}});
  const report=[];
  const snapshot=()=>p.evaluate(()=>{
    const g=__game.game,d=g.story.dl,u=g.ui;
    return {st:d.st,n:d.n,t:d.t,state:g.state,x:g.phys.x,z:g.phys.z,v:g.phys.speed,
      menu:u.menuOn,option:u.menuOn?u.menu.innerText:'',hint:u.hint.classList.contains('show')?u.hint.innerText:'',
      paper:u.paper.classList.contains('show')?u.paper.innerText:'',dev:g.input.device,
      saved:Object.keys(localStorage),receipts:d.log.length,status:g.story.sc?.kind,top:u.start.textContent};
  });
  const note=async (k,extra)=>{
    const s=await snapshot();report.push([k,s,extra]);writeFileSync(dir+'/tour.json',JSON.stringify(report,null,2));
    if (k==='交貨5' || k==='回標題' || k==='放好後等六秒' || k.startsWith('接單')) {
      const state=await p.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([key])=>key.startsWith('ride.'))));
      writeFileSync(dir+'/'+k+'.json',JSON.stringify(state));
    }
    console.log(device,k,s.state,s.n+1,s.st,s.t.toFixed(2),s.hint.replaceAll('\n',' '),s.menu?'選單':'',s.saved.join(','));
    return s;
  };
  try {
    const c=await controller(p,device,dir);
    // 舊版手把晚一格進選單，舊版鍵盤晚一格離開。保留真正的按鍵，兩次出發都對齊實際更新格數。
    const frame=()=>p.evaluate(()=>Math.round(__game.game.time*60));
    const alignStart=async (before,wait=0)=>{
      if(!clock)return c.tick(wait);
      const elapsed=await frame()-before;
      assert(elapsed>=2&&elapsed<=(touch?2:4),'暫停、恢復應在按下的當格或下一格發生');
      await c.tick((touch?2:4)+wait-elapsed);
    };
    await c.shot('title');
    await c.start();
    if(device==='key')await c.tick(Math.ceil(OPENING_SECONDS*60));else await c.skip();
    for(let n=0;n<+count;n++){
      const sn=String(n+1);
      await c.tick(60);
      const order=await note('接單'+sn);
      assert(order.n===n&&order.st==='order'&&order.state==='ride');
      await c.shot('order-'+sn);
      if(n===0){
        const before=await frame();
        await c.pause();await c.shot('menu');const paused=await note('暫停');
        assert(paused.menu);
        await c.tick(120);assert.equal((await snapshot()).t,paused.t);
        await c.resume();assert(!(await snapshot()).menu);
        await alignStart(before,15);
      }
      const leg=Object.create(c);
      leg.shot=name=>c.shot(sn+'-'+name);
      const s=await deliver(p,leg,{compare:!!clock,captures:n===0?[3,7,12,22,'fall',100,'pad']:n===4?[15,385,600]:[22,'fall'],
        stopAt:n===4?'card':'leave',max:n===4?1400:650});
      console.log(device,'送達',sn,'秒數',s.seconds.toFixed(1),'完好',s.q.toFixed(3),'摔',s.falls,'左右踩煞',s.left,s.right,s.pedal,s.brake,s.stages);
      await note('交貨'+sn,s);
      if(n===4){
        assert(['meet','lift','isle','end'].every(k=>s.stages.includes(k)));
        await c.shot('end');await c.tick(350);assert.equal((await note('回標題')).state,'title');
        await c.shot('replay-title');
        if(clock!=='baseline'&&tag!=='before'&&tag!=='keyboard0'){
          const records=await p.evaluate(()=>JSON.parse(localStorage.getItem('ride.book')));
          assert.equal((await snapshot()).paper,'','回標題不能露出下一張單');
          assert.equal(records?.completed,true,'片尾後才開放試送');
          const legs=report.filter(([k])=>k.startsWith('交貨')).map(r=>r[2]);
          for(let i=0;i<5;i++){
            const a=records.pages[i],r=a.last;
            assert.equal(a.count,1);
            assert.equal(r.t,legs[i].seconds);assert.equal(r.q,legs[i].q);
            assert.equal(await p.evaluate(n=>__game.game.extras.records.pages[n]?.best?.id??null,i),r.q>=.7?r.id:null);
            assert(!a.best,'上次就是最快時不用重存整段車痕');
            assert(r.trace.path.length>50&&r.trace.path.length<=480);
            if(r.q<.999)assert(r.trace.marks.length>0);
            if(i===4)assert(!('tip' in r)&&!('rain' in r)&&!('early' in r));
            console.log(device,i+1,'車痕',r.trace.path.length,'貨損標記',r.trace.marks.length,'成績',r.t.toFixed(2),r.q.toFixed(4));
          }
        }
        break;
      }
      await c.shot('table-'+sn);
      // 不先看攻略，先試著原地等待。放開煞車後再煞，判定真的能後退。
      await c.tick(n===0?360:30);
      if(n===0){await c.shot('wait');await note('放好後等六秒');}
      await c.ride({brake:1});
      let state=await snapshot();
      for(let i=0;i<40&&state.st==='leave';i++){await c.tick(15);state=await snapshot();}
      await c.ride();
      const left=await note('後退'+sn);
      if(left.st==='leave'){
        console.log(device,'倒不出去，改騎出線外');
        await c.ride({pedal:1});await c.tick(260);await c.ride();
      }
      assert.equal((await snapshot()).st,'paid');
      await c.tick(120);
      for(let i=0;i<20&&(await snapshot()).state==='ride';i++)await c.tick(30);
      await c.tick(178);const bill=await note('收據'+sn);assert(bill.status==='rain'&&bill.paper.includes('完好'));
      await c.shot('bill-'+sn);await c.tick(442);
    }
    await p.reload();await c.setup();
    await c.shot('restart');
    const t=await note('關掉重開');
    if(+count===5){
      assert.equal(t.state,'title');
      await c.start();await c.skip();await c.shot('again-order');
      const before=await frame();await c.pause();await c.shot('again-menu');
      await note('第二輪選單');await c.resume();await alignStart(before);
      const a=await deliver(p,c,{compare:!!clock,limit:45,captures:[8,20]});
      await note('第二輪上路',a);assert(a.left&&a.right);
    }else{
      await c.start();await c.tick(60);assert.equal((await note('續玩')).n,+count);
    }
    assert.deepEqual(errs,[]);
    console.log(device,'通過，console',errs.length);
  } finally {await b.close();}
}
for(const device of devices.split(','))await run(device);
