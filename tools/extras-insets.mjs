// 瀏海、底部手勢區和翻轉。每個尺寸檢查真實按鈕碰得到的區域，再用同一指距下拉。
// node tools/extras-insets.mjs insets send/send-key [inspect]
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { user,load } from './extras-job-controls.mjs';
const [tag='safe',source='send/send-key',inspect]=process.argv.slice(2);
const data=load(source,'late');
const sizes=[[390,844,47,0,34,0],[844,390,0,47,21,47],[375,812,44,0,34,0],[812,375,0,44,21,44],
  [393,852,59,0,34,0],[852,393,0,59,21,59],[780,360,0,32,16,0],[800,360,0,0,16,32]];
const dir='out/extras/'+tag+'/safe';
await user('touch',dir,async({p,c,read,reload,action,go,choose})=>{
  await reload(data);
  const cdp=await p.context().newCDPSession(p);
  const log=[];
  const fit=async ([width,height,top,right,bottom,left],live=false)=>{
    const insets={top,right,bottom,left};
    await p.setViewportSize({width,height});
    await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets});
    // 瀏覽器完成 resize 前畫的那一格可能又被清掉。相機比例已跟上後才檢查。
    await p.waitForFunction(([w,h])=>innerWidth===w&&innerHeight===h&&
      Math.abs(__game.game.camera.aspect-w/h)<1e-6,[width,height]);
    await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
    if(!live)await c.tick(4,true);
    const actual=await p.evaluate(()=>{
      const e=document.createElement('div');
      e.style.cssText='position:fixed;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';
      document.body.append(e);
      const r=getComputedStyle(e);
      const v=[innerWidth,innerHeight,r.paddingTop,r.paddingRight,r.paddingBottom,r.paddingLeft].map(parseFloat);
      e.remove();return v;
    });
    assert.deepEqual(actual,[width,height,top,right,bottom,left],'確認安全內距已生效');
    return insets;
  };
  const check=async (name,selector,brake=false)=>{
    for(const size of sizes){
      const [w,h]=size,edge=await fit(size);
      const r=await p.evaluate(async({selector,edge})=>{
        await document.fonts.ready;
        const buttons=[...document.querySelectorAll(selector)].filter(b=>b.checkVisibility());
        const cuts=[], covered=[];
        for(const b of buttons){
          const a=b.getBoundingClientRect();
          if(a.top<edge.top-.5||a.bottom>innerHeight-edge.bottom+.5||a.left<edge.left-.5||a.right>innerWidth-edge.right+.5)
            cuts.push([b.innerText,...[a.left,a.top,a.right,a.bottom].map(Math.round)]);
          if(b.matches('button:not([disabled])')&&!b.contains(document.elementFromPoint(a.left+a.width/2,a.top+a.height/2)))covered.push(b.innerText);
        }
        const b=document.querySelector('.ex-book[open]');
        return {buttons:buttons.length,cuts,covered,scroll:b?b.scrollHeight-b.clientHeight:0};
      },{selector,edge});
      assert(r.buttons>0);
      if(brake){
        const finger=dy=>[{id:1,x:Math.round(w*.67),y:h-edge.bottom-42+dy}];
        await c.send('touchStart',finger(0));await c.tick(2);
        await c.send('touchMove',finger(4));await c.tick(2);
        r.jitter=await p.evaluate(()=>__game.game.input.out.brake);
        await c.send('touchMove',finger(39));await c.tick(3);
        r.brake=await p.evaluate(()=>__game.game.input.out.brake);
      }
      if([390,844,852,780].includes(w))await c.shot(name+'-'+w);
      if(brake){await c.send('touchEnd');await c.tick(2);}
      const row={name,w,h,...r};
      row.issue=!!(r.cuts.length||r.covered.length||r.scroll>1||brake&&(r.jitter!==0||r.brake!==1));
      if(row.issue)console.log('超出',JSON.stringify(row));
      log.push(row);
    }
    writeFileSync(dir+'/bounds.json',JSON.stringify(log,null,2));
    await fit(sizes[0]);
  };
  const sheet='.ex-book button, .ex-book .ex-name, .ex-book .ex-verdict';
  await check('01-title','.ex-title,.ex-jobs');
  await c.hit('.ex-jobs');await choose(3);await check('02-missed',sheet);
  await action('.ex-toggle');await check('03-best',sheet);
  await go(2);
  await c.ride({pedal:1});await c.tick(90);await c.ride();
  await check('04-ride','.ex-meter',true);
  await c.pause();await check('05-paused',sheet);
  await action('.ex-close');
  await c.hit('.ex-title');await check('06-book',sheet);
  await c.hit('.ex-help');await check('07-tips',sheet);
  await action('.ex-close');
  assert.equal((await read()).state,'title');
  const failed=log.filter(r=>r.issue).length;
  console.log('CHECK',log.length,'個組合，有問題',failed);
  // 換回遊戲自己的更新與繪製，連續橫直翻轉。直接檢查瀏覽器畫面，沒有多呼叫 draw。
  await p.evaluate(()=>{__game.game.manual=false;document.body.classList.remove('still');});
  for(let i=0;i<2;i++)for(const size of sizes){
    await fit(size,true);
    await p.screenshot({path:dir+'/live-'+i+'-'+size[0]+'.jpg',type:'jpeg',quality:85,scale:'css'});
    assert(await p.evaluate(()=>!__game.game.lost&&__game.game.state==='title'));
  }
  const light=JSON.parse(execFileSync(process.platform==='win32'?'python':'python3',['-c',`
from PIL import Image
from pathlib import Path
import json,sys
files=[p for p in Path(sys.argv[1]).glob('*.jpg') if p.name.startswith(('live-','01-title-'))]
print(json.dumps({p.name:sum(v>42 for v in Image.open(p).convert('L').resize((64,36)).tobytes())/2304 for p in files}))
`,dir],{encoding:'utf8'}));
  writeFileSync(dir+'/light.json',JSON.stringify(light,null,2));
  const photos=Object.values(light);
  console.log('CHECK',photos.length,'張標題，最少有',Math.round(Math.min(...photos)*100),'% 亮度大於 42');
  assert(photos.length>=20&&Math.min(...photos)>.1,'轉向後背景是空的');
  if(!inspect)assert.equal(failed,0,'安全區外、按鈕被擋住或底邊無法全煞');
},{isMobile:true,deviceScaleFactor:3});
