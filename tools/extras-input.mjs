// 在 Chromium 裡從標題實際操作。鍵盤與觸控由瀏覽器發事件，僅手把以 Gamepad API 模擬。
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { makeHand } from './hand.mjs';

export async function controller(p, device, dir) {
  const pad=device==='pad', touch=device==='touch';
  const chip=touch?await p.context().newCDPSession(p):null;
  const send=(type,touchPoints=[])=>chip.send('Input.dispatchTouchEvent',{type,touchPoints});
  const held=new Set();
  let last='',finger=false,side=0;
  async function setup() {
    // 這裡含整個地形、著色器和資產的載入時間。另設期限，按鈕維持短逾時。
    await p.waitForFunction(()=>window.__game?.ready,null,{timeout:45000});
    await p.evaluate(pad=>{
      const count=window.trusted={};
      for(const name of ['keydown','touchstart','touchmove','pointerdown','click'])addEventListener(name,e=>{
        if(e.isTrusted){const k=e.code||e.type;count[k]=(count[k]||0)+1;}
      });
      if (pad) {
        const gp=window.testPad={index:0,connected:true,buttons:Array.from({length:17},()=>({pressed:false,value:0})),axes:[0,0,0,0]};
        Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>gp.connected?[gp]:[]});
        dispatchEvent(new Event('gamepadconnected'));
      }
    },pad);
    held.clear();last='';finger=false;side=0;
  }
  const button=(index,value)=>p.evaluate(([i,v])=>{
    testPad.buttons[i]={value:v,pressed:v>.5};
  },[index,value]);
  const tick=(frames=2,draw=false)=>p.evaluate(([frames,draw])=>{
    const g=__game.game;
    if(!g.manual)throw Error('尚未切到逐格控制');
    for(let i=0;i<frames;i++)g.update(1/60);
    if(draw)g.draw(1/60);
  },[frames,draw]);
  const key=async(code,index,frames=2)=>{
    if(pad)await button(index,1);else await p.keyboard.down(code);
    await tick(frames);
    if(pad)await button(index,0);else await p.keyboard.up(code);
    await tick();
  };
  const hit=async selector=>{
    const el=typeof selector==='string'?p.locator(selector):selector;
    if(touch)await el.tap();else await el.click();
    await tick();
  };
  const shot=async name=>{
    if(!dir)return;
    await p.evaluate(async()=>{
      await document.fonts.ready;
      for(let i=0;i<6;i++)__game.game.draw(0);
    });
    await p.screenshot({type:'jpeg',quality:91,path:dir+'/'+name+'.jpg',animations:'disabled'});
  };
  async function start() {
    // 用平常的標題開始，不直接呼叫 begin()。之後只加速時間。
    if(pad)await button(0,1);
    else if(touch)await p.touchscreen.tap(80,130);
    else await p.keyboard.press('Enter');
    // 兩版比較才帶 manual 參數。用剛才真實事件留在按鍵佇列的輸入過標題，從第一格就等長。
    await p.evaluate(()=>{
      const g=__game.game;
      if(!g.manual || !g.q.has('manual'))return;
      g.manual=false;
      try{g.update(1/60);}finally{g.manual=true;}
    });
    await p.waitForFunction(()=>__game.game.state!=='title');
    await p.evaluate(()=>{__game.game.manual=true;document.body.classList.add('still');});
    if(pad)await button(0,0);
    await tick(3);
  }
  async function ride({steer=0,brake=0,pedal=0}={}) {
    if(pad){
      await p.evaluate(([s,b,p])=>{
        testPad.axes[0]=Math.sign(s)*(.12+.88*Math.pow(Math.abs(s),1/1.35));
        for(const [i,v] of [[6,b],[7,p]])testPad.buttons[i]={value:v,pressed:v>.5};
      },[steer,brake,pedal]);
    }else if(touch){
      const {width,height}=p.viewportSize();
      const state=brake>.22?-1:pedal>.3?1:0,id=steer+','+state;
      if(last===id)return;
      const left={x:Math.floor(width*.22),y:Math.floor(height*.60),id:1};
      const right={x:Math.floor(width*.67),y:Math.floor(height*.45),id:2};
      if(finger&&(!steer&&!state||!!side!==!!state)){await send('touchEnd');finger=false;}
      if(steer||state){
        if(!finger){await send('touchStart',state?[left,right]:[left]);finger=true;}
        left.x+=steer*62;if(state<0)right.y+=110;
        await send('touchMove',state?[left,right]:[left]);
      }
      last=id;side=state;
    }else{
      for(const [code,on] of [['KeyA',steer<0],['KeyD',steer>0],['KeyW',pedal>.3],['KeyS',brake>.22]]) {
        if(on===held.has(code))continue;
        await p.keyboard[on?'down':'up'](code);
        if(on)held.add(code);else held.delete(code);
      }
    }
  }
  const pause=async()=>{
    if(touch)await hit('.mbtn');else await key('Escape',9);
  };
  const resume=async()=>{
    if(touch)await hit(p.getByRole('button',{name:'繼續騎',exact:true}));else await key('Escape',9);
  };
  const bell=async()=>{
    if(touch)await hit('.bell');else await key('KeyE',2);
  };
  const skip=async()=>{
    await tick(35);
    if(touch){await p.touchscreen.tap(120,125);await tick();}else await key('Enter',0);
    await tick(34);
  };
  await setup();
  return {setup,tick,key,button,hit,shot,start,ride,pause,resume,bell,skip,send,device};
}

// makeHand 只決定動作，不能把命令塞給遊戲，仍由上面的控制器按放。
export async function deliver(p,c,{style='normal',stopAt='leave',captures=[],max=650,limit=0,watch,compare=false}={}) {
  await p.evaluate(([src,pad,style,compare])=>{
    const g=__game.game,j=g.jn,d=g.story.dl,P=g.phys,u=g.ui;
    const H=(0,eval)('('+src+')')(j,P,{key:!pad});
    let frames=0,hint='',b=0,l=0,r=0,k=0,firstBrake=null,firstFall=null,peak=0;
    const prompts=[],stages=new Set(),samples=compare?[]:undefined;
    const ended=(finish,limit)=>finish==='card'?g.look?.card:d.st===finish || (limit&&d.t>=limit);
    window.extrasLeg=(n,finish,limit,observe)=>{
      if(g.auto||g.simInput||g.ui.menuOn)throw Error('不是玩家操控');
      for(let i=0;i<n;i++) {
        g.update(1/60);frames++;
        stages.add(j.st==='city'?j.city.meet?'meet':j.city.lift?'lift':j.city.room:j.st);
        const s=u.hT>0?u.hint.innerText:'';
        if(s!==hint){hint=s;if(s)prompts.push([+d.t.toFixed(2),j.i,s]);}
        if(P.crash)firstFall??=d.t;
        if(g.input.out.brake>.2)firstBrake??=d.t;
        peak=Math.max(peak,P.speed);
        if(frames%30===0)g.draw(1/60);
        if(ended(finish,limit))break;
      }
      let a;
      for(let i=0;i<6;i++)a=H.next(style);
      const {steer=0,brake=0,pedal=0}=a||{};
      if(steer<-.08)l++;if(steer>.08)r++;if(pedal>.3)k++;if(brake>.22)b++;
      // 每次決定按鍵時也記當下的實際位置、速度、貨況和生效中的控制。整趟結束才傳回。
      if(samples){
        const o=g.input.out;
        samples.push([frames,j.i,P.x,P.y,P.z,P.yaw,P.speed,d.t,d.dmg,j.falls,o.pedal,o.brake,o.steer,o.hop]);
      }
      const done=ended(finish,limit);
      return {done:!!done,t:d.t,st:d.st,i:j.i,j:j.st,steer,brake,pedal,fall:P.crash,
        zone:observe?g.W3.zone:undefined,meet:observe?j.city.meet:undefined,lift:observe?j.city.lift:undefined,
        meter:observe?document.querySelector('.ex-meter:not([hidden])')?.innerText:undefined,
        stats:done?{samples,left:l,right:r,pedal:k,brake:b,firstBrake,firstFall,peak:peak*3.6,prompts,frames,falls:j.falls,
          seconds:d.t,q:1-d.dmg,inputs:window.trusted,stage:d.st,stages:[...stages],n:d.n,dev:g.input.device,reason:d.hits.slice(-4)}:null};
    };
  },[makeHand.toString(),c.device==='pad',style,compare]);
  const pending=new Set(captures);
  for(let n=0;n<max*10;n++){
    const m=await p.evaluate(args=>extrasLeg(...args),[n?6:0,stopAt,limit,!!watch]);
    for(const at of pending){
      if(at==='fall'?m.fall:at==='pad'?m.j==='pad':m.t>=at){
        await c.shot('ride-'+at);pending.delete(at);
      }
    }
    if(m.done) {
      await c.ride();
      const s=m.stats;
      if(s.samples){
        s.measures=s.samples.length;
        s.signature=createHash('sha256').update(JSON.stringify(s.samples)).digest('hex');
        delete s.samples;
      }
      assert.equal(s.dev,c.device);
      if(!limit||limit>80)assert(s.left&&s.right&&s.pedal&&s.brake);
      if(c.device==='key')assert(s.inputs.KeyW>0);
      if(c.device==='touch')assert(s.inputs.touchstart>0&&s.inputs.touchmove>0);
      return s;
    }
    if(watch && await watch(m)===true) {
      await c.ride();
      return m;
    }
    await c.ride(m);
    if(n===max*10-1)throw Error('尚未交貨 '+JSON.stringify(m));
  }
}

// 直接載入另一次完整試騎留下的瀏覽器存檔，重開，再從標題操作。這裡不呼叫遊戲的開始或讀檔函式。
export async function reloadPlayer(p,c,save) {
  if (save) {
    // 目前這個頁面關閉時會自動存檔。等新頁開始載入才放進測試存檔，避免舊頁把它覆蓋。
    await p.addInitScript(()=>{
      const data=sessionStorage.getItem('test.nextPlayer');
      if(!data)return;
      sessionStorage.removeItem('test.nextPlayer');
      for (const k of Object.keys(localStorage)) if (k.startsWith('ride.')) localStorage.removeItem(k);
      for (const [k,v] of Object.entries(JSON.parse(data))) if (k.startsWith('ride.')) localStorage.setItem(k,v);
    });
    await p.evaluate(v=>sessionStorage.setItem('test.nextPlayer',JSON.stringify(v)),save);
  }
  await p.reload({timeout:30000});
  await c.setup();
  await p.evaluate(()=>{__game.game.manual=true;document.body.classList.add('still');});
  await c.tick(4,true);
  assert.equal(await p.evaluate(()=>__game.game.state),'title');
}
