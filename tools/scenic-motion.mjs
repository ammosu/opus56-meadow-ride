import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {routes} from '../src/scenic/route.js';

const [tag='moving',...keys]=process.argv.slice(2);
assert(/^[a-z0-9_-]+$/i.test(tag));
const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader','--mute-audio']});
try{
  for(const key of keys.length?keys:Object.keys(routes)){
    assert(Object.hasOwn(routes,key));
    const p=await browser.newPage({viewport:{width:832,height:520}});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-450))});
    const url=new URL('rides.html',process.env.BASE_URL||'http://127.0.0.1:5199/');
    url.search=new URLSearchParams({route:key,m:{coast:288,river:642,forest:182,glacier:416}[key]});
    await p.goto(url.href);
    await p.waitForSelector('#go:enabled',{timeout:90000});
    const {keyboard:k}=p;
    const shot=async label=>{
      const v=await p.locator('#speed').textContent();
      await p.screenshot({path:`out/${tag}-${key}-${label}.jpg`,quality:93});
      console.log(key,label,v,await p.locator('#progress span').textContent());
    };
    const frame=async n=>p.evaluate(async n=>{
      for(let i=0;i<n;i++)await new Promise(resolve=>requestAnimationFrame(resolve));
    },n);
    await k.down('w');await k.down('Shift');
    await p.waitForFunction(()=>Number(document.querySelector('#speed').textContent)>=24,null,{timeout:90000});
    await shot('sprint');
    await k.down('d');await frame(4);
    await shot('steer');
    await k.up('d');
    await k.press('c');await frame(4);
    await shot('chase');
    await p.setViewportSize({width:390,height:760});
    await k.press('c');await frame(4);
    await k.down('a');await frame(5);
    await shot('portrait');
    await k.up('a');await k.up('w');await k.up('Shift');
    await k.down('s');await frame(3);
    await shot('brake');
    await p.waitForFunction(()=>Number(document.querySelector('#speed').textContent)<2,null,{timeout:60000});
    await k.up('s');await k.press('Escape');
    await p.waitForSelector('main:visible');
    await p.close();
    assert.deepEqual(errors,[]);
  }
}finally{await browser.close()}
