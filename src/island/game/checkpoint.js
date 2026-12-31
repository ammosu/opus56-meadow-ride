import { tr } from '../../locale.js';
// 只記已完全開啟的閥門，和失足後重試的規則一致。舊版七道光的資料另存。
const key = 'ride.island.quest';
const failed = tr("無法儲存第二章進度");

export function readCheckpoint() {
  try {
    const s = JSON.parse(localStorage.getItem(key));
    if (s?.v !== 1 || !['hill','canal'].includes(s.site)) return null;
    if (!Array.isArray(s.open) || s.open.length > 3 || new Set(s.open).size !== s.open.length ||
        !s.open.every(i => Number.isInteger(i) && i >= 0 && i < 3)) return null;
    if (!s.open.length && s.site === 'hill') return null;
    if (!Number.isFinite(s.hour) || s.hour < 0 || s.hour >= 24) return null;
    return s;
  } catch { return null; }
}

export function saveCheckpoint(g, clear = false) {
  // 測試鏡位、背景分頁的標題畫面和看完結局後的漫遊都不應覆蓋存檔。
  if (g.manual || g.auto || g.previewOnly || !g.input) return;
  const q = g.quest;
  try {
    if (clear) localStorage.removeItem(key);
    else {
      if (g.state === 'title' || g.finaleDone) return;
      const open = q.col.weak.flatMap((w,i) => w.hp <= 0 ? [i] : []);
      if (!open.length && !q.ch) return;
      const hour = Math.floor(g.hour * 100) / 100;
      localStorage.setItem(key, JSON.stringify({v:1, site:q.site.id, open, hour}));
    }
    // 補寫完成時只替換仍可見的警告，保留後來出現的劇情文字。
    if (g.saveFailed && !clear && g.ui.tT > 0 && g.ui.toast.firstElementChild?.textContent === failed)
      g.ui.say(tr("第二章進度已儲存"), 2.5);
    g.saveFailed = false;
  } catch {
    if (!g.saveFailed) g.ui.say(failed, 6, tr("離開前請確認瀏覽器有足夠的儲存空間。"));
    g.saveFailed = true;
  }
}
