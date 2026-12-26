// 兩道紗簾之間有一扇通往育苗場的側門。看到單車過來，裡頭的人讓開通道、停下來看。
import { rng, smooth, lerp } from '../core/noise.js';
import { Kit, K, WHITE, LIGHT, DARK, METAL, GOLD, COPPER } from './city-kit.js';
import { Citizen } from './city-folk.js';
import { pot, linen, table, WOOD } from './city-life.js';
import { waterCan } from './city-work.js';
import { ink } from './city-ink.js';
export const NURSERY = 22;
export function nursery(world,l,r) {
  const c=world.c,s=(l+r)*.5,b=new Kit(c),glass=new Kit(c),R=rng(4374);
  const y=c.level(s).y+.21,h=(t,d=0)=>y+d-c.level(t).y;
  const wood=[.11,.19,.14], deep=[.06,.117,.092];
  const layer=(x,z,top,t,C)=>b.strip(l,r,a=>[[x,h(a,top-t)],[x,h(a,top)],[z,h(a,top)],[z,h(a,top-t)],[x,h(a,top-t)]],C);
  layer(3.51,10.14,0,.84,WHITE);layer(3.49,10.14,4.53,.32,wood);
  b.strip(l,r,t=>[[9.51,h(t)],[9.51,h(t,4.3)]],DARK,K.trim);
  for(const j of [-1,1]) {
    const u=s+4.03*j;
    b.unit(u,6.66,h(u,2.1),.28,6.25,4.226,deep);
    b.unit(u,3.69,h(u,2.1),.37,.349,4.251,WHITE);
    b.unit(u,3.624,h(u,.28),.43,.42,.56,METAL,K.trim);
    b.unit(s+j*1.84,9.37,h(s+j*1.84,2.33),3.543,.14,3.11,[.75,.87,.544],K.window);
    for(let n=0;n<3;n++) {
      const t=s+j*(n+.68);
      b.unit(t,9.265,h(t,2.29),.051,.099,3.3,deep);
    }
    b.unit(s+j*2.34,3.55,h(s+j*2.34,2.1),.067,.083,4.19,COPPER,K.trim);
    b.unit(s+j*2.953,3.596,h(s+j*2.953,2.1),.106,.094,4.19,deep);
    const m=s+j*3.42;
    pot(b,m,4.492,h(m),1.55,R,j+2);
    const x=j===1?s+1.567:l+.43,z=j===1?r-.49:s-2.4;
    linen(b,x,z,3.81,t=>h(t,4.23),3.1+R()*.619,[.385,.611,.429],R,true);
    table(b,s+j*2.84,7.94,h(s+j*2.84),1.83,1.12,1.287,R);
    for(let k=-1;k<2;k++) {
      const t=s+j*2.84+k*.55;pot(b,t,7.71,h(t,1.29),.6+.412*R(),R,k+2);
    }
  }
  b.unit(s,3.49,h(s,4.35),2.173,.196,.72,DARK,K.trim);
  ink(b,s,3.382,h(s,4.35),2.04,.65,'nursery',false,true);
  b.unit(s,3.827,h(s,.341),7.92,.116,.685,wood);
  b.unit(s,3.81,h(s,3.55),4.63,.084,.064,wood);
  glass.strip(l+.26,r-.26,t=>[[3.894,h(t,.336)],[3.894,h(t,4.296)]],[.491,.624,.531],K.screen);
  waterCan(b,s+2.73,4.87,h(s+2.73),R);
  for(let k=-1;k<=1;k++) {
    const t=s+k*2.02;
    b.unit(t,6.517,h(t,4.137),1.385,.42,.21,METAL,K.trim);
    b.unit(t,6.517,h(t,3.979),1.276,.289,.108,GOLD,K.window);
  }
  world.add(b,l,r).name='育苗室';world.add(glass,l,r,world.glass);
  const person=new Citizen(world,s,5.61,2,1.054);
  world.act(person.root, (time,ride)=>{
    const d=c.s-s,k=smooth(-23,-5.3,d), x=lerp(1.29,-.73,k), z=lerp(4.854,6.272,k);
    const p=c.at(s+x,z);p.y=y;
    person.place(p,-1.273-.873*smooth(.0,.26,k)+1.25*smooth(.736,1,k));
    person.pose(time,{ walk:2.343*k, motion:smooth(.0,.108,k)*smooth(1,.86,k),
      turn:-.45-.59*Math.sin(k*Math.PI)-.52*smooth(-4,6,d), nod:.16*smooth(-5.,.4,d)*smooth(4,.6,d) });
  });
}
