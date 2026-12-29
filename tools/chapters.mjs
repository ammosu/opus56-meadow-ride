import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const b=await chromium.launch({executablePath:process.env.CHROME, args:['--enable-unsafe-swiftshader','--mute-audio']});
try {
const p=await b.newPage({viewport:{width:800,height:450}});
const errors=[];
p.on('pageerror',e=>{console.log(e); errors.push(e.message)});
p.on('console',m=>{if(m.type()==='error'||(process.argv.includes('--strict')&&m.type()==='warning')){console.log(m.text().slice(-900));errors.push(m.text())}});
const url=process.env.BASE_URL||'http://127.0.0.1:5199/';
async function ready(){await p.waitForFunction(()=>window.__game?.ready,null,{timeout:90000});console.log(p.url())}
await p.goto(url+'chapter2.html');await p.waitForURL(url);await ready();
assert(await p.locator('.island-link').isHidden());
assert(await p.locator('.scenic-link').isVisible());
const bounds=await p.evaluate(()=>{
 const g=__game.game,w=g.watcher,{x,z,level}=g.data.lake;
 let min=Infinity,max=0;
 for(let dx=-230;dx<=230;dx+=2)for(let dz=-230;dz<=230;dz+=2)
 if(level-g.data.height(x+dx,z+dz)<=1.25)min=Math.min(min,Math.hypot(dx,dz));
 g.manual=true;
 for(let i=0;i<6000;i++){w.update(.05,{x,z});max=Math.max(max,Math.hypot(w.hill.x-x,w.hill.z-z))}
 g.camera.position.set(x+260,level+26,z+220);g.camera.lookAt(x,level+18,z);g.camera.updateMatrixWorld();g.fade=1;g.hideUI=true;g.draw(.016);
 return {min,max,mode:g.mode,state:g.state,herds:g.life.homes.length,sheep:g.life.sheep.length}
});
console.log(bounds);
assert(bounds.herds>=6 && bounds.sheep>58);
assert(bounds.min-bounds.max>140);
assert.equal(bounds.mode,'journey');
await p.waitForTimeout(1000);
// 固定湖邊測試鏡位時遊戲停在標題狀態，暫時隱藏選單，保留原有光影。
const cover=await p.addStyleTag({content:'#ui{visibility:hidden!important}'});
await p.screenshot({path:'out/chapter-lake.jpg',quality:95,animations:'disabled'});
await cover.evaluate(el=>el.remove());
await p.evaluate(()=>{const g=__game.game;g.manual=false;g.look={};
 for(const [t,line] of [[2,'燈罩'],[7,'車轍'],[12,'一封信'],[16,'阿桂嬸'],[21,'我到了'],[26,'長鳴'],[31,'第一章'],[36,'']]){
   g.look.t=t;
   g.story.ending(.016);
   if(!g.ui.ln.textContent.includes(line))throw Error('Missing '+line);
 }});
await p.waitForURL(url+'chapter2.html');await ready();
assert.match(await p.locator('.last-order').innerText(),/把天空還給我們/);
const result=await p.evaluate(()=>{
 const g=__game.game, q=g.quest;
 g.manual=true;
 g.begin();
 if(g.life.homes.length<5)throw Error('Missing herds');
 g.toggleMenu(true);
 g.toggleMenu(false);
 const phases=[];
 const step=n=>{for(let i=0;i<n*60;i++)g.update(1/60)};
 step(1);
 if(!g.ui.dialogue.textContent.includes('老闆'))throw Error('Missing order');
 for(const name of ['負丘','長渠']){
   const c=q.col;
   if(q.site.name!==name)throw Error(q.site.name);
   g.phys.reset(c.x+30,c.z+26,.6,0);
   step(1);
   phases.push(q.phase);
   step(6);
   phases.push(q.phase);
   // 直接打開最後一處，驗證倒下後下一場和片尾的觸發。
   c.weak.forEach(w=>w.hp=0);
   const w=c.weak.at(-1);
   w.hp=.01;
   c.hit(w,1);
   step(38);
   phases.push(q.phase);
 }
 const until=t=>{while(g.finT<t && g.state==='finale')g.update(1/60)};
 until(22);
 if(!g.ui.dialogue.textContent.includes('順風行') || g.islands.landing!==1)throw Error('Missing reunion');
 until(27);
 if(!g.ui.dialogue.textContent.includes('一封信') || !g.reunion.group.visible)throw Error('Missing letter');
 g.draw(1/60);
 return phases;
});
await p.screenshot({path:'out/chapter-letter.jpg',quality:95,animations:'disabled'});
// 片尾推近時，直向也要看得見兩人，字幕不能遮到遞信的手。
for(const [width,height] of [[390,844],[320,568],[320,480],[768,1024],[800,450]]){
 await p.setViewportSize({width,height});
 await p.waitForFunction(aspect=>Math.abs(__game.game.camera.aspect-aspect)<.005,width/height);
 const frame=await p.evaluate(()=>{
   const g=__game.game;
   g.update(1/60);
   const v=g.reunion.visitor;
   const points=[g.rig.head,v.head,v.sides[1].hand].map(o=>{
     const p=o.getWorldPosition(o.position.clone()).project(g.camera);
     return [(p.x+1)/2,(1-p.y)/2];
   });
   const box=g.ui.dialogue.getBoundingClientRect();
   return {points,subtitle:box.top/innerHeight,inside:box.x>=0&&box.right<=innerWidth&&box.bottom<=innerHeight};
 });
 assert(frame.inside&&frame.points.every(([x,y])=>x>.06&&x<.94&&y>.04&&y<frame.subtitle-.04),
   width+'×'+height+' '+JSON.stringify(frame));
}
const completed=await p.evaluate(()=>{
 const g=__game.game;
 for(let i=0;i<900&&g.state==='finale';i++)g.update(1/60);
 if(!g.finaleDone || g.reunion.group.visible || g.fade!==1)throw Error('Finale did not clear');
 return JSON.parse(localStorage.getItem('ride.book')).completed;
});
console.log(result,completed);
assert.deepEqual(result,['intro','fight','travel','intro','fight','end']);
assert.equal(completed,true);
await p.goto(url);await ready();await p.locator('.island-link').click();await p.waitForURL(url+'chapter2.html');await ready();
assert.equal(errors.length,0);
}finally{await b.close()}
