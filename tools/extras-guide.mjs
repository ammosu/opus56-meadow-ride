// 先停著、按錯，再依提示實際煞車。騎到桌邊等 12 秒，讀回同一張單，換裝置退出。
// PORT=5308 xvfb-run -a node tools/extras-guide.mjs guide key,pad,touch
import { open } from './lib.mjs';
import { controller, deliver } from './extras-input.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const [tag='guide', devices='key,pad,touch', mode='all']=process.argv.slice(2);
assert(/^[\w-]+$/.test(tag));
const buttons={key:/ S[ ，]/,pad:/ LT[ ，]/,touch:/右手/};
for(const device of devices.split(',')){
  const dir='out/extras/'+tag+'/teach-'+device;
  const t=device==='touch';
  mkdirSync(dir,{recursive:true});
  const {b,p,errs}=await open('?mode=story&flow=1&q='+(t?'low':'mid'),t?390:1280,t?844:720,{page:{hasTouch:true}});
  const log=[];
  try {
    const c=await controller(p,device,dir);
    const see=async name=>{
      const s=await p.evaluate(()=>{
        const g=__game.game,u=g.ui,d=g.story.dl,P=g.phys;
        const hint=u.hint.classList.contains('show')?u.hint.innerText:'';
        return {t:d.t,dev:g.input.device,trip:d.n+1,v:P.speed*3.6,crash:!!P.crash,stage:d.st,grade:1-d.dmg,
          x:P.x,z:P.z,hint,done:JSON.parse(localStorage.getItem('ride.lessons'))||{},pause:u.menuOn,
          saved:JSON.parse(localStorage.getItem('ride.story'))?.st,pressed:[...g.input.pressed]};
      });
      log.push([name,s]);
      console.log(device,name,s.t.toFixed(2),s.stage,s.v.toFixed(1),s.dev,s.hint,JSON.stringify(s.done));
      await c.shot(name);
      return s;
    };
    await c.start();await c.skip();
    await c.ride({brake:1});await c.tick(390);await c.ride();await c.tick(5);
    const idle=await see('idle');
    assert(!idle.done.brake&&!idle.done.turn&&!idle.done.care&&idle.t===0&&idle.stage==='order');
    await c.ride({pedal:1});await c.tick(212);const fast=await see('approach');
    assert(buttons[device].test(fast.hint)&&fast.hint.includes('煞車')&&!fast.done.brake&&fast.v>24);
    await c.ride();await c.pause();await c.tick(420);
    assert((await see('paused')).pause);
    await c.resume();await c.tick(3);
    const resumed=await see('resume');
    assert.equal(resumed.hint,fast.hint,'暫停不能吃掉提示');
    await c.ride({brake:1});await c.tick(33);
    const slow=await see('slow');
    assert(slow.v<fast.v-2&&slow.hint.includes('轉彎')&&slow.done.brake&&!slow.done.care&&!slow.done.turn);
    await c.ride();await c.pause();
    await p.reload();await c.setup();await c.start();await c.tick(4);
    const again=await see('restart');
    assert(again.stage==='ride'&&again.done.brake&&!again.hint.includes('進彎前'));
    if(mode==='all'){
      const leg=await deliver(p,c,{captures:[10,15,20,32,48,'pad']});
      const drop=await see('drop');
      assert(drop.stage==='leave'&&drop.saved==='leave'&&buttons[device].test(drop.hint));
      assert(drop.done.turn&&drop.done.care);
      assert(!leg.prompts.some(a=>a[2].includes('進彎前，')));
      await c.tick(720);
      assert.equal((await see('wait')).hint,drop.hint);
      await p.reload();await c.setup();await c.start();await c.tick(60);
      const rest=await see('loaded');
      assert(rest.stage==='leave'&&rest.hint===drop.hint);
      assert.equal(rest.t,drop.t);
      assert.equal(rest.grade,drop.grade);
      if(device==='key'){
        await p.touchscreen.tap(100,100);await c.tick(2);assert(buttons.touch.test((await see('touch')).hint));
        await p.keyboard.press('Shift');await c.tick(2);
      }else{
        await p.keyboard.press('Shift');await c.tick(2);assert(buttons.key.test((await see('keyboard')).hint));
        if(t){await p.touchscreen.tap(50,200);await c.tick(2);}
        else await c.key('Shift',4);
      }
      assert.equal((await see('switch')).hint,drop.hint);
      await c.ride({brake:1});await c.tick(35);
      assert((await see('rolling')).hint.includes('退到白石線外'));
      for(let i=0;i<36&&(await p.evaluate(()=>__game.game.story.dl.st==='leave'));i++)await c.tick(15);
      await c.ride();const line=await see('paid');
      assert(line.stage==='paid'&&!line.hint.includes('白石線'));
      await c.tick(755);const paper=await see('paper');assert(!paper.hint.includes('白石線'));
      await c.tick(280);
      const next=await see('next');assert(next.trip===2&&next.stage==='order');
    }
    assert.deepEqual(errs,[]);
    console.log(device,'通過，console',errs.length);
  } finally {
    writeFileSync(dir+'/guide.json',JSON.stringify(log,null,2));
    await b.close();
  }
}
