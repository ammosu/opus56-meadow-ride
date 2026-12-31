import { tr } from '../locale.js';
const effects={
  shift:['shift',.43,1],slide:['skid',.36,1],carve:['skid',.16,1.24],
  hop:['rattle',.23,1.1],splash:['splash',.5,1],sink:['splash',.62,.8],
  land:['impact',.36,1.2],bump:['impact',.29,1.45],crash:['impact',.69,.86],
  thud:['impact',.44,1],up:['rattle',.24,.9],clean:['shift',.19,1.24]
};

// 只在開始騎乘且開啟聲音時載入這條路線用得到的音檔。
export class ScenicSound {
  constructor(route,bike){
    this.route=route;
    this.bike=bike;
    this.loops=new Map();
    this.buffers=new Map();
    this.paused=true;
    this.elapsed=0;
    this.lastSkid=-1;
  }
  start(){
    if(this.ctx||this.dead)return;
    try{this.open(new AudioContext())}
    catch{this.dead=true}
  }
  open(ctx){
    this.ctx=ctx;
    this.paused=!ctx.startRendering;
    this.master=ctx.createDynamicsCompressor();
    this.master.threshold.value=-9;
    this.master.ratio.value=5;
    this.master.connect(ctx.destination);
    const {id,forest,glacier,river}=this.route;
    this.layers=[id,'air','chain','hub','score',forest?'dirt':'asphalt'];
    if(glacier)this.layers.push('dirt');
    if(river)this.layers.push('lapping');
    const names=['bell',...this.layers,'shift','rattle','impact','splash','skid'];
    this.ready=Promise.all(names.map(async name=>{
      try{
        const res=await fetch('./audio/scenic/'+name+'.mp3');
        if(!res.ok)throw Error(String(res.status));
        const buffer=await ctx.decodeAudioData(await res.arrayBuffer());
        this.buffers.set(name,buffer);
        if(this.paused)return;
        if(this.layers.includes(name))this.loop(name);
        if(name==='bell'&&this.pendingBell)this.event({type:'bell'});
      }catch(err){console.warn(tr("無法載入騎行音效"),name,err)}
    }));
  }
  pause(value){
    if(!this.ctx||value===this.paused)return;
    this.paused=value;
    if(value){
      this.pendingBell=false;
      this.ctx.suspend().catch(()=>{});
    }else{
      this.ctx.resume().catch(()=>{});
      for(const name of this.layers)if(this.buffers.has(name))this.loop(name);
    }
  }
  loop(name){
    if(this.loops.has(name))return;
    const ctx=this.ctx,src=ctx.createBufferSource(),gain=ctx.createGain();
    const pan=ctx.createStereoPanner();
    gain.gain.value=0;
    src.buffer=this.buffers.get(name);
    src.loop=true;
    if(name==='score')this.scoreStart=ctx.currentTime;
    src.connect(gain).connect(pan).connect(this.master);
    src.start();
    this.loops.set(name,{gain:gain.gain,rate:src.playbackRate,pan:pan.pan});
  }
  mix(name,volume,rate=1,pan=0){
    const layer=this.loops.get(name);
    if(!layer)return;
    const t=this.ctx.currentTime;
    layer.gain.setTargetAtTime(volume,t,name==='score'?1.2:.09);
    layer.rate.setTargetAtTime(rate,t,.11);
    layer.pan.setTargetAtTime(pan,t,.16);
  }
  event({type}){
    if(this.paused)return;
    const bell=type==='bell';
    const effect=bell?['bell',.68,this.bike==='city'?.94:this.bike==='road'?1.09:1]:effects[type];
    if(!effect)return;
    const [name,level,rate]=effect,ctx=this.ctx;
    const buffer=this.buffers.get(name);
    if(bell)this.pendingBell=!buffer;
    if(!buffer)return;
    if(name==='skid'){
      if(ctx.currentTime-this.lastSkid<.46)return;
      this.lastSkid=ctx.currentTime;
    }
    const src=ctx.createBufferSource(),gain=ctx.createGain();
    src.buffer=buffer;
    src.playbackRate.value=rate;
    gain.gain.value=level;
    src.connect(gain).connect(this.master);
    src.start();
  }
  update(dt,p,env,controls={}){
    if(this.paused)return;
    this.elapsed+=dt;
    if(this.elapsed<.03)return;
    this.elapsed=0;
    const {id,river,forest,glacier}=this.route;
    const {gust,waterPan,nearWater}=env;
    if(river){
      this.mix('river',.21);
      this.mix('lapping',nearWater*.47,1,waterPan);
    }else if(forest)this.mix(id,.38+.12*gust);
    else this.mix(id,glacier?.35:.47*nearWater,1,waterPan);
    // 曲子之間留一段只聽風景的時間。
    const duration=this.buffers.get('score')?.duration||60;
    const phase=(this.ctx.currentTime-this.scoreStart)%(2*duration);
    this.mix('score',phase<duration-3?.12:0);
    const speed=Math.min(1,p.speed/14),rolling=p.ground*Math.min(1,p.speed/4);
    const pedalling=p.cad>8&&!p.crash;
    this.mix('air',.07*gust+.18*speed*speed,.84+.32*speed);
    this.mix('asphalt',rolling*(glacier?.075:.15),.65+.65*speed);
    this.mix('dirt',rolling*(glacier?.13:.18),.69+.54*speed);
    this.mix('chain',pedalling?.095+.02*Math.cos(2*p.crank):0,Math.min(1.65,.48+p.cad/140));
    this.mix('hub',pedalling?0:.1*Math.min(1,p.speed/3),.45+speed);
    const braking=!!(controls.brake||controls.rear||p.skid>.45);
    if(braking&&!this.braking&&rolling>.4)this.event({type:p.skid>.45?'slide':'carve'});
    this.braking=braking;
  }
}
