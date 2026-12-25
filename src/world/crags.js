// 岩坡的地層階梯：陡坡不是一片平的斜面，而是一階一階的平台與立面。平台長草，立面露岩。
// 高度函式的一部分：物理（terrain-data.js 的 height）與著色器（glsl.js 的 cragE）用同一條式子，遮罩也是同一張。
import { gnoise, smooth } from '../core/noise.js';
export const DIP = { x: .09, z: -.05 }, BAND = 2.9, AMP = .86, WID = .37; // 地層的傾斜（每公尺升降）、一階多高、平台有多平
// 每一階露出多少：有的整階埋在草裡，同一階沿著山走也會斷斷續續。遠看才不會像梯田
const exOf = (L, g) => { const h = L * .56984; return smooth(.30, .62, (h - Math.floor(h)) * .70 + (g - .5) * 2.4 + .14); };
export const r0Of = L => { const h = L * .754877; return .34 + .28 * (h - Math.floor(h)); }; // 每一階的平台佔多少，各不相同
// 在高度 h、遮罩 m、相位 g 的地方要加多少高度
export function strata(x, z, h, m, g) { if (m < .02) return 0; const f = (h + x * DIP.x + z * DIP.z + (g - .5) * 3) / BAND, L = Math.floor(f), fr = f - L, r = r0Of(L); return (smooth(r, r + WID, fr) - fr) * AMP * BAND * m * exOf(L, g); }
// 遮罩：2 公尺一格，對齊高度圖的格點。R 強度（陡才有，草徑與捷徑旁沒有）、G 相位
export function makeStrata(H, N, S, trail, cuts) {
  const O = N * S / 2, L = [trail, ...cuts], all = L.flat(); if (!all.length) return null; let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (const p of all) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); }
  const i0 = Math.max(1, Math.floor((x0 - 220 + O) / S)), j0 = Math.max(1, Math.floor((z0 - 220 + O) / S)), w = Math.min(N - 2, Math.ceil((x1 + 220 + O) / S)) - i0, h = Math.min(N - 2, Math.ceil((z1 + 220 + O) / S)) - j0, a = new Uint8Array(w * h * 2), D = new Float32Array(w * h).fill(9);
  L.forEach((P, q) => { for (let n = 0; n < P.length - 1; n++) for (const u of [0, .5]) { const x = P[n][0] + (P[n + 1][0] - P[n][0]) * u, z = P[n][1] + (P[n + 1][1] - P[n][1]) * u, ci = Math.round((x + O) / S - .5) - i0, cj = Math.round((z + O) / S - .5) - j0; for (let j = Math.max(0, cj - 5); j <= Math.min(h - 1, cj + 5); j++) for (let i = Math.max(0, ci - 5); i <= Math.min(w - 1, ci + 5); i++) { const d = Math.hypot((i + i0 + .5) * S - O - x, (j + j0 + .5) * S - O - z) + (q ? .8 : 0); if (d < D[j * w + i]) D[j * w + i] = d; } } });
  /* 山頂出發點四周淡掉：開場是從上往下看，一階一階會變成斑馬紋 */
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = (j + j0) * N + i + i0, sx = (H[k + 1] - H[k - 1]) / (2 * S), sz = (H[k + N] - H[k - N]) / (2 * S), s = 1 - 1 / Math.hypot(sx, 1, sz); if (s < .12) { a[(j * w + i) * 2 + 1] = 128; continue; } const x = (i + i0 + .5) * S - O, z = (j + j0 + .5) * S - O; a[(j * w + i) * 2] = 255 * smooth(.20, .31, s + .10 * gnoise(x / 19, z / 19, 61) + .05 * gnoise(x / 7, z / 7, 62)) * smooth(3.2, 6.8, D[j * w + i]) * (.12 + .88 * smooth(45, 100, Math.hypot(x - trail[0][0], z - trail[0][1]))); a[(j * w + i) * 2 + 1] = 255 * Math.min(1, Math.max(0, .5 + .5 * (.62 * gnoise(x / 34, z / 34, 63) + .62 * gnoise(x / 13, z / 13, 64)))); }
  return { i0, j0, w, h, S, O, a };
}
