// 送貨簿與可選車痕的界線，瀏覽器實際騎乘和重開另見 extras-tour、extras-book。
import assert from 'node:assert/strict';
import { TRIPS, TIPS } from '../src/game/delivery.js';
import { Records, BOOK_KEY, receipt } from '../src/game/extras/records.js';
import { Trace, readTrace } from '../src/game/extras/trace.js';

const data=new Map();
let bytes=Infinity;
Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
  getItem(k){return data.get(k)||null;},
  setItem(k,v){if(v.length>bytes)throw new Error('QuotaExceededError');data.set(k,v);}
}});
const game=save=>({q:new URLSearchParams(),story:{keep:true,peek:()=>save}});
const ride=(n=0)=>({n,trip:TRIPS[n],st:'ride',t:0,dmg:0,hits:[],p:{x:-522,z:1431},
  jn:{st:'down',falls:0,city:{received:false,meet:0}}});
const task=(n,t,q)=>({n,good:TRIPS[n].good,t,q,falls:1,rain:1.15,tip:TIPS[0],early:true});
let tests=0;
const ok=(v,t)=>{assert(v,t);console.log('通過',t);tests++;};
const eq=(a,b,t)=>{assert.deepEqual(a,b,t);console.log('通過',t);tests++;};
let r=new Records(game());
const d=ride();
r.start(d);
const trace=r.trace;
for(let n=1;n<46;n++){
  d.t=n;d.p.x+=7;trace.sample(d);
}
d.t=46;d.p.z-=201;trace.sample(d);
ok(trace.data.path.at(-1)[3]===1,'回到草徑沒騎過的那段不連線');
d.t=47;d.hits.push([47,'顛簸',.04]);d.dmg=.04;trace.hit(d);
d.t=48;d.p.x+=2;d.hits.push([48,'顛簸',.05]);d.dmg=.09;trace.hit(d);
eq([trace.data.marks.length,trace.data.marks[0].loss],[1,.09],'一小段連續顛簸只記一次');
const save={v:1,n:0,t:48,dmg:.09,st:'ride'};
r.save('ride.story',save);
const same=new Records(game());
same.enter(d,JSON.parse(data.get('ride.story')));
eq(same.id,r.id,'續騎沿用同一張單');
eq(same.trace.data,trace.data,'讀回車痕與顛簸點');
// 先有八個獨立落地。第一次顛簸還排不進前八，跨過存檔後同一段相加應該排第一。
const crowded=ride(1);
let rough=new Trace(crowded);
function damage(dt,dx,loss,kind) {
  crowded.t+=dt;crowded.p.x+=dx;crowded.dmg+=loss;
  crowded.hits.push([crowded.t,kind,loss]);
  rough.hit(crowded);
}
for(let i=0;i<8;i++)damage(4.6,60,.012,'落地');
damage(.8,7,.006,'顛簸');
const pending=JSON.stringify(rough.data);
rough=new Trace(crowded,JSON.parse(pending));
damage(.8,7,.006,'顛簸');
damage(.8,7,.006,'顛簸');
const worst=rough.data.marks.reduce((a,b)=>b.loss>a.loss?b:a);
ok(rough.data.marks.length===8&&worst.why===0&&Math.abs(worst.loss-.018)<1e-8,'八處已滿後，連續顛簸仍能在讀檔後加總成最重的一處');
damage(7,4,.006,'顛簸');damage(.4,55,.006,'顛簸');damage(5,2,.006,'顛簸');
ok(rough.data.marks.filter(m=>m.why===0).length===1,'不同時間或不同地點的三段小顛簸不算在一起');
d.t=49;d.hits.push([49,'擦撞',.05]);d.dmg=.14;same.trace.hit(d);
ok(Math.abs(same.trace.data.marks[1].loss-.05)<1e-9,'續騎只算新受的損傷');
const x=task(0,329.9999,.70);
same.add(x);r.add(x);
const repeat=new Records(game());
repeat.enter(d,JSON.parse(data.get('ride.story')));repeat.add(x);
eq(repeat.pages[0].count,1,'重讀已付的收據不會多算');
ok(repeat.pages[0].last.early&&repeat.pages[0].last.tip===TIPS[0],'剛好七成、快萬分之一秒也算早到');
repeat.start(d);repeat.add(task(0,230,.6999999));
ok(!repeat.pages[0].last.early&&!repeat.pages[0].last.tip&&repeat.pages[0].best.t===x.t,'差一點七成，不能取代最快或留小費');
repeat.start(d);repeat.add(task(0,100,0));
ok(!repeat.pages[0].last.early&&repeat.pages[0].best.t===x.t,'全毀再快都不列最快');
repeat.start(d);repeat.add(task(0,300,.9));
ok(repeat.pages[0].best.t===300&&repeat.pages[0].count===4,'下一趟合格才可刷新成績');
ok(!receipt({...task(0,330,1),id:'equal'},0).early,'整 330 秒只算準時');
const f=ride(4);
repeat.start(f);f.t=650.5;repeat.ride(f);
ok(!repeat.pages[4],'未交箱前不留第五趟');
f.jn.city.received=true;repeat.ride(f);repeat.ride(f);
const end=repeat.pages[4];
ok(end.last.t===650.5&&end.count===1&&!('rain' in end.last)&&!('tip' in end.last),'第五趟只記交箱一次，沒有雨或小費');
ok(!repeat.completed,'交箱仍須到章末才開放試送');
repeat.finish();ok(new Records(game()).completed,'章末重開仍保留');
eq(new Records(game()).recent,4,'最後一張先打開第五頁');
const again=ride();
repeat.start(again);repeat.add(task(0,350,.92));
eq(new Records(game()).recent,0,'重玩第一趟先看到新收據');
const missing=JSON.parse(data.get(BOOK_KEY));delete missing.recent;
data.set(BOOK_KEY,JSON.stringify(missing));
eq(new Records(game()).recent,4,'沒有最新頁的舊檔開最後一頁');
const o={v:1,n:3,st:'order',lush:.5,log:[task(0,200,1),task(1,290,.9),task(2,200,.8),task(3,215,1)]};
delete o.log[1].early;
const migrated=new Records(game(o));
eq(migrated.pages[0].best.t,300,'舊檔不改已有紀錄');
ok(migrated.pages[1].last.early===false&&!migrated.pages[1].last.tip&&!migrated.pages[1].last.trace,
  '無早到資料的舊收據不追補零件或畫虛構路線');
ok(!migrated.pages[3]&&migrated.pages[2].last.t===200,'只讀已收過的單，不看本趟及未來趟次');
data.set(BOOK_KEY,'{');
o.log[0].q=1.1;o.log[1].good='box';o.log[2].t=NaN;
ok(new Records(game(o)).pages.every(a=>!a),'壞 JSON、錯誤貨名、時間或完好率不當作紀錄');
ok(readTrace({path:[[0,0,1],[1,1,-1],[Infinity,0,1],['x',1,2]],marks:[{why:99}]},5).path.length===1,
  '無效的路徑和損傷點略過');
const long=new Trace(d);
d.dmg=0;
for(let n=1;n<40000;n++){
  d.t=n;d.p.x=Math.round(Math.cos(n/50)*400);d.p.z=Math.round(Math.sin(n/50)*400);long.sample(d);
}
ok(long.data.path.length<=480&&JSON.stringify(long.data).length<13000,'繞路十一小時仍限 480 點');
const tour=ride(),whole=new Trace(tour);
let parts=new Trace(tour);
for(let n=0;n<=24000;n++) {
  tour.t=n/10;tour.p.x=456*Math.cos(tour.t/30);tour.p.z=456*Math.sin(tour.t/30);
  whole.sample(tour);parts.sample(tour);
  if(n&&n%600===0)parts=new Trace(tour,JSON.parse(JSON.stringify(parts.data)));
}
const countLegs=t=>[0,1,2,3].map(n=>t.data.path.filter(p=>Math.floor(p[2]/600)===n).length);
console.log('四十分鐘不間斷和每分鐘重開一次，各段取樣點數',countLegs(whole),countLegs(parts));
eq(countLegs(whole),countLegs(parts),'重開後沿用車痕取樣間隔，前半段不會變成直線');
ok(parts.data.path.every((a,i)=>a.join()===whole.data.path[i]?.join()),'連續取樣和四十次重開的各段車痕都相同');
bytes=100;
r.save('ride.story',save);
eq(JSON.parse(data.get('ride.story')),save,'空間不足時優先保留主線存檔');
r.write();ok(r.unsaved,'寫不進去仍留在記憶體並標示');
console.log('送貨簿',tests,'項通過');
