import {egretBatch} from '../world/life.js';
import {rng,smooth} from '../core/noise.js';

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
    scene.add(this.mesh);shadows.add(this.shadow);
  }
  reset(){
    for(const bird of this.birds){bird.start=null;bird.rest=0}
  }
  update(metres,t,speed,ring){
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
      const f=Math.min(1,elapsed/b.period),a=f*Math.PI*2;
      const spread=smooth(0,.36,elapsed)*smooth(0,.64,b.period-elapsed);
      const outset=b.span*(1-Math.cos(a));
      const s=b.post+b.span*Math.sin(a);
      const z=-r.bend(s)-r.width-.3-outset;
      const height=r.level(s)+1.06;
      const y=height+Math.sin(Math.PI*f)*2.6+spread*(.47+.11*Math.sin(elapsed*9+b.phase));
      const idle=Math.sin(t*.83+b.phase);
      const slope=r.bend(s+.5)-r.bend(s-.5);
      const yaw=Math.atan2(Math.cos(a),Math.sin(a)+slope*Math.cos(a))+(1-spread)*(.32*idle-.17);
      iA.setXYZW(n,-s,y,z,yaw);
      iB.setXYZW(n,b.phase+elapsed*9,spread,smooth(.55,1,idle),b.scale);
      n++;
      if(f===1){b.start=null;b.rest=t+4}
    }
    geo.instanceCount=n;
    this.mesh.visible=this.shadow.visible=n>0;
    if(n)iA.needsUpdate=iB.needsUpdate=true;
  }
}
