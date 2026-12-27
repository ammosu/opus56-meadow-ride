// 逐單實送，包含放貨、退線、成敗、重開、續送、重試。例：
// node tools/extras-send.mjs send key,pad,touch play/key seed,glass,earth,heavy,bell,miss,late
// 帶前一輪實送的最佳紀錄，第一段只踩不煞，受損後再回路上送完。
// node tools/extras-send.mjs losses key,pad,touch send/send-key broken,light late
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { user,load,keys,unchanged } from './extras-job-controls.mjs';
import { deliver } from './extras-input.mjs';
const [tag='send',devices='key',source='play/key',cases='seed,glass,earth,heavy,bell,miss,late',save]=process.argv.slice(2);
const full=load(source,save);
const slow={S:[2.2,1.8,8,3.6,2.5]};
const all=cases.split(',');
const scenarios={seed:[0,'normal'],glass:[1,slow],earth:[2,slow],heavy:[2,slow],bell:[3,'normal'],miss:[3,'normal'],late:[0,'careful'],
  broken:[1,'normal'],light:[2,'normal']};
const passed=(n,r)=>!!r&&[r.q>=.70&&r.t<=250,r.q>=.9,(r.more?72:48)*r.q>=46,r.rings===7][n];
const solvedBy=page=>page?.best || page?.last;

async function play({device,touch,c,p,dir,snap,read,data,main,slot,offer,choose,action,go,start,add,reload}) {
  await reload(full);
  const before=await main();
  const summary=[],solved=new Set();
  for(let n=0;n<4;n++)if(passed(n,solvedBy(await slot(n))))solved.add(n);
  await offer();
  for(const name of all) {
    const [n,style]=scenarios[name];
    const old=await slot(n);
    const fragile=name==='broken'||name==='light';
    const winner=!fragile&&!['miss','late'].includes(name);
    const seen=new Set(),events=[];
    const mark=label=>snap(name+'-'+label);
    const leg=Object.create(c);
    leg.shot=label=>c.shot(name+'-'+label);
    await choose(n);
    await mark('01-preview');
    await go(n);
    if(name==='heavy')await add();
    const order=await mark('02-order');
    assert.equal(order.st,'order');assert(!order.voice&&order.t===0&&!order.up);
    assert.equal(order.route,['E','A','D','W'][n]);
    assert.equal(order.load,name==='heavy'?72:[8,11,48,1][n]);
    await c.tick(112);
    if(fragile){
      // 一般速度有時也能完整送到。這一組要驗證未達標的收據，先故意直騎過彎。
      await c.ride({pedal:1});
      for(let j=0;j<200;j++){
        await c.tick(12);
        if((await read()).q<(name==='broken' ? .9 : 46/48))break;
      }
      await c.ride();
      const damaged=await mark('03-dent');
      console.log('只踩不煞',device,name,damaged.t,damaged.q);
      for(let j=0;j<40&&(await read()).crash;j++)await c.tick(12);
      await c.pause();await action('.ex-back');
    }
    let head=-1,progress=0,at=0,back=0;
    const path=[];
    const navigate=async m=>{
      if(m.j!=='down'||m.t<at)return;
      const s=await read();
      path.push([s.t,s.i,s.x,s.y,s.z,s.v,m.steer,m.brake,m.pedal,s.q,s.falls]);
      at=m.t+2;
      if(m.i>head+3){head=m.i;progress=m.t;}
      // 測試騎手可能一直繞同一個彎。跟玩家一樣，沒前進一分鐘就用暫停選單回草徑。
      if(m.t-progress>60){
        await c.ride();await c.pause();
        await mark('04-lost-'+(++back));
        await action('.ex-back');
        const again=await mark('05-road-'+back);
        assert(again.t>=s.t&&again.t-s.t<.2&&again.q<=s.q,'回草徑不重設時間和貨損');
        console.log('回草徑',name,s.t,s.i,again.i,Math.hypot(again.x-s.x,again.z-s.z));
        head=again.i;progress=m.t;
      }
      writeFileSync(dir+'/'+name+'-path.json',JSON.stringify(path));
    };
    const watch=async m=>{
      const k=m.meter||'';
      const ahead=k.match(/^第(.)處.*公尺/);
      if(ahead&&!seen.has('ahead'+ahead[1])){
        seen.add('ahead'+ahead[1]);
        events.push(['接近',ahead[1],m.t,m.i,k]);
        if(ahead[1]==='一')await mark('03-near');
      }
      const target=k.match(/^第(.)處　按/);
      if(!target||seen.has(target[1]))return;
      const id=target[1];seen.add(id);
      const at=await mark('04-ask-'+id);
      if(name==='miss'&&id==='二'){
        events.push(['漏按',id,m.t,m.i,k]);
        return;
      }
      await c.ride();await c.bell();
      const out=await mark('05-hit-'+id);
      events.push(['按鈴',id,m.t,m.i,k,out.rings]);
      assert(out.rings>at.rings&&out.meter.includes('響了'),'依畫面提示按鈴沒得分');
      await c.bell();await c.tick(9);
      assert.equal((await read()).rings,out.rings,'重按不能多算');
      assert.equal((await slot(n)).run.rings,out.rings,'按鈴立刻存');
    };
    const task={style,watch:n===3?watch:fragile?navigate:null,max:730,captures:[12,80,'pad',...(fragile?['fall']:[])]};
    if(name==='bell'){
      await deliver(p,leg,{...task,limit:47,captures:[12]});
      await c.pause();const part=await mark('06-park');
      assert.equal(part.rings,1);
      await reload();await offer();await go(n);
      const again=await mark('07-rejoin');
      assert(again.rings===1&&Math.abs(again.t-part.t)<.1);
      if(touch){await c.pause();await action('.ex-back');}
      else await c.key('KeyR',1);
      assert.equal((await read()).rings,1,'回草徑不多算');
      task.captures=[105,210,'pad'];
    }
    const res=await deliver(p,leg,task);
    const table=await mark('08-table');
    assert.equal(table.st,'leave');assert(table.alert.includes('白石線外'));
    if(n===3){
      assert.equal(table.rings,name==='bell'?7:5);
      assert.equal(events.filter(e=>e[0]==='接近').length,3);
      console.log(name,'沿途紀錄',JSON.stringify(events));
    }
    await c.tick(60);
    await c.ride({brake:1});
    for(let i=0;i<65&&await p.evaluate(()=>__game.game.story.dl.st==='leave');i++)await c.tick(12);
    await c.ride();
    const paid=await mark('09-paid');assert.equal(paid.st,'paid');
    if(name==='glass'){
      await c.tick(45);
      await reload();await offer();await go(n);
      assert.equal((await mark('10-paid-return')).st,'paid');
    }
    await c.tick(250);
    const bill=await mark('11-result');
    assert(bill.menu&&bill.read&&bill.done&&bill.open.includes('再試一次'));
    assert(!/小費|早到|雨量/.test(bill.open));
    assert.equal(await p.locator('.ex-stamp').innerText(),winner?'達成':'再試');
    if(name==='miss')assert(bill.open.includes('漏了第二處'));
    if(name==='late')assert(bill.open.includes('超過'));
    const page=await slot(n);
    assert.equal(page.count,(old?.count||0)+1);
    assert.equal(page.run,null);
    const r=page.last;
    assert.equal(r.more,+(name==='heavy'),'收據袋數與出發前的訂單不同');
    for(const k of ['falls','q'])assert.equal(r[k],res[k],k);
    assert(r.good===keys[n]&&r.t===res.seconds&&r.trace.path.length>80);
    assert(!('rain' in r)&&!('tip' in r));
    const pass=passed(n,r);
    assert.equal(pass,winner,name+' 完好 '+r.q+'，摔車 '+r.falls+' 次');
    if(pass)solved.add(n);
    if(fragile){
      const need=name==='broken'?(900-Math.floor(1000*r.q))/10:(460-Math.floor(480*r.q))/10;
      const want=name==='broken'?'還差 '+need+'% 就有九成':'少了 '+need+' 公斤';
      assert(bill.open.includes(want),'收據應告知'+want);
      assert(r.trace.marks.length>0&&await p.locator('.ex-where strong').count()>0,'受損需有解釋和路線標示');
      if(r.trace.marks.length>1){
        const note=await p.locator('.ex-where').innerText();
        await action('.ex-next');
        assert.notEqual(await p.locator('.ex-where').innerText(),note);
        await mark('11-next-loss');
      }
    }
    const line={name,t:r.t,q:r.q,falls:r.falls,pass,rings:r.rings,more:r.more,count:page.count,
      points:r.trace.path.length,marks:r.trace.marks.length,events};
    summary.push(line);
    writeFileSync(dir+'/results.json',JSON.stringify(summary,null,2));
    console.log('CHECK',device,JSON.stringify(line));
    if(!pass&&passed(n,solvedBy(old))){
      const pb=solvedBy(old);
      assert(page.best?.t===pb.t&&page.best.q===pb.q,'這趟未達標不能蓋掉之前的最佳');
      assert.equal(await p.locator('.ex-toggle').count(),1,'應能翻回已達標的那一頁');
      if(fragile){
        await reload();await offer();
        assert.equal((await read()).entry,bill.entry);
        assert.equal((await slot(n)).count,page.count,'重開不能多計一次');
        bill.open=(await read()).open;
      }
      await action('.ex-toggle');
      const best=await mark('12-best');
      assert.equal(await p.locator('.ex-stamp').innerText(),'達成');
      assert(best.open.includes('看上次'));
      assert.equal(await p.locator('.ex-facts dd').nth(1).innerText(),Math.floor(1000*pb.q)/10+'%');
      await action('.ex-toggle');
      assert.equal((await read()).open,bill.open);
    }
    unchanged(await main(),before,'試送不影響主線');
    writeFileSync(dir+'/'+name+'.json',JSON.stringify(await data()));
    if(all.at(-1)===name){
      await action('.ex-start');
      const retry=await mark('13-retry');
      assert(retry.st==='order'&&retry.t===0&&!retry.menu&&!retry.rings&&retry.q===1);
      await c.pause();await action('.ex-close');
      const home=await mark('14-home');
      assert(home.state==='title'&&home.main);
      unchanged(await main(),before,'退出不影響主線');
    }
  }
  await reload();await offer();
  const totals=await snap('saved');
  assert.equal(await p.locator('.ex-count').innerText(),solved.size+' / 4');
  assert(totals.state==='title');
  await action('.ex-close');
  await start();await c.skip();
  const mainRide=await snap('main');
  assert(mainRide.main&&mainRide.n===0&&mainRide.st==='order'&&mainRide.good==='seed');
}
for(const d of devices.split(','))await user(d,'out/extras/'+tag+'/send-'+d,play);
