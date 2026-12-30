import * as T from 'three';
import {crossings,bridgeLayout,riverBridges} from './bridges.js';
import {cityLayer,cityDepths} from './skyline.js';

// RGB 分別記錄三排樓房，A 並排放三座橋的立面。只在進入河濱時畫一次。
const width=2048,height=128;
export function riverProfile(route,buildings,tiers=[],spires=[],shrubs=[]){
  const pixels=new Uint8Array(width*height*4);
  const ink=(channel,x0,x1,y0,y1,value=255)=>{
    for(let y=Math.max(0,Math.floor(y0));y<Math.min(height,y1);y++)
      for(let x=Math.max(0,Math.floor(x0));x<Math.min(width,x1);x++){
        const k=(y*width+x)*4+channel;
        pixels[k]=Math.max(pixels[k],value);
      }
  };
  // 以樹冠輪廓打散對岸水際的水平線，沿用已分配給第一排樓房的通道。
  for(const [matrix] of shrubs){
    const m=matrix.elements;
    const r=.59*Math.hypot(m[0],m[2]);
    for(let j=-3;j<=3;j++){
      const center=32-m[12]+j*r/3.5;
      ink(0,(center-r/7)*.9,(center+r/7)*.9,0,m[13]+.46*m[5]*Math.sqrt(1-(j/3.5)**2),190);
    }
  }
  for(const [matrix] of [...buildings,...spires]){
    const m=matrix.elements;
    const layer=cityLayer(-m[14]);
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
    ink(3,u-d,u+d,2*y-h,2*y+h,Math.min(255,d*470));
  }
  riverBridges({route,
    // 橋面以下用立體交點，這裡只留橋面以上的拱、塔與纜索。
    place(){},
    beam(a,b,d){
      if(Math.max(a.y,b.y)<11.86)return;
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

export const reflections=route=>/* glsl */`
  uniform sampler2D tProfile;
  float bridgeMask(int i,vec2 p,vec2 dir,float slope,inout float edge){
    const float bridges[3]=float[3](${crossings.map(s=>s+'.').join(',')});
    const vec4 piers[3]=vec4[3](${crossings.map((s,i)=>
      'vec4('+bridgeLayout(i).piers.map(u=>(-route.bend(s)-u).toFixed(4)).join(',')+')').join(',')});
    // 水面反射線先裁到橋體的縱向範圍。正下方沿著橋面看，仍能命中墩柱。
    float dx=-bridges[i]-p.x;
    if(abs(dx)<8.){
      vec4 gap=abs(piers[i]-p.y);
      float nearest=min(min(gap.x,gap.y),min(gap.z,gap.w));
      edge=min(edge,length(max(vec2(0.),vec2(abs(dx)-2.75,nearest-1.6))));
    }
    float invX=1./max(.0001,abs(dir.x));
    float mid=dx*(dir.x<0.?-invX:invX);
    float t0=max(0.,mid-5.*invX),t1=mid+5.*invX;
    if(t1<=t0||t0*slope>43.)return 0.;
    float mask=0.;
    // 橋面板厚度和長度，岸上的橋段不會出現在河中央。
    float lo=max(t0,9.66/slope),hi=min(t1,11.86/slope);
    float endZ=piers[i].w-9.;
    if(lo<hi){
      float z=p.y+dir.y*lo;
      mask=smoothstep(0.,.24,hi-lo)*smoothstep(endZ,endZ+1.,z);
    }
    lo=max(0.,mid-2.4*invX);
    hi=min(9.9/slope,mid+2.4*invX);
    if(lo<hi){
      float z=p.y+dir.y*(lo+hi)*.5;
      vec4 gap=abs(piers[i]-z);
      float nearest=min(min(gap.x,gap.y),min(gap.z,gap.w));
      float r=1.075+abs(dir.y)*(hi-lo)*.5;
      mask=max(mask,(1.-smoothstep(r-.17,r+.17,nearest))*smoothstep(0.,.26,hi-lo));
    }
    // 左右兩片橋拱各有自己的投影，斜望時不會合併成一片。
    for(int side=-1;side<=1;side+=2){
      float t=mid+float(side)*4.3*invX;
      float u=64.-p.y-dir.y*t,v=t*slope;
      if(t>0.&&u>0.&&u<320.&&v>10.&&v<43.)
        mask=max(mask,textureLod(tProfile,vec2((u+320.*float(i))/1024.,v/64.),0.).a);
    }
    return mask;
  }
  float riverSilhouette(vec3 p,vec2 dir,float slope,out float edge){
    float mask=0.;
    edge=10.;
    if(dir.y<-.05){
      vec3 t=(p.z+vec3(${cityDepths.map(z=>z+'.').join(',')}))/-dir.y;
      vec3 u=(32.-p.x-dir.x*t)*(.9/2048.);
      vec3 v=t*slope/128.;
      vec3 m=vec3(textureLod(tProfile,vec2(u.x,v.x),0.).r,
                  textureLod(tProfile,vec2(u.y,v.y),0.).g,
                  textureLod(tProfile,vec2(u.z,v.z),0.).b);
      mask=max(max(m.r,m.g),m.b);
      mask=max(mask,1.-smoothstep(4.,7.,t.x*slope));
    }
    for(int i=0;i<3;i++)mask=max(mask,bridgeMask(i,p.xz,dir,slope,edge));
    return mask;
  }`;
