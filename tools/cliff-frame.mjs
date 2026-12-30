// 從南崖前的島上舊檔接續，在同一格換畫幅檢查回望運鏡。
import assert from 'node:assert/strict';
import { open } from './lib.mjs';

const { b, p, errs } = await open('?mode=journey&manual=1&q=low', 390, 844);
try {
  const checks = await p.evaluate(() => {
    const g = __game.game, j = g.jn, W = g.W3, c = g.camera, r = g.rig;
    g.begin();
    const [x,z] = W.isle[192], [a,d] = W.isle[193];
    if (!j.resume({st:'isle', visited:true, i:j.T.length-3, q:[x,z,Math.atan2(a-x,z-d)], t:600, s:W.len})) throw Error('島上讀檔失敗');
    g.cam.snap();
    g.blend = null;
    g.auto = true;
    for (let i = 0; i < 3600 && !g.look; i++) g.update(1/60);
    if (!g.look) throw Error('沒有抵達南崖');
    const sizes = [390/844,320/480,768/1024,1,1024/768,16/9].map(aspect => ({aspect, frames:0, horizontal:0, vertical:0}));
    const point = c.position.clone();
    for (let i = 0; i < 870; i++) {
      g.update(1/60);
      if (!g.look) throw Error('回望過早結束');
      for (const s of sizes) {
        c.aspect = s.aspect;
        g.updLook(0);
        const measure = () => {
          point.project(c);
          s.horizontal = Math.max(s.horizontal, Math.abs(point.x));
          s.vertical = Math.max(s.vertical, Math.abs(point.y));
        };
        for (const part of [r.head,r.pack]) {
          point.setFromMatrixPosition(part.matrixWorld);
          measure();
        }
        for (const wheel of [r.wF,r.wR]) for (let k = 0; k < 16; k++) {
          const angle = k*Math.PI/8;
          point.set(0,.37*Math.cos(angle),.37*Math.sin(angle)).applyMatrix4(wheel.matrixWorld);
          measure();
        }
        s.frames++;
      }
    }
    return sizes;
  });
  console.log(checks);
  assert.deepEqual(errs, []);
  for (const s of checks) {
    assert(s.horizontal <= 1 && s.vertical <= 1, JSON.stringify(s));
  }
} finally {
  await b.close();
}
