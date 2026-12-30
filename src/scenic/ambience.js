import {Vector3} from 'three';
import {smooth} from '../core/noise.js';
import {crossings} from './bridges.js';

// 跟著河道和視線決定左右聲道。面向水面時，水聲會回到中間。
export class Ambience {
  constructor(route){
    this.route=route;
    this.right=new Vector3();
    this.env={nearWater:0,waterPan:0};
  }
  update(camera,s,t){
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
      env.gust=.32+.42*gust;
      env.nearWater=.31;
    }else if(route.river){
      let bridge=0;
      for(const mid of crossings)bridge=Math.max(bridge,1-smooth(4,14,Math.abs(s-mid)));
      env.gust=(.23+.22*gust)*(1-.74*bridge);
      env.nearWater=.52+.12*gust+.16*bridge;
    }else{
      env.gust=.34+.32*gust;
      env.nearWater=.82+.12*Math.cos(s*.052);
    }
    return env;
  }
}
