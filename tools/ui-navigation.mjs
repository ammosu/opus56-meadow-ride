import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {checkRideTap} from './ride-tap.mjs';

const base=process.env.BASE_URL||'http://127.0.0.1:5199/';
const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader','--mute-audio']});
const sizes=[[320,480],[320,568],[480,320],[568,320],[390,844],[844,390],[768,1024],[1280,720]];
const errors=[];
try{
  for(const island of [false,true]){
    const page=await browser.newPage({viewport:{width:568,height:320},hasTouch:true});
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-320))});
    await page.addInitScript(()=>localStorage.setItem('ride.book',JSON.stringify({v:1,completed:true})));
    await page.goto(new URL((island?'chapter2.html':'')+'?manual=1&keep=1&q=low&mode=story',base).href);
    await page.waitForFunction(()=>window.__game?.ready,null,{timeout:120000});
    const key=async code=>{
      await page.keyboard.press(code);
      await page.evaluate(()=>__game.game.update(1/60));
    };
    const check=async selector=>{
      const failed=await page.evaluate(selector=>{
        const errors=[];
        for(const b of document.querySelectorAll(selector)){
          if(!b.offsetWidth||b.disabled)continue;
          b.scrollIntoView({block:'nearest'});
          const {x,y,width:w,height:h}=b.getBoundingClientRect();
          const close=document.querySelector('.menu.show ~ .mbtn')?.getBoundingClientRect();
          if(close&&b.closest('.menu')&&x+w>close.left&&y<close.bottom&&y+h>close.top)
            errors.push(['關閉鍵遮擋',b.innerText]);
          if(w<43.9||h<43.9||x<-.1||x+w>innerWidth+.1||y<-.1||y+h>innerHeight+.1||
             !b.contains(document.elementFromPoint(x+w*.5,y+h*.5))||b.scrollWidth>b.clientWidth+1)
            errors.push([b.innerText,w,h,x,y,b.scrollWidth]);
        }
        return errors;
      },selector);
      assert.deepEqual(failed,[],JSON.stringify(page.viewportSize())+' '+selector+' '+JSON.stringify(failed));
    };
    if(!island){
      await page.evaluate(()=>__game.game.update(1/60));
      for(const [width,height] of sizes){
        await page.setViewportSize({width,height});
        await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>{__game.game.draw(0);r()})));
        await check('.scenic-link,.island-link,.ex-cover button');
        await page.screenshot({path:'out/menu-unlocked-'+width+'.jpg',quality:91});
        assert(await page.evaluate(()=>{
          const buttons=[...document.querySelectorAll('.scenic-link,.island-link,.ex-cover button')].filter(b=>b.offsetWidth);
          return buttons.length===4&&buttons.every((b,i)=>{
            const a=b.getBoundingClientRect();
            return buttons.slice(i+1).every(other=>{
              const r=other.getBoundingClientRect();
              return a.right<=r.left||r.right<=a.left||a.bottom<=r.top||r.bottom<=a.top;
            });
          });
        }),width+' 標題入口');
      }
      await key('Tab');
      assert(await page.locator('.island-link:focus').count());
      await key('ArrowDown');
      assert(await page.locator('.scenic-link:focus').count());
      await key('ArrowUp');
      assert(await page.locator('.island-link:focus').count());
      await key('Shift+Tab');
      assert(await page.locator('.ex-jobs:focus').count());
      await key('Tab');
      assert(await page.locator('.island-link:focus').count());
      await key('Tab');
      assert(await page.locator('.scenic-link:focus').count());
      await key('Tab');
      assert(await page.locator('.ex-title:focus').count());
      await key('Enter');
      assert(await page.locator('.ex-book[open]').count());
      await key('Escape');
      assert(await page.locator('.ex-title:focus').count());
      await key('Tab');
      assert(await page.locator('.ex-jobs:focus').count());
      await key('Enter');
      assert(await page.locator('.ex-book[open]').count());
      await key('Escape');
      assert(await page.locator('.ex-jobs:focus').count());
      await key('Escape');
      assert.equal(await page.evaluate(()=>__game.game.state),'title');
      const pad=async(buttons=[],axis=0)=>page.evaluate(({buttons,axis})=>{
        const g=__game.game;
        const gp={index:0,connected:true,axes:[0,axis,0,0],buttons:Array.from({length:17},(_,i)=>({
          value:Number(buttons.includes(i)),pressed:buttons.includes(i)
        }))};
        Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[gp]});
        for(let i=0;i<8;i++)g.update(1/60);
        gp.axes[1]=0;
        gp.buttons.forEach(b=>{b.value=0;b.pressed=false});
        g.update(1/60);
        return document.activeElement.className;
      },{buttons,axis});
      await pad();
      assert.match(await pad([13,0]),/island-link/);
      assert.match(await pad([],1),/scenic-link/);
      assert.match(await pad([15]),/ex-title/);
      await pad([0]);
      assert(await page.locator('.ex-book[open]').count());
      await pad([1]);
      assert(await page.locator('.ex-title:focus').count());
      await pad([1]);
      assert(await page.evaluate(()=>document.activeElement===document.body));
      assert.match(await pad([],-1),/ex-jobs/);
      await pad([1]);
      // 在標題處完成斷線，避免下一個騎乘測試觸發手把斷線暫停。
      await page.evaluate(()=>{delete navigator.getGamepads;__game.game.update(1/60)});
    }
    await page.evaluate(island=>{
      const g=__game.game;
      if(!island)g.setMode('roam');
      g.begin();
      g.input.device='touch';
      for(let n=0;n<70;n++)g.update(1/60);
      g.draw(0);
    },island);
    await checkRideTap(page,'.mbtn');
    assert(await page.evaluate(()=>__game.game.ui.menuOn&&!__game.game.input.read().pedal));
    await page.locator('.mbtn').tap();
    await page.waitForSelector('.menu.show',{state:'hidden'});
    await page.locator('.mbtn').tap();
    await page.waitForSelector('.menu.show');
    if(island){
      const cdp=await page.context().newCDPSession(page);
      await page.setViewportSize({width:640,height:320});
      await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{left:44,right:44,bottom:21}});
      const buttons=page.locator('.menu button:visible:enabled');
      const count=await buttons.count();
      assert(count>0);
      for(let i=0;i<count;i++){
        await key('Tab');
        assert(await buttons.nth(i).evaluate(b=>{
          const r=b.getBoundingClientRect();
          return b.matches(':focus.cur')&&r.left>=44&&r.right<=596&&r.bottom+3<=299&&
            b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
        }),'第二章 Tab 焦點與安全區 '+i);
      }
      await key('Tab');
      assert(await buttons.first().evaluate(b=>b.matches(':focus.cur')));
      await key('Shift+Tab');
      assert(await buttons.last().evaluate(b=>b.matches(':focus.cur')));
      await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{}});
      await key('Escape');
      await key('Tab');
      assert(await page.locator('.menu').isVisible());
      await key('Tab');
      assert(!(await page.locator('.menu').isVisible()));
      await key('Escape');
      await key('Tab');
      assert(await page.locator('.menu button:focus.cur').count());
    }
    for(const [width,height] of sizes){
      await page.setViewportSize({width,height});
      await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
        document.querySelector('.menu').scrollTop=0;
        r();
      }))));
      const primary=await page.locator('.menu .act button').first().boundingBox();
      assert(primary.y>=0&&primary.y+primary.height<=height,width+' 主要動作未完整顯示');
      await check('.menu button,.mbtn');
    }
    // 手指或滾輪捲走有焦點的選項後，第一次確認只把它帶回畫面。
    await page.setViewportSize(island?{width:375,height:320}:{width:568,height:320});
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
    for(const input of ['Enter','Space','PadA']){
      const target=page.locator('.menu .opts button:enabled').first();
      await target.evaluate(b=>{
        b.focus();
        b.scrollIntoView({block:'start'});
        b.dataset.actions='0';
        b.addEventListener('click',e=>{
          e.stopImmediatePropagation();
          b.dataset.actions=String(+b.dataset.actions+1);
        },{capture:true,once:true});
      });
      await page.mouse.move(175,145);
      await page.mouse.wheel(0,720);
      await page.waitForFunction(()=>document.activeElement.getBoundingClientRect().bottom<0,null,{timeout:4000});
      const confirm=()=>input==='PadA'?page.evaluate(()=>{
        const g=__game.game;
        g.input.pressed.add('PadA');
        g.update(1/60);
      }):key(input);
      await confirm();
      assert.equal(await target.getAttribute('data-actions'),'0');
      assert(await target.evaluate(b=>{
        const r=b.getBoundingClientRect();
        return b===document.activeElement&&b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
      }));
      await confirm();
      assert.equal(await target.getAttribute('data-actions'),'1');
    }
    await page.setViewportSize({width:1280,height:720});
    // 在相片模式與重玩之間移動，確認同幀按 A 不會執行任何一側的動作。
    const actions=page.locator('.menu .act button');
    // 失焦或控制器中斷，回來後不可讓一次確認重設原本的進度。
    if(!island)await page.evaluate(()=>__game.game.setStage(2,true));
    for(const lost of [false,true]){
      const restart=actions.nth(3);
      await restart.tap();
      assert.match(await restart.innerText(),/再按一次|確認重玩/);
      await page.evaluate(lost=>{
        const g=__game.game;
        if(lost)(g.controls??g.extras.controls).pause(true);
        else{
          window.dispatchEvent(new Event('blur'));
          window.dispatchEvent(new Event('focus'));
        }
        g.update(1/60);
      },lost);
      assert.equal(await restart.innerText(),'從頭開始');
      assert(await actions.first().evaluate(b=>b===document.activeElement));
      assert(await page.evaluate(()=>__game.game.ui.menuOn));
    }
    if(!island)assert.equal(await page.evaluate(()=>__game.game.stage),2);

    await actions.nth(2).focus();
    const chord=async direction=>page.evaluate(direction=>{
      const g=__game.game;
      g.input.pressed.add(direction);
      g.input.pressed.add('PadA');
      g.update(1/60);
    },direction);
    await chord('PadR');
    assert.equal(await page.locator('.menu .act button:focus').textContent(),'從頭開始');
    await chord('PadL');
    assert.equal(await page.locator('.menu .act button:focus').textContent(),'相片模式');
    if(island){
      const retry=page.locator('.act button').last();
      await retry.focus();
      await page.keyboard.down('NumpadEnter');
      await page.evaluate(()=>__game.game.update(1/60));
      await page.keyboard.down('NumpadEnter');
      await page.evaluate(()=>__game.game.update(1/60));
      await page.keyboard.up('NumpadEnter');
      assert.match(await retry.textContent(),/確認/);
      await key('ArrowLeft');
      assert.equal(await retry.textContent(),'從頭開始');
      await retry.tap();
      assert.match(await retry.textContent(),/確認/);
      // 模擬只派送 click、沒有替設定按鈕移動焦點的觸控瀏覽器。
      await page.locator('.opts button').first().evaluate(button=>button.click());
      assert(await page.locator('.opts button').first().evaluate(button=>button===document.activeElement));
      assert.equal(await retry.textContent(),'從頭開始');
      await retry.tap();
      assert.match(await retry.textContent(),/確認/);
      await page.locator('.opts button').first().tap();
      assert.equal(await retry.textContent(),'從頭開始');
      await key('ArrowRight');
      assert.equal(await page.locator('.menu button.cur:focus').count(),1);
      await key('Enter');
      assert.equal(await page.locator('.menu .cur').getAttribute('aria-pressed'),'true');
      await key('Escape');
      assert(await page.locator('.mbtn:focus').count());
      assert(!(await page.locator('.menu').isVisible()));
      await key('Enter');
      assert(await page.locator('.menu').isVisible(),'按 Enter 重開選單時不可隨即觸發繼續騎');
      await key('Escape');
      assert(!(await page.locator('.menu').isVisible()));
    }else{
      await page.getByRole('button',{name:'冰川',exact:true}).tap();
      await page.waitForURL(/rides\.html\?route=glacier/);
      await page.waitForSelector('#go:enabled',{timeout:90000});
      assert.equal(await page.locator('h1').textContent(),'冰川湖岸');
    }
    console.log(island?'第二章':'第一章',sizes.length,'尺寸暫停選單、按鈕與焦點通過');
    await page.close();
  }
  assert.deepEqual(errors,[]);
}finally{await browser.close()}
