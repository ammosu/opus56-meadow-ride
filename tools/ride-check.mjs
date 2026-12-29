// 在 repo 根目錄執行。瀏覽器組需先 npm run build 並於 PORT 啟動 preview。
import {spawnSync} from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';

const suites={
  terrain:['height-pack','meadow-clearance','fir-clearance','pasture-sight','herds','flock-ride','flock-flight',
    'cedar-ground','deer-feet','river-bank','river-clearance','cape-ground','scenic-geometry','scenic-floor'],
  handling:['bike-grip','hop-timing','scenic-edge','scenic-framing --all','scenic-framing --all --finish',
    'checkpoint','story-lines','surface-notice','test-physics'],
  inputs:['scenic-input','scenic-pad','scenic-menu','scenic-resume','scenic-recovery','scenic-layout','order-input',
    'island-controls','island-input','ui-navigation','pause-input','photo-controls'],
  saves:['trial-save','progress-save','storysave','island-save'],
  graphics:['samplers --strict','samplers --strict --island','samplers --strict --scenic','samplers --strict --glacier','scenic-perf'],
  story:['surface-ui','captions','roam-starts','ride-tips','flock-bell','sheep-step'],
  final:['scenic','scenic-play','glacier','chapters --strict']
};
const groups=process.argv.slice(2);
if(!groups.length||groups.some(g=>!Object.hasOwn(suites,g))){
  throw new Error('請指定測試組別 '+Object.keys(suites).join(' / '));
}
const PORT=process.env.PORT||'5199';
if(!/^\d{1,5}$/.test(PORT))throw new Error('請指定本機 preview 的連接埠');
const env={...process.env,PORT,BASE_URL:'http://127.0.0.1:'+PORT+'/',MAXB:'1'};
const localTime=()=>new Date().toLocaleString('zh-TW',{timeZone:'Asia/Taipei',hour12:false});
mkdirSync('out',{recursive:true});
for(const group of groups){
  const results=[];
  for(const task of suites[group]){
    const [name,...args]=task.split(' '),start=Date.now();
    const file='check-'+group+'-'+[name,...args].join('-').replaceAll('--','')+'.log';
    const time=localTime();
    const run=spawnSync(process.execPath,['tools/'+name+'.mjs',...args],
      {encoding:'utf8',env,windowsHide:true,maxBuffer:8*1024*1024,timeout:240000});
    const seconds=+((Date.now()-start)/1000).toFixed(1);
    const ok=run.status===0&&!run.error;
    if(!ok)process.exitCode=1;
    const body=[time,task,run.stdout,run.stderr,run.error?.message,run.signal].filter(Boolean).join('\n');
    writeFileSync('out/'+file,body);
    results.push({task,time,seconds,ok,code:run.status,file});
    writeFileSync('out/check-'+group+'.json',JSON.stringify(results,null,2)+'\n');
    console.log(time,task,ok?'PASS':'FAIL',seconds+'s');
    if(!ok)console.error(body.slice(-700));
  }
}
