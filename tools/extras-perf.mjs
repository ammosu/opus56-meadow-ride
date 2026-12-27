// 開工先建基準包 npx vite build --outDir out/extras/baseline，跑 node tools/extras-perf.mjs base
// 新版放 out/build，再跑 node tools/extras-perf.mjs 將兩版交錯各量三次。沿用 lib 的瀏覽器名額。
import { open } from './lib.mjs';
import { preview } from 'vite';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { fingerprint } from './extras-builds.mjs';

const reverse = process.argv.includes('--reverse');
const [tag = 'compare', rounds = tag === 'base' ? 1 : 3, frames = 420] = process.argv.slice(2).filter(a => a!=='--resume' && a!=='--reverse');
assert(/^[\w-]+$/.test(tag) && rounds >= 1 && frames >= 180);
const root = 'out/extras/perf';
mkdirSync(root, {recursive:true});
const load = () => execFileSync('nvidia-smi', ['--query-gpu=utilization.gpu,clocks.sm,memory.used','--format=csv,noheader']).toString().trim();
const file = root+'/'+tag+'.json';
const saved = process.argv.includes('--resume') ? JSON.parse(readFileSync(file,'utf8')) : [];
const log = [];
const mean = a => a.reduce((s,n)=>s+n,0)/a.length;
const pick = (a,k) => [...a].sort((a,b)=>a-b)[Math.ceil(k*a.length)-1];
const stats = (a,k) => [mean(a[k]),pick(a[k],.95)];
const metrics = ['gap','gpu','cpu'];
async function run(dir, quality, round) {
  const build=fingerprint(dir,['extras-perf']);
  const row=saved[log.length];
  if(row) {
    assert(row.dir===dir&&row.build===build&&row.quality===quality&&row.round===round&&
      metrics.every(k=>row[k].length===+frames),'續測需要同成品、順序、腳本和格數。不同時換一個名稱從頭量');
    log.push(row);
    console.log('沿用完整測量',round,dir,quality,row.build.slice(0,12));
    return;
  }
  const server = await preview({configFile:false,build:{outDir:dir},preview:{host:'127.0.0.1',port:0,strictPort:true}});
  process.env.PORT = String(server.httpServer.address().port);
  try {
    const initial = load();
    const {p,b,errs} = await open('?mode=story&manual=1&flow=1&keep=1&q='+quality,1920,1080);
    try {
      // 人按鍵出發，同樣的 60 Hz 更新，顯示幀間隔與整幀 GPU 時間分開量。
      await p.evaluate(()=>{__game.game.begin();__game.step(1);});
      await p.keyboard.press('Enter');
      await p.evaluate(()=>{__game.step(.3);});
      await p.keyboard.down('KeyW');
      const data = await p.evaluate(async n=>{
        const g=__game.game, {P}=g, gl=P.r.getContext(), ext=gl.getExtension('EXT_disjoint_timer_query_webgl2');
        const card=gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL);
        if(!ext || !/4090/.test(card))throw Error('沒有可計時的 RTX 4090 '+card);
        const gap=[],gpu=[],cpu=[],pending=[], frame=()=>new Promise(r=>requestAnimationFrame(r));
        const collect=()=>{
          if(gl.getParameter(ext.GPU_DISJOINT_EXT))throw Error('GPU 計時器重設');
          while(pending.length && gl.getQueryParameter(pending[0],gl.QUERY_RESULT_AVAILABLE)) {
            const q=pending.shift();gpu.push(gl.getQueryParameter(q,gl.QUERY_RESULT)*1e-6);gl.deleteQuery(q);
          }
        };
        const dt=1/60;
        gl.getParameter(ext.GPU_DISJOINT_EXT);
        for(let i=0;i<100;i++){await frame();g.update(dt);g.draw(dt);}
        await frame();let last=performance.now();
        for(let i=0;i<n;i++){
          const q=gl.createQuery();pending.push(q);gl.beginQuery(ext.TIME_ELAPSED_EXT,q);
          const t=performance.now();g.update(dt);g.draw(dt);cpu.push(performance.now()-t);
          gl.endQuery(ext.TIME_ELAPSED_EXT);gl.flush();collect();
          await frame();const now=performance.now();gap.push(now-last);last=now;
        }
        for(let i=0;pending.length&&i<60;i++){await frame();collect();}
        return {gap,gpu,cpu,card,width:P.W,height:P.H,quality:g.qNow,st:g.story.dl.st,t:g.story.dl.t,
          path:[g.phys.x,g.phys.z,g.jn.i,g.jn.falls],calls:P.r.info.render.calls};
      },+frames);
      assert.deepEqual(errs,[]);
      assert.equal(data.st,'ride');assert.equal(data.quality,quality);
      assert.equal(data.width,quality==='high'?1920:1344);assert.equal(data.height,quality==='high'?1080:756);
      assert(data.calls>0 && data.path[2]>0);
      for(const k of metrics)assert(data[k].length===+frames && data[k].every(x=>x>0));
      assert.equal(fingerprint(dir,['extras-perf']),build,'測量時成品有變動');
      const r={round,dir,quality,build,initial,end:load(),...data};
      log.push(r);
      writeFileSync(file,JSON.stringify(log));
      console.log([round,dir,quality,initial,'→',r.end,...metrics.map(k=>k+' '+stats(r,k).map(x=>x.toFixed(3)).join('/')),
        '路線 '+data.path.join('/'),'console '+errs.length].join('  '));
    } finally {await b.close();}
  } finally {await server.close();}
}
const base='out/extras/baseline',next='out/build';
const order=tag==='base'?[base]:reverse?[next,base]:[base,next];
assert(saved.length<=rounds*(tag==='base'?2:4),'續測的次數少於現有樣本');
console.log('1920×1080　每次 '+frames+' 格，顯示間隔 / GPU 整格 / JS 提交皆為平均與 P95（ms）');
for(const quality of ['high','low']){
  const start=log.length;
  for(let i=1;i<=rounds;i++)for(const dir of order)await run(dir,quality,i);
  const group=log.slice(start);
  for(const r of group)assert.deepEqual(r.path,group[0].path);
  if(tag==='base')continue;
  for(const k of metrics){
    const med=dir=>[0,1].map(i=>pick(group.filter(r=>r.dir===dir).map(r=>stats(r,k)[i]),.5));
    const a=med(base),b=med(next);
    console.log(quality,k,'各次中位數',a.map(x=>x.toFixed(3)),'→',b.map(x=>x.toFixed(3)),
      b.map((x,i)=>(100*(x/a[i]-1)).toFixed(2)+'%'));
  }
}
