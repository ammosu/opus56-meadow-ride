// 僅在隔離的瀏覽器分頁中攔截一個地形請求，重試仍讀取本機建置版。
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const base = 'http://127.0.0.1:' + (process.env.PORT || 5237) + '/';
const browser = await chromium.launch({ executablePath: process.env.CHROME, args: ['--mute-audio'] });
try {
  for (const chapter of ['', 'chapter2.html']) {
    const page = await browser.newPage({ hasTouch: true, viewport: { width: 320, height: 480 } });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(() => {
      if (!sessionStorage.started) {
        localStorage['ride.book'] = JSON.stringify({ v: 1, completed: true });
        sessionStorage.started = '1';
      }
    });
    for (const status of [404, 200]) {
      const file = status === 404 ? 'height.bin' : 'shore.bin';
      const path = base + (chapter ? 'island/' : 'world/') + file;
      await page.route(path, r => r.fulfill({ status, body: 'incomplete' }), { times: 1 });
      await page.goto(base + chapter + '?manual=1&q=low');
      await page.waitForFunction(() => document.querySelector('#boot.bad') || window.__game?.ready);
      assert.match(await page.locator('#boot p').innerText(), /資料載入失敗/);
      const retry = page.locator('#boot button');
      assert(await retry.evaluate(b => b === document.activeElement && b.offsetHeight >= 44));
      if (status === 404) await page.keyboard.press('Enter');
      else await retry.tap();
      await page.waitForFunction(() => window.__game?.ready, null, { timeout: 90000 });
      assert(await page.evaluate(() => JSON.parse(localStorage['ride.book']).completed));
      assert.deepEqual(errors, []);
      console.log(chapter || 'index.html', file, status, '攔截後重試成功');
    }
    await page.close();
  }
} finally {
  await browser.close();
}
