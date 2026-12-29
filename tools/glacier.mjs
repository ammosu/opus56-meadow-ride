// 建置後以本機 preview 檢查路線、延遲載圖與觀景台的實際按鍵流程。
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {routes} from '../src/scenic/route.js';

const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader','--mute-audio']});
try{
  const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true});
  page.setDefaultTimeout(90000);
  const url=new URL('rides.html',process.env.BASE_URL||'http://127.0.0.1:5199/');
  const errors=[],images=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-500))});
  page.on('request',r=>{if(/glacier[^/]*\.png/.test(r.url()))images.push(r.url())});
  const el=s=>page.locator(s);
  const ready=()=>page.waitForSelector('#go:enabled');
  const shot=name=>page.screenshot({path:'out/glacier-'+name+'.jpg',quality:94});
  await page.goto(url.href);
  await ready();
  assert.equal(await el('#routes button').count(),Object.keys(routes).length);
  await el('#routes').getByText('冰川湖岸').tap();
  await page.waitForURL(/route=glacier/);
  await ready();
  assert.equal(await el('h1').textContent(),'冰川湖岸');
  await shot('select');
  assert.deepEqual(images,[]);
  await page.goto(url.href+'?route=glacier&m=512');
  await ready();
  await el('#go').tap();
  await el('#menu').tap();
  await el('#bikes').getByText('公路車').tap();
  await page.waitForURL(/bike=road/);
  await ready();
  assert(Math.abs(Number(new URL(page.url()).searchParams.get('m'))-512)<1);
  assert.deepEqual(images,[]);
  await page.goto(url.href+'?route=glacier&m='+(routes.glacier.length-1));
  await ready();
  await page.waitForSelector('#viewer img',{state:'attached'});
  assert.equal(images.length,1);
  assert.deepEqual(await el('#viewer img').evaluate(e=>[e.naturalWidth,e.naturalHeight]),[2532,1371]);
  await page.keyboard.down('w');
  await page.waitForFunction(()=>document.querySelector('#go').textContent==='再騎一次');
  await page.keyboard.up('w');
  assert.equal(await el('h1').textContent(),'抵達冰舌觀景台');
  const cdp=await page.context().newCDPSession(page);
  for(const [width,height] of [[1280,720],[768,1024],[390,844],[320,568],[568,320]]){
    await page.setViewportSize({width,height});
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    await shot('finish-'+width);
    // 看板屬於場景，拖曳環顧、點到板外或切換鏡位後點舊位置皆不可誤開。
    const boardX=width*.49,boardY=height*(width>height?.24:.215);
    await page.mouse.move(boardX,boardY);
    assert.equal(await el('canvas').first().evaluate(c=>c.style.cursor),'zoom-in');
    await page.mouse.down();
    await page.mouse.move(boardX+28,boardY);
    await page.mouse.move(boardX,boardY);
    await page.mouse.up();
    await page.touchscreen.tap(8,boardY);
    assert.equal(await el('#viewer[open]').count(),0);
    if(width===1280){
      await el('#camera').tap();
      await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
      await page.mouse.click(boardX,boardY);
      assert.equal(await el('#viewer[open]').count(),0);
      await el('#camera').tap();
      await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
      await page.mouse.click(boardX,boardY);
    }else await page.touchscreen.tap(boardX,boardY);
    assert(await el('#viewer[open]').count(),width+' 看板點按');
    await page.keyboard.press('Escape');
    await page.waitForSelector('#viewer',{state:'hidden'});
    assert(await el('#postcard:focus').count());
    for(const selector of ['#go','#postcard', '#routes button','#bikes button']){
      assert(await el(selector).evaluateAll(list=>list.every(e=>{
        const {x,y,width:w,height:h}=e.getBoundingClientRect();
        return h>=44&&y>=0&&x>=0&&x+w<=innerWidth+1&&y+h<=innerHeight+1&&
          e.contains(document.elementFromPoint(x+w/2,y+h/2));
      })),width+' '+selector);
    }
    await el('#postcard').tap();
    await page.waitForSelector('#viewer[open]');
    const insets=width===568?{left:32,right:32,top:0,bottom:16}:
      width===390?{left:0,right:0,top:47,bottom:34}:{left:0,right:0,top:0,bottom:0};
    await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets});
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    assert(await el('#viewer').evaluate((d,i)=>{
      const b=d.getBoundingClientRect(),c=d.querySelector('button[autofocus]'),r=c.getBoundingClientRect();
      const img=d.querySelector('img'),a=img.getBoundingClientRect();
      return b.x>=i.left&&b.right<=innerWidth-i.right+1&&b.y>=i.top&&b.bottom<=innerHeight-i.bottom+1&&
        Math.abs(a.width-a.height*img.naturalWidth/img.naturalHeight)<1&&
        d.scrollWidth<=d.clientWidth+1&&d.scrollHeight<=d.clientHeight+1&&r.height>=44&&
        c.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
    },insets),width+' 照片安全區與關閉鍵');
    await shot('photo-'+width);
    if(width===1280)await shot('photo');
    const zoom=el('#viewer button[type=button]');
    assert.equal(await zoom.getAttribute('aria-pressed'),'false');
    assert(await el('#viewer button[autofocus]:focus').count());
    await zoom.tap();
    assert(await el('#viewer.detail').evaluate((d,i)=>{
      const b=d.getBoundingClientRect(),a=d.querySelector('img').getBoundingClientRect();
      return a.width===2532&&a.height===1371&&d.scrollHeight<=d.clientHeight+1&&
        b.x>=i.left&&b.right<=innerWidth-i.right+1&&b.y>=i.top&&b.bottom<=innerHeight-i.bottom+1&&
        [...d.querySelectorAll('button')].every(c=>{
          const r=c.getBoundingClientRect();
          return r.height>=44&&c.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
        });
    },insets),width+' 原尺寸與雙按鈕命中');
    await shot('detail-'+width);
    const frame=el('#viewer .photo-window');
    const offset=()=>frame.evaluate(f=>[f.scrollLeft,f.scrollTop]);
    const [x,y]=await offset();
    await page.keyboard.press('ArrowRight');
    assert.equal((await offset())[0],x+72);
    const rect=await frame.boundingBox();
    for(const [type,dy] of [['touchStart',0],['touchMove',54],['touchEnd',54]]){
      await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:
        [{x:rect.x+rect.width/2,y:rect.y+rect.height/2+dy}]});
    }
    await page.waitForFunction(y=>document.querySelector('.photo-window').scrollTop<y-40,y);
    if(width===390){
      const center=()=>frame.evaluate(f=>[f.scrollLeft+f.clientWidth/2,f.scrollTop+f.clientHeight/2]);
      const anchor=await center();
      const rotate=async(w,h,safe)=>{
        await page.setViewportSize({width:w,height:h});
        await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:safe});
        await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
      };
      for(const [w,h,safe] of [[844,390,{left:47,right:47,bottom:21}],[768,1024,{top:24,bottom:20}],
        [1280,720,{}],[width,height,insets]]){
        await rotate(w,h,safe);
        const point=await center();
        assert(point.every((v,i)=>Math.abs(v-anchor[i])<=1),w+' 紀念照旋轉後保留中心');
      }
      await zoom.tap();
      assert.equal(await zoom.getAttribute('aria-pressed'),'false','快速拖曳後第一次點按應回到全圖');
      await zoom.tap();
      assert.equal(await zoom.getAttribute('aria-pressed'),'true');
      assert.deepEqual(await center(),anchor,'暫時看全圖再放大仍保留位置');
      for(let n=0;n<18;n++)await page.keyboard.press('ArrowRight');
      const rightEdge=await offset();
      for(const [w,h,safe] of [[1280,720,{}],[width,height,insets]]){
        await rotate(w,h,safe);
        assert(await frame.evaluate(f=>Math.abs(f.scrollLeft+f.clientWidth-f.scrollWidth)<=1),'照片右緣不可露白');
      }
      assert.deepEqual(await offset(),rightEdge);
    }
    assert.equal(images.length,1);
    if(width!==320)await zoom.tap();
    await page.keyboard.press('w');
    assert(await el('main').isVisible());
    if(width===568)await page.keyboard.press('Escape');
    else await el('#viewer button[autofocus]').tap();
    await page.waitForSelector('#viewer',{state:'hidden'});
    await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{}});
    assert(await el('#postcard').evaluate(e=>e===document.activeElement));
  }
  // 跟隨視角抵達後，標題不應遮住看板，短直幅也能直接點相片。
  await el('#camera').tap();
  for(const [width,height,ratio] of [[320,480,.23],[390,844,.24],[568,320,.28],[768,1024,.32],[1280,720,.36]]){
    await page.setViewportSize({width,height});
    await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
    const x=width*.5,y=height*ratio;
    for(const delta of [-20,20]){
      await page.mouse.move(x,y+delta);
      assert(await el('#view').evaluate((c,y)=>c.style.cursor==='zoom-in'&&
        document.elementFromPoint(innerWidth*.5,y)===c,y+delta),width+' 跟隨視角看板');
    }
    await page.touchscreen.tap(x,y);
    await page.waitForSelector('#viewer[open]',{timeout:5000});
    await page.keyboard.press('Escape');
    await page.waitForSelector('#viewer',{state:'hidden'});
    assert(await el('#postcard:focus').count());
  }
  assert.equal(images.length,1);
  await el('#go').tap();
  await page.waitForFunction(()=>document.querySelector('progress').value<.01);
  assert(await el('footer').isVisible());
  assert.deepEqual(errors,[]);
  console.log('冰川湖岸選線、換車續騎、延遲載圖、五種尺寸完騎與紀念照、焦點返回、重騎通過');
}finally{await browser.close()}
