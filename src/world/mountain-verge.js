// 山路縮短後，石塊和樹幹本身並沒有跟著變小。沿路肩退讓，讓彎心有煞車修線的空間。
// 渲染與碰撞都用修正後的座標。保留林間捷徑較窄的特性，不動倒木、溝渠和路面。
export function clearShoulders(world) {
  const segments=[];
  for(const road of [world.trail,...Object.values(world.alts),...world.cuts]){
    const cut=world.cuts.includes(road);
    for(let i=1;i<road.length;i++){
      const [x,z]=road[i-1], [b,c]=road[i];
      if(Math.max(z,c)<670)continue;
      const dx=b-x,dz=c-z;
      segments.push({x,z,dx,dz,l2:dx*dx+dz*dz||1,room:cut?2.25:3.3});
    }
  }
  function adjust(q,radius){
    const [x,z]=q;
    if(z<670||z>1450||Math.abs(x)>1100)return;
    let best=0;
    for(const s of segments){
      const a=x-s.x,b=z-s.z;
      if(Math.abs(a)>Math.abs(s.dx)+radius+3||Math.abs(b)>Math.abs(s.dz)+radius+3)continue;
      const t=Math.max(0,Math.min(1,(a*s.dx+b*s.dz)/s.l2));
      const u=a-t*s.dx,v=b-t*s.dz;
      const d=Math.hypot(u,v),push=s.room+radius-d;
      if(push>best&&d>0){
        best=push;
        q[0]=x+u*push/d;
        q[1]=z+v*push/d;
      }
    }
  }
  for(const q of world.rocks)if(q[2]>.42)adjust(q,q[2]*.8);
  for(const q of world.trees)adjust(q,q[2]*.26+.05);
}
