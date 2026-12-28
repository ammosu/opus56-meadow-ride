import {ForestDeer,glades} from '../src/scenic/deer.js';
import {Route} from '../src/scenic/route.js';
import {Group,Vector3} from 'three';
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';

const route=new Route('forest');
for(const trigger of ['bell','wheel']){
  for(const hz of [10,60,120]){
    const herd=new ForestDeer(new Group(),new Group(),route);
    let minEdge=Infinity;
    for(const spot of glades){
      for(let i=0;i<=5*hz;i++){
        const t=i/hz;
        herd.update(spot.s-5,t,trigger==='wheel'?6:0,trigger==='bell'&&i===1);
        const {mesh,depth}=herd;
        assert(mesh.count>0 && mesh.count<=mesh.instanceMatrix.count);
        assert.equal(mesh.count,depth.count);
        const matrices=mesh.instanceMatrix.array;
        for(let n=0;n<mesh.count;n++){
          const {x,y,z}=new Vector3().fromArray(matrices,n*16+12);
          assert(Number.isFinite(x+y+z));
          minEdge=Math.min(minEdge,Math.abs(z+route.bend(-x))-route.width);
        }
      }
    }
    for(const a of herd.animals)assert(a.distance>5&&a.distance<=6);
    herd.reset();
    herd.update(6,0,0,false);
    assert(herd.animals.every(a=>a.start===null && !a.distance && !a.speed && !a.alert));
    assert(minEdge>0);
    console.log(trigger,hz,'Hz 距離路邊最少',minEdge.toFixed(2),'m');
  }
}
if(!process.argv.includes('--views'))process.exit(0);
const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader','--mute-audio']});
try{
  const p=await browser.newPage({viewport:{width:1024,height:640}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  for(const h of [glades[0],glades.at(-1)]){
    await p.goto(new URL('rides.html?route=forest&m='+(h.s-5),process.env.BASE_URL||'http://127.0.0.1:5199/').href);
    await p.waitForSelector('#go:enabled',{timeout:90000});
    await p.locator('#go').click();
    await p.keyboard.press('h');
    await p.waitForSelector('body.clear',{state:'attached'});
    const shot=name=>p.screenshot({path:'out/deer-'+h.s+'-'+name+'.jpg',quality:94});
    await shot('graze');
    await p.keyboard.press('f');
    for(const [name,duration] of [['look',.30],['retreat',1.1],['rest',2.4]]){
      await p.evaluate(async duration=>{
        let t=0,last=performance.now();
        while(t<duration){
          const now=await new Promise(resolve=>requestAnimationFrame(resolve));
          t+=Math.min(.1,(now-last)/1000);last=now;
        }
      },duration);
      await shot(name);
    }
  }
  assert.deepEqual(errors,[]);
}finally{await browser.close()}
