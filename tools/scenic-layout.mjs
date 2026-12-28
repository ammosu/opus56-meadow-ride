import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';

const tag=process.argv[2]||'scenic-layout';
assert(/^[a-z0-9_-]+$/i.test(tag));
const b=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader','--mute-audio']});
try{
  const errors=[],issues=[];
  for(const hasTouch of [true,false]){
    const p=await b.newPage({viewport:{width:568,height:320},hasTouch});
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
    const url=new URL('rides.html?route=coast',process.env.BASE_URL||'http://127.0.0.1:5199/');
    await p.goto(url.href);
    await p.waitForSelector('#go:enabled',{timeout:90000});
    const kind=hasTouch?'touch':'key';
    for(const [width,height] of [[568,320],[640,360],[844,390],[320,568],[390,844],[768,1024]]){
      await p.setViewportSize({width,height});
      const check=async phase=>{
        const result=await p.evaluate(()=>{
          const el=s=>document.querySelector(s);
          const box=e=>e.getBoundingClientRect();
          const visible=Array.from(document.querySelectorAll('button,a,main,header,footer,#progress,footer>div')).filter(e=>e.offsetWidth);
          const problems=[];
          for(const e of visible){
            const {top,left,bottom,right,height}=box(e);
            const name=e.id||e.tagName;
            if(top<0||left<0||bottom>innerHeight+1||right>innerWidth+1)problems.push(name+' clipped');
            if(e.matches('button,a')&&matchMedia('(pointer:coarse)').matches&&height<44)problems.push(name+' target');
          }
          const main=el('main');
          if(main.offsetWidth){
            if(box(main).top<box(el('header')).bottom)problems.push('overlap');
            if(box(el('#go')).bottom>box(main).bottom)problems.push('scroll');
          }
          return problems;
        });
        if(result.length)issues.push({kind,width,phase,result});
        if([568,320].includes(width))await p.screenshot({path:`out/${tag}-${kind}-${width}-${phase}.jpg`,quality:90});
      };
      await check('start');
      await p.locator('#go').click();
      await check('ride');
      await p.locator('#menu').click();
      await p.locator('main').evaluate(e=>e.scrollTop=0);
    }
    await p.close();
  }
  console.log(issues);
  assert.deepEqual(errors,[]);
  assert.equal(issues.length,0);
}finally{await b.close()}
