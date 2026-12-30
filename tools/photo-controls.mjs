import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';

const base=process.env.BASE_URL||'http://127.0.0.1:5199/';
const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader','--mute-audio']});
try{
  for(const island of [true,false]){
    const page=await browser.newPage({viewport:{width:568,height:320},hasTouch:true});
    const errors=[],downloads=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('download',d=>downloads.push(d));
    await page.addInitScript(()=>{
      history.replaceState({fromMeadow:true},'');
      window.buttons=[];
      Object.defineProperty(navigator,'getGamepads',{value:()=>[{
        index:0,connected:true,axes:[0,0,0,0],
        buttons:Array.from({length:17},(_,i)=>({pressed:buttons.includes(i),value:+buttons.includes(i)}))
      }]});
    });
    await page.goto(new URL((island?'chapter2.html':'')+'?manual=1&q=low&mode=story',base).href);
    await page.waitForFunction(()=>window.__game?.ready,null,{timeout:120000});
    await page.evaluate(island=>{
      const g=__game.game;
      if(!island)g.setMode('roam');
      g.begin();g.input.device='touch';
      for(let i=0;i<70;i++)g.update(1/60);
      g.draw(0);
    },island);
    const key=async code=>{
      await page.keyboard.press(code);
      await page.evaluate(()=>__game.game.update(1/60));
    };
    const visible=async selector=>page.waitForFunction(selector=>{
      const b=document.querySelector(selector);
      return b?.checkVisibility({checkOpacity:true})&&b.getBoundingClientRect().height>=44;
    },selector,{timeout:3000});
    if(island){
      await key('h');
      await page.waitForFunction(()=>getComputedStyle(document.querySelector('#ui')).opacity==='0');
      await key('Escape');
      await visible('.menu.show button:focus');
      await key('Escape');
      assert(await page.evaluate(()=>__game.game.hideUI));
      await key('p');
      await visible('.photo.show .main');
      await key('Escape');
      assert(await page.evaluate(()=>__game.game.hideUI));
      await key('h');
    }
    await page.locator('.mbtn').tap();
    await page.locator('.menu .act button').nth(2).tap();
    await page.waitForSelector('.photo.show');
    const cdp=await page.context().newCDPSession(page);
    const tick=(ids=[])=>page.evaluate(ids=>{
      window.buttons=ids;
      __game.game.update(1/60);
    },ids);
    const press=async(...ids)=>{await tick(ids);await tick()};
    for(const [width,height,side,bottom] of [[320,568,0,0],[390,844,0,34],[480,320,22,12],
      [568,320,32,16],[844,390,47,21],[768,1024,0,20],[1280,720,0,0]]){
      await page.setViewportSize({width,height});
      await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{left:side,right:side,top:0,bottom}});
      await tick();
      const check=async()=>assert(await page.locator('.bar button').evaluateAll((bs,{side,bottom})=>
        bs.length===9&&bs.every(b=>{
          const r=b.getBoundingClientRect();
          return r.width>=44&&r.height>=44&&r.left>=side&&r.right<=innerWidth-side&&r.top>=0&&
            r.bottom<=innerHeight-bottom&&b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
        }),{side,bottom}),width+' 相片操作安全區');
      await check();
      await page.keyboard.press('Tab');await tick();
      assert(await page.locator('.bar button:focus').count());
      assert.match(await page.locator('.photo p').innerText(),/空白鍵/);
      await check();
      await page.locator('.bar [data-key=G]').tap();await tick();
      assert(await page.locator('.grid.show').count());
      assert.match(await page.locator('.photo p').innerText(),/雙指/);
      await page.locator('.bar [data-key=G]').tap();await tick();
      assert(!await page.locator('.grid.show').count());
    }
    await page.keyboard.press('Tab');await tick();
    assert(await page.locator('.bar .hold:focus').count());
    await page.keyboard.down('Space');await tick();
    assert(await page.evaluate(()=>__game.game.input.k.has('BracketLeft')));
    await page.keyboard.up('Space');await tick();
    assert(!await page.evaluate(()=>__game.game.input.k.has('BracketLeft')));
    await press(15,0);
    assert.equal(await page.locator('.bar :focus').getAttribute('data-key'),']');
    await tick([0]);
    assert(await page.evaluate(()=>__game.game.input.k.has('BracketRight')));
    await tick();
    assert(!await page.evaluate(()=>__game.game.input.k.has('BracketRight')));
    for(let n=0;n<3;n++)await press(15);
    assert.equal(await page.locator('.bar :focus').getAttribute('data-key'),'V');
    await press(0);
    assert.equal(await page.evaluate(()=>__game.game.shot.lv),1);
    await press(0,1);
    assert.equal(await page.locator('.bar :focus').count(),0);
    assert.equal(await page.evaluate(()=>__game.game.shot.lv),1);
    assert.equal(downloads.length,0);
    const [download]=await Promise.all([page.waitForEvent('download'),press(0)]);
    assert.equal(await download.failure(),null);
    assert.match(download.suggestedFilename(),/\.png$/);
    await press(14);
    assert.equal(await page.locator('.bar :focus').getAttribute('data-key'),'P');
    await press(0);
    assert.equal(await page.evaluate(()=>__game.game.state),'ride');
    // 相片縮放時放開一指，另一指不能在離開那格變成轉向、踩踏或起跳。
    await page.setViewportSize({width:844,height:390});
    const touch=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
    const neutral=async()=>assert(await page.evaluate(()=>{
      const g=__game.game,i=g.input,o=i.out;
      return g.state==='ride'&&!i.touch.ids.size&&!o.steer&&!o.pedal&&!o.brake&&!o.hop;
    }));
    const left={id:1,x:112,y:184},right={id:2,x:675,y:108};
    for(const lift of [left,right]){
      await key('p');
      const fov=await page.evaluate(()=>__game.game.camera.fov);
      await touch('touchStart',{id:1,x:170,y:184},{id:2,x:640,y:185});
      await touch('touchMove',left,right);
      await tick();
      assert(await page.evaluate(f=>__game.game.input.touch.ids.size===2&&__game.game.camera.fov<f,fov));
      await touch('touchEnd',lift);
      assert.equal(await page.evaluate(()=>__game.game.input.touch.ids.size),1);
      await key('p');
      await neutral();
      await touch('touchEnd');
      await tick();
      await neutral();
    }
    await touch('touchStart',right);
    await tick();
    assert(await page.evaluate(()=>__game.game.input.out.pedal>0));
    await touch('touchEnd');
    await tick();
    await neutral();
    const distance=await page.evaluate(()=>__game.game.cam.dist);
    await key('p');
    await page.mouse.move(400,150);
    await page.mouse.wheel(0,125);
    await page.waitForFunction(()=>__game.game.input.wheel!==0);
    await key('p');
    assert.equal(await page.evaluate(()=>__game.game.cam.dist),distance);
    assert.equal(downloads.length,1);
    assert.deepEqual(errors,[]);
    console.log(island?'第二章':'第一章','相片工具列七尺寸、觸控、鍵盤長按、手把、單次存圖、離開通過');
    await page.close();
  }
}finally{await browser.close()}
