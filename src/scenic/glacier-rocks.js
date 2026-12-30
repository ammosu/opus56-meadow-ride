import {BufferGeometry,Float32BufferAttribute,IcosahedronGeometry,Vector3} from 'three';
import {rng,smooth} from '../core/noise.js';

// 冰川搬運過的漂礫。球面被十幾個節理面切平，再沿折邊磨鈍。
// tint 依序記下折邊、凹處遮蔽和相對高度，供材質畫磨白的稜線與積土的石腳。
export function boulder(seed,detail,slab=false,cuts=null){
  const R=rng(seed),planes=cuts??[],count=cuts?0:slab?7:9;
  for(let i=0;i<count;i++){
    const y=slab?(R()-.4)*.8:.96-1.7*(i+R()*.7)/count,a=(i+R()*.7)*2.4;
    const r=Math.sqrt(1-y*y);
    planes.push({n:new Vector3(r*Math.cos(a),y,r*Math.sin(a)),h:.5+.3*R()});
  }
  // 頂面略斜，雨水和落塵才有去處。板岩另有平行的底面。
  if(!cuts)planes.push({n:new Vector3(.24*R()-.12,1,.3*R()-.15).normalize(),h:slab?.48:.6+.16*R()});
  if(slab)planes.push({n:new Vector3(.1,-1,.06).normalize(),h:.72});
  const source=new IcosahedronGeometry(1,detail).attributes.position;
  const index=[],lookup=new Map(),pos=[],normal=[],tint=[],d=new Vector3(),n=new Vector3();
  for(let i=0;i<source.count;i++){
    d.fromBufferAttribute(source,i).normalize();
    const key=[d.x,d.y,d.z].map(v=>Math.round(v*4096)).join();
    if(!lookup.has(key)){
      lookup.set(key,pos.length/3);
      let first=1.02,second=2,a=null,b=null;
      for(const p of planes){
        const facing=p.n.dot(d);
        if(facing<.05)continue;
        const r=p.h/facing;
        if(r<first){second=first;b=a;first=r;a=p.n}
        else if(r<second){second=r;b=p.n}
      }
      const crease=1-smooth(0,.09,(second-first)/first);
      const grain=Math.sin(d.x*13+d.z*7+seed)*Math.cos(d.y*11-d.z*5);
      const r=first*(1-.02*crease+.012*grain);
      n.copy(a??d);
      if(b)n.addScaledVector(b,.7*crease);
      n.normalize();
      pos.push(d.x*r*.55,d.y*r*.55,d.z*r*.55);
      normal.push(n.x,n.y,n.z);
      tint.push(crease*smooth(-.4,.2,d.y),.72+.28*smooth(-.7,.5,d.y),d.y*r*.55);
    }
    index.push(lookup.get(key));
  }
  // 切得深淺不一的石塊仍占滿相同外框，散布時才能沿用同一套埋深與間距。
  const low=[-.55,-.5,-.55],high=[.55,.56,.55];
  for(let k=0;k<3;k++){
    let min=Infinity,max=-Infinity;
    for(let i=k;i<pos.length;i+=3){min=Math.min(min,pos[i]);max=Math.max(max,pos[i])}
    const scale=(high[k]-low[k])/(max-min);
    for(let i=k;i<pos.length;i+=3){
      pos[i]=low[k]+(pos[i]-min)*scale;
      normal[i]/=scale;
    }
  }
  for(let i=0;i<pos.length;i+=3){
    n.fromArray(normal,i).normalize().toArray(normal,i);
    tint[i+2]=pos[i+1];
  }
  const g=new BufferGeometry();
  g.setAttribute('position',new Float32BufferAttribute(pos,3));
  g.setAttribute('normal',new Float32BufferAttribute(normal,3));
  g.setAttribute('tint',new Float32BufferAttribute(tint,3));
  g.setIndex(index);
  return g;
}

// 粗鑿的砌石。六個面各偏幾度，再敲掉兩個角。
export function dressed(seed){
  const R=rng(seed),tilt=()=>.16*(R()-.5),cuts=[];
  for(const e of [-1,1]){
    cuts.push({n:new Vector3(e,tilt(),tilt()).normalize(),h:.52},{n:new Vector3(tilt(),e,tilt()).normalize(),h:.52},
      {n:new Vector3(tilt(),tilt(),e).normalize(),h:.52},{n:new Vector3(e*(.7+R()),.8,R()-.5).normalize(),h:.66+.08*R()});
  }
  return boulder(seed,3,false,cuts);
}

// 每段路輪流取用三種石形，相鄰兩段不會重複同一塊。遠近兩級共用切面，換級時輪廓不跳。
const kinds=[boulder,(s,d)=>boulder(s,d),(s,d)=>boulder(s,d,true)];
const cache=new Map();
export function rockShapes(chunk){
  return [0,1,2].map(kind=>{
    const seed=907+kind*131+(((chunk%3)+3)%3)*17;
    if(!cache.has(seed)){
      const set={near:kinds[kind](seed,4),mid:kinds[kind](seed,2),far:kinds[kind](seed,1)};
      // 近級石塊只在一百三十公尺內出現，不必再畫進涵蓋四百公尺的最遠層陰影。
      set.near.userData.roots=set.mid.userData.roots=true;
      cache.set(seed,set);
    }
    return cache.get(seed);
  });
}
// 小石平放在地面，朝下的面永遠看不到。頂點仍保留，埋深可以照常檢查。
export function grounded(g,level=-.12){
  const y=g.attributes.position,keep=[];
  for(let i=0;i<g.index.count;i+=3){
    const face=[0,1,2].map(k=>g.index.getX(i+k));
    if(face.some(k=>y.getY(k)>level))keep.push(...face);
  }
  g.setIndex(keep);
  return g;
}
export const chip=grounded(boulder(4021,1),-.3);
chip.userData.roots=true;
