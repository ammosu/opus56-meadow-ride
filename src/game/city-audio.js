// 城內聽得見的開口和機械。里程取同一層的車道，隔壁層的水與地面的羊群都不會漏進來。
import { clamp, smooth } from '../core/noise.js';
import { LIFT, LIFT_RATE, RELEASE } from './city-ride.js';

export function acoustics(ride) {
  const c=ride.path, s=c.s;
  const inside=smooth(2,21,s)*smooth(c.rise-.04,c.rise-7.74,c.dy);
  const well=smooth(c.hall+4,c.hall-13,s)*inside;
  const garden=smooth(c.garden-9,c.garden+11,s)*smooth(c.south+37,c.south+21,s);
  const deck=smooth(c.deck-15,c.deck+1,s)*smooth(c.desk+26,c.desk+14,s);
  const lift=smooth(c.len-23,c.len-6,s)*inside;
  const hall=Math.max(0,inside-well-garden-deck-lift);
  const drive=smooth(1,2.93,ride.lift)*smooth(LIFT-1,LIFT-3.145,ride.lift);
  // 長廊有短促的側壁反射，井壁、水面和中空井道則有較慢的回聲。
  return { inside, well, garden, deck, hall, lift, drive, out: 1-inside,
    near:.69*well+.93*hall+.28*garden+.28*deck+.764*lift,
    far:.936*well+.634*hall+.195*garden+.37*deck+.663*lift };
}
function reflect(sound, taps) {
  const {ctx:c,G,F}=sound, input=G(0);
  for(const [delay,gain,pan,hz] of taps){
    const d=c.createDelay(.8), side=c.createStereoPanner();
    d.delayTime.value=delay;side.pan.value=pan;
    input.connect(d).connect(F('lowpass',hz,.502)).connect(G(gain)).connect(side).connect(sound.master);
    side.connect(G(.517)).connect(sound.rev);
  }
  return input;
}
const nearTaps=[[.034,.421,-.63,6850],[.073,.266,.71,4180],[.159,.324,-.39,3072],[.291,.182,.461,3070]];
const farTaps=[[.131,.286,.39,4580],[.237,.383,-.533,4670],[.411,.278,.548,3120],[.643,.172,-.563,2200]];
// 木頭碰上黃銅，兩個時間相近、力度不同的短擊。敲木、車台扣件和杖尖都走這一組雜訊。
function knock(B,k,pan,at=0,base=435) {
  B({f:base*.564,q:.97,d:.153,g:k*.86,at,pan,buf:'brown',rev:.45});
  B({f:base*1.12,q:1.73,d:.117,g:k*.56,at,pan,rev:.51});
  B({f:base*3.83,q:1.44,d:.042,g:k*.34,at:at+.008,pan,rev:.36});
}
export class CityAudio {
  constructor(sound) {
    const G=sound.G, F=sound.F, loop=sound.loop;
    this.sound=sound;
    this.near=reflect(sound,nearTaps);this.far=reflect(sound,farTaps);
    this.send=G(1); this.send.connect(this.near);this.send.connect(this.far);
    this.bike=G(0);
    for(const src of [sound.tyre,sound.skid,sound.rat,sound.chain])src.out.connect(this.bike);
    sound.samples?.bike.connect(this.bike);
    this.bike.connect(F('highpass',118)).connect(this.send);
    this.bike.connect(G(.54)).connect(sound.rev);
    // 共用已經合成好的長雜訊。濾出井裡的厚水聲、管中的風、葉面細雨與升降台的齒輪。
    this.flow=loop('water',[['lowpass',2250],['highpass',184]],-.49);
    this.air=loop('wind',[['bandpass',191,1.16],['highpass',78]],.37);
    this.pipe=loop('brown',[['bandpass',93,2.29],['lowpass',213]],-.24);
    this.drip=loop('stems',[['highpass',843],['lowpass',6630]],.69);
    this.canopy=loop('water',[['highpass',1450],['lowpass',7100]],-.558);
    this.fine=loop('rustle',[['highpass',2176],['lowpass',8431]],.384);
    this.pawl=loop('link',[['highpass',230],['lowpass',2335]],.45);
    this.drawer=loop('crunch',[['lowpass',1899],['highpass',219]],.61);
    for(const src of [this.flow,this.drip,this.pawl,this.drawer])src.out.connect(G(.19)).connect(sound.rev);
    this.live=false;
    this.last=0;this.meet=this.lift=0;
  }
  burst(o) { this.sound.burst({...o,send:this.send}); }
  ring(ride,visitor=false) {
    const x=acoustics(ride), c=this.sound.ctx;
    // 即使剛讀檔、環境聲尚未淡入，第一下鈴聲也有回音。
    this.near.gain.setValueAtTime(Math.max(.315,x.near),c.currentTime);
    this.far.gain.setValueAtTime(Math.max(.158,x.far),c.currentTime);
    const pan=visitor?.63:-.102, scale=visitor?1.244:2.493;
    if (!visitor && this.sound.samples?.shot('bell', .57, pan, .39, 1, this.send)) return;
    for(const [at,w] of [[0,1],[visitor?.117:.139,.692]]) {
      const g=scale*w;
      this.burst({f:3791,q:.61,d:.027,g:.376*g,at,pan,rev:.53});
      this.burst({f:718,q:2.86,d:.061,g:.19*g,at,pan,rev:.433});
      for(const [f,q,d,k] of [[2047,107,1.826,.435],[3067,115,1.238,.217],[4549,74,.764,.126],[6297,91,.576,.104]]) {
        this.burst({f:f*(visitor?.944:1),q,d,g:k*g,at:at+.004,pan,rev:.616});
      }
    }
  }
  quiet() {
    if(!this.live)return;
    this.live=false;
    for(const q of [this.flow,this.drip,this.air,this.pipe,this.canopy,this.fine,this.pawl,this.drawer])this.sound.set(q.g,0,.24);
    this.sound.set(this.bike.gain,0,.169);
    this.meet=this.lift=0;
  }
  update(ride,p,x) {
    const a=this.sound,T=a.ctx.currentTime,S=(q,v,t=.19)=>a.set(q,v,t);
    const {well,hall,garden,deck,lift,drive}=x, c=ride.path, s=c.s;
    const beat=.55+.45*Math.sin(T*.56)*Math.sin(.944*T);
    const rib=.45+.55*Math.cos((s-c.turn)*6/c.r);
    const below=smooth(32,326,s);
    S(this.near.gain,Math.max(.315,x.near)); S(this.far.gain,Math.max(.158,x.far));
    S(this.bike.gain,.63*hall+.314*well+.466*lift+.157*garden+.274*deck);
    S(this.air.g,.169*hall+.183*lift+.419*deck+.124*well+.496*drive);
    S(this.air.f[0].frequency,148+46*hall+72*deck+156*drive+42*beat,.631);
    S(this.pipe.g,(.073+.023*rib+.037*below)*well+.087*hall+.076*deck+.17*lift+.428*drive);
    S(this.pipe.f[0].frequency,74+29*beat+drive*64,.462);
    S(this.flow.g,well*(.073+.026*below+.018*beat)+.036*deck);
    S(this.flow.r,.752+.044*beat+.059*below);
    S(this.flow.pan,-.56+.167*rib+.504*deck);
    // 走到採光井下面那段雨落在大片葉子上，遠處的水聲先到，細碎的水點晚一點進來。
    let roof=0;
    if(garden)for(const q of c.lights)roof=Math.max(roof,smooth(29,4.3,Math.abs(s-q.s)));
    S(this.canopy.g,garden*(.089+.068*roof+.031*beat));
    S(this.canopy.r,1.272+.076*beat,.731);
    S(this.fine.g,garden*(.067+.026*beat+.078*roof));
    S(this.fine.r,.766+.173*roof);
    S(this.drip.g,garden*(.092+.074*roof)+.037*well+.022*hall);
    S(this.drip.r,1.66-.43*well+.114*beat);
    const freight=smooth(c.hall-7,c.hall+6,s)*smooth(c.garden+1,c.garden-12,s);
    S(this.pawl.g,drive*.186+freight*(.049+.021*beat));
    S(this.pawl.r,.474+.265*beat+.181*drive);
    const m=ride.meet;
    const reach=smooth(0,.49,m)*smooth(1.223,.784,m), carry=smooth(1.395,2.264,m)*smooth(4.392,3.584,m);
    const pass=smooth(4.433,4.925,m)*smooth(5.51,5.032,m);
    S(this.drawer.g,.099*reach+.116*carry+.145*pass,.071);S(this.drawer.r,.38+.276*carry);
    const B=o=>this.burst(o);
    const cue=(prev,t,u)=>prev<u&&t>=u&&t-prev<.31;
    if(cue(this.meet,m,RELEASE-.047))knock(B,.392,.084,0,580);
    if(cue(this.meet,m,4.298))knock(B,.667,.276);
    if(cue(this.meet,m,5.396))knock(B,.371,.417,0,510);
    for(const t of [.683,1.854,3.216,4.102])if(cue(this.meet,m,t))knock(B,.237,.479,0,870);
    // 低幀率也能跨過提示點，讀檔跳到井道中途則保持安靜。
    const liftCue=t=>this.lift<t && ride.lift>=t && ride.lift-this.lift<.31*LIFT_RATE;
    if(liftCue(LIFT-1)) {
      a.glass(988,0,.66,.067);
      a.glass(1976,0,.34,.026);
    }
    if(liftCue(.873)||liftCue(LIFT-.244)) {
      knock(B,.633,-.186,0,322);knock(B,.351,.394,.089,672);
    }
    if(liftCue(1.06)||liftCue(LIFT-1.26))
      B({f:113,q:.734,d:.712,g:.588,buf:'brown',pan:-.346,rev:.613});
    if(this.live && p.ground>.72 && p.speed>1.28 && Math.abs(s-this.last)<1.59 && Math.floor(s/1.8)!==Math.floor(this.last/1.8)){
      const k=clamp(p.speed/9,.21,1)*(.087+.173*deck);
      B({f:246+245*deck,q:1.21,d:.061,g:k,buf:'brown',rev:.265});
    }
    this.live=true;this.last=s;this.meet=m;this.lift=ride.lift;
  }
}
// 黑底字卡後面，遠處另一台車的棘輪轉了半圈，停在金屬扣上。
export function freewheel(sound) {
  const B=o=>sound.burst(o);
  for(let i=0;i<11;i++){
    const at=i*.038+i*i*.0032;
    B({buf:'ratch',f:2012-i*41,q:.747,d:.128,g:.35-.014*i,at,pan:-.319,rate:.79-i*.019,rev:.562});
  }
  knock(B,.231,-.417,.805,722);
}
