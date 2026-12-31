import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {recordings} from '../src/game/recordings.js';
import {english} from '../src/locale.js';
import {Dialogue} from '../src/game/dialogue.js';
import {fullOpening,leaving,meeting,cliff,home} from '../src/game/words.js';

const dir=new URL('../public/dialogue/',import.meta.url);
assert.equal(recordings.size,72);
assert.equal(new Set(recordings.values()).size,72);
const files=[...recordings.values()].flatMap(id=>['zh','en'].map(l=>id+'-'+l+'.mp3'));
assert.deepEqual(readdirSync(dir).sort(),files.sort());
const tested=new Set();
function check(text) {
  const id=recordings.get(text);
  assert.ok(id,text);
  if (english) assert.doesNotMatch(text,/[一-龥]/);
  tested.add(id);
  const bytes=readFileSync(new URL(id+(english?'-en':'-zh')+'.mp3',dir));
  assert.ok(bytes.length>3000,id);
}
function scene(rows) {
  for(const [,who,text] of rows)if(who)check(text);
}
[fullOpening,...leaving,meeting].forEach(scene);
for(const n of [0,1,2,3])for(const q of [0,.6,1])for(const late of [true,false])for(const before of [true,false])
  scene(home({n,q,late,before,early:q===1&&!late&&before}));
for(const log of [[],Array(3).fill({q:1})])for(const rides of [[],[[[1,2,3,4]]],Array(2).fill([[1,2,3,4]])])
  for(const [,text] of cliff(log,rides))check(text);
assert.equal(tested.size,57);
for(const [text,id] of recordings)if(['heard','arrival','call'].includes(id)||id.startsWith('island-'))check(text);
assert.equal(tested.size,72);

// A request that finishes after a skip must not interrupt another character.
const sources=[];
const ctx={currentTime:0,createBufferSource(){
  const s={connect(){},start(){sources.push(this)},stop(){this.stopped=true}};
  return s;
}};
const voice=new Dialogue({ctx});
let release;
const waiting=new Promise(resolve=>{release=resolve});
voice.load=id=>id==='letter'?waiting:Promise.resolve(id);
const old=voice.say(meeting[0][2]);
await voice.say(meeting[1][2]);
release('late');
await old;
assert.deepEqual(sources.map(s=>s.buffer),['meet-1']);
await voice.say();
assert.ok(sources[0].stopped);
console.log(english?'en':'zh',tested.size,'cues,',files.length,'files, skip OK');
if(!process.argv.includes('--single')){
  const result=spawnSync(process.execPath,[fileURLToPath(import.meta.url),'--single'],{env:{...process.env,RIDE_LANG:english?'zh':'en'},stdio:'inherit'});
  assert.equal(result.status,0);
}
