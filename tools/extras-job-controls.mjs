// 試送和暫停都從畫面上的按鈕、按鍵或手把方向鍵進入，不直接呼叫遊戲方法。
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { open } from './lib.mjs';
import { controller, reloadPlayer } from './extras-input.mjs';

export const keys=['seed','glass','earth','bell'];
export const order=['種子','玻璃燈罩','泥土','車鈴'];
export const load=(source,name='回標題')=>JSON.parse(readFileSync('out/extras/'+source+'/'+name+'.json','utf8'));
export function unchanged(after,before,reason='主線存檔有變動'){
  const fields=new Set([...Object.keys(before),...Object.keys(after)]);
  assert.deepEqual([...fields].filter(k=>before[k]!==after[k]),[],reason);
}
export function samePose(after,before) {
  const d=after.pose.map((a,i)=>a===before.pose[i]?0:Math.abs(a-before.pose[i]));
  assert(Math.max(...d)<1e-9,'車手與鏡頭應停在離開的那一格。最大誤差 '+Math.max(...d));
}

export async function user(device,dir,fn,profile={}) {
  const touch=device==='touch',pad=device==='pad';
  mkdirSync(dir,{recursive:true});
  const {b,p,errs}=await open('?mode=story&q='+(touch?'low':'mid')+'&flow=1',touch?390:1280,touch?844:720,{page:{hasTouch:touch,...profile}});
  const report=[];
  p.setDefaultTimeout(5500);
  const c=await controller(p,device,dir);
  const data=()=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.startsWith('ride.'))));
  const main=async()=>Object.fromEntries(Object.entries(await data()).filter(([k])=>!k.startsWith('ride.job.')));
  const slot=async n=>JSON.parse((await data())['ride.job.'+keys[n]]||'null');
  const read=()=>p.evaluate(()=>{
    const g=__game.game,u=g.ui,s=g.story,d=s.dl,a=g.extras.rides,jn=g.jn,b=document.querySelector('.ex-book'),v=g.phys;
    return {state:g.state,menu:u.menuOn,read:b.open,open:b.open?b.innerText:'',entry:b.querySelector('.ex-offer[aria-current] .ex-item-name')?.textContent,
      scroll:[b.clientWidth,b.scrollWidth,b.clientHeight,b.scrollHeight,b.scrollTop],focus:document.activeElement.className,
      main:!a.active,job:a.active?.job?.good,done:!!a.active&&a.ended,n:d.n,st:d.st,t:d.t,good:d.trip.good,q:1-d.dmg,rings:d.rings,
      route:g.data.route,j:jn.st,i:jn.i,stage:jn.sec,x:v.x,y:v.y,z:v.z,v:v.speed,vx:v.vx,vz:v.vz,yaw:v.yaw,falls:jn.falls,crash:!!v.crash,
      clock:g.time,hour:g.hour,load:v.load?.m,up:v.upgrades,pick:d.pick,cam:g.cam.mode,
      pose:[...g.rig.root.position,...g.rig.root.quaternion,...g.rig.head.position,g.rig.fp,...g.camera.position,...g.camera.quaternion,g.camera.fov],
      weather:[g.wx.cloud,g.wx.mist,g.wx.dim,g.wx.haze,s.wx.rain,s.world.uR.value,g.sound.rain],
      zone:[g.W3.zone,g.W3.open,g.W3.s,g.W3.ramp,g.W3.gobOn,g.W3.city.s,g.W3.city.dy,g.W3.city.door,jn.city.meet,jn.city.lift,jn.city.received],
      world:[g.sky3.way.visible,g.sky3.rk,g.islands.topOff.value,!!g.grass.isle,g.rig.root.visible,g.rig.head.visible],
      device:g.input.device,sheet:u.paper.classList.contains('show')?u.paper.innerText:'',
      alert:u.hint.classList.contains('show')?u.hint.innerText:'',meter:a.hud.checkVisibility({checkOpacity:true})?a.hud.textContent:'',voice:u.caption.classList.contains('show')?u.caption.innerText:'',
      path:s.worn.rides.length,lines:s.worn.cur.length,ct:g.story.cool,
      trace:a.trace?.data.path.length,slid:g.ui.root.hidden,any:g.input.any,keys:[...g.input.pressed],trusted:window.trusted};
  });
  const snap=async name=>{
    const s=await read();
    report.push({name,...s});
    writeFileSync(dir+'/states.json',JSON.stringify(report,null,2));
    console.log(device,name,s.job||'主線',s.state,s.st,s.t.toFixed(2),s.read?'翻簿 '+(s.entry||'收據')+' '+s.scroll.join('/'):s.menu?'選單':s.meter||s.alert);
    await c.shot(name);
    if (s.read)assert(s.scroll[1]-s.scroll[0]<=1,'送貨簿橫向溢出');
    return s;
  };
  const action=async selector=>{
    assert(await p.locator(selector).count(),'沒有按鈕 '+selector);
    if(touch)return c.hit(selector);
    if(selector==='.ex-start'&&await p.locator('.ex-offer:focus').count())await c.key('ArrowDown',13);
    for(let i=0;i<16;i++){
      if(await p.locator(selector+':focus').count())return c.key('Enter',0);
      await c.key('ArrowUp',12);
    }
    throw Error('無法用方向鍵選到 '+selector);
  };
  const choose=async n=>{
    const current=await read();
    if(current.entry===order[n])return;
    if(touch)await c.hit(p.locator('.ex-offer').nth(n));
    else{
      for(let i=0;i<15&&!await p.locator('.ex-offer:focus').count();i++)await c.key('ArrowUp',12);
      assert(await p.locator('.ex-offer:focus').count(),'焦點進不了試送清單');
      for(let i=0;i<4&&(await read()).entry!==order[n];i++)await c.key('ArrowRight',15);
    }
    assert.equal((await read()).entry,order[n]);
  };
  const offer=async(menu=false)=>{
    if(touch)await c.hit(menu?'.ex-entry':'.ex-title');else await c.key('KeyL',2);
    assert((await read()).read);
    if(touch)await c.hit('.ex-switch');else await c.key('KeyJ',2);
    assert.equal(await p.locator('.ex-offer').count(),4);
  };
  const close=async()=>{
    if(touch)await c.hit('.ex-close');else await c.key('Escape',1);
  };
  const go=async n=>{
    await choose(n);
    await action('.ex-start');
    const s=await read();
    assert.equal(s.job,keys[n],'接到正確的試送單');
    assert(!s.read&&!s.menu&&!s.slid&&s.state==='ride'&&!s.any&&!s.voice);
    return s;
  };
  const add=async()=>{
    if(touch)await c.hit(p.locator('.pick button').nth(1));else await c.key('KeyD',15);
    assert.equal((await read()).load,72);
  };
  const start=async()=>{await p.evaluate(()=>{__game.game.manual=false;});await c.start();};
  const reload=save=>reloadPlayer(p,c,save);
  try{
    await fn({device,touch,pad,c,p,dir,snap,read,data,main,slot,offer,choose,action,go,close,start,add,reload});
    assert.deepEqual(errs,[]);
    console.log('PASS',device,dir,'console',errs.length);
  }catch(e){
    if(!p.isClosed()) {
      const s=await read().catch(()=>null);
      writeFileSync(dir+'/error.json',JSON.stringify({state:s,errors:errs},null,2));
      await p.screenshot({path:dir+'/error.jpg',type:'jpeg'}).catch(()=>{});
    }
    throw e;
  }finally{await b.close();}
}
