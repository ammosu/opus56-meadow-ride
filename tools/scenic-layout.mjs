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
    if(!hasTouch){
      const go=p.locator('#go');
      const background=()=>go.evaluate(e=>getComputedStyle(e).backgroundColor);
      const normal=await background();
      await go.hover();
      assert.notEqual(await background(),normal,'出發按鈕懸停時應變色');
      await p.mouse.move(1,1);
      await go.focus();
      await p.keyboard.press('Shift+Tab');
      assert(await p.locator('#bikes button:last-child:focus-visible').count());
      await p.keyboard.press('Tab');
      assert(await go.evaluate(e=>e.matches(':focus-visible')&&getComputedStyle(e).outlineStyle!=='none'));
    }
    for(const [width,height] of [[568,320],[640,360],[844,390],[320,568],[390,844],[768,1024],[480,320],[320,480],[1280,720]]){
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
            if(e.matches('header a,header button')){
              const range=document.createRange();
              range.selectNodeContents(e);
              if(box(range).height>parseFloat(getComputedStyle(e).lineHeight)+1)problems.push(name+' wrapped');
              if(matchMedia('(pointer:coarse)').matches&&right-left<44)problems.push(name+' narrow');
            }
            if(e.matches('button,a')&&!e.contains(document.elementFromPoint((left+right)/2,(top+bottom)/2)))problems.push(name+' covered');
          }
          const main=el('main');
          if(el('footer').offsetWidth){
            const metrics=el('footer>div');
            if(box(metrics).right>=box(el('#progress')).left)problems.push('speed/progress');
            if(el('#progress').scrollWidth>el('#progress').clientWidth+1)problems.push('distance');
            // 補測雙位時速、衝刺與四位里程並存的最窄空間。
            const fields=[el('#speed'),el('#effort'),el('#progress span')];
            const original=fields.map(e=>e.textContent);
            const sample=['36','衝刺','潮風海岸　1439 / 1440 m'];
            fields.forEach((e,i)=>e.textContent=sample[i]);
            if(box(fields[2]).left-box(metrics).right<6||box(fields[2]).height>26)problems.push('sprint/distance');
            fields.forEach((e,i)=>e.textContent=original[i]);
          }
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
