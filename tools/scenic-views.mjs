import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { routes } from '../src/scenic/route.js';

// 固定起點與尺寸，在第一個已完成的畫面比較車把、路面及地平線。
const reference=process.argv.includes('--reference');
const sizes=reference?[[672,840],[390,844]]:[[960,600],[432,768]];
const [tag='view', distance='0', ...keys]=process.argv.slice(2).filter(x=>x!=='--reference');
assert(/^[a-z0-9_-]+$/i.test(tag) && Number.isFinite(+distance));
const browser=await chromium.launch({executablePath:process.env.CHROME,
  args:['--enable-unsafe-swiftshader','--mute-audio']});
try {
  for(const key of keys.length?keys:Object.keys(routes)){
    assert(Object.hasOwn(routes,key));
    const errors=[];
    const page=await browser.newPage({viewport:{width:960,height:600}});
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
    const url=new URL('rides.html',process.env.BASE_URL||'http://127.0.0.1:5199/');
    url.search=new URLSearchParams({route:key,m:distance});
    await page.goto(url.href);
    await page.waitForSelector('#go:enabled',{timeout:90000});
    await page.addStyleTag({content:'header,main,footer,body::before{display:none!important}'});
    for(const [width,height] of sizes){
      await page.setViewportSize({width,height});
      await page.waitForFunction(w=>innerWidth===w,width);
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
      const path=`out/${tag}-${key}-${width}.jpg`;
      await page.screenshot({path,quality:94});
      console.log(path);
    }
    await page.close();
    assert.deepEqual(errors,[]);
  }
}finally{await browser.close()}
