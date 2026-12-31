// 獨立驗證遊戲執行時的對白和接續。原始劇本逐字比對仍由 words.mjs 負責。
import assert from 'node:assert/strict';
import { fullOpening as opening,leaving,meeting,home,atTime,orderWords } from '../src/game/words.js';
import { Delivery,TRIPS,qualifies } from '../src/game/delivery.js';

const seen=new Set();
const scripts=[opening,...leaving,meeting,home({n:0,early:true}),home({late:true,q:.69})];
for(const lines of scripts){
  for(let i=0;i<lines.length-1;i++){
    const [t,name,text,role]=lines[i];
    assert(name&&text&&text.length<=20,text);
    assert(lines[i+1][0]-t>(text==='那你背啊。'?1.99:2.2),text);
    if(!seen.has(name))assert(role,'首次登場缺少稱號 '+name);
    seen.add(name);
    // 主角在開場問的這兩句是劇本指定，其餘見面前一律不提。
    const asked=lines===opening&&name==='主角'&&['自從那些天上人來了以後，','今天這張單子又是天上人要的嗎？'].includes(text);
    if(lines!==meeting&&!asked)assert(!lines[i].join('').includes('天上人'));
    assert.equal(atTime(lines,t+.2)[2],text);
  }
}
const d=new Delivery({p:{}});
let count=0;
for(const [n,lines] of leaving.entries()){
  assert(!JSON.stringify(TRIPS[n]).includes('天上人'));
  if(n<4){
    assert(qualifies(n,TRIPS[n].par-1,.70));
    assert(!qualifies(n,TRIPS[n].par-1,.69));
    assert(!qualifies(n,TRIPS[n].par,1));
  }
  d.n=n;d.setup();d.opened=true;
  for(let i=0;i<lines.length;i++){
    d.said=i;
    const record=d.save(12);
    assert(d.load(record));
    assert.equal(orderWords(d.n,d.said)[0]?.[2],lines[i][2]);
    delete record.said;delete record.opened;
    assert(d.load(record)&&d.opened);
    count++;
  }
}
console.log('角色',...seen,'接續與缺欄舊檔各',count,'次，七成門檻與時序通過');
