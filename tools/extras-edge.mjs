// 山頂新手只踩踏、手機靠下緣煞車、手把中途拔除。before 只記現況，after 檢查行為。
import { open } from './lib.mjs';
import { controller } from './extras-input.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const [tag='before', devices='key,touch,land,pad']=process.argv.slice(2);
assert(/^[\w-]+$/.test(tag));
const verify=tag!=='before';
for(const kind of devices.split(',')){
  const device=kind==='land'?'touch':kind,touch=device==='touch',pad=device==='pad';
  const dir='out/extras/'+tag+'/edge-'+kind;
  mkdirSync(dir,{recursive:true});
  const [w,h]=touch?(kind==='land'?[844,390]:[390,844]):[1280,720];
  const {b,p,errs}=await open('?mode=story&flow=1&q='+(touch?'low':'mid'),w,h,{page:{hasTouch:touch}});
  const report=[];
  try {
    const c=await controller(p,device,dir);
    const read=async label=>{
      const s=await p.evaluate(()=>{
        const g=__game.game,P=g.phys,u=g.ui,i=g.input, d=g.story.dl;
        return {t:d.t,q:1-d.dmg,x:P.x,z:P.z,speed:P.speed*3.6,fall:g.jn.falls,i:g.jn.i,dist:P.dist,
          pause:u.menuOn,menuOpacity:getComputedStyle(u.root).opacity,device:i.device,pedal:i.out.pedal,
          brake:i.out.brake,hint:u.hint.classList.contains('show')?u.hint.textContent:'',inputs:trusted};
      });
      console.log(kind,label,s.t.toFixed(2),s.speed.toFixed(2)+' km/h',s.pedal,s.brake,s.pause,s.fall,s.hint);
      report.push([label,s]);await c.shot(label);return s;
    };
    await c.start();await c.skip();await read('order');
    if(touch) {
      const contact=(dy=0)=>[{x:Math.floor(.68*w),y:h-42+dy,id:1}];
      await c.send('touchStart',contact());
      await c.tick(149);await read('pedal');
      await c.send('touchMove',contact(39));
      await c.tick(28);const pressed=await read('bottom');
      await c.tick(90);const stop=await read('hold');
      if(verify) {
        assert(!pressed.pedal&&pressed.brake===1&&pressed.speed<22,'右手靠底邊仍可全煞');
        assert(stop.speed<.5&&!stop.fall,'按住能停穩');
      }
      await c.send('touchEnd');await c.tick();
      await c.ride({brake:1});await c.tick(36);await read('regular');await c.ride();
      await c.pause();await read('menu');
      await c.resume();await c.tick(4);await read('resume');
    }else if(pad) {
      await c.ride({pedal:.92});await c.tick(258);
      const a=await read('connected');
      await p.evaluate(()=>{testPad.connected=false;dispatchEvent(new Event('gamepaddisconnected'));});
      await c.tick(4);await read('unplugged');await c.tick(240);
      const b=await read('away');
      console.log('斷線後位移',Math.hypot(b.x-a.x,b.z-a.z).toFixed(3),'m，計時增加',(b.t-a.t).toFixed(3),'s');
      await p.evaluate(()=>{testPad.connected=true;dispatchEvent(new Event('gamepadconnected'));});
      await c.tick(30);const held=await read('reconnected');
      await c.ride();await c.tick();if(b.pause)await c.resume();else await c.pause();
      const ready=await read('start');
      if(verify) {
        for(const s of [b,held])assert(s.pause&&s.x===a.x&&s.z===a.z&&s.t===a.t&&s.q===a.q&&!s.fall&&!s.pedal);
        assert(!ready.pause&&ready.t>a.t,'放開再按 Start 恢復');
      }
    }else{
      await c.ride({pedal:1});
      let fall=0,last='',brake;
      for(let i=0;i<135;i++){
        await c.tick(6);
        const {v,t,msg,crash}=await p.evaluate(()=>{
          const g=__game.game;
          return {v:g.phys.speed,t:g.story.dl.t,msg:g.ui.hint.classList.contains('show')?g.ui.hint.textContent:'',crash:g.jn.falls};
        });
        if(msg!==last&&msg){console.log(kind,'提示',t.toFixed(2),msg);if(/煞/.test(msg)&&t>1)brake??=t;}
        last=msg;
        if(!fall&&crash){fall=t;await read('first-fall');}
        if([34,59,78,93,124].includes(i))await read('step'+i);
      }
      console.log('一路踩第一摔',fall,'彎道提示',brake);
      await c.ride();await c.key('KeyH');await c.pause();const menu=await read('hide-menu');
      await c.resume();const hidden=await read('restore-hidden');await c.key('KeyH');
      if(verify) {
        assert(brake>1&&brake<4&&fall-brake>3,'煞車要早說');
        assert(menu.pause&&menu.menuOpacity==='1','藏起介面仍要看得見選單');
        assert(!hidden.pause&&hidden.menuOpacity==='0','繼續騎後恢復隱藏狀態');
      }
    }
    assert.deepEqual(errs,[]);
    console.log(kind,'console',errs.length);
  } finally {
    writeFileSync(dir+'/edge.json',JSON.stringify(report,null,2));
    await b.close();
  }
}
