// node tools/extras-pace.mjs close 5 420
// 同一個 Chromium 的兩個分頁。每 30 格交換一次版本，兩邊輪流先跑，縮短共用 GPU 的時間差。
// 只在跑該版時更新與繪製，未輪到的分頁停在 manual，也不把交接時間算入任何一邊。
import { preview } from 'vite';
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { open } from './lib.mjs';
import { controller } from './extras-input.mjs';
import { fingerprint } from './extras-builds.mjs';

const [tag='close',times='5',frames='420']=process.argv.slice(2).filter(a=>a!=='--resume');
const rounds=+times,count=+frames,cut=30;
assert(/^[\w-]+$/.test(tag)&&rounds%2===1&&rounds>=1&&count>0&&count%(2*cut)===0);
const base='out/extras/baseline',next='out/build',versions=[base,next];
const build=dir=>fingerprint(dir,['extras-pace','extras-input','hand']);
const sums=versions.map(build);
const folder='out/extras/perf',file=folder+'/'+tag+'.json';
mkdirSync(folder,{recursive:true});
const rows=process.argv.includes('--resume')?JSON.parse(readFileSync(file,'utf8')):[];
assert(rows.length%2===0&&rows.length<=rounds*4);
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
const pct=(a,k)=>a.toSorted((x,y)=>x-y)[Math.ceil(k*a.length)-1];
const metrics=['gap','gpu','cpu'];
const summary=(r,k)=>[mean(r[k]),pct(r[k],.95)];
const show=a=>a.map(n=>n.toFixed(4)).join(' / ');
const setup=async p=>{
  const c=await controller(p,'key');
  await c.start();
  await c.tick(56,true);
  await p.keyboard.press('Enter');
  await c.tick(18,true);
  await p.keyboard.down('KeyW');
};
// 每個時段等到下一次畫面更新再量。計時器查詢在換頁以前收完，不能讓上個版本的工作帶到下一段。
async function run(n){
  const g=__game.game,P=g.P,gl=P.r.getContext(),dt=1/60;
  if(!g.manual||g.auto||g.simInput||g.ui.menuOn||g.state!=='ride')throw Error('分頁已暫停或沒有在玩家騎乘');
  const ext=gl.getExtension('EXT_disjoint_timer_query_webgl2');
  const card=gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL);
  if(!ext||!/4090/.test(card))throw Error('缺少顯卡或計時器 '+card);
  const gap=[],gpu=[],cpu=[],pending=[],frame=()=>new Promise(r=>requestAnimationFrame(r));
  const collect=()=>{
    if(gl.getParameter(ext.GPU_DISJOINT_EXT))throw Error('計時器重設');
    while(pending.length&&gl.getQueryParameter(pending[0],gl.QUERY_RESULT_AVAILABLE)){
      const q=pending.shift();gpu.push(gl.getQueryParameter(q,gl.QUERY_RESULT)*1e-6);gl.deleteQuery(q);
    }
  };
  await frame();
  let last=performance.now();
  for(let i=0;i<n;i++){
    const q=gl.createQuery();pending.push(q);gl.beginQuery(ext.TIME_ELAPSED_EXT,q);
    const t=performance.now();g.update(dt);g.draw(dt);cpu.push(performance.now()-t);
    gl.endQuery(ext.TIME_ELAPSED_EXT);gl.flush();collect();
    await frame();const now=performance.now();gap.push(now-last);last=now;
  }
  for(let i=0;pending.length&&i<60;i++){await frame();collect();}
  if(g.ui.menuOn||!g.input.out.pedal||g.story.dl.st!=='ride'||pending.length)throw Error('未維持踩踏，或 GPU 計時不完整');
  return {gap,gpu,cpu,card,width:P.W,height:P.H,quality:g.qNow,calls:P.r.info.render.calls,
    path:[g.phys.x,g.phys.z,g.jn.i,g.jn.falls],time:g.story.dl.t};
}
async function pair(quality,round,ports) {
  const query='?mode=story&manual=1&flow=1&keep=1&q='+quality;
  const size={width:1920,height:1080};
  process.env.PORT=String(ports[0]);
  const {b,p,errs}=await open(query,size.width,size.height);
  try {
    const second=await b.newPage({viewport:size});
    second.on('console',m=>{if(['error','warning'].includes(m.type()))errs.push(m.text());});
    second.on('pageerror',e=>errs.push(e.message));
    await second.goto('http://127.0.0.1:'+ports[1]+'/'+query);
    await second.waitForFunction(()=>window.__game?.ready,null,{timeout:45000});
    const pages=[p,second];
    for(const page of pages)await setup(page);
    const both=versions.map((dir,i)=>({dir,round,quality,build:sums[i],gap:[],gpu:[],cpu:[],blocks:[]}));
    for(let block=-1;block<count/cut;block++){
      const order=(block+round)%2?[0,1]:[1,0];
      const n=block<0?100:cut;
      for(const version of order) {
        const r=both[version];
        const x=await pages[version].evaluate(run,n);
        for(const key of metrics){
          assert(x[key].length===n&&x[key].every(t=>t>0));
          if(block>=0)r[key].push(...x[key]);
        }
        const {gap,gpu,cpu,...status}=x;
        assert(status.quality===quality&&status.calls>0);
        assert.deepEqual([status.width,status.height],quality==='high'?[1920,1080]:[1344,756]);
        r.blocks.push(status);
      }
      assert.deepEqual(both[0].blocks.at(-1),both[1].blocks.at(-1),'同一段的輸入、路線、時間、畫質或繪製量不同');
    }
    assert.deepEqual(errs,[]);
    assert.deepEqual(versions.map(build),sums);
    for(const r of both){
      Object.assign(r,r.blocks.at(-1));
      assert(r.gap.length===count&&r.path[2]>0);
      console.log(quality,round,r.dir,metrics.map(k=>k+' '+show(summary(r,k))).join('  '),'路線',r.path.slice(2),'console',errs.length);
    }
    rows.push(...both);
    writeFileSync(file,JSON.stringify(rows));
  } finally {await b.close();}
}
const servers=[];
try{
  for(const dir of versions)servers.push(await preview({configFile:false,build:{outDir:dir},preview:{host:'127.0.0.1',port:0,strictPort:true}}));
  const ports=servers.map(s=>s.httpServer.address().port);
  let offset=0;
  for(const quality of ['high','low']){
    for(let i=1;i<=rounds;i++){
      if(offset<rows.length){
        for(let v=0;v<2;v++){
          const x=rows[offset+v];
          assert(x.dir===versions[v]&&x.build===sums[v]&&x.round===i&&x.quality===quality&&
            x.blocks.length===1+count/cut&&metrics.every(k=>x[k].length===count),'不能沿用別的成品或測試的結果');
        }
        console.log('沿用完整的前後一對',quality,i);
      }else await pair(quality,i,ports);
      offset+=2;
    }
    for(const k of metrics) {
      const med=dir=>[0,1].map(i=>pct(rows.filter(r=>r.dir===dir&&r.quality===quality).map(r=>summary(r,k)[i]),.5));
      const a=med(base),z=med(next);
      console.log(quality,k,'各次中位數',show(a),'→',show(z),z.map((x,i)=>(100*(x/a[i]-1)).toFixed(3)+'%'));
    }
  }
}finally{for(const server of servers)await server.close();}
