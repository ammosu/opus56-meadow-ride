// 以同一個鏡頭比較林冠光影，改動只在測試伺服器中生效。
import {createServer} from 'vite';
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const [tag='sun',...samples]=process.argv.slice(2);
assert(/^[a-z0-9_-]+$/i.test(tag));
const server=await createServer({
  server:{host:'127.0.0.1',port:5210,hmr:false,open:false},
  plugins:[{name:'sample-light',transform(code,id){
    if(!id.endsWith('/src/scenic/main.js'))return;
    return code.replace('function frame(now)',`
      window.sampleLight=async hour=>{
        route.hour=hour;
        for(let i=0;i<7;i++){
          redraw=true;
          await new Promise(resolve=>requestAnimationFrame(resolve));
        }
      };
      function frame(now)`);
  }}]
});
let browser;
try{
  await server.listen();
  browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader','--mute-audio']});
  const page=await browser.newPage({viewport:{width:800,height:520}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  for(const m of (samples.length?samples.map(Number):[0,190,835])){
    const url=new URL('rides.html?route=forest&m='+m,server.resolvedUrls.local[0]);
    await page.goto(url.href);
    await page.waitForSelector('#go:enabled',{timeout:60000});
    await page.addStyleTag({content:'header,main,footer,body::before{display:none!important}'});
    for(const h of [10.65,13.7,15.6,16.85]){
      await page.evaluate(h=>window.sampleLight(h),h);
      await page.screenshot({path:`out/${tag}-${m}-${h}.jpg`,quality:93});
    }
    console.log('杉林',m);
  }
  assert.deepEqual(errors,[]);
}finally{
  await browser?.close();
  await server.close();
}
