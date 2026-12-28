import {rng} from '../core/noise.js';
import {TRIALS,PLACES,placeEntry} from './layout.js';

// 保留選單傳送後的直行空間、計時路線起終點間的直線，以及望向湖心的開口。
const entries=PLACES.map(placeEntry);
// 只在載入地形時使用。落點順序仍由種子決定，格子僅排除距離過遠的候選。
export class PointGrid {
  constructor(points,size){
    this.size=size;
    this.cells=new Map();
    for(const p of points)this.add(p);
  }
  add(p){
    const key=Math.floor(p[0]/this.size)*4096+Math.floor(p[1]/this.size);
    let list=this.cells.get(key);
    if(!list)this.cells.set(key,list=[]);
    list.push(p);
  }
  near(x,z,r){
    const maxX=Math.floor((x+r)/this.size),maxZ=Math.floor((z+r)/this.size);
    for(let i=Math.floor((x-r)/this.size);i<=maxX;i++){
      for(let j=Math.floor((z-r)/this.size);j<=maxZ;j++){
        const points=this.cells.get(i*4096+j);
        if(points)for(const p of points)if((p[0]-x)**2+(p[1]-z)**2<r*r)return true;
      }
    }
    return false;
  }
}

function keepOpen(x,z){
  if(x< -1000&&z< -535&&Math.abs((x+1010)*.68-(z+600))<32)return true;
  for(const p of entries){
    const dx=x-p.x,dz=z-p.z,c=Math.cos(p.yaw),s=Math.sin(p.yaw);
    const ahead=dx*s-dz*c;
    if(ahead>=-6&&ahead<=110&&Math.abs(dx*c+dz*s)<6)return true;
  }
  for(const {from:[a,b],to:[u,v]} of TRIALS){
    const dx=u-a,dz=v-b;
    const t=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
    if(Math.hypot(x-a-t*dx,z-b-t*dz)<14)return true;
  }
  return false;
}

// 路旁成片生長，彎心留空。所有分支和捷徑用同一份淨空範圍。
export function hillsideTrees(data){
  const R=rng(711), trees=[];
  const {trail,alts,cuts}=data.world;
  if(!trail)return trees;
  const routes=new PointGrid([trail,...Object.values(alts||{}),...(cuts||[])].flat(),24);
  const planted=new PointGrid([],8),original=new PointGrid(data.world.trees,8);
  const crowded=(x,z,d,other=d)=>planted.near(x,z,d)||original.near(x,z,other);
  const plant=p=>{trees.push(p);planted.add(p)};
  const groups=[[28,-1],[44,1],[98,1],[124,-1],[204,1],[247,-1],[272,1],[351,-1],[407,1],[512,-1]];
  // 較陡的迎風坡只長小片林木，山脊中央留給玩家看浮島。
  groups.push([14,-1,18],[158,1,22],[178,-1,32],[298,1,30],
    [392,-1,28],[480,-1,36],[488,1,18],[634,1,27],[661,1,18]);
  for(const [i,side,count] of groups){
    if(!trail[i+1])continue;
    const [x,z]=trail[i], [nx,nz]=trail[i+1], yaw=Math.atan2(nz-z,nx-x);
    const dx=Math.cos(yaw),dz=Math.sin(yaw);
    for(let j=0;j<(count??45);j++){
      const a=(R()-.5)*65,b=side*(10+R()*32);
      const X=x+a*dx-b*dz,Z=z+a*dz+b*dx;
      if(routes.near(X,Z,10))continue;
      if(data.normal(X,Z).y<(count?.76:.83) || data.water(X,Z)>data.height(X,Z)-2)continue;
      if(count){
        let blocked=false;
        data.obstacles(X,Z,1.6,()=>{blocked=true});
        if(blocked)continue;
      }
      if(crowded(X,Z,5))continue;
      plant([X,Z,.79+R()*.65,R()<.5?1:0,R()]);
    }
  }
  // 溪谷的樹沿兩岸生長，山稜較矮。用獨立種子，保留原有山路上的樹。
  const random=rng(7021);
  for(const [cx,cz,length,width,angle,size,count] of [
    [220,-514,41,11,.45,1.05,13],[304,-476,37,12,.36,.89,10],
    [329,-427,32,12,.35,1,9],[178,-552,51,17,.15,1.08,11],
    [1240,288,38,12,-.97,.76,10],[1327,262,28,15,1.2,.62,7],
    [1270,385,26,12,-.8,.75,5],[676,-1302,31,13,.95,.68,8],
    [766,-1328,36,14,-.6,.8,9],[-1263,472,37,10,1.1,1,8],
    [-1110,426,43,12,-.78,.91,10],[-1100,-576,34,10,-.2,1.04,8],
    [-984,-693,39,12,1.23,.97,10],[-484,194,39,17,-.7,.92,9]
  ]){
    let added=0;
    const ca=Math.cos(angle),sa=Math.sin(angle);
    for(let n=0;n<count*8&&added<count;n++){
      const a=(random()*2-1)*length,b=(random()*2-1)*width;
      const x=cx+ca*a-sa*b,z=cz+sa*a+ca*b;
      if(keepOpen(x,z)||data.coverAt(x,z,{}).pathDist<8||data.normal(x,z).y<.85)continue;
      if(data.water(x,z)>data.height(x,z)-.85||routes.near(x,z,12))continue;
      if(crowded(x,z,5))continue;
      let free=true;
      data.obstacles(x,z,3,()=>{free=false});
      if(!free)continue;
      plant([x,z,size*(.79+.5*random()),random()<.4?1:0,random()]);
      added++;
    }
  }
  // 沿對岸起伏的水線長成幾片林子。視線穿過湖心的方向留出開口。
  const L=data.lake,shore=rng(1938);
  if(L)for(const [angle,spread,depth,count] of [
    [-2.36,.17,62,17],[-1.82,.19,49,27],[-1.49,.14,83,21],
    [-1.22,.15,56,24],[-.49,.13,50,18],[-.26,.18,78,27],
    [.16,.18,38,25],[.51,.17,67,24],[.86,.08,82,12]
  ]){
    for(let j=0;j<count;j++){
      const a=angle+(shore()*2-1)*spread;
      const d=L.r+8+shore()*depth;
      const x=L.x+Math.sin(a)*d,z=L.z-Math.cos(a)*d;
      if(data.height(x,z)<L.level+1.1||data.normal(x,z).y<.9||keepOpen(x,z))continue;
      if(crowded(x,z,5.8,6))continue;
      if(routes.near(x,z,14))continue;
      let free=true;
      data.obstacles(x,z,4,()=>{free=false});
      if(free)plant([x,z,.88+.79*shore(),shore()<.5?1:0,shore()]);
    }
  }
  // 樹叢沿著等高線延伸，避開岩牆、車道與捷徑。較高的風口保留矮樹。
  const fir=rng(6645);
  for(const [cx,cz,count,scale=1] of [
    [-1047,1004,25],[-1090,1124,31],[-969,1185,37],[-918,1031,28],
    [-872,1134,24],[-765,1060,19],[-824,1236,28],[-918,1364,22],
    [-1012,1503,33],[-796,1512,21],[-615,1173,16],[-672,1342,21],
    [-540,1480,15],[-1060,813,24],[-975,797,29],[-827,852,25],
    // 東坡兩列之間留出草鞍，從風口坡頂仍能遠望浮島。
    [1362,318,18,.67],[1462,378,24,.83],[1498,298,13,.61],
    [1158,476,24],[1216,594,28,1.12],[1264,698,22,.91],
    [1405,654,13,.78],[1518,471,21,.75],[1565,369,19,.89],
    // 南坡支稜。在大面積草地外緣才出現成片的樹。
    [685,939,29],[724,1028,21,.83],[581,986,18,.93],
    [481,1125,25,.77],[717,1235,36,1.12],[630,1425,25,.89],
    // 溪谷與巨石原北側的林帶較疏。
    [1238,-279,13,.77],[1114,-367,22],[1265,-567,18],
    [1056,-1315,13,.76],[1187,-1386,15,.92],[984,-1342,9,.85],
    // 林緣的小樹分散在高樹前後。
    [1185,499,13,.59],[1137,570,10,.68],[1212,677,15,.61],
    [765,968,9,.72],[589,1051,15,.71],[1474,505,12,.54]
  ]){
    const normal=data.normal(cx,cz),angle=Math.atan2(normal.x,-normal.z);
    const ca=Math.cos(angle),sa=Math.sin(angle);
    let placed=0;
    for(let i=0;i<count*6&&placed<count;i++){
      const a=(fir()*2-1)*59,b=(fir()*2-1)*23+8*Math.sin(a*.064);
      const x=cx+a*ca-b*sa,z=cz+a*sa+b*ca;
      if(data.normal(x,z).y<.82||keepOpen(x,z))continue;
      if(cx>0&&data.water(x,z)>data.height(x,z)-1)continue;
      if(crowded(x,z,6))continue;
      if(data.coverAt(x,z,{}).pathDist<10||routes.near(x,z,22))continue;
      let free=true;
      data.obstacles(x,z,3,()=>{free=false});
      if(free){
        plant([x,z,scale*(.8+.64*fir())*(1-.23*Math.abs(a/60)),2,fir()]);
        placed++;
      }
    }
  }
  return trees;
}
