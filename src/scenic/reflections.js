import * as T from 'three';
import {crossings,riverBridges} from './bridges.js';

// RGB 分別記錄三排樓房，A 並排放三座橋的立面。只在進入河濱時畫一次。
const width=2048,height=128;
export function riverProfile(route,buildings,tiers=[]){
  const pixels=new Uint8Array(width*height*4);
  const ink=(channel,x0,x1,y0,y1)=>{
    for(let y=Math.max(0,Math.floor(y0));y<Math.min(height,y1);y++)
      for(let x=Math.max(0,Math.floor(x0));x<Math.min(width,x1);x++)
        pixels[(y*width+x)*4+channel]=255;
  };
  for(const [matrix] of buildings){
    const m=matrix.elements;
    const layer=-m[14]<246?0:-m[14]<292?1:2;
    ink(layer,(32-m[12]-m[0]/2)*.9,(32-m[12]+m[0]/2)*.9,m[13]-m[5]/2,m[13]+m[5]/2);
  }
  for(const [matrix] of tiers){
    const m=matrix.elements;
    // 塔樓距離河岸最近，按高度逐列記錄每節向外展開的寬度。
    for(let i=0;i<8;i++){
      const half=m[0]*.5*(.79+.21*(i+.5)/8);
      const bottom=m[13]+m[5]*(i/8-.5);
      ink(0,(32-m[12]-half)*.9,(32-m[12]+half)*.9,bottom,bottom+m[5]/8);
    }
  }
  function mark(x,y,z,h,d){
    const i=crossings.findIndex(s=>Math.abs(s+x)<8);
    if(i<0)return;
    const u=640*i+(64-z)*2;
    ink(3,u-d,u+d,2*y-h,2*y+h);
  }
  riverBridges({route,
    place(shape,kind,p,w,h,d){mark(p.x,p.y,p.z,h,d)},
    beam(a,b,d){
      if(d<.5)return;
      const n=Math.ceil(a.distanceTo(b)*2);
      for(let i=0;i<=n;i++){
        const p=a.clone().lerp(b,i/n);
        mark(p.x,p.y,p.z,d,d);
      }
    }
  });
  const tex=new T.DataTexture(pixels,width,height);
  tex.magFilter=tex.minFilter=T.LinearFilter;
  tex.needsUpdate=true;
  return tex;
}

export const reflections=/* glsl */`
  uniform sampler2D tProfile;
  float riverSilhouette(vec3 p,vec2 dir,float slope){
    float mask=0.;
    if(dir.y<-.05){
      vec3 t=(p.z+vec3(224.,268.,316.))/-dir.y;
      vec3 u=(32.-p.x-dir.x*t)*(.9/2048.);
      vec3 v=t*slope/128.;
      vec3 m=vec3(textureLod(tProfile,vec2(u.x,v.x),0.).r,
                  textureLod(tProfile,vec2(u.y,v.y),0.).g,
                  textureLod(tProfile,vec2(u.z,v.z),0.).b);
      mask=max(max(m.r,m.g),m.b);
      mask=max(mask,1.-smoothstep(4.,7.,t.x*slope));
    }
    if(abs(dir.x)>.025){
      const float bridges[3]=float[3](${crossings.map(s=>s+'.').join(',')});
      for(int i=0;i<3;i++){
        float t=(-bridges[i]-p.x)/dir.x;
        float u=64.-p.z-dir.y*t,v=t*slope;
        if(t>0.&&u>0.&&u<320.&&v<55.)
          mask=max(mask,textureLod(tProfile,vec2((u+320.*float(i))/1024.,v/64.),0.).a);
      }
    }
    return mask;
  }`;
