import assert from 'node:assert/strict';
import { BellPhrase } from '../src/game/bell-phrase.js';
import { Delivery, eveningRain, fare, waitTime } from '../src/game/delivery.js';
for (const n of [1,3]) {
  for (const taps of [[],[1],[.6,1.1],[1.45,2,2.3],[4.06,4.84,5.59]]) {
    const phrase=new BellPhrase(), replies=[];
    for(let i=0;i<waitTime({n,early:false})*100;i++){
      const t=i/100;
      if(taps.includes(t))assert(phrase.tap(t));
      if(phrase.update(t,.01))replies.push(t);
    }
    assert.equal(replies.length,taps.length||1);
    if(taps.length)assert(replies[0]>taps.at(-1));
    for(let i=1;i<taps.length;i++)
      assert(Math.abs((replies[i]-replies[0])-(taps[i]-taps[0]))<.011);
  }
}
const spaced=new BellPhrase();
assert(spaced.tap(0));
assert(spaced.tap(2.9));
assert(!spaced.tap(3.75));
assert(spaced.update(3.81,.01));
assert(spaced.update(6.71,.01));
const fast=new Delivery({p:{}}), slow=new Delivery({p:{}});
for(let i=0;i<4;i++){
  fast.t=90; slow.t=800; slow.dmg=1;
  fast.settle();slow.settle();
  assert.equal(fast.harvest,slow.harvest);
  assert(fare(fast.res)>fare(slow.res) && fare(slow.res)>=10);
  assert(eveningRain(i)>0);
  fast.next();slow.next();
}
console.log('Two windows, ten phrases, four deliveries, base pay and independent weather OK');
