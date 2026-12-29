import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {routes} from '../src/scenic/route.js';

const [tag='control',...keys]=process.argv.slice(2);
assert(/^[a-z0-9_-]+$/i.test(tag));
const b=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader','--mute-audio']});
try{
  for(const route of keys.length?keys:Object.keys(routes)){
    assert(Object.hasOwn(routes,route));
    const p=await b.newPage({viewport:{width:1024,height:1280},deviceScaleFactor:1.4});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
    const url=new URL('rides.html',process.env.BASE_URL||'http://127.0.0.1:5199/');
    url.search=new URLSearchParams({route,m:{coast:103,forest:835,river:0,glacier:416}[route]});
    await p.goto(url.href);
    await p.waitForSelector('#go:enabled',{timeout:90000});
    await p.locator('#go').click();
    await p.keyboard.press('h');
    await p.waitForSelector('body.clear',{state:'attached'});
    for(const pose of ['rest','brake']){
      if(pose==='brake')await p.keyboard.down('s');
      await p.evaluate(async()=>{
        for(let i=0;i<8;i++)await new Promise(resolve=>requestAnimationFrame(resolve));
      });
      const path=`out/${tag}-${route}-${pose}.jpg`;
      await p.screenshot({path,quality:96,scale:'css',clip:{x:0,y:555,width:1024,height:590}});
      console.log(path);
    }
    assert.deepEqual(errors,[]);
    await p.close();
  }
}finally{await b.close()}
