import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';

const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader','--mute-audio']});
try{
  const p=await browser.newPage({viewport:{width:960,height:630}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  const [route='coast',distance='582',tag='look']=process.argv.slice(2);
  const url=new URL('rides.html',process.env.BASE_URL||'http://127.0.0.1:5199/');
  url.search=new URLSearchParams({route,m:distance});
  await p.goto(url.href);
  await p.waitForSelector('#go:enabled',{timeout:90000});
  await p.locator('#go').click();
  for(const [direction,x,y] of [['sea',350,0],['wheel',-338,430],['right',337,0],['reset',-349,-430]]){
    const sx=460,sy=105;
    await p.mouse.move(sx,sy);await p.mouse.down();
    await p.mouse.move(sx+x,sy+y,{steps:7});await p.mouse.up();
    await p.evaluate(async()=>{
      for(let i=0;i<10;i++)await new Promise(resolve=>requestAnimationFrame(resolve));
    });
    await p.screenshot({path:`out/${tag}-${direction}.jpg`,quality:92});
  }
  assert.deepEqual(errors,[]);
}finally{await browser.close()}
