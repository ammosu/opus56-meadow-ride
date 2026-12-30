import {Vector3} from 'three';

export const crossings=[285,665,1200];
export const underDeck=s=>crossings.some(mid=>Math.abs(mid-s)<8);

// 水面反射也取用同一組橋墩位置（相對本岸步道中心）。
export function bridgeLayout(index){
  const start=index===2?23:12,span=index===2?146:122;
  const inset=index===1?25:0;
  return {start,span,piers:[start+inset,start+span-inset,182,215]};
}

// 河濱步道彎曲，兩岸橋台從當地路中線量起。中跨保留一個完整的通航孔。
export function riverBridges(land){
  const concrete=0xbab2a3,steel=0x655d54;
  for(const [index,s] of crossings.entries()){
    const x=-s,z=-land.route.bend(s);
    const V=(dx,y,u)=>new Vector3(x+dx,y,z-u);
    const box=(dx,y,u,w,h,d,c)=>land.place('box','BRIDGE',V(dx,y,u),w,h,d,c);
    const beam=(a,b,d,c)=>land.beam(a,b,d,c,'pole','CONCRETE');
    const {start,span,piers}=bridgeLayout(index);
    // 至少一個橋墩在岸上，下一個橋墩位於外側水面。
    for(const u of [-32,-10,...piers]){
      // 斜角墩身、向外展開的托座、墩帽與梁底支承。墩腳延伸到水面以下。
      land.place('plank','BRIDGE',V(0,2.65,u),4.8,12.3,2.15,concrete);
      land.place('flare','BRIDGE',V(0,8.12,u),6.3,1.08,2.78,0xaaa395);
      box(0,9.05,u,8.7,.86,2.85,concrete);
      for(const side of [-1,1])box(side*3.1,9.585,u,1.15,.25,1.5,0x484746);
      if(u>0){
        box(0,.06,u,5.5,1.2,3.2,0x868174);
        box(0,.74,u,5.04,.21,2.48,0xa09a8c);
      }
    }
    box(0,10.55,87,10,1.3,274,concrete);
    // 橋頭落在堤後，接到街廓預留的通道。
    box(0,7.91,233,10.6,6.58,18,0x928e83);
    for(let u=-45;u<223;u+=9)box(0,9.86,u,6.25,.39,.34,0x888277);
    // 橋底中央縱梁、兩側排水管，以及墩身旁的落水管。騎過橋下時看得見層次。
    box(0,9.78,87,.62,.24,274,0x7c766b);
    for(const side of [-1,1]){
      land.place('box','IRON',V(side*4.55,9.72,87),.16,.16,274,0x59605f);
      for(const u of [-10,piers[0],piers[1]]){
        const y=u<0?5.4:4.7,h=u<0?8:9.4;
        land.place('box','IRON',V(side*2.47,y,u+.62),.13,h,.13,0x59605f);
        for(const k of [0,1,2])land.place('box','IRON',V(side*2.45,2.4+k*2.6,u+.62),.1,.09,.24,0x3f4546);
      }
    }
    // 橋腹的檢修燈照著步道兩側。主跨中央是綠色通航燈，兩端主墩為紅燈。
    for(const u of [-7,7])for(const side of [-1,1]){
      land.place('box','IRON',V(side*2,9.62,u),.3,.1,1.24,0x4d5455);
      land.place('box','RIVER_LAMP',V(side*2,9.555,u),.2,.05,1.1,0xfff2d8);
    }
    const middle=(piers[0]+piers[1])/2;
    for(const side of [-1,1])for(const [u,hex] of [[middle,0x2bd47a],[piers[0]+2.2,0xff4a2a],[piers[1]-2.2,0xff4a2a]]){
      land.place('box','IRON',V(side*5.12,10.05,u),.16,.5,.34,0x353b3c);
      land.place('box','RIVER_LAMP',V(side*5.22,9.92,u),.16,.24,.26,hex);
    }
    // 本岸水中墩面向來車的水尺，每十公分交錯，整公尺加長。
    const gauge=piers[0]-1.09;
    land.place('box','IRON',V(1.75,2.5,gauge),.34,3.6,.024,0xe6e2d4);
    for(let k=0;k<17;k++)
      land.place('box','IRON',V(1.75+(k%5?.06:0),.86+k*.2,gauge-.016),k%5?.13:.27,.09,.02,k%10<5?0x1f4f86:0xb23327);
    // 河中兩座主墩的防撞警示帶。
    for(const u of piers.slice(0,2))for(let k=0;k<2;k++)
      box(0,1.16+k*.52,u,4.86,.25,2.2,k?0x34332f:0xc99a34);
    // 欄杆外緣的分格立柱，避免兩百多公尺的橋面只有一道平邊。
    for(let u=-47;u<223;u+=4.5)for(const side of [-1,1])
      box(side*5.03,11.5,u,.09,.76,.2,0xa59d8f);
    // 橋面路燈，燈臂向車道彎。燈桿也由倒影輪廓讀取。
    for(let u=-34;u<218;u+=21)for(const side of [-1,1]){
      land.beam(V(side*4.7,11.8,u),V(side*4.62,17.4,u),.15,0x59605f,'pole','IRON');
      land.beam(V(side*4.62,17.38,u),V(side*3.25,17.75,u),.11,0x59605f,'pole','IRON');
      land.place('box','RIVER_LAMP',V(side*3.1,17.7,u),.72,.1,.26,0xffffff);
    }
    for(const side of [-1,1]){
      const edge=side*4.3;
      box(side*3.1,9.9,87,1,.48,274,steel);
      box(side*4.96,11.05,87,.22,.16,274,0x80776a);
      box(side*4.85,11.52,87,.3,.68,274,0xcec6b9);
      box(side*4.85,11.88,87,.39,.10,274,0x978c79);
      if(index===1){
        // 河灣中段的斜張橋，雙塔與纜線的剪影有別於兩端的拱橋。
        for(const u of piers.slice(0,2)){
          const top=V(edge*.64,41,u);
          beam(V(edge,11,u),top,1.45,0xbb6946);
          // 塔腳基座與塔頂航空警示燈。
          box(edge,11.9,u,2.1,1.5,2.4,0xa69d8f);
          land.place('box','RIVER_LAMP',V(edge*.64,42.05,u),.52,.5,.52,0xff3b22);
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
      // 拱腳收進混凝土拱座，拱肋不直接插入橋面。
      for(const u of [start,start+span])box(edge,12.1,u,1.95,1.7,3.6,0xaaa294);
      for(let i=0;i<32;i++){
        const a=arch(i/32),b=arch((i+1)/32);
        beam(a,b,1.5,paint);
        if(i>0&&i%2===0)beam(a,V(edge,11.2,start+i/32*span),.17,steel);
        if(side>0&&i>=6&&i<=26&&i%4===2)beam(a,V(-edge,a.y,start+i/32*span),.65,paint);
      }
    }
  }
}
