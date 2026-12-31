import { tr } from '../../locale.js';
// 只記平面座標、時間和實際貨損，重看時才畫圖。點位抽稀，等在路旁或繞圈也不會無限長大。
import { mountainEast } from '../../world/mountain.js';
const LIMIT = 480, MARKS = 8;
export const REASONS = [tr("顛簸"),tr("落地"),tr("擦撞"),tr("摔車")];
const clock = t => Math.round(t * 10) / 10;
const finite = Number.isFinite;
const xy = v => finite(v) && Math.abs(v) <= 4096;
const inTime = (t, end) => finite(t) && t >= 0 && t <= end + .1;

function mark(a,end) {
  if (!a || !inTime(a.t,end) || !finite(a.loss) || a.loss <= 0 || a.loss > 1) return null;
  if (!Number.isInteger(a.why) || !REASONS[a.why] || !xy(a.x) || !xy(a.z)) return null;
  return {x:a.x,z:a.z,t:a.t,why:a.why,loss:a.loss,onRoad:a.onRoad === true};
}

export function readTrace(data, end, live=false) {
  if (!data || !Array.isArray(data.path) || !Array.isArray(data.marks)) return null;
  const path = [], marks = [];
  for (const a of data.path.slice(0, LIMIT)) {
    if (!Array.isArray(a)) continue;
    const [x,z,t,gap] = a;
    if (!xy(x) || !xy(z) || !inTime(t,end) || t < (path.at(-1)?.[2] ?? 0)) continue;
    path.push(gap === 1 ? [x,z,t,1] : [x,z,t]);
  }
  for (const m of data.marks.slice(0, MARKS)) {
    const a = mark(m,end);
    if (a) marks.push(a);
  }
  const trace = { mountain:1, path, marks, partial: data.partial === true };
  // 下面三項只用在途中接續，不寫進交貨後的收據。
  if (live) {
    if (finite(data.step) && data.step >= .45 && data.step <= end) trace.step = data.step;
    if (finite(data.next) && data.next >= 0 && data.next <= end + (trace.step || .45)) trace.next = data.next;
    const prev = mark(data.pending,end);
    if (prev && marks.length===MARKS && prev.t >= marks.at(-1).t && marks.every(m=>m.loss>=prev.loss))
      trace.pending = prev;
  }
  // 回顧地圖上的路線和貨損標記要一起搬，時間和成績不變。
  if (!data.mountain) {
    for (const p of path) p[0] = mountainEast(p[0], p[1]);
    for (const m of marks) m.x = mountainEast(m.x, m.z);
    if (trace.pending) trace.pending.x = mountainEast(trace.pending.x,trace.pending.z);
  }
  return trace;
}

export class Trace {
  constructor(d, saved) {
    this.data = readTrace(saved,d.t,true) || { mountain:1, path:[], marks:[], partial:d.t > 1 };
    this.dmg = d.dmg;
  }
  sample(d, end = false) {
    const p = d.p;
    if (d.t < (this.data.next || 0) && !end || p.crash) return;
    const step = this.data.step || .45;
    this.data.next = d.t + step;
    if (d.jn.st !== 'down' && d.jn.st !== 'pad') return;
    const path = this.data.path, last = path.at(-1);
    const x = Math.round(p.x), z = Math.round(p.z);
    const distance = last ? Math.hypot(x-last[0], z-last[1]) : 0;
    if (last && distance < 2 && !end) return;
    // 按 R 或摔倒後可能出現在遠處，兩段車痕間不要畫出一條沒走過的捷徑。
    const point = [x,z,clock(d.t)];
    if (distance > Math.max(28, 40*step)) point.push(1);
    path.push(point);
    if (path.length >= LIMIT) {
      const keep = [];
      for (let i = 0; i < path.length; i += 2) {
        const a = path[i];
        if (path[i-1]?.[3]) a[3] = 1;
        keep.push(a);
      }
      this.data.path = keep;
      this.data.step = step * 2;
    }
  }
  hit(d) {
    const loss = d.dmg - this.dmg;
    this.dmg = d.dmg;
    const why = REASONS.indexOf(d.hits.at(-1)?.[1]);
    if (loss <= 0 || why < 0) return;
    const p = d.p, marks = this.data.marks, prev = this.data.pending || marks.at(-1);
    const x = Math.round(p.x), z = Math.round(p.z);
    const onRoad = d.jn.st === 'down' || d.jn.st === 'pad';
    // 同一小段碎石路上連續的震動只標一次，摔車、重落地分開。
    let current;
    if (why === 0 && prev?.why === why && prev.onRoad === onRoad &&
        d.t - prev.t < 4 && Math.hypot(x-prev.x,z-prev.z) < 42) {
      prev.loss += loss;
      if (!this.data.pending) return;
      current = prev;
    } else current = {x,z,t:Math.round(d.t*100)/100,why,loss,onRoad};
    delete this.data.pending;
    marks.push(current);
    if (marks.length > MARKS) {
      let min = 0;
      for (let i = 1; i < marks.length; i++) if (marks[i].loss < marks[min].loss) min = i;
      // 最後一段還可能繼續顛。暫時沒進前八，也要有機會把下一次算在一起。
      if (min === marks.length-1) this.data.pending = current;
      marks.splice(min,1);
    }
  }
}
