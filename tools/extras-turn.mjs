// node tools/extras-turn.mjs turn key,pad,touch play/key
// 真的騎過第一處、煞停再退，靠畫面上的字判斷何時回到範圍。不能改車的位置或速度。
import assert from 'node:assert/strict';
import { user,load,unchanged } from './extras-job-controls.mjs';
import { deliver } from './extras-input.mjs';

const [tag='turn',devices='key,pad,touch',source='play/key']=process.argv.slice(2);
const save=load(source);
const press=/第一處\s+按/;
async function play({c,p,snap,read,go,offer,main,slot,reload,action}) {
  await reload(save);
  const story=await main();
  await offer(); await go(3);
  await c.tick(95);
  let early=false,inside=false;
  const watch=async m=>{
    if(!early&&m.meter?.includes('公尺')){
      early=true;
      await c.ride();await c.bell();
      const now=await snap('01-too-far');
      assert(now.ct>4&&now.rings===0,'範圍外也能按鈴，但不能得分');
    }
    if(!inside&&press.test(m.meter)){
      inside=true;
      await snap('02-pass');
    }
    return inside&&!m.meter.startsWith('第一處')&&!m.fall;
  };
  await deliver(p,c,{watch,style:{S:[2.2,1.8,6,3.6,2.5]},max:110});
  assert(early&&inside);
  await c.ride({brake:1});
  for(let n=0;n<80;n++){
    await c.tick(8);
    if((await read()).v<.18)break;
  }
  const out=await snap('03-beyond');
  assert(out.v<.25&&out.rings===0&&!press.test(out.meter)&&out.ct===0);
  assert(out.meter.includes('漏了第一處')&&out.meter.includes('回頭'));
  await c.ride();await c.tick(4);
  await c.ride({brake:1});
  for(let n=0;n<180;n++){
    await c.tick(12);
    if(press.test((await read()).meter))break;
  }
  await c.ride();
  const back=await snap('04-back');
  assert(press.test(back.meter)&&!back.crash&&back.rings===0,'退回提示區後還能補按');
  await c.bell();await c.tick(6);
  const ring=await snap('05-ring');
  assert.equal(ring.rings,1);assert(ring.ct>4&&ring.meter.includes('響了'));
  await c.pause();await reload();await offer();await go(3);
  const resume=await snap('06-rejoin');
  assert.equal(resume.rings,1);assert(resume.ct>3.8,'冷卻時間應跟著讀回');
  await c.ride({brake:1});await c.tick(355);await c.ride();await c.bell();
  const twice=await snap('07-repeat');
  assert(twice.rings===1&&twice.ct>4,'同一處等到能再按也只算一次');
  await c.pause();await action('.ex-close');
  unchanged(await main(),story);
  assert.equal((await slot(3)).run.rings,1);
  console.log('CHECK',c.device,'過彎',out.i,'退回',back.i,'距離',Math.hypot(out.x-back.x,out.z-back.z).toFixed(2),'公尺');
}
for(const device of devices.split(','))await user(device,'out/extras/'+tag+'/turn-'+device,play);
