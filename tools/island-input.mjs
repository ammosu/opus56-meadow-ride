import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';

// 使用全新的瀏覽器內容，僅在測試頁提供已通關第一章的記錄。
const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader','--mute-audio']});
try{
  const p=await browser.newPage({hasTouch:true,viewport:{width:390,height:844}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await p.addInitScript(()=>localStorage.setItem('ride.book',JSON.stringify({v:1,completed:true})));
  await p.goto(new URL('chapter2.html?manual=1&q=low',process.env.BASE_URL||'http://127.0.0.1:5199/').href);
  await p.waitForFunction(()=>window.__game?.ready,null,{timeout:120000});
  await p.evaluate(()=>{const g=__game.game;g.begin();g.input.device='touch';g.update(.016);g.draw(.016)});
  const cdp=await p.context().newCDPSession(p);
  const touch=(type,...points)=>cdp.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:points.map(([x,y],id)=>({x,y,id}))});
  const read=()=>p.evaluate(()=>({...__game.game.input.read()}));
  const hint=async frames=>p.evaluate(frames=>{
    const g=__game.game;
    for(let i=0;i<frames;i++)g.update(1/60);
    return {text:g.ui.hint.innerText,time:g.ui.hT};
  },frames);
  const checkClear=async (a,b)=>{
    const box=await p.locator(a).boundingBox(),other=await p.locator(b).boundingBox();
    assert(box&&other&&(box.y+box.height<=other.y||box.x+box.width<=other.x),a+' overlaps '+b);
  };
  await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{top:47,bottom:34}});
  const start=await hint(2);
  assert.match(start.text,/右側按住踩踏/);
  await checkClear('.hint.show span:last-child','.pads .use');
  await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{}});
  await p.setViewportSize({width:426,height:320});
  await p.keyboard.press('w');
  const key=await hint(2);
  assert.match(key.text,/W 踩踏/);
  await checkClear('.letter-line.awakening:not(:empty)','.mbtn');
  await p.keyboard.press('Escape');
  const paused=await hint(2);
  assert(await p.evaluate(()=>__game.game.ui.menuOn));
  assert(paused.time>0);
  assert.equal((await hint(30)).time,paused.time);
  await p.keyboard.press('Escape');
  await hint(2);
  // 從選單換裝置，不必先觸碰騎行畫布才顯示觸控鍵。
  await p.keyboard.press('Escape');
  await hint(2);
  const resume=p.locator('.menu .act button').first();
  await resume.tap();
  assert.match((await hint(2)).text,/右側按住踩踏/);
  assert(await p.locator('.pads.show .use').isVisible());
  await p.locator('.mbtn').tap();
  await hint(2);
  await resume.click();
  assert.match((await hint(2)).text,/W 踩踏/);
  assert.equal(await p.locator('.pads.show').count(),0);
  await p.locator('.mbtn').tap();
  await hint(2);
  await resume.focus();
  await p.keyboard.press('Space');
  assert.match((await hint(2)).text,/W 踩踏/);
  assert(await p.evaluate(()=>!__game.game.ui.menuOn&&!__game.game.input.out.hop));
  await p.evaluate(()=>{
    Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[window.testPad]});
    window.testPad={index:0,connected:true,axes:[0,0,0,0],
      buttons:Array.from({length:17},(_,i)=>({value:+(i===7),pressed:i===7}))};
  });
  const pad=await hint(2);
  assert.match(pad.text,/RT 踩踏/);
  assert(pad.time<key.time&&key.time<start.time);
  const freeze=await p.evaluate(()=>{
    const g=__game.game;
    const start=[g.time,g.phys.dist];
    window.dispatchEvent(new Event('blur'));
    for(let i=0;i<120;i++)g.update(1/60);
    window.testPad.buttons[0]={pressed:true,value:1};
    window.dispatchEvent(new Event('focus'));
    g.update(1/60);
    return {start,end:[g.time,g.phys.dist],paused:g.ui.menuOn,notice:g.controls.note.innerText};
  });
  assert.deepEqual(freeze.start,freeze.end);
  assert(freeze.paused);
  assert.match(freeze.notice,/放開/);
  await p.evaluate(()=>{window.savedPad=window.testPad;window.testPad=null});
  await hint(2);
  assert.match(await p.locator('.ex-pause').innerText(),/斷線/);
  await p.evaluate(()=>window.testPad=window.savedPad);
  await hint(2);
  assert(await p.evaluate(()=>__game.game.ui.menuOn));
  const setA=pressed=>p.evaluate(pressed=>{
    window.testPad.buttons[0]={pressed,value:+pressed};
    window.testPad.buttons[7]={pressed:false,value:0};
  },pressed);
  await setA(false);await hint(2);
  await setA(true);await hint(3);
  assert(await p.evaluate(()=>!__game.game.ui.menuOn&&!__game.game.input.out.hop&&!__game.game.input.jumpEdge));
  await setA(false);await hint(2);
  console.log('手把失焦、斷線和按住 A 接回不會續騎，確認後不會起跳');
  await p.evaluate(()=>window.testPad.buttons[7]={pressed:false,value:0});
  await p.setViewportSize({width:390,height:844});
  await p.touchscreen.tap(80,360);
  assert.match((await hint(2)).text,/右側按住踩踏/);
  await touch('Start',[260,550]);
  const initial=await read();
  assert(initial.pedal&&!initial.sprint);
  await p.waitForFunction(()=>__game.game.input.read().sprint,null,{timeout:4000});
  await touch('End');
  assert(!(await read()).sprint);
  console.log('第一次按住右側可衝刺，放開會停止');
  await touch('Start',[68,473],[248,797]);
  await touch('Move',[129,473],[248,837]);
  const braking=await read();
  console.log('雙指底邊',braking.steer,braking.pedal,braking.brake);
  await touch('Cancel');
  const after=await read();
  assert(!after.steer&&!after.brake&&!after.pedal);
  await p.keyboard.down('w');
  assert.equal((await read()).pedal,1);
  await p.keyboard.up('w');
  await p.keyboard.press('e');
  const step=frames=>p.evaluate(frames=>{
    const g=__game.game;
    for(let i=0;i<frames;i++)g.update(1/60);
    g.draw(1/60);
    return {off:g.quest.off,mode:g.quest.man.mode};
  },frames);
  const dismounted=await step(90);
  console.log('E 下車',dismounted);
  assert(dismounted.off);
  await touch('Start',[40,514]);
  await touch('End');
  await step(2);
  assert.match((await hint(1)).text,/滑動左側走動/);
  await p.evaluate(()=>window.testPad.axes[1]=-.75);
  assert.match((await hint(2)).text,/左搖桿走動/);
  await p.evaluate(()=>window.testPad=null);
  assert.match((await hint(2)).text,/滑動左側走動/);
  const grab=p.locator('.pads .grab');
  await grab.tap();
  const grabTap=await p.evaluate(()=>{
    const g=__game.game;
    return g.quest.touchGrab(g.input,{}).grab;
  });
  const crashButton=await p.evaluate(()=>{
    const g=__game.game;
    g.phys.crash=1;g.ui.padsUpd(g,true);
    const visible=!g.ui.pd.act.classList.contains('no');
    g.phys.crash=0;g.ui.padsUpd(g,true);
    return visible;
  });
  console.log('點抓',grabTap,'摔車時上車鍵',crashButton);
  await p.screenshot({path:'out/island-foot.jpg',quality:90});
  const overlap=[];
  for(const [width,height] of [[320,480],[390,844],[768,1024],[568,320],[640,360],[844,390],[850,400],[900,450],[1024,768],[1366,768]]){
    await p.setViewportSize({width,height});
    const bad=await p.evaluate(()=>{
      const items=[...document.querySelectorAll('.pads.show button:not(.no),.letter-line:not(:empty),.hint.show,.mbtn')];
      const issues=[];
      items.forEach((a,i)=>{
        const r=a.getBoundingClientRect();
        if(!r.width)return;
        if(a.matches('button')&&!a.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))issues.push('hit '+a.className);
        for(const b of items.slice(i+1)){
          const t=b.getBoundingClientRect();
          if(r.left<t.right&&r.right>t.left&&r.top<t.bottom&&r.bottom>t.top)issues.push(a.className+' × '+b.className);
        }
      });
      return issues;
    });
    if(bad.length)overlap.push({width,height,bad});
  }
  await p.setViewportSize({width:390,height:844});
  console.log('排版問題',JSON.stringify(overlap));
  await p.locator('.pads .use').tap({timeout:4000});
  const mounted=await step(145);
  console.log('觸控上車',mounted);
  assert(!mounted.off);
  await touch('Start',[220,602]);
  await touch('Move',[220,530]);
  await p.keyboard.press('Escape');
  await step(2);
  assert(await p.evaluate(()=>__game.game.ui.menuOn));
  await touch('Cancel');
  await p.keyboard.press('Escape');
  await step(2);
  const idle=await read();
  assert(!idle.hop&&!idle.pedal&&!idle.brake);
  const tips=await p.evaluate(()=>{
    const g=__game.game, u=g.ui;
    const messages={};
    for(const device of ['touch','key','pad']){
      g.input.device=device;u.seen={};u.dropTip();
      const m={mode:'foot',p:{x:0,y:0,z:0}};
      const q={off:true,man:m,phase:'fight',col:{dist:()=>1}};
      const hint=()=>{g.tips(g.phys,q);return u.hq.at(-1)?.[0]};
      const grab=hint();m.mode='climb';
      const hold=hint();m.wk=m.on=true;
      messages[device]=[grab,hold,hint()];
    }
    return messages;
  });
  console.log(tips);
  assert.match(tips.touch[1],/鬆手/);
  assert.match(tips.key[0],/Shift/);
  assert.match(tips.pad[2],/X/);
  await p.evaluate(()=>{
    Object.defineProperty(navigator,'getGamepads',{configurable:true,value(){throw new DOMException('denied','SecurityError')}});
    __game.game.input.rumble(.4,25);
  });
  await p.keyboard.down('w');
  assert.equal((await read()).pedal,1);
  await p.keyboard.up('w');
  assert.deepEqual(errors,[]);
  assert(braking.brake>.95&&braking.steer>.8&&!braking.pedal);
  assert(grabTap&&!crashButton);
  assert.deepEqual(overlap,[]);
  // 控制巨像上的耐力圈、金屬桿與儲存提示必須能同時辨識。
  await p.evaluate(()=>{
    const g=__game.game,u=g.ui,m=g.quest.man;
    g.input.device='touch';m.mode='climb';m.wk=true;m.stam=.65;
    u.dialogue.textContent='';u.seen={};u.dropTip();
    g.tips(g.phys,g.quest);u.update(.02,g);u.update(.02,g);
    u.say('無法儲存第二章進度',6,'離開前請確認瀏覽器有足夠的儲存空間。');
  });
  assert.match(await p.locator('.hint.show').innerText(),/金屬桿/);
  for(const [width,height,bottom=0] of [[320,480],[390,844,34],[426,320],[500,400],[568,320],[844,390,21]]){
    await p.setViewportSize({width,height});
    await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{bottom}});
    const clash=await p.evaluate(()=>{
      const items=[...document.querySelectorAll('.pads.show button:not(.no),.toast.show,.stam,.wk i,.hint.show,.mbtn')];
      return items.flatMap((a,i)=>{
        const r=a.getBoundingClientRect();
        return items.slice(i+1).filter(b=>{
          const t=b.getBoundingClientRect();
          return r.left<t.right&&r.right>t.left&&r.top<t.bottom&&r.bottom>t.top;
        }).map(b=>a.className+' × '+b.className);
      });
    });
    assert.deepEqual(clash,[],width+'×'+height+' '+clash);
  }
  const stopped=await p.evaluate(()=>{
    const g=__game.game,m=g.quest.man;
    Object.defineProperty(navigator,'getGamepads',{value:()=>[window.testPad]});
    window.testPad=window.savedPad;
    g.controls.poll();
    const before=[g.time,m.stam];
    window.testPad=null;
    g.update(1/60);
    window.testPad=window.savedPad;
    window.testPad.buttons[0]={pressed:true,value:1};
    g.update(1/60);
    return {before,after:[g.time,m.stam],paused:g.ui.menuOn,note:g.controls.note.innerText};
  });
  assert(stopped.paused);
  assert.deepEqual(stopped.before,stopped.after);
  assert.match(stopped.note,/放開/);
  assert.deepEqual(errors,[]);
}finally{await browser.close()}
