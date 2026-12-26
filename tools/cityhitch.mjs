// PORT=5278 MAXB=1 node tools/cityhitch.mjs [ride|dock|entry|start|resume] [倍率]
// 每次從新 Chromium 進去。ride 在每次 requestAnimationFrame 前進數次 1/60 s，讓整段能在 1 分鐘內驗完。
// 用真實 time stamp 記掉格、另量更新、蓋城、繪圖指令耗時。只量第一次經過，無預先跑固定鏡位。
import { open } from './lib.mjs';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
const action=process.argv[2]||'ride';
const speed=+process.argv[3]||({ride:12,dock:15,entry:1,start:1,resume:1}[action]);
assert(speed && ['ride','dock','entry','start','resume'].includes(action));
console.log('測試前 GPU 使用率與記憶體',execFileSync('nvidia-smi',['--query-gpu=utilization.gpu,memory.used','--format=csv,noheader']).toString().trim());
const opt=action==='resume'?{init:()=>localStorage.setItem('ride.story',JSON.stringify({
  v:1,n:4,opened:true,st:'ride',h:18.15,t:577,lush:.61,log:[{q:1},{q:.8},{q:.96,more:1},{q:1}],
  j:{st:'city',s:1741,i:680,t:577,down:329,city:{s:548.2}}
}))}:{};
const {b,p,errs}=await open('?mode=story&manual=1&q=high&flow=1'+(action==='resume'?'&keep=1':''),2560,1440,opt);
try{
  const data=await p.evaluate(async ([action,speed])=>{
    const g=__game.game,{W3:W,jn:j,story:S,city:C,P}=g,{city:c}=W,d=S.dl,gl=P.r.getContext();
    const ext=gl.getExtension('WEBGL_debug_renderer_info'), gpu=ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL);
    if (!/4090/.test(gpu)||P.W!==2560||P.H!==1440)throw Error('GPU / 解析度不符');
    const tick=()=>new Promise(r=>requestAnimationFrame(r)), now=()=>performance.now(), records=[];
    let build=0,blocks=0,readyAt=null,target=0;
    const prepare=C.prepare.bind(C);
    C.prepare=(...args)=>{
      if(!C.pending)return;
      const t=now();prepare(...args); build+=now()-t;blocks++;
      if (!C.pending) readyAt={st:j.st,way:Math.round(W.s-W.len),ii:j.ii,frame:records.length};
    };
    const setup=()=>{
      g.state='ride';d.n=4;d.log=[{q:.98},{q:.8},{q:.97,more:1},{q:1}];
      d.setup();S.stand();d.go();g.hour=16.4;
      if(action==='dock'){
        j.resume({st:'down',i:j.T.length-37,t:298,s:0});g.hour=13.77;
      }else j.resume({st:'cross',i:j.T.length-2,t:397,s:W.len-623,down:287});
      g.cam.snap();g.auto=true;
    };
    if(action==='dock')setup();
    for(let i=0;i<28;i++){g.update(1/60);g.draw(1/60);await tick();}
    const programs=()=>P.r.info.programs.length, initial=programs(), before=now(), cold=!!C.pending;
    const fresh=[];
    let programCount=initial;
    let prev=null,step=1;
    const limit=action==='resume'?221:action==='start'?1800:action==='entry'?2430:Math.ceil(60*(action==='dock'?639:449)/speed);
    for(let i=0;i<limit;i++){
      const t=now();build=0;
      if(i===0) {
        if(action==='ride'||action==='entry')setup();
        if(action==='start'){g.sound.start();g.begin();}
        if(action==='resume'){
          g.begin();
          if(W.zone!=='city'||Math.abs(c.s-548.2)>.1)throw Error('沒讀到城內存檔');
        }
      }
      step=speed;
      if((action==='ride'||action==='dock') && j.st==='cross' && W.s>W.len-656)step=Math.min(speed,6);
      if(j.st==='city' && c.s>=target&&!j.city.locked){
        S.ring();target=c.s+107;
      }
      for(let u=0;u<step;u++)g.update(1/60);
      const updated=now();g.draw(1/60);
      const done=now(), prog=programs();
      if(prog>programCount){
        const info=P.r.info.programs.slice(programCount).map(q=>{
          const sample=Array.from(C.samples.values()).find(m=>P.r.properties.get(m.material).currentProgram===q);
          if(sample===g.terrain.under)return '谷地';
          if(sample===C.g.sky3.way)return '光路';
          const k=['solid','glass','mist','plant'].find(key=>sample && C[key]===sample.material);
          return k||('program'+q.id);
        });
        fresh.push([i,Math.round(j.st==='cross'?W.s-W.len:c.s),info.join('/')]);programCount=prog;
      }
      const key=action==='start'?(S.sc?'開場':'訂單'):j.st==='city'?j.city.lift?'lift':j.city.meet?'meet':c.stage():j.st==='isle'&&j.city.exited?'南口':j.st;
      const rec={ i,key,s:Math.round(j.st==='city'?c.s:j.st==='cross'?W.s-W.len:j.ii),update:updated-t,draw:done-updated,build,prog:prog-(prev?.total??initial),total:prog,chunks:C.chunks.length };
      await tick();rec.gap=now()-t;records.push(rec);prev=rec;
      if((action==='ride'||action==='dock') && g.look?.t>32.3 || action==='entry' && W.zone==='isle' || action==='start' && !S.sc && i*speed>1703)break;
    }
    return {gpu,records,initial,blocks,cold,fresh,readyAt,duration:Math.round(now()-before),done:j.done,card:!!g.look?.card};
  },[action,speed]);
  const {records,initial,blocks,readyAt,duration,gpu}=data, stages=Array.from(new Set(records.map(r=>r.key)));
  console.log('冷啟動',data.cold,'新增著色器',data.fresh);
  console.log(gpu,action,'倍率',speed,'初始著色器',initial,'分批',blocks,'就緒',readyAt);
  const fmt=r=>[r.key,r.i,r.s,r.gap.toFixed(1),r.update.toFixed(1),r.draw.toFixed(1),r.build.toFixed(1),r.prog,r.chunks].join(' ');
  console.log('區段、格數、最慢格（編號、公尺、真實間隔、更新、畫圖、建模、新著色器、累積網格）');
  for (const key of stages) {
    const rows=records.filter(r=>r.key===key);
    const top=rows.sort((a,b)=>b.gap-a.gap)[0];
    console.log(rows.length,fmt(top),'GPU程式',rows.reduce((s,r)=>s+r.prog,0),'最慢建模',Math.max(...rows.map(r=>r.build)).toFixed(1));
  }
  const spikes=records.filter(r=>r.gap>50);
  for(const r of spikes.slice(0,12)){
    console.log('長格',fmt(r),'前兩格',records.slice(Math.max(0,r.i-2),r.i).map(fmt));
  }
  console.log('最慢建模',records.filter(r=>r.build>0).sort((a,b)=>b.build-a.build).slice(0,5).map(fmt).join(' / '));
  console.log('總格數',records.length,'ms',duration,'最長格',Math.max(...records.map(r=>r.gap)).toFixed(2),'長格',spikes.length,'console',errs.length);
  if(action==='ride'||action==='dock')assert(data.card&&data.done&&blocks&&readyAt&&stages.includes('meet')&&stages.includes('lift'));
  if(action==='start')assert(stages.includes('開場')&&stages.includes('訂單'));
  if(action==='entry'||action==='resume')assert(!!readyAt||!data.cold);
  assert(records.length>0 && !errs.length && !spikes.length);
}finally{await b.close();}
