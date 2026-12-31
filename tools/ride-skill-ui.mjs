import assert from 'node:assert/strict';
import {open} from './lib.mjs';
const lang=process.env.RIDE_LANG||'zh';
const {p,b,errs}=await open('?manual=1&mode=story&q=low&lang='+lang,960,540);
try{
  await p.evaluate(()=>{
    const g=__game.game;
    g.begin();g.story.sc.skip=true;__game.step(.15);
    g.testEvents=[];
    const event=g.story.dl.on;
    g.story.dl.on=(k,...rest)=>{g.testEvents.push(k);event(k,...rest)};
  });
  for(const [i,name] of [[.231,'fin'],[.88,'step']]){
    const state=await p.evaluate(i=>{
      const g=__game.game,s=g.story,d=s.dl,j=g.jn;
      d.fresh();d.n=2;d.setup();d.opened=true;s.stand();s.show();d.go();
      const k=Math.floor(j.T.length*i), [x,z]=j.T[k], [a,b]=j.T[k+1];
      g.phys.reset(x,z,Math.atan2(a-x,z-b),5);g.cam.snap();
      g.simInput={pedal:0,steer:0,brake:0,rear:0,hop:false,pitch:0,sprint:false};
      __game.step(i>.8?2.3:.66);
      for(let i=0;i<6;i++)g.draw(0);
      return [g.finFlight?.visible,g.airBand?.visible,d.skill.wave,g.testEvents];
    },i);
    console.log(name,state);assert(state[1]);
    if(name==='fin')assert(state[0]&&state[3].includes('gust'));
    else assert(state[2]>0&&state[3].includes('footstep'));
    await p.screenshot({path:'out/'+lang+'-'+name+'.jpg'});
  }
  await p.evaluate(()=>{
    __game.view('cCurtain');
    const g=__game.game,d=g.story.dl;
    g.hideUI=false;
    d.res.skill={metres:2300,rough:180,turns:14,steps:0,wind:156};
    __game.step(6);
  });
  for(const [width,height] of [[960,540],[360,740],[640,360]]){
    await p.setViewportSize({width,height});
    await p.evaluate(()=>{const g=__game.game;g.resize();g.draw(0)});
    const r=await p.evaluate(()=>{
      const paper=__game.game.ui.paper,b=paper.getBoundingClientRect();
      return [paper.innerText,b.left,b.top,b.right,b.bottom];
    });
    console.log(width,r);
    assert.match(r[0],lang==='en'?/Steady 92%/:/平穩 92%/);
    assert(r[1]>=0&&r[2]>=0&&r[3]<=width+1&&r[4]<=height+1);
    await p.screenshot({path:'out/'+lang+'-skill-'+width+'.jpg'});
  }
  const ledger=await p.evaluate(()=>{
    const g=__game.game, {book,records}=g.extras;
    records.id='test-skill';
    records.add({...g.story.dl.res,n:3,good:'bell',skill:{metres:2400,rough:120,turns:12,rings:5,wind:162}});
    __game.step(9);
    g.toggleMenu(true);book.open();
    if (!book.dialog.open)throw Error('Book unavailable in '+g.state);
    const item=book.dialog.querySelector('.ex-receipt');
    return item?.innerText;
  });
  console.log(ledger);
  assert.match(ledger,lang==='en'?/Auntie Gui/:/阿桂嬸/);
  assert.match(ledger,/162/);
  await p.screenshot({path:'out/'+lang+'-ledger.jpg'});
  assert.deepEqual(errs,[]);
}finally{await b.close()}
