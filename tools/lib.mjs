import { chromium } from 'playwright-core'; import { mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
// 瀏覽器同時最多開 2 個（MAXB 可改），跨程式排隊：out/slots/<n> 記著占用的程式編號，程式不在了就收回
const MAXB = +(process.env.MAXB || 2), DIR = 'out/slots', mine = new Set(), drop = f => { if (mine.delete(f)) try { unlinkSync(f); } catch { /* 已經沒了 */ } };
process.on('exit', () => [...mine].forEach(drop)); for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit(1));
async function slot() { mkdirSync(DIR, { recursive: true }); for (;;) { for (let i = 0; i < MAXB; i++) { const f = `${DIR}/${i}`; try { writeFileSync(f, String(process.pid), { flag: 'wx' }); mine.add(f); return f; } catch { let id = 0; try { id = +readFileSync(f, 'utf8'); } catch { continue; } if (id) try { process.kill(id, 0); } catch { try { unlinkSync(f); } catch { /* 別人先收了 */ } } } } await new Promise(r => setTimeout(r, 120 + Math.random() * 80)); } }
export async function open(q = '', w = 1600, h = 900, o = {}) {
  if (!/mode=|view=|place=|stage=/.test(q)) q += (q ? '&' : '?') + 'mode=roam'; /* 沒指定就測漫遊；主線的工具自己寫 mode=journey */
  const f = await slot(), b = await chromium.launch({ headless: true, executablePath: process.env.CHROME || process.env.HOME + '/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome', args: [process.platform==='win32'?'--enable-unsafe-swiftshader':'--use-angle=gl-egl', '--ignore-gpu-blocklist', '--enable-gpu', '--mute-audio', ...(o.args || [])] });
  const close = b.close.bind(b); b.close = async () => { await close(); drop(f); };
  const p = await b.newPage({ viewport: { width: w, height: h }, ...(o.page || {}) }); if (o.init) await p.addInitScript(o.init); const errs = []; p.on('console', m => { if (['error', 'warning'].includes(m.type())) {
    errs.push(m.text()); if (errs.length < 6) console.log('console', m.type(), m.text().slice(0, 1500)); } }); p.on('pageerror', e => { errs.push(e.message); console.log('pageerror', e.message, (e.stack || '').split('\n').slice(1, 4).join(' | ')); });
  await p.goto(`http://127.0.0.1:${process.env.PORT || 5198}/${q}`); const t0 = Date.now(); while (!(await p.evaluate(() => !!window.__game?.ready).catch(() => false))) { if (errs.length || Date.now() - t0 > 120000) { await b.close(); throw new Error(errs.length ? '頁面載入出錯：' + errs[0].slice(0, 400) : '載入逾時 120 秒'); } await p.waitForTimeout(60); } return { b, p, errs };
}
