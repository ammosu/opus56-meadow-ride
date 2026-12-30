import assert from 'node:assert/strict';
import {LakeGuide} from '../src/game/lake-guide.js';
import {PerspectiveCamera} from 'three';
const p={ground:1,vf:10,speed:10,steerIn:0,yawV:0,vl:0,skid:0,wash:0};
const cam={mode:'chase',idle:3,ox:0,oy:.1};
for(const [bike,rig] of [[{crash:true},{}],[{steerIn:.7},{}],[{skid:.6},{}],[{wash:.4},{}],[{speed:20},{}],[{ground:0},{}],[{yawV:.45},{}],[{},{reduced:true}],[{},{idle:0}],[{},{mode:'first'}],[{},{mode:'orbit'}]]){
  const phys=Object.freeze({...p,...bike}),g={phys,cam:{...cam,...rig},jn:{i:580},ui:{say(){}}};
  const guide=new LakeGuide(g),c=new PerspectiveCamera();
  guide.seen=true;guide.visible=()=>true;guide.target.set(.8,.4,.4);
  for(let k=0;k<300;k++)guide.ride(c,1/60);
  assert.equal(guide.offset,0);assert.equal(guide.pitch,0);
}
console.log('11 camera safety checks passed');

// 第三趟濕草提醒先出，湖景旁白要保留整段閱讀時間。錯過視線或失控就略過。
for(const interruption of ['none','turn','skid','crash','shortcut','reset','timeout']){
  const lines=[],ui={info:{msg:'前方有濕草，先減速'},say:(...args)=>lines.push(args)};
  const g={phys:{...p},cam:{...cam},jn:{i:580},ui};
  const guide=new LakeGuide(g),c=new PerspectiveCamera();
  guide.seen=true;guide.visible=()=>true;
  const step=n=>{for(let k=0;k<n;k++)guide.ride(c,1/60)};
  step(120);
  assert.deepEqual(lines,[]);
  if(interruption==='turn')guide.visible=()=>false;
  if(interruption==='skid')g.phys.skid=.6;
  if(interruption==='crash')g.phys.crash=1;
  if(interruption==='shortcut')g.jn.i=604;
  if(interruption==='reset'){guide.reset();g.jn.i=500}
  if(interruption==='timeout')step(140);
  ui.info.msg='';
  step(1);
  assert.deepEqual(lines,interruption==='none'?[['怪了，山會走，城倒不會。',3.6,'']]:[],interruption);
  guide.visible=()=>true;g.phys.skid=g.phys.crash=0;
  step(240);
  assert.equal(lines.length,interruption==='none'?1:0);
}
console.log('7 lake caption checks passed');

// 剛摔車仍有前進速度，穩定取景計時不能跨過摔車那格。
{
  const events=[],sheep=[{x:0,z:0,st:'graze',sc:1}];
  const g={phys:{...p,x:0,z:0},cam:{...cam,reduced:true},jn:{i:580},time:1,
    life:{sheep},watcher:{hill:{x:20,z:40}},sound:{event:e=>events.push(e)}};
  const guide=new LakeGuide(g),c=new PerspectiveCamera();
  guide.visible=()=>true;
  for(let k=0;k<27;k++)guide.ride(c,1/60);
  assert(!guide.seen);
  g.phys.crash=1;
  guide.ride(c,1/60);
  assert.deepEqual(events,[]);
  assert(!sheep[0].lake && !guide.seen && !guide.stable);
  g.phys.crash=0;
  for(let k=0;k<28;k++)guide.ride(c,1/60);
  assert(guide.seen && sheep[0].lake && events.length===1);
}
