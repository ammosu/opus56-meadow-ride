import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {routes,bikes} from '../src/scenic/route.js';

const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader','--mute-audio']});
try{
  const page=await browser.newPage({viewport:{width:720,height:450},hasTouch:true});
  const errors=[];
  const photos=[];
  page.on('request',r=>{if(/glacier[^/]*\.png/.test(r.url()))photos.push(r.url())});
  page.on('console',m=>{if(m.type()==='error'||m.text().includes('texture units'))errors.push(m.text().slice(-480))});
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(60000);
  const wait=async()=>page.waitForSelector('#go:enabled');
  const choices=Object.keys(bikes);
  for(const [route,data] of Object.entries(routes)){
    const url=new URL('rides.html',process.env.BASE_URL||'http://127.0.0.1:5199/');
    url.search=new URLSearchParams({route,m:Math.floor(data.length*.4)});
    await page.goto(url.href);
    const first=choices.indexOf(data.bike);
    for(let i=0;i<choices.length;i++){
      const bike=choices[(first+i)%choices.length];
      await wait();
      assert.equal(await page.locator('#routes [aria-pressed=true]').textContent(),data.name);
      assert.equal(await page.locator('#bikes [aria-pressed=true]').textContent(),bikes[bike]);
      const start=Number(new URL(page.url()).searchParams.get('m'));
      await page.keyboard.down('w');
      await page.waitForFunction(s=>parseFloat(document.querySelector('progress').value)*document.querySelector('progress').max>s,
        (start+2)/data.length);
      await page.keyboard.up('w');
      await page.keyboard.press('f');
      await page.screenshot({path:`out/mix-${route}-${bike}.jpg`,quality:90});
      await page.locator('#menu').tap();
      await page.waitForSelector('main:visible');
      const actual=await page.locator('#progress span').textContent();
      console.log(data.name,bikes[bike],actual);
      if(i+1<choices.length){
        const next=choices[(first+i+1)%choices.length];
        await page.locator('#bikes button').getByText(bikes[next],{exact:true}).tap();
        await page.waitForURL(u=>u.searchParams.get('bike')===next);
        const resumed=Number(new URL(page.url()).searchParams.get('m'));
        assert(resumed>start+2&&Math.abs(resumed-Number(actual.match(/(\d+) \//)[1]))<1.2);
      }
    }
  }
  assert.deepEqual(photos,[],'原路線及冰川湖岸前半段不應載入照片');
  assert.deepEqual(errors,[]);
}finally{await browser.close()}
