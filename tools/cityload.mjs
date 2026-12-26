// 各次開新的瀏覽器，等第一張畫面確實完成後再計時。用同一個 http 埠交錯測改版前後。
import { open } from './lib.mjs';
const trials = Math.max(1, +process.argv[2] || 3), samples = [];
const saved = process.argv[3] === 'resume';
const options = saved ? { init:()=>localStorage.setItem('ride.story',JSON.stringify({
  v:1,n:4,opened:true,st:'ride',h:18.15,t:577,lush:.61,log:[{q:1},{q:.8},{q:.96,more:1},{q:1}],
  j:{st:'city',s:1741,i:680,t:577,down:329,city:{s:548.2}}
})) } : {};
for (let n = 0; n < trials; n++) {
  const { b, p, errs } = await open('?mode=story&manual=1&q=high'+(saved?'&keep=1':''), 2560, 1440, options);
  try {
    const info = await p.evaluate(() => {
      const gl = __game.game.P.r.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info');
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
      const res = [...performance.getEntriesByType('resource'), ...performance.getEntriesByType('navigation')];
      return { city:__game.game.city?.chunks.length||0, ms: Math.round(performance.now()), bytes: res.reduce((s, r) => s + r.transferSize, 0), resources: res.length, gpu: ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) };
    });
    console.log(JSON.stringify(info)); samples.push(info.ms);
    if ((saved && !info.city) || errs.length || !info.bytes || /swiftshader/i.test(info.gpu)) process.exitCode = 1;
  } finally { await b.close(); }
}
console.log('中位數', samples.sort((a,b) => a-b)[Math.floor(trials / 2)], 'ms');
