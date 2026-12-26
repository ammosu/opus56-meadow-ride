// 溫室後的住家通廊。第四趟的鈴鎖在紗窗外，從屋裡撥橫桿也能響。
import { Kit, K, WHITE, LIGHT, DARK, METAL, GOLD, COPPER, tint } from './city-kit.js';
import { rng, smooth } from '../core/noise.js';
import { TAP } from '../game/city-ride.js';
import { Citizen } from './city-folk.js';
import { tunnel, beam } from './city-hall.js';
import { pot, linen, tea, WOOD, WEAVE, cane } from './city-life.js';
import { ink } from './city-ink.js';

const JADE=[.073,.185,.173], GREEN=[.178,.314,.266], PINE=[.13,.075,.045], BRASS=[.694,.387,.109];
const PLINTH=.353, BELL=3.58, PERSON=5.03;
const press = t=>smooth(-.152,-.024,t)*smooth(.31,.022,t);
function callBell(world,b) {
  const c=world.c, s=c.chime, y=c.level(s).y+PLINTH;
  const h=(t,d=0)=>y+d-c.level(t).y;
  const center=b.set(s).pt(s,BELL,h(s,1.47));
  // 鈴口和地上貨架那顆同樣是 11.6 公分，包它的布留在底座下。
  b.unit(s,3.816,h(s,1.287),.773,.673,.083,PINE,K.wood);
  b.unit(s,3.824,h(s,1.34),.743,.642,.028,[.62,.51,.38],K.cloth);
  b.contact(s,BELL,h(s,1.352),.181,.136,.84);
  b.lathe(center,[[.089,-.115],[.088,-.104],[.031,-.083],[.021,-.041],[.046,-.028],[.053,-.018],[.051,-.009]],METAL,K.trim,20);
  b.lathe(center,[[.05,-.018],[.056,-.017],[.056,-.011],[.053,-.009]],LIGHT,K.trim,32);
  b.lathe(center,[[.053,-.009],[.058,-.006],[.058,.002],[.055,.018],[.046,.031],[.023,.046],[.009,.05],[0,.05]],BRASS,K.brass,36);
  b.lathe(center,[[.009,.049],[.009,.054],[.005,.059],[0,.059]],LIGHT,K.trim,12);
  for(const j of [-1,1]){
    const t=s+j*.298;
    b.bar([t,3.919,h(t,1.283)],[t,3.919,h(t,1.026)],.029,METAL);
    b.bar([t,3.524,h(t,1.266)],[t,3.923,h(t,1.051)],.018,COPPER);
    b.unit(t,3.532,h(t,1.235),.07,.063,.062,BRASS,K.trim);
  }
  b.unit(s,3.823,h(s,1.028),.897,.11,.236,JADE,K.trim);
  ink(b,s,3.764,h(s,1.033),.83,.201,'shop',false,true);
  const a=new Kit(c);
  a.bar([s,3.644,h(s,1.421)],[s,4.071,h(s,1.421)],.017,COPPER);
  a.unit(s,4.064,h(s,1.416),.149,.124,.04,BRASS,K.brass);
  a.unit(s,4.071,h(s,1.442),.129,.096,.014,PINE,K.wood);
  a.bar([s,3.641,h(s,1.419)],[s,3.666,h(s,1.47)],.009,DARK);
  a.unit(s,3.666,h(s,1.469),.018,.033,.025,LIGHT,K.trim);
  const m=world.add(a,s-1,s+1);
  m.name='車鈴撥桿';
  world.act(m,(time,ride)=>{
    const t=(ride.visit||0)-TAP, push=press(t);
    m.position.y=-.025*push;
    m.position.x=.019*push+.008*Math.sin(t*54)*Math.exp(-9*Math.max(0,t))*smooth(-.042,0,t);
  });
  const f=new Citizen(world,s,PERSON,1);
  world.chime={m, center, f};
  world.act(f.root,(time,ride)=>{
    const t=ride.visit||0, arrive=smooth(0,1.81,t), leave=smooth(4.11,7,t);
    const busy=smooth(0,.52,t)*smooth(1.84,1.32,t)+smooth(4.11,4.75,t)*smooth(7,6.24,t);
    const turn=smooth(.9,2.15,t)*smooth(4.72,3.45,t);
    const reach=smooth(1.833,TAP-.054,t)*smooth(3.645,TAP+.014,t);
    const x=-.163-1.22*(1-arrive)+1.951*leave, l=PERSON+.031*(1-turn);
    const p=c.at(s+x,l);p.y=y;
    f.place(p,Math.PI-turn*Math.PI/2);
    // 指尖先越過橫桿，貼住木片，跟著木片壓下去，再抬手收回。
    const d=t-TAP;
    const handDy=.095*smooth(1.344,2.224,t)*smooth(3.773,2.985,t)
        -.0915*smooth(-.264,-.073,d)*smooth(.256,.04,d)-.025*press(d);
    f.pose(time,{handDy,walk:arrive*1.22+leave*1.951,motion:busy,reach,turn:.553*smooth(2.957,4.64,t)-.23*reach,
      nod:.283*reach+.082*smooth(3.42,3.78,t)*smooth(4.17,3.81,t)});
  });
}
function front(world,b,s,R) {
  const c=world.c, y=c.level(s).y+PLINTH, glass=new Kit(c);
  const h=(t,d=0)=>y+d-c.level(t).y;
  const layer=(l,w,a,z,C)=>b.strip(s-3.86,s+3.86,t=>[[l,h(t,a)],[l,h(t,z)],[w,h(t,z)],[w,h(t,a)]],C);
  layer(3.61,5.63,-.79,0,JADE);
  layer(3.632,5.57,3.774,3.903,LIGHT);
  layer(3.829,4.02,0,1.246,JADE);
  layer(3.782,4.083,1.201,1.273,WOOD);
  layer(3.66,3.861,3.487,3.811,JADE);
  layer(3.653,3.908,.038,.105,COPPER);
  b.unit(s,5.584,h(s,2.057),7.46,.08,3.327,[1,.773,.433],K.window);
  b.unit(s,3.873,h(s,1.676),7.699,.087,.063,WOOD,K.wood);
  b.unit(s,3.702,h(s,3.462),7.623,.077,.07,BRASS,K.trim);
  // 中段有一條窄縫，撥桿從那裡伸到屋內。紗窗頂端較密，可以看出動作、看不見五官。
  glass.strip(s-3.759,s+3.759,t=>[[3.888,h(t,1.711)],[3.888,h(t,3.565)]],LIGHT,K.screen);
  for(let i=-5;i<=5;i++) {
    const t=s+i*.66;
    b.unit(t,5.494,h(t,2.071),.042,.063,3.34,GREEN,K.trim);
    if(i!==0) b.unit(t,3.811,h(t,.651),.061,.057,1.047,GREEN,K.trim);
  }
  for(const j of [-1,1]){
    const t=s+3.685*j, x=s+2.357*j;
    b.unit(t,4.653,h(t,1.916),.29,1.957,3.827,JADE);
    b.unit(t,3.751,h(t,1.913),.307,.301,3.833,WHITE);
    b.unit(t,3.669,h(t,.417),.418,.297,.838,METAL,K.trim);
    b.unit(x,3.846,h(x,2.478),.062,.07,2.117,BRASS,K.trim);
    const p=s+j*2.99;
    pot(b,p,4.36,h(p),1.213,R,j+2);
    linen(b,j<0?s-3.468:s+1.609,j<0?s-1.72:s+3.53,4.017,t=>h(t,3.763),2.68+.34*R(),WEAVE[j+2],R,true);
    b.unit(x,3.709,h(x,.611),1.46,.085,.796,GREEN);
    b.unit(x,3.649,h(x,.642),1.202,.054,.551,JADE);
    b.unit(x,3.612,h(x,.755),.232,.014,.087,BRASS,K.trim);
  }
  for(const t of [s-.772,s+.57,s+1.222]) {
    b.unit(t,4.109,h(t,1.314),.388,.307,.085,WOOD,K.wood);
    if(t<s+.816)pot(b,t,4.109,h(t,1.357),.494,R,1);
    else tea(b,t,4.109,h(t,1.357),R);
  }
  b.unit(s,3.934,h(s,3.732),1.652,.914,.131,DARK,K.trim);
  b.unit(s,3.996,h(s,3.651),1.427,.719,.044,GOLD,K.lamp);
  b.unit(s,3.507,h(s,3.664),1.84,.102,.423,JADE);
  ink(b,s,3.447,h(s,3.666),1.773,.394,'groundBell',false,true);
  callBell(world,b);
  world.add(glass,s-4,s+4,world.glass).name='車鈴紗窗';
}
// 橢圓窗的下沿是坐檯。有人拿來喝茶、曬衣，也有人靠著一根舊拐杖。
function alcove(b,s,j,i,R) {
  const c=b.c0, u=2.31+R()*.38, high=.715+.342*R(), l=5.125*j;
  const y=c.level(s).y+.228,h=(t,d=0)=>y+d-c.level(t).y;
  const C=WEAVE[(i+5)%6], glow=i%4===0?[.7,.893,.85]:[1,.722,.425];
  const wood=i%3===2?PINE:WOOD;
  const lip=(x,w,a,z,color)=>b.strip(s-u-.273,s+u+.273,t=>[[x*j,h(t,a)],[x*j,h(t,z)],[w*j,h(t,z)],[w*j,h(t,a)]],color);
  lip(3.738,5.578,-.551,0,GREEN);
  lip(4.244,5.564,0,high,JADE);
  lip(4.136,5.517,high-.114,high,wood);
  const frame=(t,x,y)=>b.pt(s+u*Math.cos(t),l+j*x,h(s+u*Math.cos(t),2.085+1.147*Math.sin(t)*y));
  const strip=[],shadow=[];
  for(let k=0;k<=26;k++){
    const a=Math.PI*k/26, at=s+u*Math.cos(a);
    const m=frame(a,.128,1), p=b.pt(at,l+j*.128,h(at,high));
    strip.push([at,l,h(at,2.085+1.147*Math.sin(a))]);
    shadow.push([at,l+j*.283,h(at,2.085+1.147*Math.sin(a)+.13)]);
    if(k) {
      const z=a-Math.PI/26,t=s+u*Math.cos(z);
      const q=frame(z,.128,1), pc=b.pt(t,l+j*.128,h(t,high));
      b.face(q,m,p,pc,glow,i%4===3?K.dim:K.home+s/2048);
      b.face(frame(z,.222,1.14),frame(a,.222,1.14),frame(a,.038,1),frame(z,.038,1),GREEN);
    }
  }
  b.cable(strip,.119,i%2?GREEN:LIGHT,K.trim,9);
  b.cable(shadow,.173,DARK);
  for(const d of [-1,1]) {
    const p=s+d*u, t=s+d*(u+.17);
    b.unit(p,l,h(p,1.38),.221,.241,1.51,i%2?GREEN:LIGHT,K.trim);
    b.unit(t,l+j*.243,h(t,1.411),.321,.704,1.524,GREEN);
    b.unit(t,l-j*.094,h(t,1.533),.261,.154,1.382,JADE,K.trim);
    b.unit(t,l-j*.094,h(t,2.107),.298,.24,.104,BRASS,K.trim);
    b.unit(t,l-j*.153,h(t,1.524),.163,.038,.838,WHITE);
    b.unit(t,l-j*.177,h(t,1.52),.091,.034,.591,GREEN,K.trim);
    b.unit(p,l-j*.494,h(p,.421),.469,.818,.857,JADE);
    b.unit(p,l-j*.516,h(p,.579),.299,.907,.083,BRASS,K.trim);
    b.unit(p,l-j*.937,h(p,.397),.221,.093,.269,COPPER,K.trim);
    b.contact(p,l-j*1.144,h(p),.68,.348,.89);
    const t0=s+d*1.96;
    b.unit(t0,3.992*j,h(t0,.137),.366,.464,.274,JADE);
    b.unit(t0,3.975*j,h(t0,.217),.329,.419,.028,COPPER,K.trim);
  }
  for(let k=1;k<6;k++){
    const x=k/3-1,t=s+u*x, y=2.085+1.147*Math.sqrt(1-x*x);
    b.unit(t,l,h(t,(y+high)/2),k%2?.068:.027,.079,y-high,wood,K.wood);
  }
  b.strip(s-u,s+u,t=>[[l,h(t,1.923)],[l,h(t,1.982)]],PINE,K.wood);
  b.bar([s-u,4.608*j,h(s-u,3.464)],[s+u,4.608*j,h(s+u,3.464)],.036,BRASS);
  for(const d of [-1,1]) {
    const t=s+d*(u-.069);
    b.bar([t,j*4.596,h(t,3.46)],[t,j*5.756,h(t,3.687)],.042,DARK);
    b.bar([t,j*4.537,h(t,3.46)],[t-d*.192,4.558*j,h(t-d*.192,3.46)],.061,BRASS);
  }
  // 掃帚掛鉤與拆下來的布巾，錯開兩側的高度。
  if(i===4||i===6||i===7){
    const x=i===7?1:-1, v=s+x*(u+1.073);
    for(let a=0;a<3;a++) {
      const t=v+(.42*a-.283)*x;
      b.unit(t,j*5.676,2.727,.44,.097,.177,PINE,K.wood);
      b.bar([t,j*5.702,2.718],[t,j*5.313,2.813],.024,COPPER);
      if((a+i)%2===0) {
        linen(b,t-.177,t+.177,5.421*j,()=>2.78,1.19+.48*R(),WEAVE[(i+a-1)%6],R,true);
        b.bar([t-.239,j*5.459,2.772],[t+.238,j*5.459,2.772],.022,WOOD);
      }
    }
  }
  if(i%3===0){
    const top=t=>h(t,3.469);
    for(let k=0;k<4;k++){
      const t=s-u+.195+1.167*k;
      linen(b,t,t+.723+.41*R(),4.629*j,top,1.12+1.056*R(),WEAVE[(i+k)%6],R);
    }
    pot(b,s-1.697,4.415*j,h(s-1.697,high),.45,R,i%4);
  } else if(i%3===1) {
    linen(b,s-u+.129,s-.832,4.62*j,t=>h(t,3.441),2.286,C,R,true);
    for(const k of [-1,0,1]){
      const t=s+.517+k*.833;
      pot(b,t,(4.587+R()*.20)*j,h(t,high),.62+R()*.381,R,(k+i)%4);
    }
    if(i%2===0)cane(b,s+1.963,4.307*j,h(s+1.963),1.984,j,.46);
  } else {
    linen(b,s+1.271,s+u-.092,4.61*j,t=>h(t,3.448),2.1,C,R,true);
    linen(b,s-u+.092,s-1.922,4.61*j,t=>h(t,3.448),2.176,C,R,true);
    b.unit(s,4.512*j,h(s,high+.05),2.859,.546,.107,tint(C,.87),K.cloth);
    for(const x of [-.371,.12,.534])tea(b,s+x,4.571*j,h(s+x,high+.104),R);
    pot(b,s+1.742,4.49*j,h(s+1.742,high),.493,R,2);
    cane(b,s-1.403,4.119*j,h(s-1.403),2.051,j,.316);
  }
}
function lantern(b,s,i,R) {
  const drop=.583+.125*(i%3)+.14*R(), h=6.36-drop, w=i%3===0?.38:.283+.058*R();
  b.unit(s,0,6.741,1.134,1.071,.472,JADE);
  b.lathe(b.pt(s,0,6.501),[[0,.03],[.52,0],[.43,-.205],[.17,-.216],[0,-.28]],METAL,K.trim,16);
  b.bar([s,0,6.49],[s,0,h+.176],.039,BRASS);
  const p=b.set(s).pt(s,0,h);
  b.lathe(p,[[.026,.202],[w,.094],[w+.098,.04],[w+.086,-.018],[w,-.027]],JADE,K.trim,16);
  b.lathe(p,[[w+.083,.017],[w+.096,-.028],[w,-.032]],COPPER,K.trim,16);
  b.lathe(p,[[w,-.028],[w*.897,-.267],[w*.516,-.383],[0,-.395]],[.977,.766,.434],K.lamp,16);
  for(let k=0;k<8;k++) {
    const a=Math.PI*k/4;
    const at=(r,y)=>{
      const t=s+Math.cos(a)*r;
      return [t,Math.sin(a)*r,p.y-b.c0.level(t).y+y];
    };
    b.cable([at(w,-.026),at(w*.912,-.272),at(w*.52,-.39),at(.02,-.4)],.013,JADE);
  }
  b.lathe(p,[[.057,-.397],[.068,-.436],[0,-.482]],METAL,K.trim,12);
}
function direction(b,s) {
  for(const j of [-1,1]) {
    const l=j*1.173;
    b.bar([s,l,5.34],[s,l,6.744],.027,BRASS);
    b.unit(s,l,5.976,.181,.196,.126,DARK,K.trim);
  }
  b.unit(s,0,5.149,.219,3.15,.763,JADE,K.trim);
  b.unit(s-.03,0,5.156,.193,3.021,.667,WOOD,K.wood);
  ink(b,s-.137,0,5.149,2.904,.644,'right',true,true);
  b.unit(s,0,4.778,.221,3.118,.071,COPPER,K.trim);
  b.unit(s-.179,0,5.464,.164,2.734,.049,GOLD,K.seam);
}
export function* gallery(world) {
  const c=world.c, R=rng(2931);
  for(let i=0;i<7;i++){
    const b=new Kit(c),s=c.chime+(i-1)*10, l=i?s-5:c.south+30, r=i===6?c.deck-10:s+5;
    tunnel(b,l,r,true);
    beam(b,s-4.932,i,R,true);
    if(i===6)beam(b,r-.645,3,R,true);
    if(i===2)direction(b,s+3.057);
    lantern(b,s-1.05,i,R);
    alcove(b,s-.32,-1,i,R);
    if(i===1)front(world,b,s,R);
    else alcove(b,s+.47,1,i+4,R);
    world.add(b,l,r).name='住家通廊 '+i;
    yield;
  }
}
