// 摔車姿勢回歸測試：node tools/fall-pose.mjs　兩章、左右、各種摔法與地形逐格量，任何一格超出人體範圍就失敗。
import assert from 'node:assert/strict'; import { CASES, IDLE, advance, hit, measure, nameOf, rigOf, run, start } from './fall-lib.mjs';
// 角度（度）、距離（公分）。上限略寬於活動範圍，留給撞地瞬間；騎姿本身的腕、踝角度也在內
const MAX = { knee: 60, kneeFlex: 155, elbow: 100, elbowFlex: 165, hipExt: 35, hipAb: 70, hipAd: 45, ankle: 62, footTwist: 62, toeBack: 30, wrist: 60, bend: 45, headTw: 45, shear: 3, bone: .001, gloveGap: .1, sink: 15, jump: 50 };
const bad = [], rest = { 1: [], 2: [] }, deep = { 1: [0, 0], 2: [0, 0] };
for (const c of CASES) {
  const n = nameOf(c); let lie; const rows = run(c, (s, m) => { if (m.crash && m.T < (c.ch === 1 ? 1.34 : 1.04)) lie = (m.pts[0].y - s.t.height(m.pts[0].x, m.pts[0].z)) * 100; if (m.sink > 5) deep[c.ch][0]++; deep[c.ch][1]++; });
  assert(rows.length > 100 && !rows.at(-1).crash, n + ' 沒有演完'); rest[c.ch].push(lie);
  for (const m of rows) for (const k in MAX) if (!(m[k] <= MAX[k])) bad.push(`${n} T=${m.T.toFixed(2)} ${k}=${m[k].toFixed(2)} > ${MAX[k]}`);
}
console.log(`活動範圍與連續性：${CASES.length} 種摔法，超出 ${bad.length} 項`); for (const b of bad.slice(0, 12)) console.log('  ' + b);
for (const ch of [1, 2]) { const a = rest[ch].sort((x, y) => x - y), mid = a[a.length >> 1], part = deep[ch][0] / deep[ch][1] * 100; console.log(`第${ch === 1 ? '一' : '二'}章：躺下時髖部離地中位數 ${mid.toFixed(0)} 公分，陷地超過 5 公分的格 ${part.toFixed(2)}%`); if (mid > 40) bad.push('躺不平'); if (part > 1) bad.push('陷進地面'); }
// 摔完再騎，姿勢要和沒摔過的人完全一樣（正常騎乘不受影響）
const joints = r => ['hip', 'neck', 'mid', 'sd'].map(k => r.J[k]).concat(...['sh', 'el', 'wr', 'hp', 'kn', 'ak'].map(k => r.J[k]), r.head.position, r.pack.position, r.gloves[0].position, r.gloves[1].position).flatMap(v => v.toArray());
for (const ch of [1, 2]) {
  const kind = ch === 1 ? 'side' : 'fall', c = { ch, kind, side: 1, v: 6, terrain: 'flat' }, ride = () => { const s = start(c); s.phys.lean = 0; for (let i = 0; i < 30; i++) advance(s, { ...IDLE, pedal: 1 }); return joints(s.rig); };
  const rig = rigOf(ch), a = ride(); { const s = start(c); hit(s); for (let i = 0; i < 200; i++) advance(s); assert(!s.phys.crash); assert(!rig.fall); } const b = ride(), d = Math.max(...a.map((v, i) => Math.abs(v - b[i]))); console.log(`第${ch === 1 ? '一' : '二'}章：摔車前後的騎姿差 ${d.toExponential(1)} 公尺`); if (d > 1e-6) bad.push('騎姿改變');
}
// 第二章可以提早踩踏起身：物理一格就放行，人不能跟著跳
for (const side of [-1, 1]) { const s = start({ ch: 2, kind: 'fall', side, v: 6, terrain: 'flat' }); measure(s); hit(s); let j = 0, after = 0; for (let i = 0; i < 150; i++) { advance(s, { ...IDLE, pedal: i > 50 ? 1 : 0 }); j = Math.max(j, measure(s).jump); if (!s.phys.crash && s.rig.fall) after++; } console.log(`第二章提早起身（${side < 0 ? '左' : '右'}）：單格最大位移 ${j.toFixed(1)} 公分，放行後再演 ${after} 格`); if (j > 50 || !after || s.rig.fall) bad.push('提早起身不連續'); }
if (bad.length) { console.error('失敗', bad.length, bad.at(-1)); process.exit(1); } console.log('通過');
