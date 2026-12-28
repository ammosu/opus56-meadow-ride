import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {createServer} from 'vite';
import {Quaternion,Vector3} from 'three';
import {Route} from '../src/scenic/route.js';
import {Ambience} from '../src/scenic/ambience.js';

const axis=new Vector3(0,1,0);
const cam={quaternion:new Quaternion().setFromAxisAngle(axis,Math.PI/2)};
const forest=new Ambience(new Route('forest')),river=new Ambience(new Route('river'));
assert.equal(forest.update({},cam,183,1).nearWater,0);
assert(river.update({},cam,651,2).gust>.22);
assert(river.update({},cam,665,2).gust<.13);
assert(river.env.waterPan>.5);
let attempts=0;
const blocked={ctx:{},loop(){attempts++;throw Error('no audio')}};
const coast=new Ambience(new Route('coast'));
for(let t=0;t<2;t+=.01)coast.update(blocked,cam,0,t);
assert.equal(attempts,1);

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
    const {Sound}=await import('/src/game/audio.js');
    const {Ambience}=await import('/src/scenic/ambience.js');
    const {Route}=await import('/src/scenic/route.js');
    const results=[];
    const coast=new Route('coast');
    // 起點靠著海灣，正對水面的方向要垂直於當地海岸線。
    const facingSea=-Math.atan2(coast.bend(4)-coast.bend(-4),8);
    for(const y of [facingSea+Math.PI/2,facingSea,facingSea-Math.PI/2]){
      const ctx=new OfflineAudioContext(2,44100*2,44100);
      const sound=new Sound(),ambience=new Ambience(coast);
      sound.open(ctx);
      const camera={quaternion:{x:0,y:Math.sin(y/2),z:0,w:Math.cos(y/2)}};
      ambience.update(sound,camera,0,.93);
      const out=await ctx.startRendering();
      const rms=[0,1].map(i=>{
        const values=out.getChannelData(i).subarray(22050);
        return Math.sqrt(values.reduce((a,x)=>a+x*x,0)/values.length);
      });
      results.push({pan:ambience.env.waterPan,rms});
    }
    return results;
  });
  console.log(results);
  for(const {rms} of results)assert(rms.every(v=>v>.0001&&v<.12));
  const [right,front,left]=results.map(({rms:[l,r]})=>r/l);
  assert(right>1.6&&Math.abs(front-1)<.04&&left<.62);
}finally{
  await browser?.close();
  await server.close();
}
