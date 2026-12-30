// 兩章都在起騎運鏡尚未結束時按 P，取景不能讓運鏡繼續計時或改變構圖。
import assert from 'node:assert/strict';
import { open } from './lib.mjs';

for (const chapter of ['', 'chapter2.html']) {
  const { b, p, errs } = await open(chapter + '?manual=1&mode=roam&q=mid', 844, 390, {
    init: 'localStorage.setItem("ride.book",JSON.stringify({v:1,completed:true}))'
  });
  try {
    await p.evaluate(() => {
      const g = __game.game;
      g.begin();
      g.input.k.add('KeyW');
      for (let i = 0; i < 46; i++) g.update(1 / 60);
      g.input.k.clear();
      g.camera.rotateZ(.16); // 模擬傾身的那一格
    });
    const sample = frames => p.evaluate(frames => {
      const g = __game.game, c = g.camera;
      for (let i = 0; i < frames; i++) g.update(1 / 60);
      return { state: g.state, blend: g.blend?.t, time: g.time, pose: [...c.position.toArray(), ...c.quaternion.toArray(), c.fov] };
    }, frames);
    const ride = await sample(0);
    assert(ride.blend > 0 && ride.blend < 1);
    await p.keyboard.press('p');
    for (const n of [1, 130]) {
      const photo = await sample(n);
      assert.equal(photo.state, 'photo');
      assert.equal(photo.blend, ride.blend);
      assert.equal(photo.time, ride.time);
      assert(photo.pose.every((v, i) => Math.abs(v - ride.pose[i]) < 1e-6));
    }
    await p.evaluate(() => { __game.game.input.mx = 120; });
    const turn = await sample(1);
    assert(Math.abs(turn.pose[4] - ride.pose[4]) > .01);
    await p.keyboard.press('p');
    const back = await sample(1);
    assert.equal(back.state, 'ride');
    assert(back.blend > ride.blend && back.blend < ride.blend + .02);
    assert(Math.abs(back.pose[7] - ride.pose[7]) < .5);
    await sample(100);
    await p.evaluate(() => __game.game.setCam('first'));
    await sample(10);
    const model = () => p.evaluate(() => {
      const { head, pack, body } = __game.game.rig;
      return [head.visible, pack.visible, body.core.visible, body.fp.visible];
    });
    const eyes = await model();
    assert.equal(eyes[0], false);
    await p.keyboard.press('p');
    await sample(1);
    assert.deepEqual(await model(), eyes);
    for (const key of ['s', 'w']) {
      await p.keyboard.down(key);
      await sample(45);
      await p.keyboard.up(key);
      assert.deepEqual(await model(), key === 's' ? [true, true, true, false] : eyes);
    }
    await p.keyboard.press('p');
    await sample(1);
    assert.deepEqual(await model(), eyes);
    const clock = () => p.evaluate(() => {
      const { state, c, t, rec } = __game.game.trial;
      return { state, c, t, samples: rec.length };
    });
    await p.evaluate(() => __game.game.setMode('t1'));
    for (const stage of ['count', 'run']) {
      await sample(stage === 'count' ? 50 : 230);
      const before = await clock();
      assert.equal(before.state, stage);
      await p.keyboard.press('p');
      assert.equal((await sample(300)).state, 'photo');
      assert.deepEqual(await clock(), before);
      await p.keyboard.press('p');
      assert.equal((await sample(1)).state, 'ride');
      const after = await clock();
      if (stage === 'count') assert(Math.abs(before.c - after.c - 1 / 60) < 1e-6);
      else assert(Math.abs(after.t - before.t - 1 / 60) < 1e-6);
    }
    assert.deepEqual(errs, []);
    console.log(chapter ? '第二章' : '第一章', '保留運鏡進度、構圖與視角，取景可自由轉動');
  } finally {
    await b.close();
  }
}
