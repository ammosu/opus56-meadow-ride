import {rng} from '../core/noise.js';

// 路旁成片生長，彎心留空。所有分支和捷徑用同一份淨空範圍。
export function hillsideTrees(data){
  const R=rng(711), trees=[];
  const {trail,alts,cuts}=data.world;
  if(!trail)return trees;
  const routes=[trail,...Object.values(alts||{}),...(cuts||[])];
  const room=(x,z,d)=> ([u,v])=>(u-x)**2+(v-z)**2<d*d;
  for(const [i,side] of [[28,-1],[44,1],[98,1],[124,-1],[204,1],[247,-1],[272,1],[351,-1],[407,1],[512,-1]]){
    if(!trail[i+1])continue;
    const [x,z]=trail[i], [nx,nz]=trail[i+1], yaw=Math.atan2(nz-z,nx-x);
    const dx=Math.cos(yaw),dz=Math.sin(yaw);
    for(let j=0;j<45;j++){
      const a=(R()-.5)*65,b=side*(10+R()*32);
      const X=x+a*dx-b*dz,Z=z+a*dz+b*dx;
      if(routes.some(path=>path.some(room(X,Z,10))))continue;
      if(data.normal(X,Z).y<.83 || data.water(X,Z)>data.height(X,Z)-2)continue;
      if(trees.some(room(X,Z,5))||data.world.trees.some(room(X,Z,5)))continue;
      trees.push([X,Z,.79+R()*.65,R()<.5?1:0,R()]);
    }
  }
  return trees;
}
