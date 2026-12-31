// 摔車數據：node tools/fall-report.mjs <標籤> → out/fall/<標籤>.json。每種摔法各取整段最差值，另列各階段最差的格
import { mkdirSync, writeFileSync } from 'node:fs'; import { CASES, KEYS, nameOf, run, worst } from './fall-lib.mjs';
const tag = process.argv[2] || 'now', out = {}, sum = {}; mkdirSync('out/fall', { recursive: true });
for (const c of CASES) { const rows = run(c), n = nameOf(c); out[n] = { ...worst(rows), kneeBadFrames: rows.filter(r => r.knee > 60).length, elbowBadFrames: rows.filter(r => r.elbow > 100).length, frames: rows.length, at: Object.fromEntries(KEYS.map(k => [k, +rows.reduce((a, b) => b[k] > a[k] ? b : a).T.toFixed(2)])) }; }
for (const ch of [1, 2]) { const L = Object.entries(out).filter(([n]) => n.startsWith('ch' + ch)); sum['ch' + ch] = Object.fromEntries([...KEYS.map(k => { const [n, v] = L.reduce((a, b) => b[1][k] > a[1][k] ? b : a); return [k, `${v[k]}  (${n} T=${v.at[k]})`]; }), ...['kneeBadFrames', 'elbowBadFrames', 'frames'].map(k => [k, L.reduce((a, [, v]) => a + v[k], 0)])]); }
writeFileSync(`out/fall/${tag}.json`, JSON.stringify({ sum, cases: out }, null, 1)); console.log(JSON.stringify(sum, null, 1));
