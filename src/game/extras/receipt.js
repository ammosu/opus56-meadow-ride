import { GOODS, NUM, TRIPS, EARLY_Q } from '../delivery.js';
import { journal, cracked } from '../words.js';
import { sketch } from '../../ui/paper.js';
import { routeMap } from './map.js';
import { REASONS } from './trace.js';

export const ROAD = { A:'髮夾彎', W:'後山', E:'東側長坡', D:'夕陽斜坡' };
export const receiptStamp = r => r.n===4?'送達':r.early?'早到':'已收';

export function el(parent, tag, name, text) {
  const e = document.createElement(tag);
  if (name) e.className = name;
  if (text != null) e.textContent = text;
  parent?.append(e);
  return e;
}
export function button(parent, name, text, action) {
  const b = el(parent,'button',name,text);
  b.type = 'button';
  b.onclick = action;
  return b;
}

export function time(t) {
  const k = Math.round(t*100);
  return Math.floor(k/6000) + ':' + String(Math.floor(k/100)%60).padStart(2,'0') + '.' + String(k%100).padStart(2,'0');
}
// 不讓四捨五入把不到七成的貨變成七成。顯示的完好與差額要加得起來。
const tenth = q => Math.floor(q*1000);
export const percent = q => tenth(q)/10 + '%';
const seconds = t => t < .01 ? '不到 0.01 秒' : +t.toFixed(2) + ' 秒';
const WHY = ['放慢一點，走踩實的草徑','下陡坡前先減速，別騰空','跟石頭和樹留點距離','進彎前先煞，再鬆開轉彎'];

export function marginNote(r) {
  if (r.n === 4) return '送到收貨窗';
  const diff = TRIPS[r.n].par - r.t;
  const when = diff > 0 ? '早了 ' + seconds(diff) : diff < 0 ? '晚了 ' + seconds(-diff) : '剛好壓線';
  if (r.q >= EARLY_Q) return when;
  return when + '，完好還差 ' + (tenth(EARLY_Q)-tenth(r.q))/10 + '%';
}

function rain(parent,r) {
  const gifts = el(parent,'div','ex-gifts');
  if (r.rain != null) {
    const count = Math.min(6,Math.round(r.rain/.29) + (r.early ? 1 : 0));
    el(gifts,'span','','貨款・雨量');
    const row = el(gifts,'span','ex-drops');
    row.setAttribute('role','img');
    row.setAttribute('aria-label',count+' 滴');
    for (let n=0;n<6;n++) el(row,'i',n<count?'wet':'');
  }
  if (r.tip) el(gifts,'span','ex-gift','小費　'+r.tip);
  if (r.more || r.felt) el(gifts,'span','ex-gift',r.more?'多載一袋':'鋪羊毛氈');
}

export function trail(parent,g,r,route,stops=[]) {
  parent = el(parent,'div','ex-course');
  const tr = r.trace;
  if (!tr?.path?.length) {
    el(parent,'p','ex-blank','這趟沒留下車痕');
    return;
  }
  const caption = el(parent,'div','ex-legend');
  el(caption,'b','',ROAD[route]);
  const rest = 1-r.q-tr.marks.reduce((sum,m)=>sum+m.loss,0);
  if (rest>1e-8) el(caption,'small','ex-rest','未標 '+lossText(rest));
  el(caption,'span','ex-path-key','草徑');
  el(caption,'span','ex-ride-key',tr.partial?'部分車痕':'車痕');
  const map = el(parent,'div','ex-map');
  const marks = [...tr.marks].sort((a,b)=>b.loss-a.loss);
  const bottom = el(parent,'div','ex-inspect');
  const info = el(bottom,'div','ex-where');
  info.setAttribute('aria-live','polite');
  let at = 0;
  const select = a => {
    at = marks.indexOf(a);
    highlight(a);
    info.replaceChildren();
    const label = (a.onRoad?'':'下山後　') + time(a.t) + '　' + REASONS[a.why];
    const loss = lossText(a.loss);
    const text = el(info,'strong','',label + '　-' + loss);
    text.setAttribute('aria-label',label+'　損失 '+loss);
    el(info,'span','',WHY[a.why]);
    if (next) next.textContent = '下一處 ' + (at+1) + '/' + marks.length;
  };
  const highlight = routeMap(map,g.data,route,tr,select,stops);
  const next = marks.length>1 && button(bottom,'ex-next','',()=>select(marks[(at+1)%marks.length]));
  if (marks.length) select(marks[0]);
  else el(info,'span','',r.q===1?'這趟貨沒受損':'沒有留下受損位置');
}

function lossText(loss) {
  return (loss<.001?'不到 0.1':+(loss*100).toFixed(1)) + '%';
}

export function result(parent,r,title,stamp,note) {
  const top = el(parent,'header','ex-line');
  el(top,'h3','ex-name',title);
  el(top,'span','ex-stamp',stamp);
  const row = el(parent,'dl','ex-facts');
  for (const [label,value] of [['用時',time(r.t)],['完好',percent(r.q)],['摔車',r.falls==null?'—':r.falls+' 次']]) {
    const col = el(row,'div');
    el(col,'dt','',label);
    el(col,'dd','',value);
  }
  el(parent,'p','ex-verdict',note);
}

export function showReceipt(parent,g,page,best,swap) {
  const {last, best:fast} = page;
  const r = best && fast ? fast : last;
  parent.classList.add('ex-receipt');
  const info = el(parent,'div','ex-figures');
  const which = fast && last.id!==fast.id ? best?'　最快':'　上次' : '';
  el(info,'div','ex-folio','第'+NUM[r.n]+'趟　送過 '+page.count+' 次'+which);
  result(info,r,GOODS[r.good].name,receiptStamp(r),marginNote(r));
  if (r.n !== 4) rain(info,r);
  // 送到第五趟的櫃檯已有收據，崖頂章卡出現前不揭曉信的意思。
  if(r.n<4 || g.extras.records.completed){
    const back=el(parent,'section','ex-journal');
    back.hidden=true;
    const flip=button(info,'ex-flip','翻看背面',()=>{
      back.hidden=!back.hidden;
      flip.textContent=back.hidden?'翻看背面':'看回正面';
      flip.setAttribute('aria-expanded',String(!back.hidden));
      for(const part of parent.querySelectorAll('.ex-course,.ex-record'))part.hidden=!back.hidden;
      if(!back.hidden)back.scrollIntoView({block:'nearest'});
    });
    flip.setAttribute('aria-expanded','false');
    el(back,'h3','','送貨員手記　／　第'+NUM[r.n]+'趟');
    el(back,'p','',journal[r.n]);
    if(r.n===0)el(back,'p','','貨保得越好，換來的雨越多。提早送到，至少得保住七成才有加碼。');
    if(r.n===2){sketch(back);el(back,'p','','客人在收據背面畫的。這個……是鍋蓋嗎？')}
    if(r.n===3 && r.q===0)el(back,'p','',cracked);
    if(r.more)el(back,'p','','多載了一袋泥土，重 24 公斤。高速急轉太多次，這袋能換到的雨就少了。');
    if(r.felt)el(back,'p','','羊毛氈是村裡送來的，墊著比較不怕震。');
    if(r.tip)el(back,'p','',({
      '煞車皮':'小費　煞車皮。老闆說，明早替我換上。',
      '綁帶':'小費　綁帶。這回連扣環都是新的。',
      '草地胎':'小費　草地胎。下回走草坡試試。'
    })[r.tip]);
  }
  trail(parent,g,r,TRIPS[r.n].route);
  const row = el(parent,'div','ex-record');
  if (!fast) el(row,'span','','完好七成以上才記最快');
  else if (fast.id === last.id) el(row,'span','','這是目前最快的一趟');
  else {
    const diff = last.t-fast.t;
    const msg = best ? '最快　'+time(fast.t) : last.q < EARLY_Q ? '最快　'+time(fast.t) :
      diff > 0 ? '比最快慢了 '+seconds(diff) : '跟最快一樣快';
    el(row,'span','',msg);
    button(row,'ex-toggle',best?'看上次':'看最快',swap);
  }
}
