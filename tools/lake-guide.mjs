import {open} from './lib.mjs';
import assert from 'node:assert/strict';
const {b,p,errs}=await open('?manual=1&autoplay=1&mode=story&flow=1&q=low',900,510);
try{
  const stats=await p.evaluate(()=>{
    const g=__game.game,S=g.story,d=S.dl,L=S.lakeGuide;
    g.manual=true;g.state='ride';S.sc=null;d.fresh();d.n=2;d.setup();d.opened=true;S.stand();S.show();S.sync(true);
    const samples=[];
    let max=0,visible=false;
    for(let i=0;i<60*420;i++){
      g.update(1/60);
      if(g.jn.i>545 && i%120===0 && samples.length<12)samples.push([g.jn.i,g.phys.speed.toFixed(1),L.stable,L.seen,g.watcher.group.visible]);
      if(L.seen && L.elapsed>=1.85){visible=L.visible(g.camera);break}
      if(d.n!==2)break;
      max=Math.max(max,Math.abs(L.offset));
    }
    g.draw(.016);
    const sheep=g.life.sheep.filter(s=>s.lake && s.st==='look' && s.hd<.3);
    const {uSteps,uShaft}=g.watcher.uniforms;
    return {sheep:sheep.length,light:uShaft.value.w,waves:uSteps.value.filter(w=>w.z<6).length,n:d.n,at:g.jn.i,max,visible,seen:L.seen,mode:g.cam.mode,samples};
  });
  console.log(stats);
  const shaft=()=>p.evaluate(()=>{
    const w=__game.game.watcher,s=w.shaft;
    return {scale:s.scale.toArray(),alpha:w.uniforms.uShaftAlpha.value,
      base:s.position.y-s.geometry.parameters.height*s.scale.y/2-w.lake.level};
  });
  const far=await shaft();
  assert(far.scale[1]>1&&far.alpha>.105&&Math.abs(far.base+1)<.001);
  const shot=async name=>{if(process.argv.includes('--shots')){await p.waitForTimeout(500);await p.screenshot({path:'out/lake-'+name+'.jpg'})}};
  await shot('ride');
  const checks=await p.evaluate(()=>{
    const g=__game.game,S=g.story,d=S.dl,L=S.lakeGuide;
    const before=L.offset;g.input.mx=40;g.update(.016);
    const after=L.offset;
    const modes=[];
    for(const mode of ['first','orbit']){
      g.setCam(mode);g.update(.016);
      modes.push([L.offset,L.pitch]);
    }
    g.setCam('chase');
    const spoke=L.spoke;
    L.reset();
    const hidden=!L.flock?.visible;
    d.n=2;d.setup();d.t=290;d.settle();S.scene(d.res);S.sc.t=4;
    for(let i=0;i<35;i++)g.update(1/60);
    g.draw(.016);return {before,after,modes,spoke,hidden,shown:g.watcher.group.visible,state:g.state};
  });
  console.log(checks);
  assert(Math.abs(checks.after)<Math.abs(checks.before));
  assert.deepEqual(checks.modes,[[0,0],[0,0]]);
  assert(checks.spoke && checks.hidden && checks.shown && checks.state==='scene');
  const near=await shaft();
  assert.deepEqual(near.scale,[1,1,1]);
  assert(near.alpha===.105&&Math.abs(near.base-far.base)<.001);
  console.log({far,near});
  await shot('night');
  await p.setViewportSize({width:360,height:720});
  await p.waitForTimeout(500);
  await p.evaluate(()=>{const g=__game.game;for(let i=0;i<65;i++)g.update(1/60);g.draw(.016)});
  await shot('portrait');
  assert.equal(await p.evaluate(()=>{
    const g=__game.game;
    for(let i=0;i<210;i++)g.update(1/60);
    return g.story.dl.n;
  }),3);
  assert(stats.sheep>0 && stats.light>.5 && stats.waves>0);
  assert(stats.seen && stats.visible && stats.max<=.087 && stats.max>0);
  // 通關後重跑第三趟，濕草警示期間改接挑戰，再回原車。不能清掉警示或重播鳥群。
  await p.setViewportSize({width:900,height:510});
  await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>resolve())));
  const resumed=await p.evaluate(()=>{
    const g=__game.game,S=g.story,d=S.dl,L=S.lakeGuide,u=g.ui;
    g.extras.records.completed=true;
    g.state='ride';S.sc=null;d.fresh();d.n=2;d.setup();d.opened=true;S.stand();S.show();S.sync(true);
    const sample=()=>[L.elapsed,L.seen,L.pendingLine,L.flock?.visible,u.info.surface.cooldown];
    for(let i=0;i<60*420&&L.elapsed<1.85;i++)g.update(1/60);
    const before=sample();
    g.toggleMenu(true);g.extras.rides.start(0,true);
    for(let i=0;i<40;i++)g.update(1/60);
    const away=[!!g.extras.rides.active,!!L.flock?.visible];
    g.toggleMenu(true);g.extras.rides.leave();
    const back=sample();
    g.toggleMenu(false);
    for(let i=0;i<115;i++)g.update(1/60);
    const line=[u.toast.textContent,u.tT,getComputedStyle(u.toast).visibility];
    for(let i=0;i<165;i++)g.update(1/60);
    return {before,away,back,line,ended:!L.flock?.visible&&u.tT<=0};
  });
  console.log(resumed);
  assert(resumed.before[0]>0&&resumed.before[2]&&resumed.before[3]&&resumed.before[4]>0);
  assert.deepEqual(resumed.away,[true,false]);
  assert.deepEqual(resumed.back,resumed.before);
  assert.equal(resumed.line[0],'怪了，山會走，城倒不會。');
  assert(resumed.line[1]>2&&resumed.line[2]==='visible'&&resumed.ended);
  assert.deepEqual(errs,[]);
}finally{await b.close()}
