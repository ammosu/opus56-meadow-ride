import { readSkill } from '../ride-skill.js';
import { EARLY_Q, TIPS, TRIPS, qualifies } from '../delivery.js';
import { RELEASE } from '../city-ride.js';
import { Trace, readTrace } from './trace.js';

export const BOOK_KEY = 'ride.book';
const idOK = id => typeof id === 'string' && /^[a-z0-9-]{1,64}$/.test(id);
const freshId = () => Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
const count = n => Number.isSafeInteger(n) && n >= 0;
const validTime = t => Number.isFinite(t) && t > 0 && t < 1e8;
const grade = q => Number.isFinite(q) && q >= 0 && q <= 1;

export function readStored(key) {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
}

// 舊單不補小費。時間、完好率用原值，壓線、差一點七成都跟實際交割一致。
export function receipt(r, n) {
  if (!r || r.n !== n || !TRIPS[n] || !validTime(r.t) || !grade(r.q) ||
      r.good !== TRIPS[n].good || !idOK(r.id)) return null;
  const a = { id:r.id, n, skill:readSkill(r.skill), good:r.good, t:r.t, q:r.q, falls:count(r.falls) ? r.falls : null,
    trace:readTrace(r.trace,r.t) };
  if (n === 4) return a;
  a.early = r.early === true && qualifies(n,r.t,r.q);
  a.tip = a.early && TIPS.includes(r.tip) ? r.tip : null;
  a.more = +(r.more === 1 && n >= 2);
  a.felt = +(r.felt === 1 && n > 0 && !a.more);
  a.rain = Number.isFinite(r.rain) && r.rain >= 0 && r.rain <= 2.2 ? r.rain : null;
  return a;
}

function fastest(last,best) {
  if (last.q < EARLY_Q) return best;
  return !best || best.id === last.id || last.t < best.t ||
    last.t === best.t && last.q > best.q ? last : best;
}

function readPage(data,n) {
  const last = receipt(data?.last,n);
  if (!last) return null;
  let best = receipt(data.best,n);
  if (!best || best.q < EARLY_Q) best = null;
  return { last, best:fastest(last,best), count:count(data.count) && data.count > 0 ? data.count : 1 };
}

export class Records {
  constructor(g) {
    this.keep = g.story.keep && (!g.q.has('autoplay') || g.q.has('keep'));
    this.progressUnsaved = false;
    const saved = this.keep && readStored(BOOK_KEY);
    const book = saved?.v === 1 ? saved : null;
    this.completed = book?.completed === true;
    this.pages = TRIPS.map((_,n) => readPage(book?.pages?.[n],n));
    this.recent = count(book?.recent) && this.pages[book.recent] ? book.recent : this.pages.findLastIndex(Boolean);
    this.importOld(g.story.peek());
  }
  importOld(o) {
    if (!this.keep || !o || o.v !== 1 || !Number.isInteger(o.n) || o.n < 1 || o.n > 4 ||
        !Number.isFinite(o.lush) || !Array.isArray(o.log) || !['order','ride','leave','paid'].includes(o.st)) return;
    let changed = false;
    for (let n = 0; n < o.n; n++) {
      if (this.pages[n] || !o.log[n]) continue;
      const r = receipt({ ...o.log[n], id:'old-' + n, trace:null },n);
      if (!r) continue;
      this.pages[n] = { last:r, best:r.q >= EARLY_Q ? r : null, count:1 };
      changed = true;
    }
    if (changed) {
      if (this.recent<0) this.recent = this.pages.findLastIndex(Boolean);
      this.write();
    }
  }
  write() {
    if (!this.keep) return;
    try {
      // 上次就是最快時，整段車痕只存一份。讀回時用相同的合格條件比較。
      const pages = this.pages.map(p => p && p.best === p.last ? { last:p.last, count:p.count } : p);
      localStorage.setItem(BOOK_KEY, JSON.stringify({ v:1, completed:this.completed, recent:this.recent, pages }));
      this.unsaved = false;
    } catch { this.unsaved = true; }
  }
  start(d, saved) {
    const old = saved?.v === 1 && d.n === saved.n && idOK(saved.id) ? saved : null;
    // 已經放好貨的舊檔可能重播收據。沒有識別碼時，同一張單用同一個編號。
    const fixed = d.st === 'paid' || d.st === 'leave' || d.n === 4 && d.jn.city?.received;
    this.id = old?.id || (fixed ? 'old-' + d.n + '-' + Math.round(d.t*1000) : freshId());
    // Delivery.load 在行程恢復前已經算過收據。桌邊讀回要以卸貨時的摔車數為準。
    this.falls = fixed && d.n < 4 ?
      (count(old?.falls) && old.falls<=d.jn.falls ? old.falls : d.jn.falls) : null;
    this.trace = new Trace(d,old?.trace);
    this.recorded = false;
    if (d.st === 'ride' && !old) this.trace.sample(d);
  }
  enter(d, save) {
    if (d.st === 'order') this.trace = null;
    else this.start(d,save?.extra);
  }
  // 章節進度仍由原遊戲負責。空間不足時優先保住原本存檔。
  save(key, data) {
    let value = data;
    if (this.trace && data.st !== 'order') {
      const extra = { v:1, id:this.id, n:data.n, trace:this.trace.data };
      if (data.st === 'leave' || data.st === 'paid')
        extra.falls = this.falls ?? data.log?.[data.n]?.falls;
      value = { ...data, extra };
    }
    this.progressUnsaved = true;
    try { localStorage.setItem(key,JSON.stringify(value)); } catch {
      if (value === data) return;
      try { localStorage.setItem(key,JSON.stringify(data)); } catch { return; }
    }
    this.progressUnsaved = false;
    // 額度恢復時，先確認這趟能存，才補上剛才沒存到的收據。
    if (this.unsaved) this.write();
  }
  ride(d) {
    if (!this.trace || this.recorded || d.st !== 'ride') return;
    if (d.n === 4 && (d.jn.city.received || d.jn.city.meet >= RELEASE)) {
      this.add({ n:4, skill:d.skill?.stats, good:d.trip.good, t:d.t, q:1-d.dmg, falls:d.jn.falls });
    } else this.trace.sample(d);
  }
  add(result) {
    const n = result.n;
    const r = receipt({ ...result, falls:this.falls ?? result.falls, id:this.id, trace:this.trace?.data },n);
    if (!r) return;
    this.recorded = true;
    const old = this.pages[n];
    if (old?.last.id === r.id) return;
    const best = fastest(r,old?.best || null);
    this.pages[n] = { last:r, best, count:(old?.count || 0) + 1 };
    this.recent = n;
    this.write();
  }
  finish() {
    this.completed = true;
    this.write();
    if (!this.keep) return false;
    if (!this.unsaved) return true;
    // 回放塞不下時，只在原簿上補通關記號，避免刪掉已存的收據。
    try {
      const raw = localStorage.getItem(BOOK_KEY);
      const book = raw === null ? { v:1, pages:[] } : JSON.parse(raw);
      if (book?.v !== 1) return false;
      if (book.completed !== true)
        localStorage.setItem(BOOK_KEY,JSON.stringify({ ...book, completed:true }));
      return true;
    } catch { return false; }
  }
}
