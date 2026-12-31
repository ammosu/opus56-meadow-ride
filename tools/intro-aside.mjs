// 開場岔出去的兩個鏡頭：主體入鏡、不被擋、不鑽地；略過、減少動態、分頁隱藏、重開和舊鏡位都要乾淨。
import assert from 'node:assert/strict';
import { open } from './lib.mjs';
import { ASIDE_AT, ASIDE_BACK, ASIDE_END, LIFT, VALLEY } from '../src/game/words.js';
const run = (p, s) => p.evaluate(s => { const g = __game.game; for (let i = 0; i < Math.round(s * 60); i++) g.update(1 / 60); }, s);
const see = p => p.evaluate(() => {
  const g = __game.game, c = g.camera, S = g.story, V = c.position.constructor, D = g.data, w = g.watcher, h = w.model;
  const at = v => { const q = v.clone().project(c); return [q.x, q.y, q.z]; }, from = c.position;
  const T = S.world.table.localToWorld(new V(0, .6, 0)), H = new V(h?.x, D.lake.level + 18, h?.z);
  const clear = v => { for (let i = 1; i < 60; i++) { const k = i / 60; if (D.height(from.x + (v.x - from.x) * k, from.z + (v.z - from.z) * k) > from.y + (v.y - from.y) * k) return false; } return true; };
  const step = h ? [h.x, h.z, h.yaw, h.phase, h.t] : null;
  return { t: S.aside?.t, sc: S.sc?.t, state: g.state, fade: g.fade, words: g.ui.lastWords, watcher: w.group.visible, own: !!w.hill, step,
    pos: from.toArray(), over: from.y - D.height(from.x, from.z), fov: c.fov, hill: at(H), hillClear: clear(H), table: at(T), tableClear: clear(T), waves: w.uniforms.uSteps.value.map(a => a.z) };
});
const inside = (q, k = .8) => Math.abs(q[0]) < k && Math.abs(q[1]) < k && q[2] > 0 && q[2] < 1;
const load = (reduce, w, h) => open('?mode=story&manual=1&keep=1&q=low', w, h, { page: { reducedMotion: reduce ? 'reduce' : 'no-preference', hasTouch: w < 500 } });
const play = async ({ b, p, errs }, reduce, w, h) => {
  const tag = `${w}×${h}${reduce ? ' 減少動態' : ''}`;
  try {
    await p.evaluate(() => { __game.game.begin(); });
    await run(p, ASIDE_AT - .1); let a = await see(p); assert(a.t < 0 && !a.watcher);
    const before = a.pos;
    await run(p, .15); a = await see(p); assert(a.t >= 0 && a.words === '自從那些天上人來了以後，');
    // 一般模式從原機位連續升起；減少動態直接切過去，之後不移動。
    const jump = Math.hypot(...a.pos.map((v, i) => v - before[i])); assert(reduce ? jump > 500 : jump < 1, tag + ' 起點 ' + jump);
    await run(p, LIFT + .8); a = await see(p);
    assert(a.watcher && inside(a.hill) && a.hillClear && a.over > 1 && a.fade > .99 && a.words === '那些巨像就一直待在下面嗎？', tag + JSON.stringify(a));
    const lake = a.pos; await run(p, 1.5); const a2 = await see(p);
    assert(reduce ? Math.hypot(...a2.pos.map((v, i) => v - lake[i])) < 1.6 * 1.7 : a2.pos[0] !== lake[0]);
    await run(p, VALLEY - a2.t + 3.6); a = await see(p);
    assert(!a.watcher && inside(a.table) && a.tableClear && a.over > 1 && a.words === '他們幹嘛不自己來買，', tag + JSON.stringify(a));
    assert.deepEqual(await p.evaluate(() => localStorage.getItem('ride.story')), null, '開場途中不能存檔');
    await run(p, ASIDE_END - a.t + .5); a = await see(p);
    assert(a.t < 0 && a.sc > ASIDE_BACK && a.sc < ASIDE_BACK + .7 && a.fade > .99 && a.words === '還要我們騎沒裝引擎的車送那麼遠？', tag + JSON.stringify(a));
    await run(p, 26 - a.sc + .1); a = await see(p);
    assert(a.state === 'ride' && a.fade === 1 && !a.watcher && !a.own && a.waves.every(z => z >= 10));
    // 第三趟的巨像照舊從湖心起步。
    assert.deepEqual(a.step.slice(0, 4), [-1290, -850, 1.9, 0]);
    // 在每一個鏡頭裡略過，都直接回到訂單。
    for (const at of [ASIDE_AT + 1, ASIDE_AT + LIFT + .1, ASIDE_AT + 5, ASIDE_AT + VALLEY + .05, ASIDE_AT + 12, ASIDE_AT + ASIDE_END + .1]) {
      await p.evaluate(() => { const g = __game.game; localStorage.removeItem('ride.story'); g.state = 'ride'; g.story.enter(null); g.story.open(); });
      await run(p, at); assert.equal((await see(p)).state, 'scene');
      if (w < 500) await p.touchscreen.tap(w / 2, h / 2); else await p.keyboard.press('Space');
      await run(p, .05); a = await see(p);
      assert(a.state === 'ride' && a.fade === 1 && !a.watcher && a.t < 0 && a.step[0] === -1290, tag + ' 略過 ' + at + JSON.stringify(a));
    }
    // 看到一半離開主線，巨像和轉暗都不能留下。
    await p.evaluate(() => { const g = __game.game; g.story.dl.fresh(); g.story.open(); }); await run(p, ASIDE_AT + LIFT);
    await p.evaluate(() => __game.game.story.leave()); a = await see(p); assert(a.fade === 1 && !a.watcher && a.t < 0);
    // 既有鏡位直接跳到後段時刻，不能被岔出去的鏡頭攔走。
    for (const v of ['cRider', 'cShoulderPortrait', 'cRoof', 'cLook']) { await p.evaluate(v => __game.view(v), v); a = await see(p); assert(a.t < 0 && a.state === 'scene' && Math.abs(a.over) < 8, v); }
    await p.evaluate(() => __game.view('cOrder')); assert.equal((await see(p)).state, 'ride');
    assert.deepEqual(errs, []); console.log(tag, '通過');
  } finally { await b.close(); }
};
// 先後載入再同時測。一起載入會太慢，觸發字型預載的警告。
const a = await load(false, 1280, 720), b = await load(true, 390, 844);
const done = await Promise.allSettled([play(a, false, 1280, 720), play(b, true, 390, 844)]);
for (const r of done) if (r.status === 'rejected') { console.error(r.reason); process.exitCode = 1; }
