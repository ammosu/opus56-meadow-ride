import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';

const b=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader','--mute-audio']});
try{
  const p=await b.newPage({viewport:{width:640,height:400}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await p.addInitScript(()=>{
    let pad=null;
    Object.defineProperty(navigator,'getGamepads',{value:()=>{
      if(pad==='blocked')throw new DOMException('Permission denied','SecurityError');
      return [null,pad];
    }});
    window.setButtons=buttons=>{
      pad=Array.isArray(buttons)?{index:1,connected:true,axes:[0,0,0,0],
        buttons:Array.from({length:17},(_,i)=>({value:+buttons.includes(i),pressed:buttons.includes(i)}))}:buttons;
    };
  });
  const set=v=>p.evaluate(v=>window.setButtons(v),v);
  const frames=()=>p.evaluate(async()=>{
    for(let i=0;i<4;i++)await new Promise(resolve=>requestAnimationFrame(resolve));
  });
  const play=()=>p.waitForSelector('body.play',{state:'attached'});
  const paused=()=>p.waitForSelector('main:visible');
  await p.goto(new URL('rides.html?route=river',process.env.BASE_URL||'http://127.0.0.1:5199/').href);
  await p.waitForSelector('#go:enabled',{timeout:90000});
  await set([0,7]);await play();
  await p.waitForFunction(()=>+document.querySelector('#speed').textContent>5);
  await set([5,7]);
  await p.waitForFunction(()=>document.querySelector('#effort').textContent==='衝刺');
  await set([6]);
  await p.waitForFunction(()=>document.querySelector('#effort').textContent==='煞車');
  await set(null);await paused();
  assert.match(await p.locator('#hint').textContent(),/斷線/);
  await set([0,7]);await frames();
  assert(await p.locator('main').isVisible());
  assert.match(await p.locator('#hint').textContent(),/已接回.*放開/);
  await set([]);await frames();
  assert.doesNotMatch(await p.locator('#hint').textContent(),/斷線|接回/);
  await set([0]);await play();
  await set([9]);await paused();
  await set('blocked');await frames();
  await p.keyboard.down('w');await play();
  await p.keyboard.up('w');
  assert.deepEqual(errors,[]);
  console.log('第二個插槽、衝刺、煞車、斷線暫停、按住重接、權限被拒後鍵盤接手通過');
}finally{await b.close()}
