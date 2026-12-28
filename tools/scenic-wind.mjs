import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const b=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader','--mute-audio']});
try{
  const p=await b.newPage({viewport:{width:768,height:480},hasTouch:true});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',e=>{if(e.type()==='error')errors.push(e.text())});
  await p.addInitScript(()=>{
    const gl=WebGL2RenderingContext.prototype;
    const locate=gl.getUniformLocation,send=gl.uniform1f;
    const wind=new Map();
    window.windValues=()=>[...wind.values()];
    gl.getUniformLocation=function(program,name){
      const slot=locate.call(this,program,name);
      if(name==='uBreeze'&&slot)wind.set(slot,null);
      return slot;
    };
    gl.uniform1f=function(slot,val){
      if(wind.has(slot))wind.set(slot,val);
      return send.call(this,slot,val);
    };
  });
  const url=new URL('rides.html?route=forest&m=314',process.env.BASE_URL||'http://127.0.0.1:5199/');
  await p.goto(url.href);
  await p.waitForSelector('#go:enabled',{timeout:90000});
  await p.locator('#go').tap();
  for(const pref of ['no-preference','reduce','no-preference']){
    await p.emulateMedia({reducedMotion:pref});
    await p.waitForFunction(expect=>{
      const values=windValues();
      return values.length>=2&&values.every(v=>v===expect);
    },pref==='reduce'?0:1,{timeout:15000});
    console.log(pref,await p.evaluate(()=>windValues()));
  }
  assert.deepEqual(errors,[]);
}finally{await b.close()}
