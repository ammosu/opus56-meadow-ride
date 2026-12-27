// 原版存於 out/extras/baseline。用相同 60 Hz 起點，在兩版都送完五趟再比。
// xvfb-run -a node tools/extras-compare.mjs fixed key,pad,touch out/build
import {preview} from 'vite';
import {spawn} from 'node:child_process';
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {fingerprint} from './extras-builds.mjs';
import assert from 'node:assert/strict';
const args=process.argv.slice(2);
const [tag='fixed',devices='key',after='out/build',before='out/extras/baseline']=args.filter(a=>a!=='--resume');
assert(/^[\w-]+$/.test(tag));
mkdirSync('out/extras/'+tag,{recursive:true});
async function tour(folder,clock,device){
  const label=tag+'-'+clock;
  assert(['key','pad','touch'].includes(device));
  const drivers=['extras-compare','extras-tour','extras-input','hand'];
  const build=fingerprint(folder,drivers);
  const file='out/extras/'+tag+'/'+device+'-'+clock+'.json';
  if(args.includes('--resume')&&existsSync(file)){
    const old=JSON.parse(readFileSync(file,'utf8'));
    assert(old.build===build&&old.legs.length===6,'成品或操作已變動，請換一個名稱重測');
    console.log('沿用已跑完的整章',label,device,build.slice(0,12));
    return old.legs;
  }
  const server=await preview({configFile:false,build:{outDir:folder},preview:{host:'127.0.0.1',port:0,strictPort:true}});
  try{
    const port=server.httpServer.address().port;
    console.log(label,folder,device,port);
    await new Promise((resolve,reject)=>{
      const run=spawn(process.execPath,['tools/extras-tour.mjs',label,device,'5',clock],
        {env:{...process.env,PORT:String(port)},stdio:'inherit'});
      run.on('error',reject);
      run.on('close',code=>code===0?resolve():reject(new Error('騎乘檢查未通過 '+code)));
    });
    const events=JSON.parse(readFileSync('out/extras/'+label+'/'+device+'/tour.json','utf8'));
    const legs=events.filter(([a])=>a.startsWith('交貨')||a==='第二輪上路').map(([a,st,data])=>{
      const {seconds,q,falls,left,right,brake,pedal,peak,firstBrake,firstFall,stages,measures,signature}=data;
      assert(measures>1&&signature?.length===64);
      const {x,z}=st;
      return {a,seconds,q,falls,left,right,brake,pedal,peak,firstBrake,firstFall,x,z,stages,measures,signature};
    });
    assert.equal(legs.length,6);
    assert.equal(fingerprint(folder,drivers),build,'騎乘時成品有變動');
    writeFileSync(file,JSON.stringify({build,legs},null,2));
    return legs;
  }finally{await server.close();}
}
for(const device of devices.split(',')){
  const base=await tour(before,'baseline',device);
  const next=await tour(after,'new',device);
  const pairs=base.map((orig,n)=>({orig,now:next[n]}));
  writeFileSync('out/extras/'+tag+'/'+device+'.json',JSON.stringify(pairs,null,2));
  for(const {orig,now} of pairs) {
    console.log('比對',device,orig.a,orig.seconds.toFixed(3),now.seconds.toFixed(3),orig.q.toFixed(5),now.q.toFixed(5),orig.falls,now.falls);
  }
  assert.deepEqual(next,base);
  console.log('PASS',device,'五趟和再出發四十五秒逐項相同，共',next.reduce((n,s)=>n+s.measures,0),'筆樣本');
}
