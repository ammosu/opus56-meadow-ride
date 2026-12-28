import assert from 'node:assert/strict';
import {Group} from 'three';
import {BankEgrets} from '../src/scenic/egrets.js';
import {Route} from '../src/scenic/route.js';
import {chromium} from 'playwright-core';

for(const key of ['coast','river']){
  const r=new Route(key);
  const birds=new BankEgrets(new Group(),new Group(),r);
  for(const b of birds.birds){
    const rest=b.post-5;
    for(let i=0;i<=400;i++){
      birds.update(rest,i*.05,0,i===1);
      const geo=birds.mesh.geometry;
      for(let j=0;j<geo.instanceCount;j++){
        const a=geo.attributes.iA,s=-a.getX(j);
        assert(Number.isFinite(a.getW(j)));
        assert(-a.getZ(j)-r.bend(s)>r.width+.29);
        assert(a.getY(j)>r.level(s)+1);
      }
      if(i===30)assert(b.start!==null);
    }
    assert.equal(b.start,null);
    birds.reset();
    assert(birds.birds.every(c=>c.rest===0&&c.start===null));
  }
  console.log(key,birds.birds.length,'flight paths and landing OK');
}
if(!process.argv.includes('--views'))process.exit(0);
const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader','--mute-audio']});
try{
  for(const key of ['coast','river']){
    const p=await browser.newPage({viewport:{width:960,height:600}});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
    await p.goto(new URL('rides.html?route='+key+'&m='+(key==='coast'?10:7.5),process.env.BASE_URL||'http://127.0.0.1:5199/').href);
    await p.waitForSelector('#go:enabled',{timeout:90000});
    await p.locator('#go').click();
    await p.keyboard.press('h');
    await p.waitForSelector('body.clear',{state:'attached'});
    await p.screenshot({path:'out/'+key+'-perch.jpg',quality:93});
    await p.keyboard.press('f');
    await p.evaluate(async()=>{
      let t=0,last=performance.now();
      while(t<.92){
        const now=await new Promise(resolve=>requestAnimationFrame(resolve));
        t+=Math.min(.1,(now-last)/1000);last=now;
      }
    });
    await p.screenshot({path:'out/'+key+'-flight.jpg',quality:93});
    await p.close();
    assert.deepEqual(errors,[]);
  }
}finally{await browser.close()}
