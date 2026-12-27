// PORT=5298 node tools/sfx.mjs。遊戲已開的 AudioContext 實測，再離線播放各循環一分鐘。
import assert from 'node:assert/strict';
import { mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { open } from './lib.mjs';

const dir = 'out/sfx/check';
mkdirSync(dir, { recursive: true });
const files = readdirSync('public/sfx').filter(k => k.endsWith('.mp3'));
const bytes = files.reduce((s, k) => s + statSync('public/sfx/'+k).size, 0);
assert(bytes <= 5e6);
const {b, p, errs} = await open('?mode=roam&q=low', 640, 360);
try {
  assert.equal(await p.evaluate(() => performance.getEntriesByType('resource').some(e=>e.name.includes('/sfx/'))), false);
  await p.keyboard.press('Space');
  await p.waitForFunction(() => __game.game.sound.samples);
  const live = await p.evaluate(async () => {
    const g = __game.game, a = g.sound, bank = a.samples;
    await bank.ready;
    const clips = Object.values(bank.clips);
    return { files: Object.keys(bank.clips).sort(), failed: bank.failed,
      samples: clips.reduce((n, x) => n + x.buffer.length*x.buffer.numberOfChannels,0),
      rate:a.ctx.sampleRate };
  });
  assert.deepEqual(live.failed, []);
  assert.deepEqual(live.files, files.map(k=>k.slice(0,-4)).sort());
  assert(live.samples*4 < 60e6);
  console.log('通過 開始後載入', files.length, bytes, 'bytes，解碼', live.rate, 'Hz', live.samples*4,'bytes');
  await p.evaluate(() => { __game.game.sound.on = false; });
  await p.waitForFunction(() => __game.game.sound.master.gain.value < .0006);
  await p.evaluate(() => { __game.game.sound.on = true; });
  await p.waitForFunction(() => __game.game.sound.master.gain.value > .44);
  await p.evaluate(() => __game.game.toggleMenu(true));
  const state = v => p.waitForFunction(v=>__game.game.sound.ctx.state===v,v,{timeout:5000});
  await state('suspended');
  const time = () => p.evaluate(() => __game.game.sound.ctx.currentTime);
  const frozen = await time();
  await p.evaluate(() => { const a=__game.game.sound; a.sleep(true); a.sleep(false); a.start(); });
  await p.waitForTimeout(200);
  assert.equal(await time(), frozen);
  await p.evaluate(() => __game.game.toggleMenu(false));
  await state('running');
  await p.evaluate(() => __game.game.sound.sleep(true));
  await state('suspended');
  await p.evaluate(() => __game.game.sound.sleep(false));
  await state('running');
  console.log('通過 聲音開關、暫停、切分頁與恢復');
  const check = await p.evaluate(async () => {
    const { Sound } = await import('/src/game/audio.js');
    const a = new Sound(), c = new OfflineAudioContext(2,44100*4,44100);
    a.start(c);
    const original = window.fetch, failed = ['bell','mud'];
    window.fetch = async url => {
      if (url.endsWith('/bell.mp3')) return new Response('',{status:404});
      if (url.endsWith('/mud.mp3')) return new Response('broken');
      return original(url);
    };
    try { await a.loadSamples(); } finally { window.fetch = original; }
    const bank = a.samples, calls = [];
    if (bank.failed.sort().join()!==failed.join()) throw Error('缺檔或解碼失敗時未正確回退');
    const bike = {speed:9,ground:1,surf:'grass',grass:.8,cad:65,crank:0,skid:0};
    const env = {gust:.3,night:0,cold:0,finale:0};
    const record = bank.shot.bind(bank);
    bank.shot = (...args) => { calls.push(args); return record(...args); };
    for (let i = 0; i < 48; i++) a.bird();
    for (let i = 0; i < calls.length; i++) {
      if (calls.slice(Math.max(0,i-5),i).some(row=>row[0]===calls[i][0])) throw Error('鳥叫重複');
    }
    if (new Set(calls.map(x=>x[0])).size!==8 || !calls.some(x=>x[2]<0) || !calls.some(x=>x[2]>0)) throw Error('鳥叫與方位');
    const glass = a.glass.bind(a);
    let rings = 0;
    a.glass = (...args) => { rings++; glass(...args); };
    a.event({type:'bell'},bike);
    a.music = false;
    a.update(.05,bike,env);
    const gains = () => Object.fromEntries(Object.entries(bank.layers).map(([id,l])=>[id,l.target]));
    const grass = gains();
    bike.surf='gravel'; bike.cad=0; bike.speed=18;
    a.update(.05,bike,env);
    const gravel = gains();
    bike.wetK=1;
    a.update(.05,bike,env);
    const fallback = bank.tyre;
    for (const l of Object.values(bank.layers)) if(l.rate<.85||l.rate>1.15) throw Error('超出速率限制');
    const buffer = await c.startRendering();
    const tail = buffer.getChannelData(0).slice(-44100);
    return { rings, grass, gravel, fallback, rms: Math.sqrt(tail.reduce((s,x)=>s+x*x,0)/tail.length) };
  });
  assert(check.rings && check.fallback > .99 && check.rms > .001);
  assert(check.grass.grass > 0 && check.gravel.grass === 0 && check.gravel.dirt > 0);
  assert(check.grass.chainLo > 0 && check.gravel.ratHi > 0);
  console.log('通過 44.1 kHz 離線、缺檔與解碼失敗、合成鈴與胎聲、換地面、轉速、48 次鳥叫');
  const loops = await p.evaluate(async () => {
    const a = __game.game.sound;
    __game.game.manual = true;
    const data = {};
    for(const [k,{buffer,loop}] of Object.entries(a.samples.clips)) {
      if (!loop) continue;
      const sr=buffer.sampleRate, n=buffer.numberOfChannels;
      const c=new OfflineAudioContext(n,sr*60,sr), s=c.createBufferSource();
      s.buffer=buffer; s.loop=true; s.loopStart=loop.start; s.loopEnd=loop.end;
      s.connect(c.destination); s.start(0,loop.start);
      const rendered=await c.startRendering(), period=Math.round((loop.end-loop.start)*sr);
      let peak=0, sum=0, jump=0, spectral=0, step=0;
      // 接點前後各 80ms，分六帶比較能量。與全段相鄰樣本差的 RMS 一起判讀。
      function bands(x,i) {
        const bins = [180,500,1200,2800,5600,11000], e = [];
        for(const f of bins) {
          const a=2*Math.cos(2*Math.PI*f/sr);
          let energy=0;
          for (let b=0;b<12;b++) {
            let u=0,v=0;
            for (let j=i+b*288;j<i+(b+1)*288;j++) { const w=x[j]+a*u-v; v=u; u=w; }
            energy+=u*u+v*v-a*u*v;
          }
          e.push(10*Math.log10(energy+1e-6));
        }
        return e;
      }
      for(let ch=0;ch<n;ch++){
        const x=rendered.getChannelData(ch);
        for(let j=0;j<x.length;j++){
          peak=Math.max(peak,Math.abs(x[j]));sum+=x[j]**2;
          if(j)step+=(x[j]-x[j-1])**2;
        }
        for(let j=period;j<x.length-3500;j+=period){
          jump=Math.max(jump,Math.abs(x[j]-x[j-1]));
          const before=bands(x,j-3456), after=bands(x,j);
          spectral=Math.max(spectral,Math.sqrt(before.reduce((s,b,i)=>s+(b-after[i])**2,0)/before.length));
        }
      }
      const count=n*rendered.length;
      data[k]={period:period/sr,joins:Math.floor(rendered.length/period),peak,rmsDB:10*Math.log10(sum/count),
        jumpInRms:jump/Math.sqrt(step/count),spectrumDB:spectral};
    }
    return data;
  });
  writeFileSync(dir+'/loops.json',JSON.stringify(loops,null,2));
  console.table(loops);
  assert.equal(Object.keys(loops).length,18);
  for(const [k,r] of Object.entries(loops)) {
    assert(r.peak < 1 && r.rmsDB > -21 && r.rmsDB < -18 && r.jumpInRms < 6 && r.spectrumDB < 9, k);
  }
  assert.equal(errs.length,0,errs.join('\n'));
  console.log('通過 每條循環 60 秒，音量、接點波形、頻譜與峰值，console 錯誤 0');
} finally { await b.close(); }
