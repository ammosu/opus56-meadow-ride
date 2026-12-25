// 真正騎著騎著摔的連續格：node tools/realcrash.mjs 前綴 起點,起點,...　用「一路全速」從草徑第幾點騎到摔，倒帶 0.9 秒重拍到再騎走。
// 看的是固定擺拍看不到的事：打滑的預兆、相機跟不跟得上、障礙物旁邊的樣子
import { open } from './lib.mjs'; import { execFileSync } from 'node:child_process'; import { mkdirSync, rmSync } from 'node:fs';
const [tag = 'real', L = '60,180,330'] = process.argv.slice(2), { b, p, errs } = await open('?manual=1&mode=journey&q=high', 960, 540), D = `out/real_${process.pid}`; mkdirSync(D, { recursive: true });
try { for (const s of L.split(',').map(Number)) {
  const start = s => p.evaluate(s => { const g = __game.game; if (g.state === 'title') g.begin(); g.trip = { st: 'down', i: s, t: 100, falls: 0, catches: 0, s: 0, h: 9.5 }; g.resumeTrip(); g.cam.snap(); }, s), run = (n, stop) => p.evaluate(([n, stop]) => { const g = __game.game; let i = 0; for (; i < n; i++) { g.simInput = g.jn.auto('flat'); g.update(1 / 60); if (stop && g.phys.crash) return i + 1; if (!stop && i > n - 9) g.draw(1 / 60); } return stop ? 0 : g.phys.crashT; }, [n, stop]);
  await start(s); const N = await run(2400, true); if (!N) { console.log(s, '40 秒內沒摔'); continue; } const info = await p.evaluate(() => { const e = __game.game.jn.log.at(-1); return `${e.why} ${e.kmh} km/h，離路 ${e.off} m`; }); await start(s); await run(N - 54, false); const files = []; let sum = 0;
  for (const n of [0, 24, 20, 12, 12, 14, 18, 18, 22, 20, 24, 40]) { if (n) await run(n, false); sum += n; const f = `${D}/${s}_${files.length}.jpg`; await p.screenshot({ path: f, type: 'jpeg', quality: 86 }); files.push(f); }
  execFileSync('python3', ['-c', `import sys;from PIL import Image
o,*f=sys.argv[1:];S=Image.new('RGB',(1920,1440))
for i,n in enumerate(f):S.paste(Image.open(n).resize((640,360)),((i%3)*640,(i//3)*360))
S.save(o,quality=86)`, `shots/${tag}_${s}.jpg`, ...files]); console.log(s, '第', (N / 60).toFixed(1), '秒摔：', info); } console.log('console 錯誤', errs.length, errs[0] || ''); } finally { await b.close(); rmSync(D, { recursive: true, force: true }); }
