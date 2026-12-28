import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';

const [tag='slope',...indices]=process.argv.slice(2);
assert(/^[a-z0-9_-]+$/i.test(tag));
const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader','--mute-audio']});
try{
  const p=await browser.newPage({viewport:{width:896,height:504}});
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-500))});
  const url=new URL('?manual=1&mode=journey&q=mid',process.env.BASE_URL||'http://127.0.0.1:5199/');
  await p.goto(url.href);
  await p.waitForFunction(()=>window.__game?.ready,null,{timeout:120000});
  for(const index of indices.length?indices.map(Number):[4,173,473]){
    assert(Number.isInteger(index)&&index>=1&&index<692);
    const result=await p.evaluate(i=>{
      const g=window.__game.game;
      g.manual=g.auto=true;
      if(g.state==='title')g.begin();
      g.trip={st:'down',i,t:100,falls:0,catches:0,s:0,h:9.5};
      g.resumeTrip();
      for(let k=0;k<36;k++)g.update(1/60);
      g.fade=1;g.hideUI=true;
      g.draw(1/60);g.draw(0);
      const {x,z}=g.phys;
      const nearby=g.life.sheep.filter(s=>Math.hypot(s.x-x,s.z-z)<60);
      const projected=nearby.flatMap(s=>{
        const q=g.camera.position.clone().set(s.x,g.data.height(s.x,s.z)+.65*s.sc,s.z).project(g.camera);
        if(Math.abs(q.x)>1||Math.abs(q.y)>1||Math.abs(q.z)>1)return [];
        return [[Math.round((q.x+1)*448),Math.round((1-q.y)*252)]];
      });
      return {i:g.jn.i,x,z,sheep:nearby.length,projected,drawn:g.life.drawnSheep,visible:g.life.sm[0].visible||g.life.farMeshes[0].visible};
    },index);
    await p.screenshot({path:`out/${tag}-p${index}.jpg`,quality:91});
    console.log(index,result);
  }
  assert.deepEqual(errors,[]);
}finally{await browser.close()}
