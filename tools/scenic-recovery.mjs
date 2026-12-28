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
}finally{await browser.close()}
