// 一單一個儲存位置。一次寫入續單、累計和成績，過線後不能靠重開再算一次。
import { readStored } from './records.js';
import { readTrace } from './trace.js';

const count = v => Number.isSafeInteger(v) && v >= 0;
const clock = v => Number.isFinite(v) && v >= 0 && v < 1e8;
const ratio = v => Number.isFinite(v) && v >= 0 && v <= 1;
const bells = mask => count(mask) && mask < 8;

function readResult(job,r) {
  if (!r || !clock(r.t) || !r.t || !ratio(r.q) || !count(r.falls) || r.good !== job.good) return null;
  return { good:job.good, t:r.t, q:r.q, falls:r.falls, trace:readTrace(r.trace,r.t),
    more:+(job.good==='earth' && r.more===1), rings:job.good==='bell' && bells(r.rings)?r.rings:0 };
}

function readRun(job,r) {
  if (!r || r.v !== 1 || r.n !== 0 || r.over || !clock(r.t) || !ratio(r.dmg) || !ratio(r.lush)) return null;
  if (r.st !== 'order') {
    if (!['ride','leave','paid'].includes(r.st) || r.j?.st !== 'down' || !clock(r.j.t) ||
      !Number.isFinite(r.j.i) || !Number.isFinite(r.j.s) || !count(r.j.falls) ||
      r.st !== 'ride' && !r.t) return null;
  }
  return { ...r, log:[], more:+(job.good==='earth' && r.more===1), felt:0,
    rings:job.good==='bell' && bells(r.rings)?r.rings:0,
    trace:readTrace(r.trace,r.t,true), cool:clock(r.cool)?Math.min(5,r.cool):0 };
}

export class Slot {
  constructor(job,keep) {
    this.job = job;
    this.keep = keep;
    this.key = 'ride.job.'+job.good;
    const data = keep && readStored(this.key);
    const page = data?.v === 1 && data.good === job.good ? data : {};
    this.run = readRun(job,page.run);
    this.last = readResult(job,page.last);
    this.sequence = (this.run || this.last) && count(page.sequence) ? page.sequence : 0;
    this.count = this.last ? count(page.count) && page.count || 1 : 0;
    this.best = readResult(job,page.best);
    if (this.best && !job.passed(this.best)) this.best = null;
    if (this.last && job.better(this.last,this.best)) this.best = this.last;
  }
  write() {
    if (!this.keep) return;
    const {run,last,count,best,job,sequence} = this;
    try {
      localStorage.setItem(this.key,JSON.stringify({ v:1, good:job.good, sequence, count, run, last,
        best:best===last?undefined:best }));
      this.unsaved = false;
    } catch { this.unsaved = true; }
  }
  save(d,h,trace,cool) {
    this.run = { ...d.save(h), trace:trace?.data || null, cool };
    this.write();
  }
  finish(result,trace) {
    if (!this.run) return;
    const r = readResult(this.job,{ ...result, trace:trace?.data });
    if (!r) return;
    this.run = null;
    this.count++;
    this.last = r;
    if (this.job.better(r,this.best)) this.best = r;
    this.write();
    return r;
  }
}
