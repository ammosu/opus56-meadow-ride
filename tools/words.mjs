// 不用開瀏覽器。檢查有沒有漏用或改動 DIALOGUE.md，還有訂單和接續順序。
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { INTRO, ASIDE_AT, ASIDE_BACK, ASIDE_END, fullOpening as opening, aside, leaving, meeting, home, cliff, journal, atTime, orderWords } from '../src/game/words.js';
import { Delivery, TRIPS } from '../src/game/delivery.js';
const script=readFileSync(new URL('../DIALOGUE.md',import.meta.url),'utf8');
const lines=Array.from(script.matchAll(/^(\d+) (.+?)：(.+)$/gm),m => [m[2],m[3].trim()]);
const reward=home({early:true,n:0,q:1}), miss=home({q:.69,late:true});
const seq=[opening, leaving[0],reward,...leaving.slice(1),meeting,miss];
const order=[];
let extras=0;
for(const a of seq) {
  for(let i=0;i<a.length-1;i++) {
    const [t,name,text]=a[i];
    assert(name && text && text.length<=20 && a[i+1][0]-t>=2);
    assert.equal(atTime(a,t+.3)[2],text);
    const ix=lines.findIndex(([who,s])=>who===name && s===text);
    if(ix>=0)order.push(ix); else extras++;
    // 開場只有主角這兩句問到天上人，說話的人和其他台詞仍不能提早露餡。
    const asked=a===opening && name==='主角' && ['自從那些天上人來了以後，','今天這張單子又是天上人要的嗎？'].includes(text);
    if(a!==meeting && !asked)assert(!/天上人/.test(name+text));
  }
}
assert.deepEqual(order,Array.from({length:40},(_,i)=>i));
assert.equal(extras,0);
assert.equal(lines.length,40);
assert.equal(journal.length,5);
for (let n=0;n<4;n++) {
  for (const q of [0,.69,.70,1]) for (const delta of [-1,0,1]) {
    const early=q>=.70 && delta<0;
    const night=home({n,q,early,before:delta<0,late:delta>0});
    const who=night.filter(a=>a[1]);
    assert(who.length<=2);
    assert.match(who[0][2],q===0?/全壞/:early?/來得及/:delta>0?/晚|時間/:q<.70?/七成|傷/:/剛剛好/);
    if(n===3)assert.deepEqual(who.map(a=>a[1]),['老闆','阿桂嬸']);
  }
}
const path=[[1,2,3,4]], ok=[{q:1},{q:.1},{q:1}];
assert.match(cliff([],[])[1][1],/天晴/);
assert.match(cliff(ok,[path])[1][1],/一道/);
assert.match(cliff(ok,[path,path])[1][1],/全是/);
assert.match(cliff(ok,[])[0][1],/我送/);
for(let n=0;n<3;n++)for(const v of [null,{q:0}])assert.match(cliff(ok.with(n,v),[])[0][1],/缺的是/);
const oldTrip = new Delivery({p:{}});
assert(oldTrip.load({v:1,n:4,st:'order',lush:.42,log:[{},...ok]}));
assert(oldTrip.load(oldTrip.save(12)));
assert.match(cliff(oldTrip.log,[])[0][1],/缺的是/);
assert(INTRO>=20&&INTRO<=30);
// 山頂以外的兩個鏡頭另計，連同山頂整段不超過 40 秒。
const total=INTRO+ASIDE_AT-ASIDE_BACK+ASIDE_END;
assert(aside.at(-1)[0]===ASIDE_END&&total<=40&&opening.at(-1)[0]<total);
let resumes=0, old=0;
const d=new Delivery({ p:{} });
for(let i=0;i<5;i++){
  const a=leaving[i];assert(a.length<=6);
  assert(!/天上人/.test(JSON.stringify(TRIPS[i])));
  d.n=i;d.setup();d.opened=true;
  for(let k=0;k<a.length;k++){
    d.said=k;const s=d.save(12);
    assert(d.load(s));const rest=orderWords(d.n,d.said);
    assert.equal(rest[0]?.[2],a[k][2]);resumes++;
    delete s.said;delete s.opened;assert(d.load(s)&&d.opened);old++;
  }
}
console.log('指定對白',order.length,'句，補充',extras,'句。開場',total.toFixed(1),'秒，出發前',leaving.map(a=>a.length-1).join('/'),'句。接續',resumes,'次，舊檔',old,'份，未提早洩漏身分。');
