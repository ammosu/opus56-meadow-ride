import assert from 'node:assert/strict';
import {open} from './lib.mjs';

const {p,b,errs}=await open('?mode=story&manual=1&q=low',844,390,{page:{hasTouch:true}});
try{
  await p.evaluate(()=>{
    const g=__game.game,s=g.story,d=s.dl;
    g.manual=true;g.begin();s.clean();g.state='ride';s.sc=null;
    g.ui.intro(-1);g.ui.speak();g.ui.slip(null);
    d.fresh();d.n=2;d.setup();d.setPick(1);s.stand();d.go();
    g.ui.action();
  });
  for(const [tag,width,height,x,z,yaw,speed,kind] of [
    ['gravel',844,390,-351,1362.42,1.623,11.45,'碎石'],
    ['grass',390,844,167.76,603.3,-.989,11.43,'濕草'],
    ['curve',820,440,-715,1673.4,-1.2,11.6,'右彎'],
    ['rise',390,844,-378.455,1365.795,1.2588,14.33,'起伏']
  ]){
    await p.setViewportSize({width,height});
    // 手動步進模式只繪製一次，須等 resize 事件完成，否則 canvas 會被清空。
    await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
    const r=await p.evaluate(([x,z,yaw,speed,tag])=>{
      const g=__game.game,d=g.story.dl;
      if(tag==='rise'||tag==='curve'){
        d.n=1;d.setup();g.story.stand();d.go();
      }
      // 從取樣點前沿坡向下騎。只有水平初速會直接飛過下坡。
      const p=g.phys;
      const back=tag==='curve'?6:3;
      p.reset(x-Math.sin(yaw)*back,z+Math.cos(yaw)*back,yaw,speed);d.t=65;
      p.vy=speed*Math.tan(p.pitch);
      g.ui.info.reset();g.ui.action();g.cam.snap();g.cam.mode='first';
      const trace=[];
      for(let n=0;n<36;n++){
        g.update(1/60);
        if(n%4===0)trace.push([g.jn.i,g.jn.off.toFixed(1),Math.round(p.vf),g.ui.info.surface.pending,p.loose,p.wetK]);
        if(g.ui.info.msg?.includes('前方'))break;
      }
      g.draw(0);
      const el=g.ui.info.notice,r=el.getBoundingClientRect();
      return {msg:g.ui.info.msg,visible:el.classList.contains('show'),fits:r.left>=0&&r.right<=innerWidth&&r.bottom<innerHeight,
        stage:g.jn.st,route:g.data.route,immediate:g.ui.immediate,v:g.phys.vf,st:d.st,
        pending:g.ui.info.surface.pending,wait:g.ui.info.surface.wait,caption:g.ui.lastWords,
        on:g.phys.onF||g.phys.onR,trace};
    },[x,z,yaw,speed,tag]);
    console.log(tag,r);
    await p.screenshot({path:'out/notice-'+tag+'.jpg',quality:93});
    assert(r.visible&&r.fits&&r.msg.includes(kind));
    await p.evaluate(()=>{
      const g=__game.game;
      g.phys.wash=.8;
      g.ui.info.update(g,1/60,true);
    });
    assert.match(await p.locator('.notice.show').innerText(),/前輪打滑/);
  }
  await p.setViewportSize({width:320,height:568});
  await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>{__game.game.draw(0);resolve()})));
  for(const [key,cause] of [['落地','落地太重'],['顛簸','路面顛簸'],['擦撞','擦撞'],['摔車','摔車']]){
    const r=await p.evaluate(key=>{
      const g=__game.game,info=g.ui.info,d=g.story.dl;
      g.phys.wash=g.phys.skid=g.phys.ov=d.rat=0;
      d.hurt(.027,key);
      info.update(g,1.1,true);
      const el=info.notice,box=el.getBoundingClientRect();
      return {text:el.innerText,active:el.classList.contains('damage'),right:box.right};
    },key);
    console.log(r);
    assert(r.active&&r.text.startsWith(cause+'，貨物完好')&&r.right<=266);
    if(key==='落地')await p.screenshot({path:'out/notice-load.jpg',quality:94});
  }
  assert.deepEqual(errs,[]);
}finally{await b.close()}
