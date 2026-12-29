import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';

const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader','--mute-audio']});
try{
  const page=await browser.newPage({viewport:{width:640,height:360},hasTouch:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-240))});
  const ready=()=>page.waitForSelector('#go:enabled',{timeout:90000});
  await page.goto(new URL('rides.html?route=forest&bike=city&m=320',process.env.BASE_URL||'http://127.0.0.1:5199/').href);
  await ready();
  await page.keyboard.down('w');
  await page.waitForFunction(()=>document.querySelector('progress').value*960>=323,null,{timeout:60000});
  const start=await page.evaluate(()=>{
    const canvas=document.querySelector('canvas');
    const gl=canvas.getContext('webgl2');
    gl.getExtension('WEBGL_lose_context').loseContext();
    return Math.round(document.querySelector('progress').value*960);
  });
  await page.keyboard.up('w');
  await page.waitForSelector('main:visible',{timeout:5000});
  await page.keyboard.press('ArrowUp');
  assert(await page.locator('main').isVisible());
  assert(await page.locator('#camera').isHidden());
  assert(await page.locator('#hint[role=alert]').isVisible());
  await page.screenshot({path:'out/scenic-recovery.jpg'});
  await Promise.all([page.waitForEvent('domcontentloaded'),page.tap('#go')]);
  await ready();
  const query=new URL(page.url()).searchParams;
  assert.equal(query.get('bike'),'city');
  assert.equal(query.get('route'),'forest');
  assert(Math.abs(Number(query.get('m'))-start)<2);
  await page.tap('#go');
  await page.waitForFunction(()=>document.querySelector('progress').value>0);
  const end=await page.evaluate(()=>Math.round(document.querySelector('progress').value*960));
  console.log({start,end,errors});
  assert(Math.abs(end-start)<2);
  assert.deepEqual(errors,[]);

  // 在首次建立繪圖環境時失敗，重新載入後讓瀏覽器恢復原本的 WebGL。
  const cold=await browser.newPage({viewport:{width:480,height:320},hasTouch:true});
  cold.on('pageerror',e=>errors.push(e.message));
  await cold.addInitScript(()=>{
    if(sessionStorage.getItem('attempted'))return;
    sessionStorage.setItem('attempted','1');
    const get=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(kind,...args){
      return kind==='webgl2'?null:get.call(this,kind,...args);
    };
  });
  await cold.goto(new URL('rides.html?route=glacier&bike=city&m=411',page.url()).href);
  await cold.waitForSelector('#hint[role=alert]');
  assert.equal(await cold.locator('header button:visible').count(),0);
  assert(await cold.locator('#go:focus').count());
  assert.match(await cold.locator('#hint').innerText(),/411 公尺/);
  assert.match(await cold.locator('#hint').innerText(),/WebGL 2/);
  await Promise.all([cold.waitForEvent('domcontentloaded'),cold.tap('#go')]);
  await cold.waitForSelector('#go:enabled',{timeout:90000});
  assert(await cold.locator('#camera').isVisible());
  assert(await cold.locator('#sound').isVisible());
  assert.equal(await cold.locator('#routes [aria-pressed=true]').innerText(),'冰川湖岸');
  assert.equal(await cold.locator('#bikes [aria-pressed=true]').innerText(),'城市車');
  assert.match(await cold.locator('#hint').innerText(),/已騎 411 公尺/);
  await cold.close();

  // 已抵達的照片不依賴 WebGL。重建後回到看板，重騎不沿用上一次的終點。
  await page.goto(new URL('rides.html?route=glacier&bike=road&m=959',page.url()).href);
  await ready();
  await page.keyboard.down('w');
  await page.waitForSelector('#postcard:enabled');
  await page.keyboard.up('w');
  await page.tap('#postcard');
  await page.tap('#viewer button[type=button]');
  const offset=()=>page.locator('.photo-window').evaluate(e=>[e.scrollLeft,e.scrollTop]);
  const before=await offset();
  const lose=()=>page.evaluate(()=>document.querySelector('#view').getContext('webgl2')
    .getExtension('WEBGL_lose_context').loseContext());
  await lose();
  await page.waitForSelector('#meta[role=alert]',{state:'attached'});
  assert(await page.locator('#viewer.detail[open]').count());
  assert.deepEqual(await offset(),before);
  await page.keyboard.press('ArrowRight');
  assert.equal((await offset())[0],before[0]+72);
  await page.keyboard.press('Escape');
  await page.waitForSelector('#postcard:focus');
  assert.match(await page.locator('#meta').innerText(),/960 公尺/);
  await page.tap('#postcard');
  await page.tap('#viewer button[autofocus]');
  await Promise.all([page.waitForEvent('domcontentloaded'),page.tap('#go')]);
  await ready();
  await page.waitForSelector('#postcard:enabled');
  assert.equal(await page.locator('h1').textContent(),'抵達冰舌觀景台');
  assert.equal(await page.locator('#bikes [aria-pressed=true]').innerText(),'公路車');
  assert(!new URL(page.url()).searchParams.has('view'));
  await page.tap('#go');
  await page.keyboard.down('w');
  await page.waitForFunction(()=>document.querySelector('progress').value>.004);
  await lose();
  await page.keyboard.up('w');
  await page.waitForSelector('#hint[role=alert]');
  await Promise.all([page.waitForEvent('domcontentloaded'),page.tap('#go')]);
  await ready();
  const replay=new URL(page.url()).searchParams;
  assert(!replay.has('view')&&Number(replay.get('m'))>0&&Number(replay.get('m'))<100);
  assert.equal(await page.locator('h1').textContent(),'冰川湖岸');
  console.log('觀景台失去繪圖環境後保留紀念照、補載終點、重騎途中恢復通過');
  assert.deepEqual(errors,[]);
}finally{await browser.close()}
