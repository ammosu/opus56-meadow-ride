import {fbm,ridged,smooth} from '../core/noise.js';

export const cuts=[-130,-72,-43,-28,-20,-14,-10,-8,-6,-5,-4,-3,-2.5,-2,-1.5,-1,-.5,0,.5,1,1.5,2,2.5,3,4,5,6,7,8,10,12,15,18,23,32,50,80,130];

const moraineCuts=[-130,-115,-102,-94,-88,-83,-78,-73,-68,-63,-58,-53,-48,-44,-40,-36,-32,-29,-26,-23,-21,-19,-17,-15,-13,-11,...cuts.slice(6)];
export const groundCuts=r=>r.glacier?moraineCuts:cuts;
// 以路外地形的橫切面銜接山坡和湖床。車道、路肩和欄柱保留原高程。
function moraineHeight(r,s,u){
  if(u>4){
    const reach=19+3.9*Math.sin(s*.037)+3.8*Math.cos(s*.069)+3.1*fbm(s*.094,1.27,2,738);
    const scour=smooth(4,reach,u);
    const rock=ridged(s*.087+u*.019,u*.162,3,715);
    const shelf=fbm(s*.026,u*.074,3,245);
    const y=r.level(s)*(1-scour)-2.4*scour;
    const bevel=smooth(4,9,u)*smooth(32,20,u);
    // 留出水下的緩坡及大塊浮冰的吃水深度。
    return y+bevel*((rock-.49)*4.8+4.7*shelf)-14*smooth(21,40,u);
  }
  if(u>=-7)return r.ground(s,u);
  const d=-u;
  const slope=.385+.09*Math.sin(s*.017)+.071*Math.cos(s*.029);
  const fault=ridged(s*.009+d*.013,d*.014,3,244);
  const fold=fbm(s*.015-d*.012,d*.025,3,191);
  const summit=r.level(s)+Math.min(d-3,68)*(slope+.21*fault+.24*fold);
  const y=summit-(summit+10)*smooth(72,129,d);
  return d>=32?y:r.ground(s,u)*(1-smooth(7,32,d))+y*smooth(7,32,d);
}

export function meshHeight(r,s,u){
  if(r.glacier)return moraineHeight(r,s,u);
  if(r.forest&&s>960&&s<988&&u<=-1.5){
    // 終點後方的林場整地。原有網格從 -10 直接拉到 -14，會切穿木堆和山屋。
    const yard=smooth(960,964,s)*smooth(988,982,s)*smooth(17,14,-u);
    const ramp=smooth(963,967,s);
    const y=r.ground(s,u);
    const grade=38.22+.38*ramp;
    const pad=grade+(38.6-grade)*smooth(2.75,4.5,-u);
    return y+(pad-y)*yard*smooth(1.5,2,-u);
  }
  if(r.id!=='coast')return r.ground(s,u);
  // 海岸靠山側的路肩留在白線之外，地形直到擋牆後方才開始上升。
  if(u>=-3&&u< -r.width)return r.level(s);
  const y=r.ground(s,u);
  // 護欄以外的岩棚。路肩、燈塔基座、外海水下的頂點保留原高程。
  if(u<=6||u>=23||s>=1444)return y;
  const rock=ridged(s*.13+u*.06,u*.17,3,758);
  const band=fbm(s*.047-u*.027,u*.076,3,463);
  const gain=smooth(6,11,u)*smooth(23,15,u)*smooth(1444,1420,s);
  return y+gain*(2.4*(rock-.51)+3.1*band);
}

// 路外地面採疏網格。依 strip 的對角線內插，不讓樹根懸在兩個採樣高度中間。
export function floorY(r,x,z){
  const cuts=groundCuts(r);
  const s=Math.floor(-x),t=-x-s;
  const u=-z-(1-t)*r.bend(s)-t*r.bend(s+1);
  const i=cuts.findIndex(c=>c>=u);
  if(i<=0)return r.height(x,z)-.08;
  const a=cuts[i-1],b=cuts[i],k=(u-a)/(b-a);
  const middle=t>k?meshHeight(r,s+1,a):meshHeight(r,s,b);
  return (1-Math.max(k,t))*meshHeight(r,s,a)+Math.min(t,k)*meshHeight(r,s+1,b)+Math.abs(k-t)*middle-.08;
}
