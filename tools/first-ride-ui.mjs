import {open} from './lib.mjs';
import assert from 'node:assert/strict';
const {p,b,errs}=await open('?mode=story&manual=1&q=low',960,540);
try {
  const get=async(mode,device)=>p.evaluate(({mode,device})=>{
    const g=window.__game.game,u=g.ui,d=g.story.dl,phys=g.phys;
    if(g.state==='title'){g.begin();g.story.sc.skip=true;g.stepBy(.1);d.go()}
    g.input.device=device;
    g.state='ride';
    g.simInput=null;g.auto=false;
    u.action();u.speak();u.slip(null);u.tT=0;u.toast.classList.remove('show');
    u.seen={};u.info.msg=u.info.time='';u.contextHelp='';
    if(mode==='lake'){
      const {x,z,level}=g.data.lake;
      let r=400;
      while(g.data.height(x+r,z)>level)r--;
      phys.reset(x+r+44,z,-Math.PI/2,7);
      g.cam.snap();
      g.lakeBoundary.ride(g,g.input.out,.016);
    }else{
      phys.speed=7;d.t=6;
      g.tips(phys,.016);
    }
    u.update(.016,g);
    const rect=u.hint.getBoundingClientRect();
    return {mode,device,text:u.hint.innerText,left:rect.left,right:rect.right,width:innerWidth};
  },{mode,device});
  for(const device of ['key','pad','touch']){
    if(device==='touch')await p.setViewportSize({width:360,height:740});
    const q=await get('first',device);
    console.log(q);
    assert(q.left>=0&&q.right<=q.width);
    assert.match(q.text,/滑行/);
  }
  const lake=await get('lake','touch');
  console.log(lake);assert.match(lake.text,/巨像/);
  assert(lake.left>=0&&lake.right<=lake.width);
  assert.deepEqual(errs,[]);
}finally{await b.close()}
