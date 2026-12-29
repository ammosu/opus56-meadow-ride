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
