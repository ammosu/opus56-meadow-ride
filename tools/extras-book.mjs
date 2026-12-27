// 先跑 node tools/extras-tour.mjs play key 5 留下實騎的存檔，再 node tools/extras-book.mjs book key,touch,pad play/key
import { open } from './lib.mjs';
import { controller, reloadPlayer } from './extras-input.mjs';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
const [tag='book',devices='key,touch,pad',source='play/key',legacy]=process.argv.slice(2);
assert(/^[\w-]+$/.test(tag));
const load=(name,folder=source)=>JSON.parse(readFileSync('out/extras/'+folder+'/'+name+'.json','utf8'));
const saved=load('回標題'),book=JSON.parse(saved['ride.book']);
assert.equal(book.pages.length,5);
async function run(device) {
  const touch=device==='touch',key=device==='key';
  const dir='out/extras/'+tag+'/book-'+device;
  mkdirSync(dir,{recursive:true});
  const {b,p,errs}=await open('?mode=story&q='+(touch?'low':'mid')+'&flow=1',touch?390:1280,touch?844:720,{page:{hasTouch:touch}});
  const shots=[];
  p.setDefaultTimeout(5500);
  try {
    const c=await controller(p,device,dir);
    const state=()=>p.evaluate(()=>{
      const g=__game.game,u=g.ui,d=document.querySelector('.ex-book'),active=document.activeElement;
      return {state:g.state,t:g.time,st:g.story.dl.st,menu:u.menuOn,title:!document.querySelector('.ex-title').hidden,
        open:d.open,where:active?.className,root:u.root.hidden,screen:[innerWidth,innerHeight],dev:g.input.device,
        mark:d.querySelector('.ex-where strong')?.textContent,selected:d.querySelector('[aria-current]')?.ariaLabel,
        scroll:[d.clientWidth,d.scrollWidth,d.clientHeight,d.scrollHeight,d.scrollTop],txt:d.innerText};
    });
    const snap=async name=>{
      const s=await state();
      shots.push({name,...s});
      writeFileSync(dir+'/states.json',JSON.stringify(shots,null,2));
      console.log(device,name,s.state,s.open?s.selected||'提示':s.menu?'選單':'封面',s.where,s.scroll.join('/'),s.mark||'');
      await c.shot(name);
      return s;
    };
    const enterBook=async menu=>touch?c.hit(menu?'.ex-entry':'.ex-title'):c.key('KeyL',2);
    const closeBook=async()=>touch?c.hit('.ex-close'):c.key('Escape',1);
    const select=async(index,via=1)=>{
      if (touch) return c.hit(p.locator('.ex-index-item').nth(index));
      for(let i=0;i<Math.abs(via);i++)await c.key(via>0?'ArrowRight':'ArrowLeft',via>0?15:14);
    };
    const action=async selector=>{
      if(touch)return c.hit(selector);
      for(let i=0;i<14;i++){
        if(await p.locator(selector+':focus').count())return c.key('Enter',0);
        await c.key('ArrowDown',13);
      }
      throw Error('方向鍵無法操作 '+selector);
    };
    await reloadPlayer(p,c,saved);
    const cover=await snap('01-title');
    assert(cover.title&&!cover.menu&&!cover.open);
    await enterBook(false);
    const last=await snap('02-last');
    assert(last.open&&last.root&&last.state==='title');
    assert(!/雨量|小費/.test(last.txt));
    await select(0);
    const first=await snap('03-first');
    assert(first.selected?.startsWith('第一趟'));
    assert.equal(first.txt.includes('這趟貨沒受損'),book.pages[0].last.q===1);
    const noBest=n=>book.pages[n].last.q<.7&&!book.pages[n].best;
    assert.equal(first.txt.includes('完好七成以上才記最快'),noBest(0));
    await select(1);
    const second=await snap('04-second');
    assert(second.selected?.startsWith('第二趟')&&second.mark?.includes('%'));
    assert.equal(second.txt.includes('完好七成以上才記最快'),noBest(1));
    const bill=book.pages[1].last;
    const marks=[...bill.trace.marks].sort((a,b)=>b.loss-a.loss);
    const rest=1-bill.q-marks.reduce((a,b)=>a+b.loss,0);
    const remainder=loss=>(loss<.001?'不到 0.1':+(loss*100).toFixed(1))+'%';
    console.log('CHECK',device,'標記',marks.length,'其餘貨損',rest.toFixed(5));
    assert.equal(await p.locator('.ex-dot').count(),marks.filter(m=>m.onRoad).length);
    assert.equal(await p.locator('.ex-rest').count(),+(rest>1e-8));
    if(rest>1e-8)assert(second.txt.includes('未標 '+remainder(rest)));
    // 每一處都要真能選中，最後一處按下去回到第一處。
    const pins=[];
    for(const [i,m] of marks.entries()){
      const s=await state(),seconds=Math.round(m.t*100);
      const clock=Math.floor(seconds/6000)+':'+String(Math.floor(seconds/100)%60).padStart(2,0)+'.'+String(seconds%100).padStart(2,0);
      assert(s.mark.includes(clock)&&s.mark.includes(['顛簸','落地','擦撞','摔車'][m.why])&&s.mark.endsWith('-'+remainder(m.loss)));
      assert.equal(await p.locator('.ex-dot.at').count(),+m.onRoad);
      assert(s.txt.includes((i+1)+'/'+marks.length));
      if(touch&&m.onRoad){
        const rect=await p.locator('.ex-dot.at').boundingBox();
        pins.push({x:rect.x+rect.width/2,y:rect.y+rect.height/2,mark:s.mark});
      }
      await action('.ex-next');
    }
    assert.equal((await state()).mark,second.mark);
    await action('.ex-next');
    const next=await snap('05-next');
    assert.notEqual(second.mark,next.mark);
    if(touch||key){
      const dot=await p.locator('.ex-dot:not(.at)').first().boundingBox();
      const x=dot.x+dot.width/2,y=dot.y+dot.height/2;
      if(touch)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y);
      await c.tick();
      const direct=await snap('06-dot');
      assert.notEqual(next.mark,direct.mark);
      // 點在重疊位置時由「下一處」逐一翻。能分開的點也要真的用手指逐一點到。
      const distinct=pins.filter(a=>pins.every(b=>a===b||Math.hypot(a.x-b.x,a.y-b.y)>2));
      for(const pin of distinct){
        await p.touchscreen.tap(pin.x,pin.y);await c.tick();
        const at=await state();
        assert.equal(at.mark,pin.mark,'地圖點選應對到剛翻過的那一處');
      }
      if(touch)console.log('CHECK 手機直接點選',distinct.length,'處，逐一翻過',marks.length,'處');
    }
    if(touch){
      for(const [width,height] of [[320,568],[844,390],[667,375],[568,320],[390,844]]){
        await p.setViewportSize({width,height});await c.tick(4,true);
        const resized=await snap('07-width'+width);
        assert.equal(resized.scroll[0],resized.scroll[1],'簿子不能橫向溢出');
        const legend=await p.locator('.ex-legend').evaluate(e=>[e.scrollWidth-e.clientWidth,e.clientHeight]);
        assert(legend[0]<=1&&legend[1]<30,'圖例要能排在同一行 '+width+' '+legend);
        if(resized.scroll[3]>resized.scroll[2]+1){
          const swipe=async up=>{
            const contact=t=>[{id:1,x:Math.floor(width*.65),y:Math.floor(height*(up?.81-.58*t:.23+.58*t))}];
            await c.send('touchStart',contact(0));
            for(let i=1;i<=9;i++)await c.send('touchMove',contact(i/9));
            await c.send('touchEnd');
            await p.waitForTimeout(300);
          };
          await swipe(true);
          const moved=await snap('07-scroll'+width);
          assert(moved.scroll[4]>=Math.min(10,resized.scroll[3]-resized.scroll[2]-1),'手指要能捲到看不到的內容');
          await swipe(false);
        }
      }
    }
    await action('.ex-help');
    const tips=await snap('08-tips');
    assert(tips.txt.includes(touch?'右手往下拉':key?'按 S':'按 LT'));
    if(!key){
      await p.keyboard.press('Tab');await c.tick();
      assert((await state()).txt.includes('按 S'),'改用鍵盤就換按法');
      if(touch)await c.hit('.ex-tip-title');
      else await c.key('ArrowUp',12);
      assert((await state()).txt.includes(touch?'右手往下拉':'按 LT'));
    }
    await closeBook();
    const exit=await snap('09-back');
    assert.equal(exit.state,'title');assert(!exit.root&&!exit.open);
    assert(Math.abs(last.t-cover.t)<1e-6 && exit.t-cover.t<.07);
    await p.evaluate(()=>{__game.game.manual=false;});
    await c.start();await c.skip();await c.tick(72);await c.pause();
    const pause=await snap('10-pause');
    assert(pause.menu);
    await enterBook(true);
    const read=await snap('11-pause-book');
    assert(read.menu&&read.open);
    await c.tick(600);await closeBook();
    const restore=await snap('12-pause-back');
    assert(restore.menu&&!restore.open&&!restore.root);
    assert.equal(restore.t,pause.t);
    await c.resume();
    const ride=await snap('13-resume');
    assert(!ride.menu&&ride.state==='ride');
    await c.pause();
    await reloadPlayer(p,c,{});
    await p.evaluate(()=>{__game.game.manual=false;});
    await c.start();await c.skip();await c.tick(72);await c.pause();
    if(touch)await enterBook(true);
    else{
      assert.equal(await p.locator('.act button:first-child.cur:focus').count(),1,'開選單先選繼續騎');
      await c.key('ArrowLeft',14);
      assert.equal(await p.locator('.ex-entry.cur').count(),1,'選單方向鍵可選送貨簿');
      await c.key('Enter',0);
    }
    const empty=await snap('14-empty');
    assert.equal(await p.locator('.ex-index-item:disabled').count(),5);
    assert(!/燈罩|收貨窗/.test(empty.txt));
    await closeBook();
    const old=load('接單3',legacy);
    const story=JSON.parse(old['ride.story']);
    if(legacy)assert(!old['ride.book']&&!story.extra,'必須是尚未有送貨簿的舊版存檔');
    else{delete old['ride.book'];delete story.extra;old['ride.story']=JSON.stringify(story);}
    await reloadPlayer(p,c,old);
    await enterBook(false);
    const imported=await snap('15-old');
    assert(imported.txt.includes('這趟沒留下車痕'));
    assert.equal(await p.locator('.ex-index-item:disabled').count(),3);
    await closeBook();
    await reloadPlayer(p,c);
    await enterBook(false);
    assert.deepEqual((await state()).txt,imported.txt);
    assert.equal(await p.locator('.ex-switch').count(),0,'第三趟的舊檔不能開試送');
    await closeBook();
    await p.evaluate(()=>{__game.game.manual=false;});
    await c.start();await c.tick(24);
    await snap('16-legacy-main');
    const early=await p.evaluate(()=>{
      const d=__game.game.story.dl;
      return [d.n,d.st,d.trip.good,d.log.slice(0,2).map(r=>[r.t,r.q])];
    });
    assert.deepEqual(early,[2,'order','earth',story.log.slice(0,2).map(r=>[r.t,r.q])]);
    if(legacy){
      const cleared=load('回標題',legacy);
      assert(cleared['ride.paths']&&!cleared['ride.story']&&!cleared['ride.book']);
      await reloadPlayer(p,c,cleared);
      const paths=await snap('17-old-paths');
      assert(!paths.title&&!paths.open);
      assert.equal(await p.locator('.ex-jobs:visible').count(),0,'只有車痕不能當成完整章末存檔');
      assert.equal(await p.evaluate(()=>localStorage.getItem('ride.paths')),cleared['ride.paths']);
    }
    assert.deepEqual(errs,[]);
    console.log('PASS',device,await p.evaluate(()=>window.trusted));
  } catch(e){
    await p.screenshot({path:dir+'/error.jpg',type:'jpeg'});
    throw e;
  } finally {await b.close();}
}
for(const device of devices.split(','))await run(device);
