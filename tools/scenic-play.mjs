import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
const b=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader','--mute-audio']});
try {
 for (const k of process.argv.length>2?process.argv.slice(2):['coast','river','forest']){
 const p=await b.newPage({viewport:{width:840,height:540},hasTouch:true});
 const errors=[];
 p.on('console',m=>{if(m.type()==='error'||m.type()==='warning'&&m.text().includes('GL_')){if(errors.length<2)console.log(m.text().slice(-750));errors.push(m.text())}});
 p.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)});
 const url=(process.env.BASE_URL||'http://127.0.0.1:5199/')+'rides.html?route='+k;
 await p.goto(url);
 await p.waitForFunction(()=>!document.querySelector('#go').disabled,null,{timeout:60000});
 await p.screenshot({path:'out/'+k+'-menu.jpg'});
 await p.locator('#go').click({timeout:45000});
 await p.keyboard.down('w');
 await p.waitForFunction(()=>Number(document.querySelector('#speed').textContent)>1,null,{timeout:60000});
 await p.screenshot({path:'out/'+k+'.jpg'});
 console.log(k,await p.locator('footer').innerText(),errors.length);
 await p.keyboard.up('w');
 await p.keyboard.press('Escape');
 await p.waitForSelector('main:visible');
 assert.equal(await p.locator('#go').textContent(),'繼續騎行');
 await p.setViewportSize({width:432,height:768});
 await p.locator('#go').tap();
 const session=await p.context().newCDPSession(p);
 await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:355,y:510}]});
 await p.waitForFunction(()=>Number(document.querySelector('#speed').textContent)>5);
 await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 await p.locator('#camera').tap();
 await p.locator('#menu').tap();
 await p.waitForSelector('main:visible');
 if(k==='coast'){
   await p.goto(url+'&m=110');
   await p.waitForSelector('#go:enabled');
   await p.locator('#go').click();
   await p.keyboard.press('h');
   await p.waitForSelector('body.clear',{state:'attached'});
   await p.keyboard.press('Escape');
   await p.waitForSelector('main:visible');
   await p.locator('#routes button').nth(1).click();
   await p.waitForSelector('dialog[open]');
   assert.match(await p.locator('#loss').textContent(),/110/);
   await p.keyboard.press('Escape');
   await p.waitForSelector('dialog',{state:'hidden'});
   await p.locator('#bikes button').nth(1).click();
   await p.waitForURL(/bike=city/);
   await p.waitForSelector('#go:enabled');
   assert.equal(await p.locator('#go').textContent(),'繼續騎行');
   assert(Math.abs(Number(new URL(p.url()).searchParams.get('m'))-110)<2);
   await p.locator('#sound').click();
   assert.equal(await p.locator('#sound').textContent(),'靜音');
   await p.locator('#routes button').nth(1).tap();
   await p.locator('button[value=switch]').tap();
   await p.waitForURL(/route=river/);
   await p.waitForSelector('#go:enabled');
   assert.equal(await p.locator('#go').textContent(),'出發');
   await p.goto(url+'&m=1439');
   await p.waitForSelector('#go:enabled');
   await p.keyboard.down('w');
   await p.waitForFunction(()=>document.querySelector('h1').textContent==='抵達白浪岬');
   await p.keyboard.up('w');
   await p.locator('#go').click();
   await p.waitForFunction(()=>document.querySelector('progress').value<.01);
   console.log('swap, pause, audio toggle, finish and restart OK');
 }
 await p.close();
 assert.equal(errors.length,0);
 }
}finally{await b.close()}
