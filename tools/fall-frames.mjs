// 摔車多角度逐格圖：node tools/fall-frames.mjs <標籤> [組,組]　→ out/fall/<標籤>_<組>.jpg
// 組：side-1 side1 over-1 over1 slam-1 slam1（第一章）、isle-1 isle1（第二章）。每欄一個時刻，三列依序為側面、斜前、俯視。
// 用遊戲本身的物理、材質與地形；為了看清楚手腳，把草和植物藏起來。
import { mkdirSync, writeFileSync } from 'node:fs'; import { open } from './lib.mjs';
const [tag = 'now', list = 'side-1,side1,over-1,over1,slam-1,slam1,isle-1,isle1'] = process.argv.slice(2), W = 480, H = 400; mkdirSync('out/fall', { recursive: true });
const CAMS = [[2.6, 1.0, .25], [-1.0, 1.15, -2.5], [.25, 3.1, .7]], TT = { 1: [.05, .2, .4, .65, 1.0, 1.32, 1.58, 1.8, 2.05, 2.3, 2.55, 2.75], 2: [.05, .15, .3, .5, .75, 1.0, 1.25, 1.45, 1.6, 1.75, 1.9, 2.05] };
let bad = 0;
for (const ch of [1, 2]) {
  const sets = list.split(',').filter(k => k.startsWith('isle') === (ch === 2)); if (!sets.length) continue;
  const go = async (n = 3) => { try { return await open((ch === 2 ? 'chapter2.html' : '') + '?manual=1&mode=roam&q=mid', W, H, ch === 2 ? { init: 'localStorage.setItem("ride.book",JSON.stringify({v:1,completed:true}))' } : {}); } catch (e) { /* 同時開兩個瀏覽器時，字型預載警告會被當成載入錯誤 */ if (n < 2 || !/preload/.test(e.message)) throw e; return go(n - 1); } }, { b, p, errs } = await go();
  try { for (const set of sets) {
    const [, kind, side] = set.match(/^([a-z]+)(-?1)$/), shots = CAMS.map(() => []);
    await p.evaluate(([kind, side]) => {
      __game.view('pedal'); const g = __game.game, q = g.phys, v = { side: 8, over: 8, slam: 9, isle: 7 }[kind]; g.auto = false; g.ui.root.style.display = 'none'; for (const G of [g.grass.group, g.props.group]) Object.defineProperty(G, 'visible', { configurable: true, get: () => false, set() { } }); /* 每次 draw 會重設，直接鎖住 */
      g.simInput = { pedal: 0, brake: 0, rear: 0, steer: 0, sprint: false, hop: false, pitch: 0 }; q.reset(-1200, 560, 0, v); q.lean = kind === 'over' ? 0 : .3 * side; for (let i = 0; i < 30; i++) g.rig.update(q, .05);
      const b = { x: q.vx, y: 0, z: q.vz }; if (kind === 'over') { q.vx *= -.15; q.vz *= -.15; } kind === 'isle' ? q.fall(v) : q.fall(8, '測試', kind, side, b); }, [kind, +side]);
    let at = 0; for (const T of TT[ch]) {
      const n = Math.round((T - at) * 60); at += n / 60;
      for (let i = 0; i < CAMS.length; i++) {
        await p.evaluate(([n, r]) => {
          const g = __game.game; for (let i = 0; i < n; i++) g.update(1 / 60); const P = g.phys, J = g.rig.J, m = g.rig.root.matrixWorld, o = J.hip.clone().lerp(J.neck, .4).applyMatrix4(m), c = g.camera; g.rig.setFirst(false);
          const a = P.yaw; c.position.set(o.x + r[0] * Math.cos(a) - r[2] * Math.sin(a), Math.max(o.y - .5 + r[1], g.data.height(o.x, o.z) + .5), o.z + r[0] * Math.sin(a) + r[2] * Math.cos(a)); c.lookAt(o.x, o.y - .05, o.z); c.fov = 46; c.updateProjectionMatrix(); c.updateMatrixWorld(); for (let k = 0; k < 4; k++) g.draw(1 / 60);
        }, [i ? 0 : n, CAMS[i]]);
        shots[i].push((await p.screenshot({ type: 'jpeg', quality: 88 })).toString('base64'));
      } }
    // 拼圖在瀏覽器內做，不依賴 Python
    const url = await p.evaluate(async ([S, T, w, h, name]) => {
      const half = T.length / 2, c = document.createElement('canvas'); c.width = w * half; c.height = (h + 0) * S.length * 2; const x = c.getContext('2d');
      for (let r = 0; r < S.length; r++) for (let i = 0; i < T.length; i++) { const im = new Image(); im.src = 'data:image/jpeg;base64,' + S[r][i]; await im.decode(); const X = i % half * w, Y = ((i < half ? 0 : S.length) + r) * h; x.drawImage(im, X, Y, w, h); x.fillStyle = '#000a'; x.fillRect(X, Y, 150, 20); x.fillStyle = '#fff'; x.font = '14px sans-serif'; x.fillText(`${name} T=${T[i]}`, X + 5, Y + 15); }
      return c.toDataURL('image/jpeg', .85); }, [shots, TT[ch], 320, 267, set]);
    const f = `out/fall/${tag}_${set}.jpg`; writeFileSync(f, Buffer.from(url.split(',')[1], 'base64')); console.log(f);
  } bad += errs.length; } finally { await b.close(); }
}
console.log('console 錯誤', bad); process.exit(bad ? 1 : 0);
