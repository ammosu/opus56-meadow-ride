// PORT=5278 MAXB=1 node tools/cityaudio.mjs。主程式同一份 Web Audio，離線輸出，不開揚聲器。
// 各處停車再按鈴，用相同亂數種子的乾聲與反射聲逐樣本相減，量出回音，不拿輸入增益冒充音量。
import { LIFT_SECONDS, LIFT_RATE } from '../src/game/city-ride.js';
import { open } from './lib.mjs';
import { mkdirSync,writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const dir='out/city/sound';mkdirSync(dir,{recursive:true});
const {b,p,errs}=await open('?mode=story&manual=1',320,180);
const tests=[
  ['well',151], ['low',322], ['hall',415], ['leaves',565], ['bloom',735],
  ['gallery',824], ['deck',894], ['bend',942], ['port',969.9],
  ['tap',806.85,'doorbell'], ['meet',910.7,'meet',9.6], ['lift',969.9,'lift',LIFT_SECONDS+2.5],
  ['black',0,'freewheel'], ['ride',512,'ride'], ['outside',0,'outside']
];
const test=async ([id,s,kind='bell',duration=5.5],rate=44100,omit=false)=>p.evaluate(async ({s,kind,duration,rate,omit,liftRate})=>{
  // 直接測目前頁面載入的版本，打包預覽沒有 /src 路徑。
  const Sound=__game.game.sound.constructor;
  const route=__game.game.W3.city;
  const ctx=new OfflineAudioContext(2,Math.floor(rate*duration),rate);
  const sound=new Sound(); sound.music=true;sound.start(ctx);if(!sound.ctx)throw Error('AudioContext');
  let birds=0,notes=0;sound.bird=()=>birds++;sound.note=()=>notes++;
  const x={speed:kind==='ride'?6.8:0,ground:1,surf:'path',grass:0,cad:kind==='ride'?61:0,crank:0,skid:0};
  const outside=kind==='freewheel'||kind==='outside',r={path:route,meet:0,lift:0};
  const env={gust:.357,night:.217,cold:0,finale:0,nearWater:0,mute:false,card:kind==='freewheel',city:outside?null:r};
  route.s=s;route.dy=0;
  if(!outside)sound.update(.05,x,env);
  const dry=kind==='dry';

  let hit=false,max=0;
  const action=kind==='meet'||kind==='lift';
  for(let i=1;i<duration*25-1;i++) {
    const t=i/25;
    ctx.suspend(t).then(()=>{
      const step=Math.max(0,t-2);
      if(kind==='meet')r.meet=step;
      if(kind==='lift'){
        r.lift=step*liftRate;
        const u=Math.min(1,Math.max(0,(r.lift-1)/10));
        route.dy=route.rise*u*u*(3-2*u);
      }
      if(kind==='ride'){route.s=s+6.8*t;x.crank=t*6.283;}
      sound.update(.04,x,env);
      if(t>=2.4&&!hit&&!action&&kind!=='ride'&&kind!=='outside'){
        hit=true;if(dry) sound.rooms.send.gain.value=0; if(!omit)sound.event({type:dry?'bell':kind,city:env.city},x);
      }
      ctx.resume();
    });
  }
  const result=await ctx.startRendering(),L=result.getChannelData(0),R=result.getChannelData(1);
  const pcm=new Int16Array(L.length*2);
  for(let i=0;i<L.length;i++) {
    max=Math.max(max,Math.abs(L[i]),Math.abs(R[i])); pcm[2*i]=L[i]*32767;pcm[2*i+1]=R[i]*32767;
  }
  if(!Number.isFinite(max)) throw Error('無效波形');
  const u=new Uint8Array(pcm.buffer);let raw='';
  for(let k=0;k<u.length;k+=16384)raw+=String.fromCharCode(...u.subarray(k,k+16384));
  return {raw:btoa(raw),birds,notes,size:L.length,max};
},{s,kind,duration,rate,omit,liftRate:LIFT_RATE});
function samples(id,r,sr){
  const pcm=Buffer.from(r.raw,'base64');
  if(id) {
    const h=Buffer.alloc(44);
    h.write('RIFF');h.writeUInt32LE(36+pcm.length,4);h.write('WAVEfmt ',8);h.writeUInt32LE(16,16);
    h.writeUInt16LE(1,20);h.writeUInt16LE(2,22);h.writeUInt32LE(sr,24);h.writeUInt32LE(4*sr,28);
    h.writeUInt16LE(4,32);h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(pcm.length,40);
    writeFileSync(dir+'/'+id+'-'+sr+'.wav',Buffer.concat([h,pcm]));
  }
  return new Int16Array(pcm.buffer,pcm.byteOffset,pcm.length/2);
}
const db=x=>20*Math.log10(x+1e-8);
function measure(sr,x,start,end,y){
  let sum=0,n=0,hi=0,bass=0,L=0,R=0,max=0;
  const a=Math.exp(-2*Math.PI*165/sr);
  for(let i=2*Math.round(sr*start);i<Math.min(x.length,2*Math.round(sr*end));i+=2){
    const l=(x[i]-(y?.[i]||0))/32767,r=(x[i+1]-(y?.[i+1]||0))/32767;
    sum+=l*l+r*r;n+=2;L=a*L+(1-a)*l;R=a*R+(1-a)*r;bass+=L*L+R*R;
    hi+=(l-r)*(l-r);max=Math.max(max,Math.abs(l),Math.abs(r));
  }
  return {rms:db(Math.sqrt(sum/n)),bass:bass/(sum||1),width:hi/(sum||1),peak:db(max)};
}
let runs=0,echoes=0,total=0,bad=0;
try{
  for(const sr of [44100,48000]){
    const stats={};
    for(const t of tests){
      const [id,s,kind='bell',duration=5.5]=t;
      if(sr===48000 && !['well','hall','leaves','lift','deck'].includes(id))continue;
      const r=await test(t,sr), a=samples(id,r,sr),bg=measure(sr,a,1.1,2.36),all=measure(sr,a,.1,duration);
      stats[id]=bg;
      let report=[id.padEnd(9),sr,'底噪',bg.rms.toFixed(1),'低頻%',(bg.bass*100).toFixed(1),'峰',all.peak.toFixed(1)];
      if(r.max>.96||all.rms < -65||id!=='outside'&&(r.notes||r.birds)){report.push('峰/音樂/鳥',r.max,r.notes,r.birds);bad++;}
      if(kind==='bell') {
        const ref=await test([id,s,'dry'],sr),dry=samples(null,ref,sr);
        const diff=measure(sr,a,2.5,3.34,dry),tail=measure(sr,a,2.875,3.26,dry);
        const gap=measure(sr,a,.5,2.4,dry),lift=measure(sr,a,2.4,2.648).rms-bg.rms;
        report.push('按鈴',lift.toFixed(2),'回音',diff.rms.toFixed(2),'尾',tail.rms.toFixed(2),'左右差',diff.width.toFixed(3),'前差',gap.rms.toFixed(1));
        // 前段容許 16-bit PCM 的最低有效位。實際殘響仍須高於兩次輸出的量化誤差至少 40 dB。
        if(diff.rms < -80 || tail.rms < -88 || gap.rms > db(1/32767) || diff.rms-gap.rms<40 || lift < 3 || diff.width < .007)bad++;
        echoes++;
      }
      if(kind==='freewheel'||kind==='doorbell') {
        const quiet=samples(null,await test(t,sr,true),sr);
        const fx=measure(sr,a,2.4,kind==='freewheel'?3.4:2.8,quiet);
        const more=fx.peak-bg.rms;
        report.push('事件',fx.rms.toFixed(1),'近峰差',more.toFixed(1));if(more<6||fx.rms<bg.rms-9)bad++;
      }
      console.log(report.join(' '));total+=r.size;runs++;
    }
    assert(stats.well.bass>stats.leaves.bass);
  }
  console.log('聲場',runs,'乾濕比對',echoes,'取樣',total,'異常',bad,'console',errs.length);
  assert(total>0 && echoes>0 && runs>0 && !bad && !errs.length);
}finally{await b.close();}
