// 負丘離車視線。碰撞面沒有涵蓋整片外皮，另從實際畫面量橘色上衣。
import assert from 'node:assert/strict';
import { open } from './lib.mjs';

const quality = process.argv[2] || 'mid';
assert(['low', 'mid', 'high'].includes(quality));
const {b, p, errs} = await open(
  'chapter2.html?manual=1&autoplay=1&flow=1&mode=roam&q=' + quality, 960, 540,
  {init:'localStorage.setItem("ride.book",JSON.stringify({v:1,completed:true}))'}
);

async function frame(label) {
  const state = await p.evaluate(() => {
    const g = __game.game, q = g.quest;
    for (let i = 0; i < 4; i++) g.draw(0);
    return {state:g.state, mode:q.man.mode, active:q.cols.filter(({s}) => s.uFalling.value).map(({c}) => c.kind)};
  });
  const png = await p.screenshot();
  const orange = await p.evaluate(async data => {
    const img = new Image();
    img.src = 'data:image/png;base64,' + data;
    await img.decode();
    // 固定路徑 263.50 秒，頭盔下方的上衣，排除天空及金色的環。
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 443, 306, 70, 55, 0, 0, 70, 55);
    const px = ctx.getImageData(0, 0, 70, 55).data;
    let count = 0;
    for (let i = 0; i < px.length; i += 4) {
      if (px[i] > px[i+1]+16 && px[i] > px[i+2]+10) count++;
    }
    return count;
  }, png.toString('base64'));
  console.log(quality, label, state, orange);
  return {...state, orange};
}

try {
  assert.equal(await p.evaluate(() => __game.game.qSel), quality);
  const end = 263.5 * 60;
  let climb = 0;
  for (let from = 0; from < end; from += 600) {
    const result = await p.evaluate(({from, end}) => {
      const g = __game.game, q = g.quest, m = q.man, cam = g.camera;
      const focus = cam.position.clone(), point = focus.clone();
      let n = 0;
      for (let i = from; i < Math.min(from + 600, end); i++) {
        g.update(1/60);
        if (i >= end - 30) g.draw(1/60);
        if (!q.off || m.mode !== 'climb' || q.phase !== 'fight') continue;
        const col = q.near(m.p);
        if (!col) throw Error('攀附中失去巨像');
        m.mid(focus).add(m.off);
        point.copy(focus).project(cam);
        if (Math.max(Math.abs(point.x), Math.abs(point.y)) > 1) throw Error('人物出框 ' + i);
        const distance = focus.distanceTo(cam.position);
        for (let d = .5; d < distance; d += .15) {
          point.lerpVectors(focus, cam.position, d / distance);
          if (col.dist(point.x, point.y, point.z) < -.1) throw Error('攀附遮擋 ' + i);
        }
        n++;
      }
      return n;
    }, {from, end});
    climb += result;
  }
  console.log('攀附檢查格數', climb);
  assert(climb > 4000);
  for (const label of ['下墜', '相片', '返回']) {
    if (label !== '下墜') await p.evaluate(() => __game.game.togglePhoto());
    const row = await frame(label);
    assert.equal(row.mode, 'air');
    assert.equal(row.state, label === '相片' ? 'photo' : 'ride');
    assert.deepEqual(row.active, label === '相片' ? [] : ['hill']);
    if (label !== '相片') assert(row.orange > 300, '草緣遮住上衣');
  }
  await p.evaluate(() => { for (let i = 0; i < 165; i++) __game.game.update(1/60); });
  const land = await frame('落地');
  assert.equal(land.mode, 'foot');
  assert.deepEqual(land.active, []);
  assert.deepEqual(errs, []);
} finally {
  await b.close();
}
