// 騎士望向彎道前方 34 公尺的視線，在每個里程掃過的最外側橫距。
// 樹幹和灌叢只要站在這條線外，就不會壓住彎道內側的路面。
const half=1.25,ahead=34,envelope=new Map();
function sweep(route,s,side){
  let out=route.width;
  for(let a=s-ahead;a<s;a+=2){
    for(let b=Math.max(a+6,s+.5);b<=a+ahead;b+=2){
      const t=(s-a)/(b-a);
      const from=route.bend(a),to=route.bend(b)+side*half;
      out=Math.max(out,side*(from+(to-from)*t-route.bend(s)));
    }
  }
  return out;
}
export function sightEdge(route,s,side){
  const cell=Math.floor(s),t=s-cell;
  const get=i=>{
    const key=i*2+(side>0?1:0);
    if(!envelope.has(key))envelope.set(key,sweep(route,i,side));
    return envelope.get(key);
  };
  return get(cell)*(1-t)+get(cell+1)*t;
}
// 傳回讓開視線後的橫距。沒有擋到的植株維持原位。
export function clearSight(route,s,u,radius){
  const side=Math.sign(u)||1,off=Math.abs(u),edge=sightEdge(route,s,side)+radius;
  if(off>=edge)return u;
  // 退開的植株再各自往外錯落，不沿著視線邊緣排成一道牆。
  const scatter=Math.sin(s*127.1+off*311.7)*43758.5;
  return side*(edge+(scatter-Math.floor(scatter))*Math.min(2.8,.4+1.5*(edge-off)));
}
