import assert from 'node:assert/strict';
import {open} from './lib.mjs';
import {PLACES} from '../src/world/layout.js';

const {p,b,errs}=await open('?manual=1&mode=roam&q=low',390,844);
try{
const results=await p.evaluate(count=>[20,30,60,90,144].map(hz=>{
  const Game=__game.game;
  const tips=new Set(),p={dist:700,speed:0};
  const g={state:'ride',mode:'journey',story:{on:false},jn:{st:'down',sec:0,off:18},
    input:{out:{pedal:0}},ui:{tip:id=>tips.add(id)}};
  const step=()=>Game.tips.call(g,p,1/hz);
  for(let i=0;i<3*hz-1;i++)step();
  const early=tips.has('back');
  step();step();
  const onTime=tips.has('back');
  g.mode='trial';
  step();
  g.mode='roam';g.stage=count;
  step();
  const wrong=tips.has('guide');
  g.stage--;
  step();
  return {hz,early,onTime,wrong,guide:tips.has('guide')};
}),PLACES.length);
for(const r of results){
  console.log(r);
  assert(!r.early&&r.onTime&&!r.wrong&&r.guide);
}
assert.deepEqual(errs,[]);
}finally{await b.close()}
