// PORT=5278 MAXB=1 node tools/cityhand.mjs prep
// 再跑 node tools/cityhand.mjs key|pad|touch [截圖前綴]。用剛才的實際存檔，從島面開始，不改車身、輸入或旅程狀態。
// 與 storyhand 同一雙手，每 .1 秒送一次命令。鍵盤與觸控由瀏覽器送事件，手把模擬 Gamepad API。
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { open } from './lib.mjs';
import { makeHand } from './hand.mjs';
import { meeting } from '../src/game/words.js';
const [device='key', tag=''] = process.argv.slice(2);
assert(['prep','key','touch','pad'].includes(device));
const file='out/city/hand.json';
async function prepare() {
  mkdirSync('out/city',{recursive:true});
  const {b,p,errs}=await open('?manual=1&mode=story&keep=1&autoplay=1&flow=1&q=mid',1280,720);
  try {
    for (let i=0;i<100;i++) {
      const state=await p.evaluate(()=>{
        const g=__game.game,j=g.jn,S=g.story,d=S.dl;
        const ready=()=>d.n===4 && j.st==='isle' && j.ii>=77;
        for (let k=0;k<1800&&!ready();k++) {
          g.update(1/60);
          if (!(k%300) || j.st==='cross'&&!(k%30)) g.draw(1/60);
        }
        if (ready()) {
          S.save(); S.savePaths(true);
          return {save:[localStorage.getItem('ride.story'),localStorage.getItem('ride.paths')],time:g.time,h:g.hour,ii:j.ii,log:d.log.map(r=>r.q)};
        }
        return {st:j.st,step:d.st,n:d.n,i:j.i,t:d.t};
      });
      if (state.save) {
        const {save,...info}=state;
        assert(JSON.parse(save[0]).j.st==='isle'&&JSON.parse(save[1]).length>=5);
        assert(!errs.length);
        writeFileSync(file,JSON.stringify(save));
        console.log('從開場到第五趟井邊',info,'車轍',JSON.parse(save[1]).length,'console',errs.length);
        return;
      }
      if(i%10===0)console.log('自動騎',state);
    }
    assert.fail('沒騎到井邊');
  }finally{await b.close();}
}
if (device==='prep') await prepare(); else await ride();

async function ride() {
  const saved=JSON.parse(readFileSync(file,'utf8'));
  const init='localStorage.setItem("ride.story",'+JSON.stringify(saved[0])+');localStorage.setItem("ride.paths",'+JSON.stringify(saved[1])+');';
  const touch=device==='touch', pad=device==='pad', key=device==='key';
  const {b,p,errs}=await open('?manual=1&mode=story&keep=1&q='+(touch?'low':'high')+'&flow=1',touch?390:1280,touch?844:720,{init,page:{hasTouch:touch}});
  try {
    const chip=touch?await p.context().newCDPSession(p):null;
    const first=await p.evaluate(([source,device])=>{
      const g=__game.game,j=g.jn,r=j.city,P=g.phys,c=g.W3.city,S=g.story;
      g.begin();
      if (j.st!=='isle'||j.ii<70||j.ii>=86||g.auto||g.simInput||!S.on||S.dl.n!==4) throw Error('井邊進度有誤');
      const hand=(0,eval)('('+source+')')(j,P,{key:device!=='pad'}), passed={}, seen=new Set(), lines=new Set(), cams=new Set();
      const count={},analog=[0,0,0,0],start=j.falls, caught=j.catches, resp=j.resp;
      const door={frames:0};
      for(const name of ['keydown','touchstart','touchmove','gamepadconnected']) addEventListener(name,e=>{
        if(e.isTrusted){const k=e.code||e.type;count[k]=(count[k]||0)+1;}
      });
      // gamepad 與觸控都走一般輸入。最多 10Hz 下決定，不伺服控制車把。
      const gp={buttons:Array.from({length:17},()=>({value:0,pressed:false})),axes:[0,0,0,0]};
      if(device==='pad')Object.defineProperty(navigator,'getGamepads',{value:()=>[gp]});
      let frame=0, press=0, tap=0, rings=0, was=0, lat=0,limit=0,lag=0;
      const marks=[[4,'gate'],[37,'sky'],[84,'core'],[185,'blue'],[330,'bottom'],[406,'hall'],[496,'garden'],[685,'green'],[805,'passing'],[874,'deck'],[891,'view'],[897,'mountain'],[942,'exit'],[963,'door']];
      const bells=[55,201,380,531,689,832,944], changes=[99,239,320,425,590,748];
      const ctrl=window.ctrl={};
      ctrl.next=(run,values)=>{
        if (device==='pad'&&values) {
          let {steer,pedal,brake,bell,cam}=values;
          [steer,-steer,pedal,brake].forEach((a,i)=>{if(a>.1)analog[i]++;});
          gp.axes[0]=Math.sign(steer)*(.12+.88*Math.pow(Math.abs(steer),1/1.35));
          for(const [k,v] of [[2,+bell],[3,+cam],[6,brake],[7,pedal]]) {
            if (v>.5&&!gp.buttons[k].pressed)press++;
            gp.buttons[k]={value:v,pressed:v>.5};
          }
        }
        if(g.auto||g.simInput)throw Error('輸入受干預');
        for(let k=0;k<run;k++) {
          g.update(1/60);frame++;
          if (c.door > 0 && c.door < 1) {
            if (!door.frames++) door.open=c.entry(P.x,P.z).s;
            door.end=c.entry(P.x,P.z).s;
          }
          if(r.bell>was)rings++;
          was=r.bell;
          if(j.st==='city'){
            lat=Math.max(lat,Math.abs(c.near(P.x,P.z).lat));
            if(g.ui.lastWords)lines.add(g.ui.who.textContent+' '+g.ui.lastWords);
            if(r.visit>2.68)tap=1;
            cams.add(g.cam.mode);
            if(!r.locked&&P.speed<.18)lag++;else lag=0;
            limit=Math.max(limit,lag);
          }
        }
        let a;
        for(let k=0;k<6;k++)a=hand.next('normal');
        const drive=j.st==='end'?null:a, s=c.s, inside=j.st==='city';
        const room=inside?r.meet?'meet':r.lift?'lift':r.room:r.exited&&j.st==='isle'?'south':j.st;
        const ev=passed[room]===undefined;
        if(ev)passed[room]=frame/60;
        const [at,name]=marks[0]||[];
        const snaps=[];
        const snap=k=>{if(!seen.has(k)){seen.add(k);snaps.push(k);}};
        if (frame===60)snap('start');
        if (inside) {
          if (s>=at){snap(name);marks.shift();}
          if (r.meet>2.95)snap('crate');
          if (r.meet>6.48)snap('nod');
          if (r.meet>9.20)snap('reply');
          if (r.lift>5.2)snap('lift');
          if (r.lift>11.7)snap('top');
        }else if(j.st==='isle') {
          if(j.ii>=85&&!r.exited)snap('doorway');
          if(!r.exited&&c.door>=.4&&c.door<.8)snap('sliding');
          if(r.exited)snap('south');
          if(j.ii>=176)snap('lawn');
          if(j.ii>=180)snap('window');
          if(j.ii>=201)snap('cliff');
        }
        if(g.look?.t>12.7)snap('back');
        if(g.look?.t>23.5)snap('bell');
        const done=!!g.look?.pawl && g.ui.ln.textContent==='第一章　順風行　完';
        if(done)snap('card');
        if(snaps.length || frame%24===0)g.draw(1/60);
        if(snaps.length)for(let i=0;i<4;i++)g.draw(0);
        const bell=inside&&s>=bells[0], cam=inside&&device==='pad'&&s>=changes[0];
        if(bell)bells.shift();if(cam)changes.shift();
        const info={s:Math.round(s),ii:j.ii,room,t:frame/60,h:g.hour};
        return {steer:drive?.steer??0,pedal:drive?.pedal??0,brake:drive?.brake??0,bell,cam,snaps,info,ev,done,report:done?{
          count,analog,press,rings,passed,door,lat,stopped:limit/60,frames:frame,cams:[...cams],lines:[...lines],device:g.input.device,
          taps:tap,received:r.received,exited:r.exited,falls:j.falls-start,caught:j.catches-caught,resp:j.resp-resp,collisions:r.collisions
        }:null};
      };
      return ctrl.next(0);
    },[makeHand.toString(),device]);
    const held=new Set(), touchSend=(type,touchPoints=[])=>chip.send('Input.dispatchTouchEvent',{type,touchPoints});
    let down=false, prev='', drive=0, m=first, images=0;
    const send=async({steer,pedal,brake,bell})=>{
      if(key)for(const [code,on] of [['KeyA',steer<0],['KeyD',steer>0],['KeyW',pedal>.3],['KeyS',brake>.22],['KeyE',bell]]) {
        if(on!==held.has(code)){
          await p.keyboard[on?'down':'up'](code);
          if(on)held.add(code);else held.delete(code);
        }
      }
      if(touch){
        const state=brake>.22?-1:pedal>.3?1:0, id=steer+','+state;
        if(prev===id&&!bell)return;
        const left={x:88,y:539,id:1}, right={x:291,y:453,id:2};
        if(down&&(bell||!!drive!==!!state)){await touchSend('touchEnd');down=false;}
        if(bell)await p.touchscreen.tap(341,719);
        if(!down){
          await touchSend('touchStart',state?[left,right]:[left]);down=true;
        }
        left.x+=steer*62;if(state<0)right.y+=110;
        await touchSend('touchMove',state?[left,right]:[left]);
        prev=id;drive=state;
      }
    };
    const stages=new Set();
    for(let i=0;i<3760;i++) {
      if(m.ev||!(i%500))console.log(device,m.info.room,m.info.t.toFixed(1),'秒',m.info.s,'m',m.info.ii,'時刻',m.info.h.toFixed(2));
      stages.add(m.info.room);
      if(tag)for(const name of m.snaps) {
        const id=String(++images).padStart(2,'0');
        await p.screenshot({path:'shots/'+tag+'_'+id+'-'+name+'.jpg',type:'jpeg',quality:90,animations:'disabled'});
      }
      if(m.done)break;
      await send(m);
      m=await p.evaluate(cmd=>ctrl.next(6,cmd),pad?m:null);
    }
    if(touch&&down)await touchSend('touchEnd');
    if(key)for(const code of held)await p.keyboard.up(code);
    console.log('檢查',JSON.stringify(m.report),'截圖',images,'console',errs.length);
    assert(m.done&&m.report,JSON.stringify(m.info));
    const r=m.report;
    for(const k of ['isle','gate','well','hall','garden','gallery','deck','meet','exit','lift','south','end'])assert(stages.has(k),k);
    assert.deepEqual(r.lines,meeting.slice(0,-1).map(row=>row[1]+' '+row[2]));
    assert(r.received&&r.exited&&r.taps&&r.rings===7&&r.device===device);
    assert(r.door.frames>=90&&r.door.open>-33&&r.door.open<-12&&r.door.end<5.9&&r.door.end>r.door.open+8);
    if(key)for(const k of ['KeyA','KeyD','KeyS','KeyW','KeyE'])assert(r.count[k],k);
    if(touch)assert(r.count.touchmove>100&&r.count.touchstart>10);
    if(pad)assert(r.cams.length===3&&r.analog.every(v=>v>10)&&r.press>=7+6);
    assert(!r.falls&&!r.caught&&!r.resp&&!errs.length);
    assert(!tag||images>=21);
  }finally{await b.close();}
}
