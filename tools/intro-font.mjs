// 不需要 fontTools：直接讀 woff2 的 cmap，看第一章對白用到的字有沒有在介面字型裡。
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { brotliDecompressSync } from 'node:zlib';
import { fullOpening, leaving, meeting } from '../src/game/words.js';

export function codepoints(path) {
  const f = readFileSync(path);
  assert.equal(f.toString('latin1', 0, 4), 'wOF2');
  let p = 48, at = 0, cmap;
  const base128 = () => { let v = 0; for (let i = 0; i < 5; i++) { const b = f[p++]; v = v * 128 + (b & 127); if (!(b & 128)) return v; } throw Error('長度欄位錯誤'); };
  for (let i = 0; i < f.readUInt16BE(12); i++) {
    const flag = f[p++], n = flag & 63, version = flag >> 6;
    let tag = n === 0 ? 'cmap' : n === 10 ? 'glyf' : n === 11 ? 'loca' : '';
    if (n === 63) { tag = f.toString('latin1', p, p + 4); p += 4; }
    let size = base128();
    // glyf、loca 預設有轉換（版本 3 才是原樣），其他表相反。
    if (tag === 'glyf' || tag === 'loca' ? version !== 3 : version !== 0) size = base128();
    if (tag === 'cmap') cmap = [at, size];
    at += size;
  }
  const data = brotliDecompressSync(f.subarray(p, p + f.readUInt32BE(20)));
  assert.equal(data.length, at);
  const t = data.subarray(cmap[0], cmap[0] + cmap[1]), found = new Set();
  for (let i = 0; i < t.readUInt16BE(2); i++) {
    const o = t.readUInt32BE(8 + i * 8), format = t.readUInt16BE(o);
    if (format === 12) for (let k = 0; k < t.readUInt32BE(o + 12); k++) {
      const q = o + 16 + k * 12;
      for (let c = t.readUInt32BE(q); c <= t.readUInt32BE(q + 4); c++) found.add(c);
    }
    if (format === 4) {
      const n = t.readUInt16BE(o + 6) / 2;
      for (let k = 0; k < n; k++) {
        const end = t.readUInt16BE(o + 14 + k * 2), start = t.readUInt16BE(o + 16 + n * 2 + k * 2);
        const delta = t.readUInt16BE(o + 16 + n * 4 + k * 2), r = o + 16 + n * 6 + k * 2, range = t.readUInt16BE(r);
        for (let c = start; c <= end && c < 65535; c++) {
          let g = range ? t.readUInt16BE(r + range + (c - start) * 2) : c;
          if (g || !range) g = (g + delta) & 65535;
          if (g) found.add(c);
        }
      }
    }
  }
  return found;
}
const has = codepoints('public/fonts/ride-ui.woff2');
assert(has.has('0'.codePointAt(0)) && !has.has('龘'.codePointAt(0)));
const missing = a => [...new Set(a.flat().filter(v => typeof v === 'string').join(''))].filter(c => !has.has(c.codePointAt(0)));
console.log('字型共', has.size, '字，開場缺', missing(fullOpening), '其他對白缺', missing([...leaving.flat(), ...meeting]));
// 隨附字型本來就比劇本舊，缺的字由系統字型遞補。用 tools/fonts.mjs 重做字型後，加 --strict 把關。
if (process.argv.includes('--strict')) assert.deepEqual(missing([...fullOpening, ...leaving.flat(), ...meeting]), []);
