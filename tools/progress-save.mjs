import {open} from './lib.mjs';
import assert from 'node:assert/strict';

const {p,b,errs}=await open('?manual=1&keep=1&mode=story&flow=1&q=low',320,640);
try{
  const scene=await p.evaluate(()=>{
    const g=__game.game;
    g.begin();
    return g.story.sc?.kind||g.state;
  });
  console.log('開場',scene);
  await p.keyboard.press('Space');
  await p.evaluate(()=>{
    __game.step(1.6);
    const g=__game.game;
    const write=Storage.prototype.setItem;
    window.reject='all';
    Storage.prototype.setItem=function(key,value){
      if(window.reject==='all'||window.reject==='large'&&value.length>110)
        throw new DOMException('測試寫入被拒','QuotaExceededError');
      return write.call(this,key,value);
    };
    g.toggleMenu(true);
    g.draw(0);
  });
  const place=p.locator('.menu.show .place');
  assert.match(await place.innerText({timeout:5000}),/進度未存/);
  assert(await place.evaluate(e=>{
    const title=e.parentElement.querySelector('h2');
    return title.offsetHeight<36 && e.getBoundingClientRect().right<innerWidth-45;
  }));
  await p.screenshot({path:'out/progress-warning.jpg',quality:94});
  const result=await p.evaluate(()=>{
    const g=__game.game,r=g.extras.records;
    window.reject='';
    g.toggleMenu(false);g.toggleMenu(true);
    const recovered=!r.progressUnsaved&&!!localStorage.getItem('ride.story');
    g.toggleMenu(false);
    const old=localStorage.getItem('ride.story');
    const book={v:1,completed:false,pages:[{count:1,last:{id:'old-receipt'}}]};
    localStorage.setItem('ride.book',JSON.stringify(book));
    const finish=()=>{
      g.look={t:31};
      g.story.ending(.016);
      return [localStorage.getItem('ride.story')===old,JSON.parse(localStorage.getItem('ride.book'))];
    };
    window.reject='all';
    const refused=finish();
    window.reject='large';
    r.pages[0]={count:2,last:{id:'new-receipt',trace:'x'.repeat(170)}};
    const limited=finish();
    window.reject='';
    r.write();
    return {recovered,refused,limited,retry:JSON.parse(localStorage.getItem('ride.book')).pages[0].last.id};
  });
  console.log(result);
  assert(result.recovered);
  assert.equal(await p.locator('.menu .place').textContent().then(s=>s.includes('進度未存')),false);
  assert.equal(result.refused[0],true);
  assert.equal(result.refused[1].completed,false);
  assert.equal(result.limited[0],false);
  assert.deepEqual(result.limited[1],{...result.refused[1],completed:true});
  assert.equal(result.retry,'new-receipt');
  assert.deepEqual(errs,[]);
}finally{await b.close()}
