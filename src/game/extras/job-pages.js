import { tr } from '../../locale.js';
import { GOODS, NUM, EARLY_Q } from '../delivery.js';
import { BENDS, GLASS, KILOS, SECONDS, ringCount, kg, soil } from './jobs.js';
import { el, button, ROAD, time, percent, result, trail } from './receipt.js';
import { routeMap } from './map.js';

const betterName = job => job.good==='glass'?tr("最完整"):tr("最快");
const excess = t => t<.01?tr("不到 0.01 秒"):+t.toFixed(2)+tr(" 秒");
const label = job => job.good==='seed'?progress(job):job.slip().note[0];
const rating = (job,r) => job.good==='glass' ? percent(r.q) : time(r.t);
const record = slot => betterName(slot.job)+'　'+rating(slot.job,slot.best);

export function verdict(job,r) {
  const ok = job.passed(r);
  switch (job.good) {
    case 'seed': {
      const short = [];
      if (r.t>SECONDS) short.push(tr("超過 ")+excess(r.t-SECONDS));
      if (r.q<EARLY_Q) short.push(tr("完好不到七成"));
      return short.length ? short.join('，') : r.t===SECONDS?tr("剛好壓線"):tr("早了 ")+excess(SECONDS-r.t);
    }
    case 'glass':
      return ok ? r.q===1?tr("燈罩完好如初"):tr("保住九成了") : tr("還差 ")+(GLASS*1000-Math.floor(r.q*1000))/10+tr("% 就有九成");
    case 'earth':
      return tr("送到 ")+kg(r)+(ok?tr("，夠了"):tr("，少了 ")+(KILOS*10-Math.floor(soil(r)*10))/10+tr(" 公斤"));
    case 'bell': {
      const missed = NUM.slice(0,3).filter((_,n)=>!(r.rings & (1<<n)));
      return ok ? tr("三處都響了") : tr("漏了第")+missed.join('、')+tr("處");
    }
  }
}

function progress(job,r) {
  switch (job.good) {
    case 'seed': return tr("4 分 10 秒內，完好七成");
    case 'glass': return tr("完好至少九成");
    case 'earth': return tr("還有 ")+kg(r)+tr("，要 ")+KILOS+tr(" 公斤");
    case 'bell': return tr("已響 ")+ringCount(r.rings)+tr(" 處，總共三處");
  }
}

function orderPage(detail,g,job,slot) {
  const f = el(detail,'div','ex-figures');
  const order = job.slip(!!slot.run?.more);
  el(f,'div','ex-folio',job.label+(slot.best?'　'+record(slot):slot.run?tr("　已接單"):''));
  const line = el(f,'div','ex-line');
  el(line,'h3','ex-name',order.main);
  el(line,'span','ex-unit',order.unit);
  el(f,'p','ex-goal',order.note[0]);
  el(f,'p','ex-what',order.note[1]);
  const course = el(detail,'div','ex-course');
  const legend = el(course,'div','ex-legend');
  el(legend,'b','',ROAD[job.route]);
  el(legend,'span','ex-path-key',tr("草徑"));
  const map = el(course,'div','ex-map');
  routeMap(map,g.data,job.route,null,null,stops(job));
  el(course,'p','ex-desk',tr("在石桌放好貨，退到白石線外"));
}

function stops(job,r,active) {
  return job.good!=='bell'?[]:BENDS.map((at,i)=>({at,
    status:r?.rings & (1<<i)?'hit':!r || active?'':'miss'}));
}

function page(detail,book,slot) {
  const { g, rides } = book;
  const { job, last, best, run } = slot;
  const active = !!run && !book.best;
  const r = active ? {t:run.t,q:1-run.dmg,falls:run.j?.falls || 0,trace:run.trace,more:run.more,rings:run.rings} :
    book.best ? best : last;
  if (!r || active && run.st==='order') return orderPage(detail,g,job,slot);
  const f = el(detail,'div','ex-figures');
  const which = active ? run.st==='ride'?tr("送到一半"):run.st==='leave'?tr("已放好貨"):tr("已退線") :
    book.best ? betterName(job) : rides.active===slot?tr("這次"):tr("上次");
  el(f,'div','ex-folio',job.label+'　'+which+(r.more?tr("　多載一袋"):''));
  const stamp = active?tr("續送"):job.passed(r)?tr("達成"):tr("再試");
  f.classList.toggle('ex-running',active);
  f.classList.toggle('ex-passed',!active&&job.passed(r));
  result(f,r,GOODS[job.good].name,stamp,active?progress(job,r):verdict(job,r));
  if (!active) el(f,'p','ex-what',label(job));
  else if (best) el(f,'p','ex-what',record(slot));
  trail(detail,g,r,job.route,stops(job,r,active));
}

function controls(detail,book,slot) {
  const { job,run,best,last } = slot, rides = book.rides;
  const here = rides.active===slot;
  const row = el(detail,'div','ex-record ex-actions');
  const play = run ? here?tr("繼續騎"):tr("接著送") : last?tr("再試一次"):tr("接這張");
  if (run) {
    const header = detail.querySelector('.ex-folio');
    const title = header.textContent;
    let armed = false;
    const reset = button(row,'ex-reset',tr("重新接單"),()=>{
      if (armed) return rides.start(book.job,true);
      // 觸控瀏覽器點按時不一定會移動焦點。離開此鍵就撤銷確認。
      book.focus(reset);
      armed = true;
      header.setAttribute('role','alert');
      header.textContent = tr("會放棄這張單的進度");
      header.classList.add('ex-confirm');
      reset.classList.add('ex-danger');
      reset.textContent = tr("再按一次重來");
    });
    reset.onblur = ()=>{
      if (!armed) return;
      armed = false;
      header.removeAttribute('role');
      header.textContent = title;
      header.classList.remove('ex-confirm');
      reset.classList.remove('ex-danger');
      reset.textContent = tr("重新接單");
    };
  } else if (best && best!==last) {
    button(row,'ex-toggle',book.best?tr("看上次"):tr("看")+betterName(job),()=>{
      book.best = !book.best;
      book.draw();book.focus(book.dialog.querySelector('.ex-toggle'));
    });
  } else if (best) el(row,'span','ex-personal',record(slot));
  else if (last) el(row,'span','ex-personal',tr("已送 ")+slot.count+tr(" 次"));
  else el(row,'span','ex-personal',tr("送貨挑戰不計入主線進度"));
  const go = button(row,'ex-start',play,()=>{
    if (here && !rides.ended) return rides.resume();
    rides.start(book.job);
  });
  if (here && !book.browsing) book.active = go;
}

export function drawJobs(book,spread,index,top) {
  const {rides,job:n} = book;
  el(top,'h2','',tr("送貨挑戰"));
  if (!rides.active && book.n>=0) book.switcher(top,tr("收據"));
  const g = book.g;
  if (rides.active===rides.slots[n] && g.story.dl.st==='ride') {
    // 送貨挑戰暫停時，手機也要能用遊戲裡原有的兩個動作。
    button(top,'ex-back',g.jn.st==='down'?tr("回到草徑"):tr("回到路上"),()=>{
      rides.resume();
      g.back(true);
    });
    button(top,'ex-photo',tr("拍照"),()=>{
      rides.resume();
      g.togglePhoto();
    });
  } else {
    const score = el(top,'span','ex-score',tr("已過 "));
    el(score,'span','ex-count',rides.cleared+' / 4');
  }
  const nav = el(index,'nav','ex-list');
  nav.setAttribute('aria-label',tr("選一張挑戰訂單"));
  rides.slots.forEach((slot,i)=>{
    const { job } = slot;
    const b = button(nav,'ex-index-item ex-offer','',()=>{
      if (i===book.job) return book.focus(book.dialog.querySelector('.ex-start'));
      book.job = i;book.best = false;
      book.browsing = true;
      book.draw();book.focus(book.active);
    });
    const state = slot.run?tr("續送"):slot.best?tr("曾達成"):slot.last?tr("再試"):'';
    b.setAttribute('aria-label',[job.label,ROAD[job.route],GOODS[job.good].name,state].join(' '));
    el(b,'span','ex-number ex-road',ROAD[job.route]);
    el(b,'span','ex-number ex-short-name',job.label);
    el(b,'span','ex-item-name',GOODS[job.good].name);
    el(b,'span','ex-state',state);
    if (n===i) {
      b.setAttribute('aria-current','page');
      book.active = b;
    }
  });
  const slot = rides.slots[n];
  button(index,'ex-close',rides.active?rides.home:tr("合上"),()=>rides.active?rides.leave():book.close());
  const detail = el(spread,'article','ex-detail ex-receipt ex-job');
  if (slot.unsaved) el(detail,'p','ex-warning',tr("挑戰進度儲存失敗。請先別關閉遊戲，重開送貨簿可再試一次。")).setAttribute('role','alert');
  if (rides.active && !rides.ended) {
    const note = book.extras.controls.note;
    detail.append(note);
  }
  page(detail,book,slot);
  controls(detail,book,slot);
  book.dialog.scrollTop = 0;
}
