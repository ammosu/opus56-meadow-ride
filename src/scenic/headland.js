import * as T from 'three';
import {fbm,ridged,rng,smooth} from '../core/noise.js';

// 網格與水面共用山腳的高度，讓白浪貼著凹凸的岩岸。
const size=155,step=2,start=184,shore=42;
const inlet=776,bank=64,count=78,span=4,width=size+count;
// 兩座岬角共用一張單通道高度圖。各留一圈水下的頂點，線性取樣不會串到隔壁。
export const capeUV=`((vW.x> -630.
  ? clamp((-vW.xz-vec2(${start}.,${shore}.))/${step}.,0.,${size-1}.)
  : vec2(${size}.,0.)+clamp((-vW.xz-vec2(${inlet}.,${bank}.))/${span}.,0.,${count-1}.))
  +.5)/vec2(${width}.,${size}.)`;
export function buildCape(land,strip){
  const heights=new Uint8Array(width*size);
  const rand=rng(5683);
  const terrain=strip(start,start+step*(size-1),step,size,(s,i)=>{
    const u=i*step;
    const fold=fbm(s*.016,u*.009,4,527);
    const spur=ridged(s*.017,u*.013+s*.003,4,151);
    const shoulder=fbm(s*.042,u*.033,3,378);
    const side=s+fold*14+8*Math.sin(u*.06);
    const ridge=smooth(203,313,side)*smooth(474,373,side);
    const lip=u+13*fold+3*shoulder;
    const tall=44+26*fold+spur*31+9*Math.sin(s*.04+u*.015)+5*shoulder;
    // 迎浪側順著斷層收窄成岩壁，岬端留出一段外海，不把整條水平線填滿。
    const tip=Math.min(246,.555*s+16+fold*18+shoulder*6)-u;
    const foot=smooth(9,48,lip)*smooth(-8,43,tip);
    const cliff=smooth(239,271,side)*smooth(431,376,side);
    const escarpment=cliff*smooth(8,18,lip)*smooth(94,41,lip);
    const base=smooth(0,10,u)*smooth(308,288,u)*smooth(184,218,s)*smooth(492,466,s);
    const y=-6+base*(ridge*foot*tall*.78+escarpment*(8+spur*8)+smooth(-12,9,tip)*6*shoulder);
    heights[i*width+(s-start)/step]=Math.round(255*smooth(-5.6,.5,y));
    const p=new T.Vector3(-s,y,-u-shore);
    const stony=lip<16+6*spur||tip<24+spur*13||y<4||fold+shoulder*.57<-.28;
    if(!stony&&rand()<.23){
      const w=1.14+3.28*rand();
      land.place('crownShadow','SCRUB',p,w*1.45,w*(.5+rand()*.44),w,
        rand()<.5?0x516a2b:0x435c2c,rand()*6.28);
    }
    if(y>-.8&&y<2.8&&rand()<.21){
      const w=2.8+rand()*6;
      land.place('skerry','CLIFF',p,w,w*(.47+rand()*.54),w*.84,0x564e45,rand()*6);
    }
    const c=new T.Color(stony?0x504d46:y<18?0x53692c:0x46622a);
    return [p,c.multiplyScalar(.83+.29*rand())];
  });
  land.add(terrain,'CLIFF');
  // 兩段相隔近六百公尺，分批後鏡頭看不見的那一側可連同礁石一起剔除。
  land.flush();
  const second=strip(inlet,inlet+span*(count-1),span,count,(s,i)=>{
    const x=s-930,u=i*span;
    const fold=fbm(x*.017,u*.011,4,63);
    const rock=ridged(x*.022+u*.004,u*.015,4,122);
    const ledge=fbm(x*.042+u*.011,u*.039,3,342);
    const ridge=1-smooth(0,154,Math.abs(x));
    const spine=smooth(0,14,u)*smooth(0,105,u+fold*14+ledge*9)*smooth(287,137,u-17*fold);
    const y=-6+ridge*spine*(90+fold*37+32*rock+16*Math.cos(.041*u+.011*x)+12*ledge);
    heights[i*width+size+(s-inlet)/span]=Math.round(255*smooth(-5.6,.5,y));
    const p=new T.Vector3(-s,y,-u-bank);
    const crag=u<46+13*rock||fold+rock*.36<-.16||y<5;
    if(!crag&&rand()<.29){
      const w=2.6+rand()*4;
      land.place('crownShadow','SCRUB',p,w*1.45,w*(.45+rand()*.45),w,0x435c2c,rand()*6.28);
    }
    if(y>-2&&y<2&&rand()<.34){
      const w=3.6+rand()*6;
      land.place('skerry','CLIFF',p,w,w*.66,w*.8,0x544f49,rand()*6);
    }
    return [p,new T.Color(crag?0x535852:0x4b6737).multiplyScalar(.8+.32*rock)];
  });
  land.add(second,'CLIFF');
  const texture=new T.DataTexture(heights,width,size,T.RedFormat);
  texture.magFilter=texture.minFilter=T.LinearFilter;
  texture.needsUpdate=true;
  return texture;
}
