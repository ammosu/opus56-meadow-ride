import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';

const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader','--mute-audio']});
try{
  const page=await browser.newPage({viewport:{width:800,height:500}});
  const errors=[],files=[];
  page.on('request',r=>{if(/\.(mp3|wav|ogg)$/.test(r.url()))files.push(new URL(r.url()).pathname)});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  // 瀏覽器輸出保持靜音。只檢查 Web Audio 狀態與實際建立的音源。
  await page.addInitScript(()=>{
    window.sounds=0;
    window.AudioContext=class extends AudioContext{
      constructor(...args){super(...args);window.testAudio=this}
      createBufferSource(){window.sounds++;return super.createBufferSource()}
      createOscillator(){window.sounds++;return super.createOscillator()}
    };
  });
  await page.goto(new URL('rides.html?route=forest',process.env.BASE_URL||'http://127.0.0.1:5199/').href);
  await page.waitForSelector('#go:enabled',{timeout:90000});
  const click=name=>page.locator('#'+name).click();
  const expectState=state=>page.waitForFunction(value=>window.testAudio?.state===value,state,{timeout:7000});
  const count=()=>page.evaluate(()=>window.sounds);
  await click('sound');
  assert.equal(await count(),0);
  assert.deepEqual(files,[]);
  await click('go');
  await expectState('running');
  await page.waitForFunction(()=>window.sounds===6);
  const n=await count();
  await page.keyboard.press('f');
  await page.waitForFunction(n=>window.sounds>n,n);
  await page.keyboard.press('m');
  await expectState('suspended');
  const before=await count();
  await page.keyboard.press('f');
  await page.keyboard.down('w');
  await page.waitForFunction(()=>+document.querySelector('#speed').textContent>=5);
  await page.keyboard.up('w');
  await page.keyboard.press('f');
  await click('menu');
  await click('go');
  await expectState('suspended');
  assert.equal(await count(),before);
  await click('sound');
  await expectState('running');
  await click('menu');
  await expectState('suspended');
  await click('go');
  await expectState('running');
  console.log('開啟、按鈴、靜音中騎行與暫停續騎通過',await count(),'個音源');
  assert.equal(files.length,12);
  assert(files.every(file=>file.includes('/audio/scenic/')));
  assert(files.some(file=>file.endsWith('/forest.mp3')));
  assert.deepEqual(errors,[]);
}finally{await browser.close()}
