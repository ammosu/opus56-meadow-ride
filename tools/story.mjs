// 《順風行》自動騎完五趟到章末。node tools/story.mjs [截圖前綴] [額外參數] [late]
import { open } from './lib.mjs';
const tag = process.argv[2] === '-' ? '' : process.argv[2], { b, p, errs } = await open('?manual=1&autoplay=1&mode=story&flow=1' + (process.argv[3] || ''), 1600, 900);
let last = '', ok = false, cueWas; const cues = [];
const seen = new Set(), stages = new Set(), t0 = Date.now();
const late = process.argv[4] === 'late', receipts=new Map(), boss=new Set();
const shot = async n => {
  if (!tag || seen.has(n)) return; seen.add(n);
  await p.evaluate(() => { for (let i = 0; i < 8; i++) __game.game.draw(0); });
  await p.screenshot({ path: `shots/${tag}_${n}.jpg`, type: 'jpeg', quality: 89 });
};
try {
  // 軟體繪圖環境可略過中間影格，保留原有物理、鏡頭與介面更新。
  if (!tag && process.argv.includes('--no-draw')) await p.evaluate(()=>{ __game.game.draw=()=>{}; });
  // 直接在出發後煞停，讓四趟都遲到。時間、貨損、收據、後四趟的配備仍由遊戲自己算。
  if (late) await p.evaluate(()=>{
    const g=__game.game, d=g.story.dl, usual=g.autoInput.bind(g);
    g.autoInput=()=>d.n<4 && d.st==='ride' && d.t<81
      ? {steer:0,pedal:0,brake:1,rear:0,hop:false,back:false,pitch:0,sprint:false} : usual();
  });
  for (let i = 0; i < 3000; i++) {
    const s = await p.evaluate(() => {
      const g = __game.game, S = g.story, d = S.dl, j = g.jn, r = j.city;
      const cue = g.cue?.() ?? ''; const f = g.state === 'scene' || g.state === 'look' || d.st !== 'ride' || r.locked;
      __game.step(f ? .5 : 1.5);
      return { cue, state: g.state, n: d.n, st: d.st, js: j.st, i: j.i, dmg: d.dmg, t: d.t, falls: j.falls, lush: d.lush, hour: g.hour, sc: S.sc?.t, intro: S.sc?.kind === 'opening', words: g.ui.lastWords, look: g.look?.t, res: d.res, over: d.over, done: S.done,
        upgrades:g.phys.upgrades, requested:d.requested,
        room: j.st === 'city' ? r.room : '', at: g.W3.city.s, meet: r.meet, lift: r.lift, received: r.received, exited: r.exited, card: !!g.look?.card && g.ui.ln.textContent === (document.documentElement.lang==='en'?'End of Chapter I · Tailwind Couriers':'第一章　順風行　完') };
    });
    if (s.cue !== cueWas) { cueWas = s.cue; cues.push(`${s.n + 1}:${s.cue || '無'}`); }
    if (!Number.isFinite(s.hour)) throw Error('時刻失效');
    if (s.res && s.st==='paid') receipts.set(s.n,s.res);
    if (s.state==='scene' && /^(晚了一點|貨傷了，時間也過了|這趟全壞了)/.test(s.words)) boss.add(s.n);
    if (late && (s.upgrades || s.requested)) throw Error('遲到卻給了零件或指名');
    const k = `${s.n + 1} ${s.state === 'scene' ? '過場' : s.st} ${s.js} ${s.room}`;
    if (k !== last) {
      last = k; console.log(`第 ${s.n + 1} 趟　${s.state}/${s.st}/${s.js} ${s.room}　${s.t.toFixed(0)} 秒　損 ${(s.dmg * 100).toFixed(0)}%　摔 ${s.falls}　綠 ${s.lush.toFixed(2)}　${s.hour.toFixed(1)} 時` + (s.st === 'paid' ? `　雨 ${s.res?.rain.toFixed(2)}` : ''));
    }
    if (s.st === 'order' && s.state === 'ride') await shot('o' + s.n);
    if (s.st === 'ride' && s.i > 60) await shot('r' + s.n);
    if (s.st === 'ride' && s.i > 330) await shot('m' + s.n);
    if (s.st === 'leave') await shot('l' + s.n);
    if (s.st === 'paid' && s.state === 'ride') { stages.add('paid' + s.n); await shot('p' + s.n); }
    if (s.intro && s.sc > 5 && s.words) { stages.add('intro'); await shot('intro'); }
    if (!s.intro && s.sc > 4.6) await shot('s' + s.n);
    if (s.js === 'cross') stages.add('cross');
    if (s.room) { stages.add(s.room); await shot(s.room); }
    if (s.meet > 6) { stages.add('meet'); await shot('meet'); }
    if (s.received) stages.add('received');
    if (s.lift > 6) { stages.add('lift'); await shot('lift'); }
    if (s.exited && s.js === 'isle') stages.add('south');
    for (const q of [9, 14, 24]) if (s.look > q) { stages.add('e' + q); await shot('e' + q); }
    if (s.card && s.look > 31) { stages.add('card'); await shot('card'); }
    if (s.done) { ok = true; break; }
  }
  const want = 'intro paid0 paid1 paid2 paid3 cross gate well hall garden gallery deck meet received exit lift south e9 e14 e24 card'.split(' ');
  const missing = want.filter(n => !stages.has(n));
  if (missing.length) throw Error('缺階段 ' + missing.join(','));
  console.log('交割秒數、完好度、早到小費', [...receipts.values()].map(r=>[r.t.toFixed(2),r.q.toFixed(3),r.tip||'無'].join('/')).join('　'));
  if (receipts.size!==4) throw Error('沒有拿齊四張收據');
  if (late && (boss.size!==4 || ![...receipts.values()].every(r=>r.late&&!r.early&&!r.tip&&!r.clue))) throw Error('遲到結果不符');
  if (late) console.log('遲到收據及老闆回應',boss.size,'次，全程使用原車');
  console.log('五趟、見面、南口與字卡', stages.size, '/', want.length);
} catch (e) { errs.push(e.message); console.log(e.message.slice(0, 600)); }
finally { console.log('配樂順序', cues.join(' ')); await b.close(); }
console.log(ok && !errs.length ? '通過' : '沒通過', `：${((Date.now() - t0) / 1000).toFixed(0)} 秒，console 錯誤 ${errs.length}`);
process.exitCode = ok && !errs.length ? 0 : 1;
