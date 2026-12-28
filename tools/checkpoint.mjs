import assert from 'node:assert/strict';
import {readCheckpoint,saveCheckpoint} from '../src/island/game/checkpoint.js';

const k='ride.island.quest', data=new Map(), errors=[];
globalThis.localStorage={
  getItem:key=>data.get(key),setItem:(key,s)=>data.set(key,s),removeItem:key=>data.delete(key)
};
const g={state:'ride',input:{},hour:23.9999,ui:{say:text=>errors.push(text)},
  quest:{site:{id:'hill'},ch:0,col:{weak:[{hp:1},{hp:.01},{hp:0}]}}};
const valid={v:1,site:'hill',open:[2],hour:23.99};
for(const wrong of [{v:2},{site:'other'},{open:[]},{open:'2'},{open:[-1]},{open:[2,2]},
  {open:[3]},{open:[1.5]},{open:[null]},{hour:24},{hour:-.01},{hour:'3'}]){
  data.set(k,JSON.stringify({...valid,...wrong}));
  assert.equal(readCheckpoint(),null);
}
data.set(k,'{');
assert.equal(readCheckpoint(),null);
for(const flag of ['manual','auto','previewOnly','finaleDone']){
  saveCheckpoint({...g,[flag]:true});
  assert.equal(data.get(k),'{');
}
saveCheckpoint({...g,state:'title'});
assert.equal(data.get(k),'{');
saveCheckpoint(g);
assert.deepEqual(readCheckpoint(),valid);
const set=localStorage.setItem;
localStorage.setItem=()=>{throw new Error('quota')};
g.quest.col.weak[0].hp=0;
saveCheckpoint(g);
saveCheckpoint(g);
assert.deepEqual(readCheckpoint(),valid);
assert.deepEqual(errors,['無法儲存第二章進度']);
localStorage.setItem=set;
saveCheckpoint(g);
assert(!g.saveFailed);
assert.deepEqual(readCheckpoint().open,[0,2]);
saveCheckpoint(g,true);
assert.equal(readCheckpoint(),null);
console.log('第二章進度格式、異常欄位、容量不足、恢復及清除通過');
