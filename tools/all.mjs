// 把互不相依的檢查同時跑，最後列出結果；完整輸出在 out/log/<名>.txt
// node tools/all.mjs                      全部（效能與影格間距要獨佔顯示卡，另外單獨跑 perf.mjs、pace.mjs）
// node tools/all.mjs "play.mjs ride" ...  只跑指定的幾項
import { spawn } from 'node:child_process'; import { mkdirSync, writeFileSync } from 'node:fs'; mkdirSync('out/log', { recursive: true });
const ALL = ['journey.mjs check', 'test-physics.mjs', 'crashgap.mjs', 'storysim.mjs check', 'story.mjs', 'storysave.mjs', 'storyplay.mjs', 'storyhand.mjs sh', 'devices.mjs', 'play.mjs', 'human.mjs hu key,touch', 'human.mjs hu pad,first', 'trip.mjs', 'catch.mjs', 'autoplay.mjs', /* 最久的先跑 */ 'phone.mjs all', 'leak.mjs ride', 'leak.mjs trip', 'soundtrip.mjs', 'leak.mjs modes', 'adapt.mjs', 'audio.mjs', 'finale.mjs all', 'daycurve.mjs'];
const L = process.argv.length > 2 ? process.argv.slice(2) : ALL, LIMIT = 2; let bad = 0, at = 0;
const one = s => new Promise(res => {
  const [f, ...a] = s.split(' '), t = Date.now(), c = spawn('node', [f.includes('/') ? f : 'tools/' + f, ...a], { stdio: ['ignore', 'pipe', 'pipe'] }); let o = ''; c.stdout.on('data', d => o += d); c.stderr.on('data', d => o += d); const k = setTimeout(() => { o += '\n逾時'; c.kill(); }, 280000);
  c.on('close', code => { clearTimeout(k); writeFileSync('out/log/' + s.replace(/[^\w.-]+/g, '_') + '.txt', o); if (code) bad++; console.log(`${code ? '失敗' : '通過'}　${s}　${((Date.now() - t) / 1000).toFixed(0)} 秒`); if (code) console.log(o.split('\n').filter(l => /失敗|錯|逾時|Error/.test(l)).slice(0, 8).join('\n').slice(0, 1200)); res(); });
});
/* 不開瀏覽器的另外同時跑，不佔那 2 個名額 */ const NODE = L.filter(s => /^(journey|test-physics|crashgap|storysim)\.mjs/.test(s)), WEB = L.filter(s => !NODE.includes(s)); await Promise.all([...NODE.map(one), ...Array.from({ length: LIMIT }, async () => { while (at < WEB.length) await one(WEB[at++]); })]); console.log(bad ? `${bad} 項失敗` : '全部通過'); process.exit(bad ? 1 : 0);
