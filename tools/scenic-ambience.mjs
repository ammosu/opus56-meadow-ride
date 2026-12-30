import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {createServer} from 'vite';
import {Quaternion,Vector3} from 'three';
import {Route} from '../src/scenic/route.js';
import {Ambience} from '../src/scenic/ambience.js';

const axis=new Vector3(0,1,0);
const cam={quaternion:new Quaternion().setFromAxisAngle(axis,Math.PI/2)};
const forest=new Ambience(new Route('forest')),river=new Ambience(new Route('river'));
assert.equal(forest.update(cam,183,1).nearWater,0);
assert(river.update(cam,651,2).gust>.22);
assert(river.update(cam,665,2).gust<.13);
assert(river.env.waterPan>.5);


// 只在離線音訊節點渲染，不透過喇叭播放。沿岸、面海、背向來路各算一次。
const server=await createServer({server:{host:'127.0.0.1',port:5212,hmr:false,open:false}});
let browser;
try{
  await server.listen();
  browser=await chromium.launch({executablePath:process.env.CHROME,args:['--mute-audio']});
  const page=await browser.newPage();
  await page.route('**/silent.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}));
  await page.goto(new URL('silent.html',server.resolvedUrls.local[0]).href);
  const results=await page.evaluate(async()=>{
    const {ScenicSound}=await import('/src/scenic/sound.js');
    const {Ambience}=await import('/src/scenic/ambience.js');
    const {Route}=await import('/src/scenic/route.js');
    const results=[];
    const coast=new Route('coast');
    // 起點靠著海灣，正對水面的方向要垂直於當地海岸線。
    const facingSea=-Math.atan2(coast.bend(4)-coast.bend(-4),8);
    for(const y of [facingSea+Math.PI/2,facingSea,facingSea-Math.PI/2]){
      const ctx=new OfflineAudioContext(2,44100*2,44100);
      const sound=new ScenicSound(coast,'road'),ambience=new Ambience(coast);
      sound.open(ctx);
      await sound.ready;
      if(sound.buffers.size!==12)throw Error([...sound.buffers.keys()].join(','));
      const camera={quaternion:{x:0,y:Math.sin(y/2),z:0,w:Math.cos(y/2)}};
      sound.update(.04,{speed:0,ground:1,cad:0},ambience.update(camera,0,.93));
      const out=await ctx.startRendering();
      const rms=[0,1].map(i=>{
        const values=out.getChannelData(i).subarray(22050);
        return Math.sqrt(values.reduce((a,x)=>a+x*x,0)/values.length);
      });
      results.push({pan:ambience.env.waterPan,rms});
    }
    for(const id of ['river','forest','glacier']){
      const route=new Route(id),ctx=new OfflineAudioContext(2,44100,44100);
      const sound=new ScenicSound(route,route.bike);
      sound.open(ctx);
      await sound.ready;
      if(!sound.buffers.has(id)||sound.buffers.size!==(id==='forest'?12:13))throw Error(id);
      const env=new Ambience(route).update({quaternion:{x:0,y:0,z:0,w:1}},100,1);
      sound.update(.05,{speed:8,ground:1,cad:80,crank:0},env);
      sound.event({type:'bell'});
      const out=await ctx.startRendering();
      const peak=out.getChannelData(0).reduce((a,v)=>Math.max(a,Math.abs(v)),0);
      if(!(peak>.1&&peak<1))throw Error(id+' peak '+peak);
    }
    return results;
  });
  // 單一音檔離線時，不能連帶讓整條路線靜音，也不要每幀重送請求。
  let attempts=0;
  await page.route('**/audio/scenic/air.mp3',r=>{attempts++;return r.abort()});
  const remaining=await page.evaluate(async()=>{
    const {ScenicSound}=await import('/src/scenic/sound.js');
    const {Route}=await import('/src/scenic/route.js');
    const sound=new ScenicSound(new Route('forest'),'trail');
    const ctx=new OfflineAudioContext(2,44100,44100);
    sound.open(ctx);
    sound.event({type:'bell'});
    await sound.ready;
    for(let i=0;i<60;i++)sound.update(.04,{speed:0,ground:1,cad:0},{gust:.4});
    const out=await ctx.startRendering();
    return [sound.buffers.size,sound.loops.has('air'),out.getChannelData(0).some(x=>Math.abs(x)>.1)];
  });
  assert.equal(attempts,1);
  assert.deepEqual(remaining,[11,false,true]);
  console.log(results);
  for(const {rms} of results)assert(rms.every(v=>v>.0001&&v<.12));
  const [right,front,left]=results.map(({rms:[l,r]})=>r/l);
  assert(right>1.6&&Math.abs(front-1)<.04&&left<.62);
}finally{
  await browser?.close();
  await server.close();
}
