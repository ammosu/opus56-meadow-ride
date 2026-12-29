import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';

// 以標準手把按鈕編號模擬方向鍵。確認切換輸入、取消換線及照片重試均不丟失里程。
const base=process.env.BASE_URL||'http://127.0.0.1:5199/';
const b=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader','--mute-audio']});
try{
  const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(90000);
  await p.addInitScript(()=>{
    let buttons=[0];
    window.stickY=0;
    window.hold=ids=>buttons=ids;
    Object.defineProperty(navigator,'getGamepads',{value:()=>buttons===null?[]:[{
      index:0,connected:true,axes:[0,window.stickY,window.panX||0,0],
      buttons:Array.from({length:17},(_,i)=>({pressed:buttons.includes(i),value:Number(buttons.includes(i))}))
    }]});
  });
  const press=async id=>{
    await p.evaluate(async id=>{
      const next=()=>new Promise(r=>requestAnimationFrame(r));
      window.hold(Array.isArray(id)?id:[id]);await next();await next();
      window.hold([]);await next();await next();
    },id);
  };
  const wait=()=>p.waitForSelector('#go:enabled');
  await p.goto(new URL('rides.html?route=glacier&m=480',base).href);
  await wait();
  await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  assert(await p.locator('main').isVisible(),'載入時持續按住 A 不可誤觸出發');
  assert(await p.locator('body[data-pad]').count(),'手把確認進入時保留手把提示');
  await press(0);
  assert(await p.locator('main').isVisible());
  await press(0);
  await p.waitForSelector('body.play',{state:'attached'});
  const pause=p.locator('#menu');
  assert.match(await pause.innerText(),/選單鍵/);
  const rect=await pause.boundingBox();
  await p.keyboard.press('w');
  await p.waitForFunction(()=>document.querySelector('#menu').innerText.includes('Esc'));
  assert.deepEqual(await pause.boundingBox(),rect);
  await p.touchscreen.tap(350,190);
  await p.waitForFunction(()=>document.querySelector('#menu').innerText==='暫停');
  assert.deepEqual(await pause.boundingBox(),rect);
  await press(2);
  assert.match(await pause.innerText(),/選單鍵/);
  await p.evaluate(()=>window.hold(null));
  await p.waitForSelector('main:visible');
  assert.match(await p.locator('#hint').innerText(),/斷線.*480 公尺/);
  await p.evaluate(()=>window.hold([0]));
  await p.waitForSelector('#hint b:text("已接回")');
  assert(await p.locator('main').isVisible());
  await p.evaluate(()=>window.hold([]));
  await p.waitForSelector('#hint span:text("還有 480 公尺")');
  assert(await p.locator('#go:focus').count());
  await p.locator('#go').focus();
  await press(15);
  assert(await p.locator('#help:focus').count());
  await press(0);
  await p.waitForSelector('#controls[open]');
  assert.match(await p.locator('#control-title').innerText(),/手把/);
  await p.keyboard.press('w');
  await p.waitForSelector('#controls[data-device=key]');
  assert(await p.locator('main').isVisible());
  await p.keyboard.press('Tab');
  assert(await p.evaluate(()=>document.hasFocus()&&document.activeElement.matches('#controls button')));
  await press(12);
  assert(await p.locator('#controls[data-device=pad]').count());
  assert.match(await p.locator('#control-text').innerText(),/選單鍵.*暫停/);
  await press(1);
  await p.waitForSelector('#controls',{state:'hidden'});
  assert(await p.locator('#help:focus').count());
  await p.locator('#help').tap();
  await p.waitForSelector('#controls[data-device=touch]');
  const cdp=await p.context().newCDPSession(p);
  await p.setViewportSize({width:520,height:320});
  await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{left:0,right:44,top:0,bottom:20}});
  for(const kind of ['touch','key','pad']){
    if(kind==='key')await p.keyboard.press('Tab');
    if(kind==='pad')await press(12);
    await p.waitForSelector('#controls[data-device='+kind+']');
    assert(await p.locator('#controls').evaluate(d=>{
      const r=d.getBoundingClientRect();
      return r.left>=0&&r.right<=innerWidth-44&&r.bottom<=innerHeight-20&&r.top>=0&&
        d.scrollWidth<=d.clientWidth&&d.scrollHeight<=d.clientHeight&&
        [...d.querySelectorAll('#control-text span')].every(s=>s.scrollWidth<=s.clientWidth);
    }),kind+' 操作說明右側安全區');
  }
  await p.tap('#control-title');
  await p.waitForSelector('#controls[data-device=touch]');
  // 手指按下時介面會從鍵盤切回觸控。等換字後才放開，原按鈕下緣仍須命中。
  await p.keyboard.press('Tab');
  await p.waitForSelector('#controls[data-device=key]');
  const back=await p.locator('#controls button').boundingBox();
  const point={x:back.x+back.width/2,y:back.y+back.height-6};
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});
  await p.waitForSelector('#controls[data-device=touch]');
  assert(await p.evaluate(({x,y})=>document.elementFromPoint(x,y).matches('#controls button'),point));
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await p.waitForSelector('#controls',{state:'hidden',timeout:4000});
  await p.tap('#help');
  await p.waitForSelector('#controls[data-device=touch]');
  const checkTarget=async(selector,width)=>assert(await p.locator(selector).evaluate(b=>{
    const r=b.getBoundingClientRect();
    return r.width>=44&&r.height>=44&&b.scrollWidth<=b.clientWidth+1&&
      b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
  }),width+' '+selector);
  for(const [width,height,side,bottom] of [[320,480,0,0],[390,844,0,34],[480,320,20,12],
    [568,320,32,15],[768,1024,0,20],[1280,720,0,0],[844,390,47,21]]){
    await p.setViewportSize({width,height});
    await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{left:side,right:side,top:0,bottom}});
    await checkTarget('#controls button',width);
    await p.keyboard.press('Tab');
    await p.waitForSelector('#controls[data-device=key]');
    await checkTarget('#controls button',width);
    await p.locator('#controls button').tap();
    await checkTarget('#help',width);
    await checkTarget('#go',width);
    assert(await p.locator('main').evaluate(m=>m.scrollWidth<=m.clientWidth+1&&m.scrollHeight<=m.clientHeight+1),width+' 續騎選單溢出');
    await p.locator('#help').tap();
    await p.waitForSelector('#controls[data-device=touch]');
  }
  await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{top:0,left:0,right:0,bottom:0}});
  await p.locator('#controls button').tap();
  assert.equal(new URL(p.url()).searchParams.get('m'),'480');
  await p.locator('#go').focus();
  await press(12);
  assert.equal(await p.locator('#bikes :focus').textContent(),'登山車');
  await press(12);
  assert.equal(await p.locator('#routes :focus').textContent(),'冰川湖岸');
  await press([12,0]);
  assert(await p.locator('header a:focus').count(),'可以從路線往上選回主選單');
  await press(15);
  assert(await p.locator('#sound:focus').count());
  await press(15);
  assert(await p.locator('#camera:focus').count());
  const before=await p.locator('#camera').getAttribute('aria-label');
  await press(0);
  assert.notEqual(await p.locator('#camera').getAttribute('aria-label'),before);
  await press(0);
  await press(13);
  assert.equal(await p.locator('#routes :focus').textContent(),'冰川湖岸');
  await press(14);
  assert.equal(await p.locator('#routes :focus').textContent(),'杉林古道');
  await press(0);
  await p.waitForSelector('#change[open]');
  await p.keyboard.press('Shift+Tab');
  assert(await p.locator('#change button[value=switch]:focus').count());
  await p.keyboard.press('Tab');
  assert(await p.locator('#change button[value=cancel]:focus').count());
  await press(15);
  assert.equal(await p.locator('#change :focus').textContent(),'換路線');
  await press([14,0]);
  assert.equal(await p.locator('#change :focus').textContent(),'留在原路線');
  await press([15,0]);
  assert.equal(await p.locator('#change :focus').textContent(),'換路線');
  await press([0,1]);
  await p.waitForSelector('#change',{state:'hidden'});
  assert.equal(new URL(p.url()).searchParams.get('m'),'480');
  assert.equal(new URL(p.url()).searchParams.get('route'),'glacier');
  await press(0);
  await p.waitForSelector('#change[open]');
  await press(15);
  assert.equal(await p.locator('#change :focus').textContent(),'換路線');
  await press(1);
  await p.waitForSelector('#change',{state:'hidden'});
  assert.equal(await p.locator('#routes :focus').textContent(),'杉林古道');
  assert.equal(new URL(p.url()).searchParams.get('m'),'480');
  await p.setViewportSize({width:390,height:844});
  await press(12);
  assert.equal(await p.locator('#routes :focus').textContent(),'潮風海岸');
  await press(15);
  await press(13);
  assert.equal(await p.locator('#routes :focus').textContent(),'冰川湖岸');
  await p.setViewportSize({width:844,height:390});
  await p.keyboard.press('Tab');
  await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  assert.equal(await p.locator('body[data-pad]').count(),0,'Tab 應切回鍵盤提示');
  await p.locator('#go').focus();
  await p.evaluate(async()=>{
    const frame=()=>new Promise(r=>requestAnimationFrame(r));
    window.stickY=-1;
    await frame();await frame();
    window.stickY=0;
    await frame();
  });
  assert.equal(await p.locator('#bikes :focus').count(),1,'鍵盤切回手把時，左搖桿往上應能直接選車');
  await p.keyboard.press('w');
  await p.waitForSelector('footer');
  await p.locator('#menu').tap();
  await p.waitForSelector('main');
  await p.locator('#routes button').first().tap();
  await p.waitForSelector('#change[open]');
  assert(await p.locator('#change [value=cancel]:focus').count());
  for(const [width,height] of [[320,480],[480,320],[568,320],[390,844],[768,1024],[1280,720],[844,390]]){
    await p.setViewportSize({width,height});
    assert(await p.locator('#change button').evaluateAll(buttons=>buttons.length===2&&buttons.every(b=>{
      const r=b.getBoundingClientRect();
      return r.height>=44&&r.width>=44&&r.x>=0&&r.y>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&
        b.scrollWidth<=b.clientWidth+1&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===b;
    })),width+' 換線確認按鈕');
  }
  await p.keyboard.press('w');
  await p.keyboard.press('ArrowUp');
  assert(await p.locator('main').isVisible(),'換線對話框開啟時不能踩踏出發');
  await p.locator('#change [value=cancel]').tap();
  await p.waitForSelector('#change',{state:'hidden'});
  assert(await p.locator('#routes button:first-child:focus').count());
  await p.locator('#routes button').first().tap();
  await p.keyboard.press('Escape');
  await p.waitForSelector('#change',{state:'hidden'});
  assert(await p.locator('main').isVisible());
  let requests=0;
  let resume;
  const retry=new Promise(resolve=>resume=resolve);
  await p.route(/glacier[^/]*\.png$/,async r=>{
    if(++requests===1)return r.abort();
    await retry;
    await r.continue();
  });
  await p.goto(new URL('rides.html?route=glacier&m=959.5',base).href);
  await wait();
  await press(0);
  await p.keyboard.down('w');
  await p.waitForSelector('#postcard:enabled');
  await p.keyboard.up('w');
  assert.match(await p.locator('#postcard').textContent(),/重試/);
  await p.locator('#postcard').tap();
  assert(await p.locator('#postcard:focus').count());
  assert.match(await p.locator('#postcard').textContent(),/正在載入/);
  await press(0);
  assert(await p.locator('main').isVisible(),'載圖期間再確認不可重騎');
  resume();
  await p.waitForSelector('#viewer img',{state:'attached'});
  assert.equal(requests,2);
  assert(await p.locator('#postcard:focus').count());
  await p.keyboard.down('Enter');
  await p.keyboard.down('Enter');
  await p.keyboard.up('Enter');
  assert(await p.locator('#viewer').isVisible(),'持續按住 Enter 不可立刻關閉照片');
  await p.keyboard.press('Tab');
  assert(await p.locator('#viewer button[type=button]:focus').count());
  await p.keyboard.press('Shift+Tab');
  assert(await p.locator('#viewer button[autofocus]:focus').count());
  await p.keyboard.press('Escape');
  await p.waitForSelector('#viewer',{state:'hidden'});
  await p.locator('#go').focus();
  await press(14);
  assert(await p.locator('#postcard:focus').count());
  await press(0);
  await p.waitForSelector('#viewer[open]');
  await press(14);
  assert(await p.locator('#viewer button[type=button]:focus').count());
  await press(0);
  await p.waitForSelector('#viewer.detail');
  const x=await p.locator('.photo-window').evaluate(f=>f.scrollLeft);
  await p.evaluate(()=>window.panX=.85);
  await p.waitForFunction(x=>document.querySelector('.photo-window').scrollLeft>x+30,x);
  await p.evaluate(()=>window.panX=0);
  assert.match(await p.locator('#viewer span').textContent(),/右搖桿/);
  assert.equal(requests,2);
  await press(1);
  assert(!(await p.locator('#viewer').isVisible()));
  await press(0);
  await p.waitForSelector('#viewer[open]:not(.detail)');
  await press(1);
  assert.equal(await p.locator('#go').textContent(),'再騎一次');
  // 鍵盤選取的連結也能用手把開啟。新頁的模擬手把仍按著 A。
  await p.locator('header a').focus();
  await p.evaluate(()=>window.hold([0]));
  await p.waitForURL(new URL('./',base).href);
  await p.waitForFunction(()=>window.__game?.ready);
  await p.waitForSelector('.scenic-link:visible');
  await press(0);
  assert.equal(await p.evaluate(()=>__game.game.state),'title','長按返回不可開始劇情');
  await p.keyboard.down('Shift');
  await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  assert.equal(await p.evaluate(()=>__game.game.state),'title','等待反向 Tab 時不可開始劇情');
  await p.keyboard.press('Tab');
  await p.keyboard.up('Shift');
  assert(await p.locator('.scenic-link:focus').count());
  await p.keyboard.press('Escape');
  await press(0);
  await p.waitForFunction(()=>__game.game.state==='scene');
  assert.deepEqual(errors,[]);
  console.log('手把選單與取消、鍵盤和觸控接手、照片失敗重試與手把關閉通過');
}finally{await b.close()}
