import { clamp, smooth, sat } from '../core/noise.js';
import { tr } from '../locale.js';

// Only distance ridden counts. Resting, pausing and waiting for a delivery never earn points.
const limits={metres:50000,rough:50000,turns:500,wind:50000,tide:5000,rings:5000,steps:1,passed:1,progress:1};
export function readSkill(data) {
  if (!data || !Number.isFinite(data.metres)) return null;
  const value={};
  for(const [k,max] of Object.entries(limits)){
    const n=Number.isFinite(data[k])?clamp(data[k],0,max):0;
    value[k]=['turns','rings','steps','passed'].includes(k)?Math.floor(n):n;
  }
  return value;
}
export function rating(a) {
  if(!a || a.metres<1) return null;
  const steady=Math.round(100*sat(1-a.rough/a.metres));
  const bonus=a.metres<250 ? 0 : Math.round(6*smooth(65,98,steady))+Math.min(3,a.turns)+a.steps;
  return {steady,bonus};
}
export function skillLine(a) {
  const r=rating(a);
  return r ? tr("平穩 ")+r.steady+'% · '+tr("流暢過彎 ")+a.turns : '';
}
// Written remarks in the ledger, distinct from spoken story dialogue.
export function remark(n,a) {
  if(n===4) return a.tide>=300?tr("收貨員「我從窗邊看到你一路追著光上來。」"):tr("收貨員「原來上來這麼遠。辛苦啦。」");
  if(n===3) return a.rings>=3?tr("阿桂嬸「還沒見到人，就知道是你來了。」"):tr("阿桂嬸「這麼安靜，差點沒聽見你回來。」");
  if(a.steps) return tr("老闆「連巨像的腳步都讓你趕上了。」");
  if(rating(a)?.steady>=90) return tr("老闆「綁繩還在原位。這趟騎得穩。」");
  return tr("老闆「下回早點收腳，過了彎再踩。」");
}

export class RideSkill {
  constructor(data) {
    this.stats=readSkill(data)||readSkill({metres:0});
    this.turn=null;
    this.ringDelay=this.wave=this.wind=this.draft=this.chain=0;
    this.band=-1;
  }
  update(d,dt,ev) {
    const {p,jn:j,n}=d, a=this.stats;
    const way=j.st==='cross', down=j.st==='down';
    this.wind=this.draft=0;
    if(!way && !down) { this.turn=null; this.wave=0; return; }
    const on=!!(p.onF||p.onR), forward=Math.max(0,p.vf||0);
    const speed=Math.min(30,forward), metres=speed*dt;
    const brake=Math.max(p.inp?.brake||0,p.inp?.rear||0);
    const pedalling=brake<.05 && !p.inp?.back && !p.crash;
    const turning=Math.abs(p.yawV||0);
    const unstable=Math.max(p.wash||0,p.skid||0);
    const shock=ev.some(e=>e.type==='bump'||e.type==='land'&&!e.clean&&e.imp>3);
    const slam=brake>.75 && speed>7 && p.acc < -4;
    const swing=Math.abs(p.sw||0)+Math.abs(p.leanV||0)*.095;
    // Ordinary rolling vibration stays below the scoring threshold. Felt damps the rack.
    const vibration=d.jar*(d.felt ? .72 : 1);
    const rough=Math.max(unstable*1.7,swing*(n===2?3.4:1.9),
      vibration*[.54,.73,.64,.71,.56][n],slam&&n===1 ? .95 : 0);
    if(!p.crash){
      a.metres+=metres;
      a.rough+=metres*smooth(.48,1.08,rough);
    }
    if(shock)a.rough+=n===1?18:7;
    if(ev.some(e=>e.type==='crash'))a.rough+=55;
    this.ringDelay-=dt;
    if(n===3 && !p.crash && this.ringDelay<=0 && (shock||on&&speed>3&&rough>.87)){
      this.ringDelay=2.8; a.rings++; d.on('cargoBell',a.rings);
    }
    // A bend is earned on exit, once per stretch of new road. A circle or a skid cannot score.
    if (!j.T?.length) return;
    const progress=j.i/Math.max(1,j.T.length-1);
    if(down){
      if(!on||p.crash||speed<3||unstable>.25||brake>.4||shock||j.off>5) this.turn=null;
      else if(turning>.13){
        const dir=Math.sign(p.yawV);
        if(this.turn?.dir!==dir)this.turn={dir,angle:0,start:j.i,quiet:0};
        this.turn.angle+=turning*dt;this.turn.quiet=0;
      } else if(this.turn && (this.turn.quiet+=dt)>.24){
        const t=this.turn; this.turn=null;
        if(t.angle>.43 && t.angle<3.35 && j.i>t.start+2 && progress>a.progress && pedalling){
          a.progress=progress; a.turns++;
          if(speed<13)p.boost=Math.max(p.boost||0,.58);
          d.on('carve',a.turns);
        }
      }
    }
    if(way){
      if(!this.told){d.on('tide');this.told=true;}
      // Stay on the luminous current. The pulses are shared by the water shader and physics.
      const current=j.W.flowK||0;
      const riding=on && !p.crash && !p.inp?.back && speed>2 && current>.5;
      this.chain=riding?Math.min(4,this.chain+dt):Math.max(0,this.chain-3*dt);
      if(riding){
        a.tide+=metres;
        if(pedalling && speed<16)p.boost=Math.max(p.boost||0,dt*(.18+.32*this.chain/4)*current*(j.W.tide||0));
      }
      return;
    }
    if(n<1)return;
    // Two exposed stretches per descent. The first few metres only bend the grass.
    const band=progress<.4?0:1, start=band ? .56 : .19;
    const phase=progress-start;
    const sign=(band+n)%2 ? 1:-1;
    const i=clamp(j.i,0,j.T.length-2), A=j.T[i], B=j.T[i+1];
    const dx=B[0]-A[0], dz=B[1]-A[1], len=Math.hypot(dx,dz)||1;
    this.dx=dx/len; this.dz=dz/len;
    if(phase>=0 && phase<.106 && !p.crash && j.off<12){
      if(this.band!==band){this.band=band;d.on('gust',sign);}
      const fade=smooth(.106,.087,phase);
      this.wind=sign*smooth(0,.009,phase)*fade;
      const force=smooth(.013,.03,phase)*fade;
      const lat=((p.z-A[1])*dx-(p.x-A[0])*dz)/len;
      this.draft=force*smooth(2.5,.45,Math.abs(lat-sign*.82));
      if(on && pedalling && speed>3){
        const side=sign*force*smooth(3,10,speed)*(1-.8*this.draft)*dt;
        p.vx-=this.dz*side; p.vz+=this.dx*side;
        if(this.draft>.3 && p.vx*this.dx+p.vz*this.dz>2){
          a.wind+=metres;
          if(speed<14)p.boost=Math.max(p.boost||0,.52*this.draft*dt);
        }
      }
    }
    if(n===2 && !a.steps && !a.passed && !this.wave && progress>=.874 && progress<.912){
      this.wave=3.2; d.on('footstep');
    }
    if(this.wave>0 && (this.wave=Math.max(0,this.wave-dt))===0){
      a.passed=1;
      if(!p.crash && (speed<6.5 || !on || brake>.25)){
        a.steps=1;
        if(!on && pedalling && speed<14)p.boost=Math.max(p.boost||0,.92);
        d.on('stepClean');
      } else if(!p.crash){
        a.rough+=16; d.kv+=.48;d.on('near',.78);
      }
    }
  }
}
