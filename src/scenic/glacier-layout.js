import {floorY} from './ground.js';

// 融水與苔原的位置同時供散布程式和地表材質使用，兩邊的公式必須一致。
const {sin,cos,exp}=Math;
export const spacing=97,first=44,streams=12;

// 每 97 公尺挑一處凹坡，融水才會落在谷線。
export function meltSites(route){
  return Array.from({length:streams},(_,k)=>{
    const mid=first+(k-1)*spacing;
    let best=Infinity,site=mid;
    for(let s=mid-30;s<=mid+30;s+=2){
      const h=q=>floorY(route,-q,-route.bend(q)+15);
      const hollow=h(s)-(h(s-7)+h(s+7))*.5+.012*Math.abs(s-mid);
      if(hollow<best){best=hollow;site=s}
    }
    return site;
  });
}
export const wander=(k,u)=>1.5*sin(u*.23+k*1.7)+.55*sin(u*.61+k*2.9);
export function streamAt(sites,s,u){
  const k=Math.max(0,Math.min(streams-1,Math.round((s-first)/spacing)+1));
  return {k,offset:s-sites[k]-wander(k,u)};
}
// 觀景台周邊小物的位置，依序為里程、橫向距離與淨空半徑。大石先避開這些地方。
export const lookoutSpots=({length,width})=>({
  bench:[length-7.6,-(width+1.75),1.3],
  cairn:[length-13.4,-(width+2.1),.75],
  farCairn:[length+13.6,-1.5,.75],
  telescope:[length-3.2,width+1.02,.5],
  markers:[34,58,86].map(back=>[length-back,-(width+1.32),.5])
});
export const lookoutClear=(route,s,u,radius)=>{
  const {markers,...rest}=lookoutSpots(route);
  return [...Object.values(rest),...markers].every(([q,v,room])=>Math.hypot(s-q,u-v)>radius*.72+room);
};
// 苔原先占平緩的低處，外緣參差。值大於零處有植被。
export const tundra=(s,u)=>.46*sin(s*.061+u*.11)+.33*sin(s*.173-u*.29+1.7)+
  .24*cos(s*.41+u*.53)+.13*sin(s*.97-u*1.1);

export const layoutGLSL=`
uniform float uMelt[${streams}];
float roadBend(float s){return 24.*sin(s/69.)+4.*sin(s/22.)+.24*s*exp(-s*s/1764.);}
float tundraAt(float s,float u){
  return .46*sin(s*.061+u*.11)+.33*sin(s*.173-u*.29+1.7)+.24*cos(s*.41+u*.53)+.13*sin(s*.97-u*1.1);
}
float meltAt(float s,float u){
  int k=clamp(int(floor((s-${first}.)/${spacing}.+.5))+1,0,${streams-1});
  float q=float(k);
  return abs(s-uMelt[k]-1.5*sin(u*.23+q*1.7)-.55*sin(u*.61+q*2.9));
}`;
export const bendCheck=s=>24*sin(s/69)+4*sin(s/22)+.24*s*exp(-s*s/1764);
