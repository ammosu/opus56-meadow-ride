import {egretBatch} from '../world/life.js';
import {rng,smooth} from '../core/noise.js';
import {RiverWaders} from './river-waders.js';
import {dressEgrets} from './river-egret.js';

// 同一群共用一份幾何和陰影。各自從欄柱起飛，繞水面一圈後落回原處。
export class BankEgrets {
  constructor(scene,shadows,route){
    this.route=route;
    const random=rng(route.river?357:631);
    this.birds=[];
    for(const s of route.river?[12.5,152.5,385,530,765,910,1080]:[15,180,360,485,695,830,1010,1185,1330]){
      for(const gap of random()<.5?[0,5,12.5]:[0,7.5]){
        const post=s+gap;
        this.birds.push({post,phase:random()*6.28,scale:.85+random()*.28,
          span:14+random()*8,period:14+random()*5,start:null,
          alarm:6.5+random()*2.5,rest:0,delay:random()*.46});
      }
    }
    [this.mesh,this.shadow]=egretBatch(this.birds.length);
    if(route.river)dressEgrets([this.mesh,this.shadow],this.birds.length);
    scene.add(this.mesh);shadows.add(this.shadow);
    if(route.river)this.waders=new RiverWaders(scene,shadows,route);
  }
  reset(){
    for(const bird of this.birds){bird.start=null;bird.rest=0}
  }
  update(metres,t,speed,ring){
    this.waders?.update(metres,t);
    const r=this.route,geo=this.mesh.geometry,{iA,iB}=geo.attributes;
    let n=0;
    for(const b of this.birds){
      const d=b.post-metres;
      if(d>150||d< -85)continue;
      const near=Math.abs(d)<b.alarm;
      if(b.start===null && t>b.rest && ((near&&speed>1.2)||(ring&&Math.abs(d)<32))){
        b.start=t+b.delay;
      }
      const elapsed=b.start===null?0:Math.max(0,t-b.start);
      const f=Math.min(1,elapsed/b.period);
      // 起飛先抬腳、落地先收速，避免雙腳沿欄杆水平滑行。
      const time=f*b.period,remaining=b.period-time;
      const arc=time<.5?time*time:remaining<.5?b.period-.5-remaining*remaining:time-.25;
      const a=arc/(b.period-.5)*Math.PI*2;
      const spread=smooth(0,.36,elapsed)*smooth(0,.64,b.period-elapsed);
      const outset=b.span*(1-Math.cos(a));
      const s=b.post+b.span*Math.sin(a);
      const z=-r.bend(s)-r.width-.3-outset;
      const height=r.level(s)+(r.river?1.063:1.052);
      const y=height+Math.sin(Math.PI*f)*2.6+spread*(.47+.11*Math.sin(elapsed*9+b.phase));
      const idle=Math.sin(t*.83+b.phase);
      const slope=r.bend(s+.5)-r.bend(s-.5);
      const rest=1-spread;
      const yaw=Math.atan2(Math.cos(a),Math.sin(a)+slope*Math.cos(a))
        +rest*(.19*idle-.69+.43*Math.sin(b.phase));
      // 模型的兩腳在本地 Z 軸 +3 cm，旋轉後仍讓支點固定在欄柱中央。
      const feet=.03*b.scale*rest;
      iA.setXYZW(n,-s-feet*Math.sin(yaw),y,z-feet*Math.cos(yaw),yaw);
      iB.setXYZW(n,b.phase+elapsed*9,spread,smooth(.55,1,idle),b.scale);
      n++;
      if(f===1){b.start=null;b.rest=t+4}
    }
    geo.instanceCount=n;
    this.mesh.visible=this.shadow.visible=n>0;
    if(n)iA.needsUpdate=iB.needsUpdate=true;
  }
}
