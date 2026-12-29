import {Vector3} from 'three';
import {smooth} from '../core/noise.js';
import {crossings} from './bridges.js';

// 跟著河道和視線決定左右聲道。面向水面時，水聲會回到中間。
export class Ambience {
  constructor(route){
    this.route=route;
    this.right=new Vector3();
    this.env={night:0,dusk:route.river?1:0,cold:0,finale:0,nearWater:0,waterPan:0};
  }
  update(sound,camera,s,t){
    const {route,env,right}=this;
    const gust=.5+.32*Math.sin(t*.86+s*.04)+.18*Math.sin(t*2.12-s*.019);
    if(route.forest){
      env.gust=.09+.26*gust;
      return env;
    }
    right.set(1,0,0).applyQuaternion(camera.quaternion);
    const slope=(route.bend(s+4)-route.bend(s-4))/8;
    env.waterPan=.64*(right.x*slope-right.z)/Math.hypot(1,slope);
    if(route.glacier){
      env.cold=1;
      env.gust=.32+.42*gust;
      env.nearWater=.31;
    }else if(route.river){
      let bridge=0;
      for(const mid of crossings)bridge=Math.max(bridge,1-smooth(4,14,Math.abs(s-mid)));
      env.gust=(.23+.22*gust)*(1-.74*bridge);
      env.nearWater=.52+.12*gust+.16*bridge;
    }else{
      env.gust=.34+.32*gust;
      // 溪水取樣只留少量近岸細節。碎浪先有低頻湧起，退去前帶一段泡沫聲。
      env.nearWater=.09;
      if(sound.ctx&&!sound.dead&&!this.unavailable&&!(t>=this.last&&t-this.last<.042)){
        this.last=t;
        if(!this.swell){
          try{
            this.swell=sound.loop('brown',[['highpass',95],['lowpass',820]],0);
            this.foam=sound.loop('white',[['bandpass',1490,.51],['lowpass',3400]],0);
          }catch{this.unavailable=true;return env}
        }
        const phase=t*1.23+.5*Math.sin(t*.61)+s*.018;
        const swell=.5+.5*Math.sin(phase);
        const foam=(.5+.5*Math.sin(phase-.84))**3;
        const level=.86+.14*Math.cos(s*.052);
        sound.set(this.swell.g,level*(.055+.16*swell),.22);
        sound.set(this.foam.g,level*(.008+.069*foam),.14);
        sound.set(this.swell.pan,env.waterPan*.78,.18);
        sound.set(this.foam.pan,env.waterPan,.18);
      }
    }
    return env;
  }
}
