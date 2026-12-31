import assert from 'node:assert/strict';
import { open } from './lib.mjs';

const { p, b, errs } = await open('?manual=1&mode=story&lang=en&q=low', 640, 360,
  {args:['--autoplay-policy=no-user-gesture-required']});
try {
  for (const lang of ['en','zh']) {
    if (lang==='zh') {
      await p.locator('.language').click();
      await p.waitForURL(/lang=zh/);
      await p.waitForFunction(()=>window.__game?.ready,null,{timeout:120000});
    }
    const result = await p.evaluate(async () => {
      const g=__game.game, sound=g.sound, city=g.jn.city;
      sound.start();
      sound.music=false; g.story.dl.st='ride';
      const step = async t => {
        city.meet=t;
        sound.update(.05, g.phys, {city, gust:0, night:0, cold:0, finale:0});
        g.story.talk(0);
        await Promise.resolve();
      };
      await step(0);
      const d=sound.dialogue;
      const lengths=(await sound.cityVoices).map(b=>b.duration);
      await step(2.42);
      const first=d.source;
      await step(2.8);
      const once=!!first && first===d.source;
      await step(5.61);
      const reply=d.source;
      const rider=!!reply && reply!==first && d.current==='meet-1';
      await step(8.91);
      const second=!!d.source && d.source!==reply && d.source.buffer!==first.buffer && d.current==='cliff';
      await step(12.55);
      if (!d.source || d.current!=='window') throw Error("Missing invitation");
      await step(0);
      const files=performance.getEntriesByType('resource').map(r=>r.name)
        .filter(n=>n.includes('/dialogue/')).map(n=>n.split('/').pop()).sort();
      return {files, lengths, once, rider, second, stopped:!d.source};
    });
    console.log(lang,result);
    assert.deepEqual(result.files,['cliff','letter','meet-1','window'].map(id=>id+'-'+lang+'.mp3'));
    assert(result.once && result.rider && result.second && result.stopped);
    assert(result.lengths.every((n,i)=>n>1 && n<=[3.2,3.3,3.6,4.6][i]));
  }
  assert.deepEqual(errs,[]);
} finally {await b.close()}
