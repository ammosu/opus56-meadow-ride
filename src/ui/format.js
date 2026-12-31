import { tr } from '../locale.js';
// 兩章的計時先四捨五入到百分之一秒，再拆分分秒，避免顯示 0:60.00。
export function trialTime(seconds) {
  if (seconds == null) return '—';
  const ticks = Math.round(seconds * 100);
  return Math.floor(ticks / 6000) + ':' + ((ticks % 6000) / 100).toFixed(2).padStart(5, '0');
}

// 訂單、收據和騎乘中的數字沿用同一份交割資料。
export const duration = (time, par) => {
  if (!Number.isFinite(par)) return Math.floor(time / 60) + tr(" 分 ") + String(Math.floor(time % 60)).padStart(2, '0') + tr(" 秒");
  let t = Math.round(time * 100);
  // 不要讓只差一點點的早到或遲到，在收據上看起來跟壓線一樣。
  if (t === par * 100 && time !== par) t += Math.sign(time - par);
  return Math.floor(t / 6000) + tr(" 分 ") + ((t % 6000) / 100).toFixed(2).padStart(5, '0') + tr(" 秒");
};

// 整數百分比一律捨去小數。直接比較原值，不能把差一點才到七成的貨顯示成七成。
export function condition(q) {
  const nearest = Math.round(q * 100);
  return (q < nearest / 100 ? nearest - 1 : nearest) + '%';
}
