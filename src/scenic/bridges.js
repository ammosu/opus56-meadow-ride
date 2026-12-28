import {Vector3} from 'three';

export const crossings=[285,665,1200];
export const underDeck=s=>crossings.some(mid=>Math.abs(mid-s)<8);

// 河濱步道彎曲，兩岸橋台從當地路中線量起。中跨保留一個完整的通航孔。
export function riverBridges(land){
  const concrete=0xbab2a3,steel=0x655d54;
  for(const [index,s] of crossings.entries()){
    const x=-s,z=-land.route.bend(s);
    const V=(dx,y,u)=>new Vector3(x+dx,y,z-u);
    const box=(dx,y,u,w,h,d,c,kind='CONCRETE')=>land.place('box',kind,V(dx,y,u),w,h,d,c);
    const beam=(a,b,d,c)=>land.beam(a,b,d,c,'pole','CONCRETE');
    const span=index===2?146:122;
    const start=index===2?23:12,end=start+span;
    // 至少一個橋墩在岸上，下一個橋墩位於外側水面。
    const piers=index===1?[-32,-10,start+25,end-25,182,215]:[-32,-10,start,end,182,215];
    for(const u of piers){
      box(0,4.1,u,4.8,11.4,2.15,concrete);
      box(0,9.3,u,8.7,1.4,2.85,concrete);
      if(u>0)box(0,.06,u,5.5,1.2,3.2,0x78756c);
    }
    box(0,10.55,87,10,1.3,274,concrete);
    for(const side of [-1,1]){
      const edge=side*4.3;
      box(side*3.1,9.9,87,1,.48,274,steel);
      box(side*4.85,11.52,87,.3,.68,274,0xcec6b9);
      if(index===1){
        // 河灣中段的斜張橋，雙塔與纜線的剪影有別於兩端的拱橋。
        for(const u of [start+25,end-25]){
          const top=V(edge*.64,41,u);
          beam(V(edge,11,u),top,1.45,0xbb6946);
          if(side>0)beam(top,V(-edge*.64,41,u),1.25,0xbb6946);
          for(const sign of [-1,1]){
            for(let j=0;j<6;j++){
              beam(V(edge*(.65+.025*j),40-2*j,u),V(edge,11.45,u+sign*(35-5*j)),.29,0xdac4a8);
            }
          }
        }
        continue;
      }
      const arch=t=>V(edge,11.25+(index===2?26:20)*4*t*(1-t),start+t*span);
      const paint=index===2?0xe29855:0xd8d1bf;
      for(let i=0;i<32;i++){
        const a=arch(i/32),b=arch((i+1)/32);
        beam(a,b,1.5,paint);
        if(i>0&&i%2===0)beam(a,V(edge,11.2,start+i/32*span),.17,steel);
        if(side>0&&i>=6&&i<=26&&i%4===2)beam(a,V(-edge,a.y,start+i/32*span),.65,paint);
      }
    }
  }
}
