// 使用即時 AudioContext，無頭瀏覽器本身靜音。兩章都要在選單及繪圖中斷時停止音訊。
import assert from 'node:assert/strict';
import { open } from './lib.mjs';

for (const chapter of ['', 'chapter2.html']) {
  const { b, p, errs } = await open(chapter + '?mode=roam&q=low', 844, 390, {
    init: 'localStorage.setItem("ride.book",JSON.stringify({v:1,completed:true}))'
  });
  try {
    const clock = () => p.evaluate(() => {
      const { ctx, score } = __game.game.sound;
      return [ctx.state, ctx.currentTime, score?.cur?.a.paused];
    });
    const cycle = async () => {
      await p.evaluate(() => {
        // 只在這個隔離的頁面模擬切換分頁。
        for (const value of [true, false]) {
          Object.defineProperty(document, 'hidden', { configurable: true, value });
          document.dispatchEvent(new Event('visibilitychange'));
        }
        delete document.hidden;
      });
      await p.keyboard.press('ArrowRight');
      await p.waitForTimeout(300);
    };
    await p.keyboard.press('Space');
    await p.waitForFunction(() => __game.game.state === 'ride' && __game.game.sound.ctx?.state === 'running');
    await p.keyboard.press('Escape');
    await p.waitForFunction(() => __game.game.ui.menuOn && __game.game.sound.ctx.state === 'suspended');
    const paused = await clock();
    await cycle();
    assert.deepEqual(await clock(), paused);
    await p.locator('.menu .row').filter({ hasText: '聲音' }).getByText('關', { exact: true }).first().click();
    assert.equal(await p.evaluate(() => __game.game.sound.on), false);
    await p.keyboard.press('Escape');
    await p.waitForFunction(() => !__game.game.ui.menuOn && __game.game.sound.ctx.state === 'running');
    assert.equal(await p.evaluate(() => __game.game.sound.master.gain.value), 0);
    await p.keyboard.press('m');
    await p.waitForFunction(() => __game.game.sound.master.gain.value > .1);
    await p.keyboard.press('p');
    await p.waitForFunction(() => __game.game.state === 'photo');
    await p.evaluate(() => document.getElementById('view').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
    await p.waitForFunction(() => __game.game.lost && __game.game.sound.ctx.state === 'suspended');
    const lost = await clock();
    await cycle();
    assert.deepEqual(await clock(), lost);
    assert.deepEqual(errs, []);
    console.log(chapter || 'index.html', '暫停、切分頁、靜音續騎、繪圖中斷均通過');
  } finally {
    await b.close();
  }
}
