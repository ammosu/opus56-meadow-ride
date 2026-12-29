// 不設定起始里程，不快轉。以原版 Tour 步進、實際踩踏按鍵從起點騎到木棧台。
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {routes,bikes} from '../src/scenic/route.js';
import {mkdirSync} from 'node:fs';

const [bike='trail']=process.argv.slice(2);
assert(Object.hasOwn(bikes,bike));
const {length}=routes.glacier;
const dir='out/ride-glacier-'+bike;
mkdirSync(dir,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader','--mute-audio']});
try{
  const page=await browser.newPage({viewport:{width:900,height:540}});
  const photos=[],errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-200))});
  page.on('request',r=>{if(/glacier[^/]*\.png/.test(r.url()))photos.push(r.url())});
  const url=new URL('rides.html',process.env.BASE_URL||'http://127.0.0.1:5199/');
  url.search=new URLSearchParams({route:'glacier',bike});
  await page.goto(url.href);
  await page.waitForSelector('#go:enabled',{timeout:90000});
  assert.equal(await page.locator('#bikes [aria-pressed=true]').innerText(),bikes[bike]);
  const shot=key=>page.screenshot({path:dir+'/'+key+'.jpg',quality:93});
  await shot('menu');
  await page.keyboard.down('w');
  const start=Date.now();
  let previous=-1;
  for(let m=0;m<length;m+=80){
    await page.waitForFunction(({m,length})=>document.querySelector('progress').value*length>=m&&document.body.classList.contains('play'),{m,length},{timeout:180000});
    const [position,speed]=await page.evaluate(length=>[document.querySelector('progress').value*length,Number(document.querySelector('#speed').textContent)],length);
    assert(position>=m-.01&&position>previous&&position<m+30);
    previous=position;
    if(m<length-200)assert.equal(photos.length,0);
    if(m>length-130)assert.equal(photos.length,1);
    await shot('m'+String(m).padStart(3,'0'));
    console.log(bike,Math.round(position),'m',speed,'km/h',Math.round((Date.now()-start)/1000),'s');
    if(m===240||m===640)await page.keyboard.press('c');
  }
  await page.waitForFunction(()=>document.querySelector('h1').textContent==='抵達冰舌觀景台',null,{timeout:180000});
  await page.keyboard.up('w');
  await page.waitForSelector('#postcard:enabled');
  assert.equal(await page.locator('progress').evaluate(e=>e.value),1);
  assert.equal(photos.length,1);
  await shot('finish');
  await page.locator('#postcard').click();
  await page.waitForSelector('#viewer img');
  await shot('photo');
  await page.keyboard.press('Escape');
  await page.locator('#go').click();
  await page.waitForFunction(()=>document.querySelector('progress').value<.01);
  await shot('replay');
  assert.deepEqual(errors,[]);
  console.log(bikes[bike],length,'公尺全程、照片、重騎通過');
}finally{await browser.close()}
