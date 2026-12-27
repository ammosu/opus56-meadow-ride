// 在專案根目錄開啟 Vite（5298），依序執行以下指令。
// PORT=5298 MAXB=1 xvfb-run -a node tools/trailer.mjs look preview
// PORT=5298 MAXB=1 xvfb-run -a node tools/trailer.mjs rough v1
// PORT=5298 MAXB=1 xvfb-run -a node tools/trailer.mjs sound v1
// node tools/trailer.mjs mix v1
// 看過粗剪後以 rec final 取代 rough v1，sound final 重算音效。
// node tools/trailer.mjs deliver final 產出成片、剪接表和總表。需要 FFmpeg、Python 3、Pillow 和 Noto CJK。
// look / rough / rec 在目錄名後可接逗號分隔的鏡頭代號。僅更動混音時，可沿用各鏡頭的原始資料。
import {open} from './lib.mjs';
import {execFileSync,spawn,spawnSync} from 'node:child_process';
import fs from 'node:fs';
import {once} from 'node:events';

const [cmd='look',tag='test',ids='']=process.argv.slice(2);
if(cmd==='deliver'&&tag!=='final')throw Error('成片請使用 deliver final');
if(cmd==='mix'&&tag==='final')throw Error('粗剪請使用 final 以外的工作目錄名');
const root='out/trailer', D=root+'/work/'+tag;
const put=(file,x)=>fs.writeFileSync(D+'/'+file,JSON.stringify(x,null,file==='timeline.json'?2:0));
const get=file=>JSON.parse(fs.readFileSync(D+'/'+file,'utf8'));
fs.mkdirSync(D,{recursive:true});
const colors='setparams=range=limited:color_primaries=bt709:color_trc=bt709:colorspace=bt709';
const tags=['-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv',
  '-x264-params','colorprim=bt709:transfer=bt709:colormatrix=bt709'];
const ff=['-hide_banner','-loglevel','error','-y'];
const capture=async (p,w)=>{
  const T=await p.evaluate(()=>window.tr.timeline);put('timeline.json',T);
  const list=ids?ids.split(','):T.map(x=>x.id);
  const preview=cmd==='look',rows=[];
  for(const id of list){
    const from=Date.now(), n=await p.evaluate(spec=>window.tr.begin(...spec),id.split("~"));
    let sink,done;
    if(!preview) {
      // JPEG 是 BT.601 全範圍，在第一次編碼前轉換。保留高品質母帶供兩次編碼與微調。
      const child=spawn('ffmpeg',[...ff,'-f','image2pipe','-framerate','60','-c:v','mjpeg','-i','-',
        '-vf','scale=in_range=full:in_color_matrix=bt601:out_color_matrix=bt709:out_range=tv,format=yuv420p,'+colors,...tags,
        '-c:v','libx264','-preset','veryfast','-crf',w>1000?'11':'15','-threads','5',D+'/'+id+'.mp4'],
        {stdio:['pipe','inherit','inherit']});sink=child.stdin;done=once(child,'close');
    }
    let cur=0,lastFrame=null;const info=[];
    for(let i=0;i<(preview?6:n);i++){
      const target=preview?Math.round((n-1)*i/5):i;
      const s=await p.evaluate(count=>{let s; for(let j=0;j<count;j++)s=window.tr.frame(j>=count-10);return s;},target+1-cur);
      cur=target+1;
      if(preview||i%60===0||i===n-1)info.push(s.v+'/'+s.lean+(s.crash?'摔':'')+'@'+s.s+(id==='gate'?':'+s.door:''));
      const dest=D+'/'+id+'-'+i+'.jpg';
      const jpeg=()=>p.screenshot({type:'jpeg',quality:preview?89:w>1000?97:94});
      let data=await jpeg();
      // 顯示伺服器若尚未換頁，同一模擬時間重抓，禁止用上一格湊數。
      if(lastFrame?.equals(data)){
        await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
        data=await jpeg();
        if(lastFrame.equals(data))throw Error(id+' 重複影格 '+i);
      }
      lastFrame=data;
      if(preview){fs.writeFileSync(dest,data);rows.push(dest);}
      else if(!sink.write(data))await once(sink,'drain');
    }
    if(sink){sink.end(); if((await done)[0])throw Error('ffmpeg');}
    const log=await p.evaluate(()=>window.tr.finish());
    if(log.length!==n)throw Error('音畫格數不同 '+log.length+'/'+n);
    put(id+'.json',log);
    console.log(id,n,((Date.now()-from)/1000).toFixed(1)+'s',info.join(' '),log.flatMap((f,i)=>f.ev.map(e=>e.type+'@'+i)).slice(0,15).join(' '));
  }
  if(preview)for(let j=0;j<rows.length;j+=36){
    execFileSync('python3',['tools/sheet.py',D+'/look'+j/36+'.jpg',...rows.slice(j,j+36)],{env:{...process.env,CELL:'320x180',COLS:'6'}});
  }
};
async function browser(){
  const w=cmd==='rec'?1920:cmd==='rough'?960:cmd==='look'?768:320;
  const {p,b,errs}=await open('?manual=1&q=high',w,w*9/16);
  try{
    const gpu=await p.evaluate(async()=>{window.tr=await import('/tools/trailer-page.js');return window.tr.init();});
    console.log(gpu); if(/SwiftShader|llvmpipe/i.test(gpu[0]))throw Error('軟體繪圖');
    if(cmd==='sound')await sound(p);
    else await capture(p,w);
  } finally {
    await b.close(); console.log('console 錯誤與警告',errs.length);
    put(cmd+'-'+(ids.slice(0,60)||'all')+'-console.json',errs);
  }
  if(errs.length)process.exitCode=1;
}
if(['look','rough','rec','sound'].includes(cmd))await browser();

// 事件和連續環境聲共用一個 48 kHz 音場，讓上一鏡的殘響自然進到下一鏡。
// 城內只還原會動的資料，固定的車道與天窗位置直接使用同版遊戲的物件。
async function sound(p) {
  const t=get('timeline.json');
  const L=t.flatMap(s=>get(s.id+'.json'));
  if(L.length!==t.at(-1).end)throw Error('音軌長度錯誤');
  const pk=await p.evaluate(async L=>{
    const {Sound}=await import('/src/game/audio.js');
    const c=new OfflineAudioContext(2,L.length*800,48000);
    const a=new Sound();a.music=false;a.start(c);
    await a.loadSamples();
    a.mus.disconnect();a.padG.disconnect();
    // 混音專用推桿。遊戲原本給耳機的風、溪水和棘輪在影片裡會把短促的事件吃掉。
    const set=a.set.bind(a),bird=a.bird.bind(a),burst=a.burst.bind(a),glass=a.glass.bind(a);
    const trims=new Map(Object.entries({windL:.57,windR:.57,blow:.21,hiss:.52,water:.081,rat:.39,grit:.55,bugs:.3,bugs2:.28,leaf:.63,stem:.55,
      hum:.67,hum2:.56,hum3:.56,chain:.55,skid:.56}).map(([k,v])=>[a[k].g,v]));
    a.set=(p,v,t)=>set(p,v*(trims.get(p)??1),t);
    a.bird=k=>bird(k*.18);
    let eventLevel=1, gate=false;
    a.burst=o=>{
      // 原版的門聲以低頻為主，拉出門軌摩擦的中頻，小喇叭也能聽到。
      const balance=gate?(o.buf==='crunch'?4.8:o.f===70?.80:1):1;
      burst({...o,g:(o.g??.3)*eventLevel*balance});
    };
    a.glass=(f,at,d,g)=>glass(f,at,d,g*eventLevel);
    const path=window.__game.game.W3.city;
    const feed=i=>{
      for(const f of L.slice(i,i+2)){
        const r=f.v.city;
        if(r){Object.assign(path,r.path);r.path=path;}
        for(const e of f.ev){
          if(e.city)e.city.path=path;
          eventLevel=({bell:e.city?1.8:2.2,beacon:1.78,clink:1.44,crash:1.62,gate:1.87,bellFar:1.1,
            hoop:1.65,rattle:.66,shift:.74,slide:.76,thud:1.22})[e.type]??1;
          gate=e.type==='gate';
          a.event(e,f.p); eventLevel=1;gate=false;
        }
        a.rain=f.rain;
        // 讓雨點底下也有葉面細雨，沿用溫室音場使用的高通草聲。
        if(!a.rainBed)a.rainBed=a.loop('rustle',[['highpass',2176],['lowpass',8431]],.384);
        a.set(a.rainBed.g,.105*f.rain,.22);
        a.update(1/60,f.p,f.v);
        if(a.rooms&&!trims.has(a.rooms.flow.g)){
          trims.set(a.rooms.flow.g,.50);trims.set(a.rooms.canopy.g,.59);
        }
      }
    };
    for(let i=2;i<L.length;i+=2)c.suspend(i/60).then(()=>{feed(i);c.resume();});
    feed(0);
    const buf=await c.startRendering(),l=buf.getChannelData(0),r=buf.getChannelData(1);
    let peak=0;const v=new Float32Array(l.length*2);
    for(let j=0;j<l.length;j++){
      v[j*2]=l[j];v[j*2+1]=r[j];peak=Math.max(peak,Math.abs(l[j]),Math.abs(r[j]));
    }
    window.pcm=new Uint8Array(v.buffer);return peak;
  },L);
  if(!Number.isFinite(pk)||pk<.001)throw Error('離線重算失敗');
  const dest=fs.createWriteStream(D+'/effects.f32');
  for(let i=0;i<L.length*6400;i+=2**20) {
    const b=await p.evaluate(i=>{
      const u=window.pcm.subarray(i,i+2**20);let s='';
      for(let j=0;j<u.length;j+=16384)s+=String.fromCharCode(...u.subarray(j,j+16384));
      return btoa(s);
    },i);
    dest.write(Buffer.from(b,'base64'));
  }
  dest.end();await once(dest,'finish');console.log('離線原始音效峰值',pk);
}

const SR=48000, frames=s=>Math.round(s*SR);
const run=(args,o={})=>execFileSync('ffmpeg',[...ff,...args],{maxBuffer:64*1024*1024,...o});
const raw=['-f','f32le','-ar','48000','-ac','2'];
const readF32=f=>{const b=fs.readFileSync(D+'/'+f+'.f32');return new Float32Array(b.buffer,b.byteOffset,b.length/4);};
const toFile=(n,x)=>fs.writeFileSync(D+'/'+n+'.f32',Buffer.from(x.buffer));
const ffReport=(args)=>{
  // loudnorm 的分析通過 192 kHz 取樣，同時報整合響度和真實峰值。
  const out=spawnSync('ffmpeg',['-hide_banner','-nostats',...args,'-af','loudnorm=I=-14:TP=-1.5:LRA=12:print_format=json','-f','null','-'],
    {stdio:['ignore','ignore','pipe']});
  if(out.status)throw Error(out.stderr.toString());
  return JSON.parse(out.stderr.toString().match(/\{[^{}]+\}/g).at(-1));
};
const music=[
  // 逐個音頭對齊。anchor 是樂句在片中的時間，source 是原檔中的對應秒數。
  // 例如光路第一個彎落在 skyway 44.62 s，收箱後只留 ending 的最後一音。
  {file:'ride_a',anchor:0,source:0,levels:[[0,-90],[.035,4],[3,4],[6.7,1],[13.7,1],[15.32,.3],[16.0,-1],[18,-1],[19.22,-1],[19.48,-5],[20.32,-5],[21.3,1.8],[24.8,1.8],[25.25,-1],[27.75,0],[29.4,-1],[30.48,-5],[31.3,-36],[31.6,-90]]},
  {file:'rain',anchor:30.68,source:6.69,levels:[[29.7,-90],[30.55,-4.5],[31,-4.5],[32.98,-3],[34.28,-6],[35.63,-90]]},
  {file:'skyway',anchor:38.58,source:44.62,levels:[[32.72,-90],[33.45,-14],[34.35,0],[37.76,1],[38.52,3.8],[42.85,3.8],[43.44,0],[45.64,1.2],[46.99,1.5],[47.82,-3],[48.98,-40],[49.34,-90]]},
  {file:'city',anchor:47.82,source:6.22,levels:[[46.33,-90],[47.08,-10],[47.76,.55],[50.6,1.7],[53.83,3],[54.88,-1],[55.55,-12],[56.22,-90]]},
  {file:'meet',anchor:55.32,source:6.24,levels:[[54.4,-90],[55.14,-1.8],[56.12,-1.8],[57,-1],[58.7,-1],[59.59,-5],[60.3,-20],[60.68,-90]]},
  {file:'ending',anchor:59.82,source:68.54,levels:[[59.13,-90],[59.5,-19],[59.76,4],[59.82,4],[60.16,8],[61.56,8],[62,3],[62.6,-58],[62.68,-90]]}
];
// 音量曲線以秒及 dB 表示。平滑地移動推桿，讓撞擊和門軌聲露出來。
const effects=[[0,-90],[.12,-8],[3.98,-8],[4.7,-5],[14.94,-5],[15.52,-8],[15.65,-3.8],[16,-3.8],[16.7,-8],[18.96,-10],[19.43,-4],[20.12,-5],[20.9,-11],[24.79,-12],[25.23,-9],[25.68,-5.8],[27.29,-4],[29.74,-3],[30.56,-5],[33.41,-6],[34.15,-3],[38,-3],[38.71,-13],[41.28,-13],[41.65,-8.7],[42.14,-10],[42.98,-12],[43.39,-9],[44.08,-6],[45.62,-6],[46.13,-9.5],[47.86,-8],[48.48,-5.5],[49.14,-6],[50,-11],[55.32,-11],[56.09,-6],[59.5,-6],[59.83,-18],[60.8,-21],[61.8,-28],[62.66,-90]];
function add(out,src,offset,levels) {
  const ofs=frames(offset);
  for(let j=1;j<levels.length;j++){
    const [a,x]=levels[j-1], [b,y]=levels[j];
    const l=frames(a),r=frames(b),g0=10**(x/20),g1=10**(y/20);
    const max=Math.min(r,out.length/2,ofs+src.length/2);
    for(let i=Math.max(l,ofs,0);i<max;i++){
      const u=(i-l)/(r-l), gain=g0+(g1-g0)*(.5-.5*Math.cos(Math.PI*u));
      out[2*i]+=src[2*(i-ofs)]*gain;out[2*i+1]+=src[2*(i-ofs)+1]*gain;
    }
  }
}
function premix(){
  const S=readF32('effects'), m=new Float32Array(S.length);
  for(const {file,anchor,source,levels} of music){
    const b=run(['-i','out/sound/raw/'+file+'.wav',...raw,'pipe:1']);
    add(m,new Float32Array(b.buffer,b.byteOffset,b.length/4),anchor-source,levels);
  }
  toFile('score',m);
  add(m,S,0,effects);
  toFile('premix',m);
}
function master() {
  premix();
  const input=[...raw,'-i',D+'/premix.f32'];
  const loud=ffReport(input);console.log('混音',loud.input_i,loud.input_tp);
  const gain=-13.85-Number(loud.input_i), limit=.79;
  run([...input,'-af',`aresample=192000,volume=${gain}dB,alimiter=limit=${limit}:attack=5:release=75:level=false:latency=true,aresample=48000`,
    '-c:a','pcm_s24le',D+'/master.wav']);
}
function render(delivery){
  const t=get('timeline.json'),N=t.at(-1).end;
  fs.writeFileSync(D+'/list.txt',t.map(s=>"file '"+s.id+".mp4'").join('\n'));
  const base=['-f','concat','-safe','0','-i',D+'/list.txt'];
  const vid=['-map','0:v','-vf','settb=expr=1/60,setpts=N,'+colors,'-r','60','-c:v','libx264','-pix_fmt','yuv420p',
    ...tags,'-threads','8','-g','240'];
  const rate=delivery?['-preset','slow','-b:v',Math.floor(674000/(N/60))+'k','-maxrate','20M','-bufsize','28M','-passlogfile',D+'/bitrate']:['-preset','veryfast','-crf','16'];
  if(delivery)run([...base,...vid,...rate,'-pass','1','-an','-f','null','-'],{stdio:'inherit'});
  const dest=delivery?root+'/trailer.mp4':D+'/cut.mp4';
  run([...base,'-i',D+'/master.wav',...vid,...rate,...(delivery?['-pass','2']:[]),'-map','1:a',
    '-ar','48000','-c:a','aac','-b:a','192k','-movflags','+faststart',dest],{stdio:'inherit'});
  const loud=ffReport(['-i',dest]);put('loudness.json',loud);
  console.log(dest,fs.statSync(dest).size,N,loud.input_i,'LUFS',loud.input_tp,'dBTP');
}
if(cmd==='master')master();
if(cmd==='mix'||cmd==='deliver'){master();render(cmd==='deliver');}

// 時間碼一律 60 格非落格，所有區間含起點、不含終點。
const sec=k=>+(k/60).toFixed(6);
function tc(k) {
  return [Math.floor(k/216000),Math.floor(k/3600)%60,Math.floor(k/60)%60,k%60]
    .map(n=>String(n).padStart(2,'0')).join(':');
}
function interval(a,b){
  return {startFrame:a,endFrame:b,start:tc(a),end:tc(b),startSec:sec(a),endSec:sec(b),duration:sec(b-a)};
}
function manifest(){
  const T=get('timeline.json'),N=T.at(-1).end;
  const cues=music.map(({file,anchor,source,levels})=>{
    const start=levels[0][0],end=levels.at(-1)[0],pos=t=>+(t+source-anchor).toFixed(5);
    return {file:file+'.wav',start,end,sourceStart:pos(start),sourceEnd:pos(end),anchor,source,levels};
  });
  const shots=T.map(({id,desc,start,end},i)=>{
    const log=get(id+'.json'), subtitles=[],events=[];
    if(log.length!==end-start)throw Error('格數不符 '+id);
    let now;
    for(const [j,r] of log.entries()){
      const k=start+j;
      for(const e of r.ev)if(['bell','bellFar','gate','jolt','crash','beacon','clink','hoop','thud'].includes(e.type))
        events.push({type:e.type,frame:k,tc:tc(k)});
      const [speaker,text,from,alpha]=r.subtitle||[];
      if(!text){now=null;continue;}
      if(!now||text!==now.text){
        now={speaker,text,from:from||undefined,startFrame:k,readableFrames:0};subtitles.push(now);
      }
      now.endFrame=k+1;
      if(alpha>=.9)now.readableFrames++;
    }
    for(const sub of subtitles)Object.assign(sub,interval(sub.startFrame,sub.endFrame),{readableSeconds:sec(sub.readableFrames)});
    const tracks=cues.filter(c=>c.end>sec(start)&&c.start<sec(end)).map(c=>{
      const first=Math.max(sec(start),c.start), last=Math.min(sec(end),c.end);
      return {file:c.file,start:first,end:last,sourceStart:+(first+c.source-c.anchor).toFixed(5),sourceEnd:+(last+c.source-c.anchor).toFixed(5)};
    });
    return {number:i+1,id,content:desc,...interval(start,end),music:tracks,subtitles,events};
  });
  const msg={title:'草原騎行：順風行　第一章',fps:60,frameCount:N,duration:sec(N),end:tc(N),
    timecode:'HH:MM:SS:FF，60 fps，從第 0 格起算。結束格不包含在該鏡頭內。',
    subtitles:'依原版字幕介面逐格記錄。duration 包含淡入淡出，readableSeconds 只計不透明度達 90% 的時間。',
    musicSource:'out/sound/raw/',musicNote:'時間單位為秒。source 為原檔中對準影片 anchor 的樂句起音。levels 為混音前的時間與增益（dB）。',
    soundNote:'依遊戲的逐格事件離線重算，關閉合成長音。井邊的門沿用錨座的 gate 聲，在門開到底時加上遊戲的 jolt 聲。',
    cues,shots};
  fs.writeFileSync(tag==='final'?root+'/cut.json':D+'/cut.json',JSON.stringify(msg,null,2)+'\n');
}
if(cmd==='manifest'||cmd==='deliver'||cmd==='mix')manifest();

// 沿用 tools/sheet.py 的 Pillow，從已壓好的影片選格。時間碼顯示該鏡的起點。
if(cmd==='sheet'||cmd==='deliver')execFileSync('python3',['-c',String.raw`
"""從交付檔直接解碼，鏡頭起點和片長用同一套時間碼。"""
import json,sys,subprocess as sp
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
tag=sys.argv[1]
D=Path('out/trailer/work')/tag
R=D.parent.parent if tag=='final' else D
F=R/('trailer.mp4' if tag=='final' else 'cut.mp4')
M=json.load(open(R/'cut.json'));T=M['shots']
seconds=[.96,1.32,1.28,1.58,1.61,1.66,1.66,1.68,1.90,2.59,1.26,1.4,2.18,2.68,.65,2.33,4.41,1.47]
labels='山坡與浮島 山頂村 綁貨 地上人 髮夾彎 翻車 陣雨 夕陽 石桌交割 早到的窗影 夜雨與收據 第五趟 光路 井邊開門 井壁與核心 溫室 收貨窗 片名'.split()
pick=[s['startFrame']+round(t*60) for t,s in zip(seconds,T)]
assert all(s['startFrame']<=k<s['endFrame'] for k,s in zip(pick,T))
width=576;height=324;gap=24;pad=40;top=136;row=394
bg='#111b1e'; ivory='#f4f1e8'; sand='#f4ce8c';sage='#a9bfbb'
W=2*pad+2*gap+3*width;H=top+row*6+10
A=Image.new('RGB',(W,H),bg); pen=ImageDraw.Draw(A)
path='/usr/share/fonts/opentype/noto/'
font=lambda name,n:ImageFont.truetype(path+'Noto'+name+'.ttc',n,index=3)
head=font('SerifCJK-Medium',46); small=font('SansCJK-Regular',21); body=font('SansCJK-Medium',23)
mono=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf',21)
pen.text((pad,57),M['title'],fill=ivory,font=head,anchor='lm')
pen.text((W-pad,57),'分鏡總表     /     18 鏡       '+M['end']+'       '+('1920 × 1080' if tag=='final' else '960 × 540')+'    60 fps',fill=sage,font=small,anchor='rm')
pen.line((pad,108,W-pad,108),fill='#718883',width=1)
sel='select='+'+'.join('eq(n\\,%d)'%i for i in pick)
p=sp.Popen(['ffmpeg','-v','error','-threads','6','-i',str(F),'-vf',sel+',scale=576:324:in_color_matrix=bt709:in_range=tv:flags=lanczos','-fps_mode','passthrough','-pix_fmt','rgb24','-f','rawvideo','-'],stdout=sp.PIPE)
for i,s in enumerate(T):
 b=p.stdout.read(width*height*3)
 im=Image.frombytes('RGB',(width,height),b)
 x=pad+(width+gap)*(i%3);y=top+row*(i//3)
 A.paste(im,(x,y));l=y+height+25
 pen.text((x,l),f'{i+1:02}',font=mono,fill=sand,anchor='lm')
 pen.text((x+48,l),labels[i],font=body,fill=ivory,anchor='lm')
 pen.text((x+width,l),s['start']+'   /   %.2f s'%s['duration'],font=mono,fill=sage,anchor='rm')
assert not p.stdout.read() and not p.wait()
A.save(R/'trailer_sheet.jpg',quality=95,subsampling=0)
A.thumbnail((1152,1600));A.save(D/'sheet-small.jpg',quality=87)
`,tag],{stdio:'inherit'});
