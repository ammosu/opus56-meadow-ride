import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {routes} from '../src/scenic/route.js';

// 計算實際送出的指令，包括陰影和後製。軟體 WebGL 的時間不當作手機幀率。
const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader','--mute-audio']});
try{
  for(const [route,{length}] of Object.entries(routes)){
    if(process.argv.length>2&&!process.argv.slice(2).includes(route))continue;
    const p=await browser.newPage({viewport:{width:768,height:480},hasTouch:true});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
    await p.addInitScript(()=>{
      const gl=WebGL2RenderingContext.prototype;
      let calls=0,tris=0;
      const bins=new Map();
      for(const method of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
        const fn=gl[method];
        gl[method]=function(...args){
          calls++;
          if(args[0]===this.TRIANGLES){
            const faces=args[method.includes('Arrays')?2:1]/3;
            const copies=method.endsWith('Instanced')?args.at(-1):1;
            tris+=faces*copies;
            bins.set(faces,(bins.get(faces)||0)+faces*copies);
          }
          return fn.apply(this,args);
        };
      }
      window.readDraws=()=>{
        const top=Array.from(bins.entries()).sort((a,b)=>b[1]-a[1]).slice(0,6);
        const result={calls,tris,top};
        calls=tris=0;bins.clear();
        return result;
      };
    });
    const url=new URL('rides.html',process.env.BASE_URL||'http://127.0.0.1:5199/');
    url.search=new URLSearchParams({route,m:length*.4});
    await p.goto(url.href);
    await p.waitForSelector('#go:enabled',{timeout:90000});
    const startup=await p.evaluate(()=>({draws:window.readDraws().calls,ms:Math.round(performance.now())}));
    await p.keyboard.down('w');
    const sample=await p.evaluate(async()=>{
      const frames=[];
      for(let i=0;i<15;i++){
        await new Promise(resolve=>requestAnimationFrame(resolve));
        const stats=window.readDraws();
        if(i>=4)frames.push(stats);
      }
      return frames.sort((a,b)=>a.tris-b.tris)[5];
    });
    assert(sample.tris>0);
    console.log(route,JSON.stringify({startup,...sample}));
    await p.close();
    assert.deepEqual(errors,[]);
  }
}finally{await browser.close()}
