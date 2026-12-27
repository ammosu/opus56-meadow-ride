// PORT=5308 xvfb-run -a node tools/extras-break.mjs controls key,pad,touch,land [base]
// 真實鍵盤與觸控、最小化與重整分頁，另測手把失聯、按著重接、放開後換裝置續騎。
import { open } from './lib.mjs';
import { controller } from './extras-input.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const [tag='controls', devices='key,pad,touch,land', base]=process.argv.slice(2);
assert(/^[\w-]+$/.test(tag));
const check=(value,what)=>{if(base!=='base')assert(value,what);};
const delta=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
for(const kind of devices.split(',')){
  const dir='out/extras/'+tag+'/break-'+kind, pad=kind==='pad';
  const device=kind==='land'?'touch':kind,t=device==='touch';
  const [w,h]=t?kind==='land'?[844,390]:[390,844]:[1280,720];
  mkdirSync(dir,{recursive:true});
  const {b,p,errs}=await open('?mode=story&q=low&flow=1',w,h,{page:{hasTouch:t}});
  const log=[];
  try {
    const c=await controller(p,device,dir);
    const read=async (name,image=true)=>{
      const s=await p.evaluate(()=>{
        const g=__game.game,P=g.phys,u=g.ui,i=g.input, d=g.story.dl;
        const saved=JSON.parse(localStorage.getItem('ride.story'));
        return {st:d.st,t:d.t,x:P.x,z:P.z,fall:g.jn.falls,q:1-d.dmg,v:P.speed*3.6,
          visible:getComputedStyle(u.root).opacity,menu:u.menuOn,any:i.any,device:i.device,
          back:!!P.back,hop:g.stats?.hop||0,air:P.airT,ground:P.onF||P.onR,skid:P.skid,yaw:P.yaw,out:{...i.out},touches:i.touch.ids.size,last:saved?.t,seen:window.seenEvents,
          note:u.menu.querySelector('.ex-pause:not([hidden])')?.innerText,inputs:window.trusted};
      });
      console.log(kind,name,s.t.toFixed(2),s.v.toFixed(1),s.out.pedal,s.out.brake.toFixed(2),s.menu,s.device,s.note||'-');
      log.push([name,s]);if(image)await c.shot(name);
      return s;
    };
    const frozen=(a,b)=>{
      check(a.t===b.t&&delta(a,b)<.0001&&a.q===b.q&&a.fall===b.fall,'中斷後車、貨、時間都不動');
      check(b.menu&&b.visible==='1','看得見暫停');
      check(b.last===a.t,'中斷當下存檔');
      check(!b.out.pedal&&!b.out.hop&&!b.touches&&!b.any,'中斷收掉按鍵和觸控');
    };
    const session=await p.context().newCDPSession(p);
    await session.send('Emulation.setFocusEmulationEnabled',{enabled:false});
    const {windowId}=await session.send('Browser.getWindowForTarget');
    const change=windowState=>session.send('Browser.setWindowBounds',{windowId,bounds:{windowState}});
    await p.evaluate(()=>{
      window.seenEvents=[];
      for(const n of ['blur','focus','visibilitychange','freeze','resume','gamepaddisconnected'])
        addEventListener(n,e=>seenEvents.push([n,document.hidden,e.isTrusted]),true);
    });
    await c.start();await c.skip();
    if(t) {
      const drag=(room,len=0)=>[{x:Math.round(w*.65),y:h-room+len,id:1}];
      for(const room of [170,116,85,42,24,16]){
        await c.send('touchStart',drag(room));await c.tick(2);
        const held=await read('pedal'+room,false);
        check(held.out.pedal===1&&!held.out.brake,'靠近底邊仍能踩');
        await c.send('touchMove',drag(room,Math.min(4,room-2)));await c.tick(2);
        const noise=await read('jitter'+room,false);
        check(noise.out.pedal&&!noise.out.brake,'四像素微動不能誤煞');
        if(room===170){
          await c.send('touchMove',drag(room,46));await c.tick(2);
          check((await read('ordinary46',false)).out.pedal===1,'原本 46 px 門檻');
          await c.send('touchMove',drag(room,76));await c.tick(2);
          check((await read('ordinary76',false)).out.brake===.5,'原本 76 px 半煞');
        }
        await c.send('touchMove',drag(room,Math.min(room-2,106)));await c.tick(3);
        const down=await read('hold'+room,room===42||room===16);
        check(!down.out.pedal&&down.out.brake===1,'貼邊可煞到底 '+room);
        await c.send('touchEnd');await c.tick(2);
        const end=await read('release'+room,false);
        check(!end.out.brake&&!end.out.pedal&&!end.touches,'鬆手就放開');
      }
    }
    await c.ride({pedal:1});await c.tick(158);
    const a=await read('ride');
    if(pad){
      await p.evaluate(()=>{testPad.connected=false;});
      await c.tick(2);await read('missing');await c.tick(310);
      const z=await read('waiting');frozen(a,z);
      await c.button(0,1);await c.button(1,1);
      await p.evaluate(()=>{testPad.connected=true;dispatchEvent(new Event('gamepadconnected'));});
      await c.tick(72);const r=await read('held');frozen(a,r);
      await c.ride();await c.button(0,0);await c.button(1,0);await c.tick();
      if(r.menu)await c.resume();await c.tick(10);
      const m=await read('fresh');
      check(!m.menu&&m.t>a.t&&!m.out.pedal&&!m.out.hop,'放開重按 Start 才繼續');
      await c.ride({pedal:.72});await c.tick(48);
      const d=await read('again');
      await p.evaluate(()=>{testPad.connected=false;dispatchEvent(new Event('gamepaddisconnected'));});
      await c.tick(40);const away=await read('notified');frozen(d,away);
      if(away.menu){await p.keyboard.press('Escape');await c.tick();}
      await p.keyboard.down('KeyS');await c.tick(36);
      const k=await read('keyboard');
      check(k.out.brake===1&&k.device==='key'&&!k.menu&&k.v<d.v,'斷線可直接換鍵盤');
      await p.keyboard.up('KeyS');
      await c.ride();
      await p.evaluate(()=>{testPad.connected=true;dispatchEvent(new Event('gamepadconnected'));});
      await c.tick(3);await c.ride({pedal:.84});await c.tick(12);
      const before=await read('focus');
      await change('minimized');await c.ride();await c.tick(3);
      // 玩家已在別的程式使用手把，背景的 A 不應幫他按下「繼續騎」。
      await c.button(0,1);await c.tick(60);
      await change('normal');await p.bringToFront();await c.tick(3);
      const behind=await read('background-button');
      frozen(before,behind);
      await c.button(0,0);await c.tick(2);
      if(behind.menu)await c.key('Enter',0);
      const resumed=await read('press-again');
      check(!resumed.menu&&!resumed.note&&resumed.t>before.t,'回前景重新按 A 才有效');
      console.log('選繼續前後的跳躍次數',before.hop,resumed.hop);
      check(resumed.hop===before.hop,'選單按 A 不能跟著跳');
      await c.ride({steer:.8});await c.button(4,1);await c.tick(28);
      const skid=await read('skid');
      check(skid.out.rear===1&&skid.out.brake===0&&skid.skid>.5&&Math.abs(skid.yaw-resumed.yaw)>.02,
        '重接後壓 LB 搭配左搖桿，能單獨鎖後輪甩尾');
      await c.button(4,0);await c.ride();await c.tick(25);
      const off=await read('let-go');
      check(!off.out.rear&&off.skid<skid.skid,'放開後解除甩尾');
      await c.button(0,1);await c.tick(10);await c.pause();
      await c.button(0,0);await c.tick(3);await c.resume();await c.tick(3);
      const noHop=await read('cancel-hop');
      check(noHop.hop===before.hop,'蓄力途中暫停，不會自動跳起');
      await c.key('Space',0,10);
      const hop=await read('hop');
      check(hop.hop===before.hop+1,'重新按 A 還能跳');
      // 正常從選單繼續時，有人為了下坡先捏好 LT，同時確認 A。不能把煞車和方向吃掉。
      await c.tick(95);await c.pause();
      const stopped=await read('combo-menu');
      await c.ride({brake:1,steer:.25});await c.button(0,1);await c.tick(12);
      const pressed=await read('combo-both');
      await c.button(0,0);await c.tick(30);
      const released=await read('combo-trigger');
      console.log('CHECK 同時按 A、LT',stopped.v,pressed.out.brake,released.out.brake,released.out.steer,released.v);
      check(!pressed.menu&&pressed.out.brake===1&&released.out.brake===1&&released.out.steer>.2,
        '繼續時 LT 和左搖桿要即時有效');
      check(released.hop===stopped.hop&&!pressed.out.hop,'A 確認和煞車一起按不能跳');
      await c.ride();await c.tick(6);await c.pause();
      // 遊戲只讀前四個軸。未對應的兩軸就算停在 -1，仍然能重接手把。
      await p.evaluate(()=>{
        testPad.axes.push(-1,-1);
        testPad.connected=false;dispatchEvent(new Event('gamepaddisconnected'));
      });
      await c.tick(2);await c.button(0,1);
      await p.evaluate(()=>{testPad.connected=true;dispatchEvent(new Event('gamepadconnected'));});
      await c.tick(16);
      check((await read('extra-held')).menu,'重接時還壓著 A 必須保持暫停');
      await c.button(0,0);await c.tick(4);await c.key('Enter',0);
      const ready=await read('extra-ready');
      console.log('CHECK 未使用的軸不歸零，繼續騎',!ready.menu);
      check(!ready.menu&&!ready.note,'不能等遊戲沒有使用的軸歸零');
    }else{
      // 無頭 Chromium 仍會讓背景頁維持可見。分別驗證最小化的真實 blur 和重整時的真實 hidden。
      await change('minimized');
      await c.tick(255);
      await change('normal');await p.bringToFront();await c.tick(2);
      const z=await read('return');console.log(kind,'瀏覽器事件',z.seen);
      assert(z.seen.some(([n,hidden,trusted])=>n==='blur'&&trusted),'視窗真的失焦');
      frozen(a,z);await c.ride();
      if(z.menu)await c.resume();await c.tick(2);
      const r=await read('resume');check(!r.menu&&r.t>z.t&&!r.out.pedal,'繼續後不殘留踩踏');
      await c.ride({pedal:1});await c.tick(36);
      const d=await read('again');
      await p.evaluate(()=>document.addEventListener('visibilitychange',e=>{
        const g=__game.game;
        if(document.hidden)sessionStorage.setItem('hiddenEvent',JSON.stringify({
          trusted:e.isTrusted,hidden:document.hidden,paused:g.ui.menuOn,
          saved:JSON.parse(localStorage.getItem('ride.story'))?.t
        }));
      }));
      await p.reload();await c.setup();
      const vis=await p.evaluate(()=>JSON.parse(sessionStorage.getItem('hiddenEvent')));
      console.log(kind,'頁面實際隱藏',vis);log.push(['hidden',vis]);
      assert(vis?.trusted&&vis.hidden);
      check(vis.paused&&vis.saved===d.t,'頁面隱藏會暫停並存到當下');
      await c.start();await c.tick(2);
      const s=await read('restart');
      console.log(kind,'讀回誤差',delta(s,d).toFixed(3),'m',(s.t-d.t).toFixed(3),'s');
      check(s.st==='ride'&&Math.abs(s.t-d.t)<.4&&delta(s,d)<1.2&&!s.out.pedal&&!s.menu,'關掉分頁後仍能接續');
    }
    assert.deepEqual(errs,[]);
    console.log(kind,'通過，console',errs.length);
  } finally {
    writeFileSync(dir+'/events.json',JSON.stringify(log,null,2));
    await b.close();
  }
}
