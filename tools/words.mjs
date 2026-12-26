// 不用開瀏覽器。檢查有沒有漏用或改動 DIALOGUE.md，還有訂單和接續順序。
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { INTRO, opening, leaving, meeting, home, atTime, orderWords } from '../src/game/words.js';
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
    assert(name && text && text.length<=20 && a[i+1][0]-t>2.2);
    assert.equal(atTime(a,t+.3)[2],text);
    const ix=lines.findIndex(([who,s])=>who===name && s===text);
    if(ix>=0)order.push(ix); else extras++;
    if(a!==meeting)assert(!/天上人/.test(name+text));
  }
}
assert.deepEqual(order,Array.from({length:24},(_,i)=>i));
assert(INTRO>=20&&INTRO<=30);
let resumes=0, old=0;
const d=new Delivery({ p:{} });
for(let i=0;i<5;i++){
  const a=leaving[i];assert(a.length<=5);
  assert(!/天上人/.test(JSON.stringify(TRIPS[i])));
  d.n=i;d.setup();d.opened=true;
  for(let k=0;k<a.length;k++){
    d.said=k;const s=d.save(12);
    assert(d.load(s));const rest=orderWords(d.n,d.said);
    assert.equal(rest[0]?.[2],a[k][2]);resumes++;
    delete s.said;delete s.opened;assert(d.load(s)&&d.opened);old++;
  }
}
console.log('指定對白',order.length,'句，補充',extras,'句。開場',INTRO,'秒，出發前',leaving.map(a=>a.length-1).join('/'),'句。接續',resumes,'次，舊檔',old,'份，未提早洩漏身分。');
