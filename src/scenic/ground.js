export const cuts=[-130,-72,-43,-28,-20,-14,-10,-8,-6,-5,-4,-3,-2.5,-2,-1.5,-1,-.5,0,.5,1,1.5,2,2.5,3,4,5,6,7,8,10,12,15,18,23,32,50,80,130];

const moraineCuts=[-130,-115,-102,-94,-88,-83,-78,-73,-68,-63,-58,-53,-48,-44,-40,-36,-32,-29,-26,-23,-21,-19,-17,-15,-13,-11,...cuts.slice(6)];
export const groundCuts=r=>r.glacier?moraineCuts:cuts;

// 路外地面採疏網格。依 strip 的對角線內插，不讓樹根懸在兩個採樣高度中間。
export function floorY(r,x,z){
  const cuts=groundCuts(r);
  const s=Math.floor(-x),t=-x-s;
  const u=-z-(1-t)*r.bend(s)-t*r.bend(s+1);
  const i=cuts.findIndex(c=>c>=u);
  if(i<=0)return r.height(x,z)-.08;
  const a=cuts[i-1],b=cuts[i],k=(u-a)/(b-a);
  const middle=t>k?r.ground(s+1,a):r.ground(s,b);
  return (1-Math.max(k,t))*r.ground(s,a)+Math.min(t,k)*r.ground(s+1,b)+Math.abs(k-t)*middle-.08;
}
