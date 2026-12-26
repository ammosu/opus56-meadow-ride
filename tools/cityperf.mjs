// PORT=5278 MAXB=1 node tools/cityperf.mjs [cBridge,cGarden,...] [每點格數]
// 每格把整個 draw() 圍起來，包括深度、影子、天空、主場景和後製。用同一格的時間取中位數。
import { open } from './lib.mjs';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
const sites = [
  'cGate','cBridge','cBridgeBell','cShaft','cWellHigh','cSluice','cJet','cHeart','cRing','cWellLow','cFreight',
  'cLampRow','cHall','cTruck','cBroken','cGarden','cSoil','cSkylight','cFernBell','cWorker','cBeds','cBloom',
  'cTap','cGallery','cCorner','cLanding','cDeck','cOverlook','cFlank','cBelow','cViewBell','cUnload','cMeet','cEye','cFarewell',
  'cCounter','cSlide','cNod','cExit','cMural','cSouthGate','cBoard','cLower','cHalf','cVent','cUpper','cSlideOut','cReturn'
];
const names = process.argv[2]?.split(',') || sites, count = +process.argv[3] || 23;
assert(count>=9 && count%2===1 && names.length);
const load=()=>execFileSync('nvidia-smi',['--query-gpu=utilization.gpu,memory.used','--format=csv,noheader']).toString().trim();
console.log('測試前 GPU 使用率與記憶體',load());
const { b,p,errs } = await open('?mode=story&manual=1&q=high',2560,1440,{ args:['--disable-frame-rate-limit','--disable-gpu-vsync'] });
const results=[];
try {
  const card = await p.evaluate(()=>{
    const {P,qNow}=__game.game,gl=P.r.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');
    return { GPU:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL), qNow, w:P.W,h:P.H, timer:!!gl.getExtension('EXT_disjoint_timer_query_webgl2') };
  });
  console.log(card);assert(card.timer&&/4090/.test(card.GPU)&&card.w===2560&&card.h===1440&&card.qNow==='high');
  console.log('鏡位          n     GPU    P95    最大   CPU    三角形M   呼叫   地景    草');
  for (const name of names) {
    const r=await p.evaluate(async ([name,count])=>{
      const g=__game.game,P=g.P,renderer=P.r,gl=renderer.getContext(),e=gl.getExtension('EXT_disjoint_timer_query_webgl2');
      if(!__game.views.includes(name)) throw Error('沒有 '+name);
      __game.view(name); // 固定鏡位含 16 格 TAA 預熱，首次進場另用 cityhitch
      if(P.W!==2560 || P.H!==1440 || P.timing)throw Error('解析度或計時器不符');
      const gpu=[],cpu=[],pending=[];
      const wait=t=>new Promise(r=>setTimeout(r,t));
      const collect=()=>{
        if(gl.getParameter(e.GPU_DISJOINT_EXT)) throw Error('GPU 計時器被重設');
        while(pending.length&&gl.getQueryParameter(pending[0],gl.QUERY_RESULT_AVAILABLE)) {
          const q=pending.shift();gpu.push(gl.getQueryParameter(q,gl.QUERY_RESULT)*1e-6);gl.deleteQuery(q);
        }
      };
      gl.getParameter(e.GPU_DISJOINT_EXT);
      for(let i=0;i<count;i++) {
        const q=gl.createQuery();pending.push(q);
        gl.beginQuery(e.TIME_ELAPSED_EXT,q);
        const t=performance.now();g.draw(1/60);cpu.push(performance.now()-t);
        gl.endQuery(e.TIME_ELAPSED_EXT);gl.flush();
        await wait(4);collect();
      }
      for(let i=0;pending.length&&i<90;i++){await wait(5);collect();}
      const pick=(a,k)=>a.sort((a,b)=>a-b)[Math.floor(k*(a.length-1))];
      const {triangles,calls}=renderer.info.render;
      return { n:gpu.length, gpu:pick(gpu,.5),p95:pick(gpu,.95),max:pick(gpu,1), cpu:pick(cpu,.5),
        M:triangles/1e6, calls, terrain:+g.terrain.group.visible, grass:+g.grass.group.visible };
    },[name,count]);
    const {n,gpu,p95,max,cpu,M,calls,terrain,grass}=r;
    console.log(name.padEnd(12),String(n).padStart(3),...[gpu,p95,max,cpu,M].map(v=>v.toFixed(2).padStart(6)),String(calls).padStart(6),'   ',terrain,'    ',grass);
    assert(n===count && gpu>0 && calls>0 && M>0);
    results.push({name,...r});
  }
  const worst=results.reduce((a,b)=>a.gpu>b.gpu?a:b);
  const fail=results.filter(r=>r.gpu>12);
  console.log('鏡位',results.length,'取樣',results.reduce((n,r)=>n+r.n,0),'最慢中位數',worst.name,worst.gpu.toFixed(2),'ms，超過 12 ms',fail.map(r=>r.name),'console',errs.length);
  assert(!fail.length && !errs.length);
} finally { await b.close(); }
