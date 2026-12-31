import { skillLine, rating, remark } from '../ride-skill.js';
import { fare } from '../delivery.js';
import { tr as translate } from '../../locale.js';
import { GOODS, NUM, TRIPS, EARLY_Q } from '../delivery.js';
import { journal, cracked } from '../words.js';
import { sketch } from '../../ui/paper.js';
import { routeMap } from './map.js';
import { REASONS } from './trace.js';

export const ROAD = { A:translate("髮夾彎"), W:translate("後山"), E:translate("東側長坡"), D:translate("夕陽斜坡") };
export const receiptStamp = r => r.n===4?translate("送達"):r.early?translate("早到"):translate("已收");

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
const seconds = t => t < .01 ? translate("不到 0.01 秒") : +t.toFixed(2) + translate(" 秒");
const WHY = [translate("放慢一點，走踩實的草徑"),translate("下陡坡前先減速，別騰空"),translate("跟石頭和樹留點距離"),translate("進彎前先煞，再鬆開轉彎")];

export function marginNote(r) {
  if (r.n === 4) return translate("送到收貨窗");
  const diff = TRIPS[r.n].par - r.t;
  const when = diff > 0 ? translate("早了 ") + seconds(diff) : diff < 0 ? translate("晚了 ") + seconds(-diff) : translate("剛好壓線");
  if (r.q >= EARLY_Q) return when;
  return when + translate("，完好還差 ") + (tenth(EARLY_Q)-tenth(r.q))/10 + '%';
}

function payment(parent,r) {
  const gifts = el(parent,'div','ex-gifts');
  if (r.rain != null) {
    el(gifts,'span','',translate("運費")+' '+fare(r));
  }
  if (r.tip) el(gifts,'span','ex-gift',translate("小費　")+translate(r.tip));
  if (r.more || r.felt) el(gifts,'span','ex-gift',r.more?translate("多載一袋"):translate("鋪羊毛氈"));
}

export function trail(parent,g,r,route,stops=[]) {
  parent = el(parent,'div','ex-course');
  const tr = r.trace;
  if (!tr?.path?.length) {
    el(parent,'p','ex-blank',translate("這趟沒留下車痕"));
    return;
  }
  const caption = el(parent,'div','ex-legend');
  el(caption,'b','',ROAD[route]);
  const rest = 1-r.q-tr.marks.reduce((sum,m)=>sum+m.loss,0);
  if (rest>1e-8) el(caption,'small','ex-rest',translate("未標 ")+lossText(rest));
  el(caption,'span','ex-path-key',translate("草徑"));
  el(caption,'span','ex-ride-key',tr.partial?translate("部分車痕"):translate("車痕"));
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
    const label = (a.onRoad?'':translate("下山後　")) + time(a.t) + '　' + REASONS[a.why];
    const loss = lossText(a.loss);
    const text = el(info,'strong','',label + '　-' + loss);
    text.setAttribute('aria-label',label+translate("　損失 ")+loss);
    el(info,'span','',WHY[a.why]);
    if (next) next.textContent = translate("下一處 ") + (at+1) + '/' + marks.length;
  };
  const highlight = routeMap(map,g.data,route,tr,select,stops);
  const next = marks.length>1 && button(bottom,'ex-next','',()=>select(marks[(at+1)%marks.length]));
  if (marks.length) select(marks[0]);
  else el(info,'span','',r.q===1?translate("這趟貨沒受損"):translate("沒有留下受損位置"));
}

function lossText(loss) {
  return (loss<.001?translate("不到 0.1"):+(loss*100).toFixed(1)) + '%';
}

export function result(parent,r,title,stamp,note) {
  const top = el(parent,'header','ex-line');
  el(top,'h3','ex-name',title);
  el(top,'span','ex-stamp',stamp);
  const row = el(parent,'dl','ex-facts');
  for (const [label,value] of [[translate("用時"),time(r.t)],[translate("完好"),percent(r.q)],[translate("摔車"),r.falls==null?'—':r.falls+translate(" 次")]]) {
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
  const which = fast && last.id!==fast.id ? best?translate("　最快"):translate("　上次") : '';
  el(info,'div','ex-folio',translate("第")+NUM[r.n]+translate("趟　送過 ")+page.count+translate(" 次")+which);
  result(info,r,GOODS[r.good].name,receiptStamp(r),marginNote(r));
  if (r.n !== 4) payment(info,r);
  const marks=rating(r.skill);
  if(marks){
    const a=r.skill;
    el(info,'p','ex-verdict',skillLine(a));
    const details=r.n ? [translate("借風 ")+Math.round(a.wind)+translate(" 公尺")] : [];
    if(r.n===4)details.push(translate("乘流 ")+Math.round(a.tide)+translate(" 公尺"));
    if(r.n===3)details.push(translate("箱內鈴響 ")+a.rings+translate(" 次"));
    if(details.length)el(info,'div','ex-gifts',details.join(' · '));
    if(r.rain!=null)el(info,'p','ex-verdict',translate("運費 ")+(fare(r)-marks.bonus-(r.early?5:0))+
      (r.early?translate(" · 早到 +5"):'')+translate(" · 技巧 +")+marks.bonus);
    el(info,'p','ex-feedback',remark(r.n,a));
  }
  // 送到第五趟的櫃檯已有收據，崖頂章卡出現前不揭曉信的意思。
  if(r.n<4 || g.extras.records.completed){
    const back=el(parent,'section','ex-journal');
    back.hidden=true;
    const flip=button(info,'ex-flip',translate("翻看背面"),()=>{
      back.hidden=!back.hidden;
      flip.textContent=back.hidden?translate("翻看背面"):translate("看回正面");
      flip.setAttribute('aria-expanded',String(!back.hidden));
      for(const part of parent.querySelectorAll('.ex-course,.ex-record'))part.hidden=!back.hidden;
      if(!back.hidden)back.scrollIntoView({block:'nearest'});
    });
    flip.setAttribute('aria-expanded','false');
    el(back,'h3','',translate("送貨員手記　／　第")+NUM[r.n]+translate("趟"));
    el(back,'p','',journal[r.n]);
    if(r.n===0)el(back,'p','',translate("每趟都有基本運費。提早送到，貨物完好度達七成就有獎金。"));
    if(r.n===2){sketch(back);el(back,'p','',translate("客人在收據背面畫的。這個……是鍋蓋嗎？"))}
    if(r.n===3 && r.q===0)el(back,'p','',cracked);
    if(r.more)el(back,'p','',translate("多載了一袋泥土，重 24 公斤。高速急轉太多次，這袋的加給會變少。"));
    if(r.felt)el(back,'p','',translate("羊毛氈是村裡送來的，墊著比較不怕震。"));
    if(r.tip)el(back,'p','',({
      '煞車皮':translate("小費　煞車皮。老闆說，明早替我換上。"),
      '綁帶':translate("小費　綁帶。這回連扣環都是新的。"),
      '草地胎':translate("小費　草地胎。下回走草坡試試。")
    })[r.tip]);
  }
  trail(parent,g,r,TRIPS[r.n].route);
  const row = el(parent,'div','ex-record');
  if (!fast) el(row,'span','',translate("完好七成以上才記最快"));
  else if (fast.id === last.id) el(row,'span','',translate("這是目前最快的一趟"));
  else {
    const diff = last.t-fast.t;
    const msg = best ? translate("最快　")+time(fast.t) : last.q < EARLY_Q ? translate("最快　")+time(fast.t) :
      diff > 0 ? translate("比最快慢了 ")+seconds(diff) : translate("跟最快一樣快");
    el(row,'span','',msg);
    button(row,'ex-toggle',best?translate("看上次"):translate("看最快"),swap);
  }
}
