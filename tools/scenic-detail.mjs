// 固定時步比較行進中的煞車線、車架和手，避免不同截圖取到不同路段。
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import {routes} from '../src/scenic/route.js';
const [tag='detail',route='river',...ratios]=process.argv.slice(2);
assert(/^[-a-z0-9_]+$/i.test(tag)&&Object.hasOwn(routes,route));
const b=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader','--mute-audio']});
try{
  for(const dpr of ratios.length?ratios.map(Number):[1,1.4]){
    const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:dpr,hasTouch:true});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',e=>{if(e.type()==='error')errors.push(e.text())});
    await p.addInitScript(()=>{
      const raf=window.requestAnimationFrame.bind(window);
      let frame,t=0;
      window.requestAnimationFrame=callback=>{
        if(!frame)return raf(now=>{t=now;frame=callback;callback(t)});
        frame=callback;
      };
      window.step=async n=>{
        for(let i=0;i<n;i++)await new Promise(done=>raf(()=>{frame(t+=1000/30);done()}));
      };
    });
    const url=new URL('rides.html',process.env.BASE_URL||'http://127.0.0.1:5199/');
    url.search=new URLSearchParams({route,m:20});
    await p.goto(url.href);
    await p.waitForSelector('#go:enabled',{timeout:90000});
    assert.equal(await p.locator('h1').textContent(),routes[route].name);
    await p.keyboard.down('w');
    await p.keyboard.press('h');
    await p.evaluate(()=>step(28));
    const stats=await p.evaluate(()=>{
      const c=document.querySelector('canvas');
      return [c.width,c.height,document.querySelector('#speed').textContent];
    });
    console.log(route,dpr,stats);
    assert(+stats[2]>5);
    await p.screenshot({path:`out/${tag}-${route}-${dpr}.jpg`,quality:98,scale:'css'});
    assert.deepEqual(errors,[]);
    await p.close();
  }
}finally{await b.close()}
