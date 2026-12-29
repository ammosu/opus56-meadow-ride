// node tools/extras-sizes.mjs sizes send/send-key late [inspect]
// 用 extras-send 實際送完的本機存檔翻頁。橫放、直放、變更視窗，確認可點範圍沒有重疊。
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { user,load } from './extras-job-controls.mjs';

const [tag='sizes',source='send/send-key',file='late',inspect]=process.argv.slice(2);
const sizes=[[320,568],[360,640],[390,844],[430,932],[568,320],[640,360],[667,375],[740,360],[844,390],
  [915,412],[731,720],[768,1024],[820,560],[980,640],[1024,768],[1280,720]];
const keep=new Set([320,390,568,844,731,1280]);
const compact=[[426,320],[480,320],[560,320,32,16],[640,320,44,21],[320,480,0,20],
  [560,412,35,20],[390,568],[430,568]];
const data=load(source,file);
const dir='out/extras/'+tag+'/sizes';
await user('touch',dir,async({p,c,read,reload,go,choose,action,offer,snap})=>{
  const report=[],errors=[];
  const cdp=await p.context().newCDPSession(p);
  const check=async label=>{
    // 小尺寸收據和挑戰要能直接操作；長篇騎車提示另以捲動瀏覽。
    const layouts=label==='06-help'?sizes:[...sizes,...compact];
    for(const [width,height,side=0,bottom=0] of layouts){
      await p.setViewportSize({width,height});
      await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{left:side,right:side,top:0,bottom}});
      await c.tick(3);
      const layout=await p.evaluate(async({side,bottom})=>{
        await document.fonts.ready;
        const b=document.querySelector('.ex-book'),buttons=[...b.querySelectorAll('button,h2,.ex-count')];
        const items=buttons.filter(x=>x.offsetWidth).map(x=>({text:x.innerText.trim(),box:x.getBoundingClientRect()}));
        const overlap=[],narrow=[];
        for(const button of b.querySelectorAll('button:enabled')){
          const r=button.getBoundingClientRect();
          if(!r.width)continue;
          if(r.left<side-1||r.right>innerWidth-side+1||r.top<0||r.bottom>innerHeight-bottom+1||
             r.height<44||r.width<44||!button.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))
            narrow.push(button.innerText);
        }
        for(const [i,a] of items.entries()){
          if(a.box.left<0||a.box.right>innerWidth+1)narrow.push(a.text);
          for(const b of items.slice(i+1)){
            const x=Math.min(a.box.right,b.box.right)-Math.max(a.box.left,b.box.left);
            const y=Math.min(a.box.bottom,b.box.bottom)-Math.max(a.box.top,b.box.top);
            if(x>1&&y>1)overlap.push([a.text,b.text,Math.round(x),Math.round(y)]);
          }
        }
        return {x:b.scrollWidth-b.clientWidth,y:b.scrollHeight-b.clientHeight,top:b.scrollTop,overlap,narrow,
          wrap:buttons.filter(x=>x.scrollWidth>x.clientWidth+2&&x.clientWidth).map(x=>x.innerText)};
      },{side,bottom});
      const row={label,width,height,...layout};
      report.push(row);
      if(layout.x>1||layout.y>1||layout.overlap.length||layout.narrow.length||layout.wrap.length){
        errors.push(row);
        console.log('大小',JSON.stringify(row));
      }
      if(compact.some(([w,h])=>w===width&&h===height))await c.shot(label+'-'+width+'x'+height);
      else if(keep.has(width))await c.shot(label+'-'+width);
    }
    writeFileSync(dir+'/layout.json',JSON.stringify(report,null,2));
    console.log(label,'各尺寸最大捲動',Math.max(...report.filter(a=>a.label===label).map(a=>a.y)));
    await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{}});
    await p.setViewportSize({width:390,height:844});await c.tick(3);
  };
  await reload(data);
  await snap('title');
  if(inspect==='inspect')await offer();
  else {await c.hit('.ex-jobs');assert((await read()).read);}
  assert.equal(await p.locator('.ex-offer').count(),4);
  await check('01-seed');
  await choose(3);
  await check('02-bell');
  await action('.ex-toggle');
  await check('03-best');
  await go(2);
  await c.ride({pedal:1});await c.tick(186);await c.ride();await c.pause();
  const active=await snap('04-again');
  if(inspect!=='inspect')assert(active.open.includes('最快'),'重試時用舊紀錄當目標');
  await action('.ex-reset');await check('04-confirm');
  // 離開重接單按鈕便撤銷確認，切回來必須重新按兩次。
  await p.keyboard.press('Tab');await c.tick();
  assert(await p.locator('.ex-start:focus').count());
  assert.equal(await p.locator('.ex-reset').innerText(),'重新接單');
  assert.equal(await p.locator('.ex-confirm').count(),0);
  await p.keyboard.press('Shift+Tab');
  await p.keyboard.press('Enter');await c.tick();
  assert.equal(await p.locator('.ex-reset').innerText(),'再按一次重來');
  assert.equal((await read()).t,active.t);
  await p.evaluate(()=>{
    const buttons=Array.from({length:17},(_,i)=>({pressed:i===0||i===15,value:+(i===0||i===15)}));
    Object.defineProperty(navigator,'getGamepads',{configurable:true,
      value:()=>[{index:0,connected:true,buttons,axes:[0,0,0,0]}]});
  });
  await c.tick();
  assert(await p.locator('.ex-start:focus').count(),'同時按右與 A 不得重接單');
  assert.equal((await read()).t,active.t);
  const checkCanceled=async()=>{
    const after=await read();
    assert(await p.locator('.ex-start:focus').count());
    assert.equal(await p.locator('.ex-reset').innerText(),'重新接單');
    assert.equal(await p.locator('.ex-confirm').count(),0);
    for(const k of ['t','q','x','y','z','job','falls'])assert.equal(after[k],active[k],k);
  };
  await action('.ex-reset');
  assert.equal(await p.locator('.ex-reset').innerText(),'再按一次重來');
  await p.evaluate(()=>delete navigator.getGamepads);
  await c.tick();
  await checkCanceled();
  await action('.ex-reset');
  assert.equal(await p.locator('.ex-reset').innerText(),'再按一次重來');
  await p.evaluate(()=>{
    dispatchEvent(new Event('blur'));
    dispatchEvent(new Event('focus'));
  });
  await c.tick();
  await checkCanceled();
  await action('.ex-reset');
  assert.equal(await p.locator('.ex-reset').innerText(),'再按一次重來');
  await choose(0);await choose(2);
  assert.equal(await p.locator('.ex-reset').innerText(),'重新接單');
  await action('.ex-close');
  await c.hit('.ex-title');await check('05-book');
  await c.hit('.ex-help');await check('06-help');
  if(inspect!=='inspect')assert.equal(errors.length,0,'有按鈕重疊或文字超出，詳見 layout.json');
  console.log('CHECK',report.length,'個組合，有問題',errors.length);
});
