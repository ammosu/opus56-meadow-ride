// 收貨窗。從車道向北看，霧玻璃後是一間還有人在做事的倉房。
// 扣係在銅軌上的小車只走到玻璃前。剩下的一小段用抽屜傳過去。
import * as THREE from 'three';
import { Kit, K, WHITE, LIGHT, METAL, DARK, COPPER, GOLD, tint, Y } from './city-kit.js';
import { V, TAU } from './build.js';
import { pot, tea, cane, linen, WEAVE, WOOD } from './city-life.js';
import { ink } from './city-ink.js';
import { rng, smooth, lerp } from '../core/noise.js';
import { Citizen } from './city-folk.js';
import { MEET, RELEASE } from '../game/city-ride.js';
const mint=[.277,.416,.36], green=[.074,.197,.183], jade=[.038,.087,.08], soft=[.93,.79,.548];
const GLASS=3.798, LATCH=3.413, TRAY=1.182;
const ledge=.29;

// 外面是一般等高的長窗，裡面再嵌一圈小圓窗。厚葉片把背光分成幾道。
function round(b,s,l,h,r,seed){
  const o=b.set(s).pt(s,l,h),R=rng(seed);
  const arc=(t0,t1,r,a,d,C,e=K.trim,n=20)=>b.sweep([[-a,-d],[a,-d],[a,d],[-a,d]],u=>{
    const t=lerp(t0,t1,u),X=V(Math.sin(t),Math.cos(t),0);
    return { o:o.clone().addScaledVector(X,r), X, Y:V(0,0,1) };
  },n,C,e);
  arc(0,TAU,r,.15,.18,jade,K.trim,48);
  arc(0,TAU,r-.141,.022,.206,COPPER,K.trim,48);
  arc(0,TAU,r-.20,.026,.085,green,K.trim,48);
  for(let i=0;i<15;i++){
    const t=i*TAU/15;
    arc(t+.013,t+TAU/15-.013,r+.04,.071,.208,tint(LIGHT,.58+.36*R()),0,4);
  }
  const q=b.pt(s,l+.04,h);
  for(let j=0;j<48;j++){
    const at=(a,k=1)=>q.clone().add(V(Math.sin(a*TAU/48)*r*k,Math.cos(a*TAU/48)*r*k,0));
    b.face(q,at(j),at(j+1),q,soft,K.sunshade);
  }
  for(const j of [-3,-2,2,3]){
    const x=j*r*.217;
    const y=Math.sqrt((r-.12)**2-x*x);
    b.unit(s+x,l-.005,h,.053,.088,y*2,green);
  }
  for(const i of [-1,1])b.unit(s,l-.067,h+i*1.036,1.659*r,.14,.041,green,K.trim);
}
// 壁櫃。還在抄的送貨單、抽屜、放信封與放空箱的格子。
export function ledger(b,s,l,h,r,R,n=3){
  const w=r/n,step=.405;
  b.unit(s,l,h+.242*3,r,.66,1.46,jade);
  b.unit(s,l,h+1.474,r+.097,.75,.082,WOOD,K.wood);
  b.contact(s,l,h,r*.77,1.091,.69);
  for(let i=0;i<n;i++) for(let j=0;j<3;j++) {
    const t=s-r*.5+w*(i+.5),a=h+.307+j*step,k=R(),d=l-.31-(k>.84?.062*R():0);
    if(k<.32) {
      b.unit(t,d-.056,a-.174,w-.028,.48,.043,tint(WOOD,.68),K.wood);
      const m=Math.ceil(8*R());
      for(let u=0;u<m;u++)
        b.unit(t+.071*(R()-.5),d-.133+.089*R(),a-.123+.029*u,.68*w,.25,.027,tint(soft,.58+.42*R()),K.cloth);
      continue;
    }
    b.unit(t,d,a,w-.024,.081,.376,tint(k<.55?green:WOOD,.72+R()*.47),K.wood);
    b.unit(t,d-.055,a+.038,.226,.025,.093,COPPER,K.trim);
    b.unit(t,d-.072,a+.038,.19,.009,.064,soft,K.cloth);
    b.unit(t,d-.092,a-.08,.212,.074,.047,METAL,K.trim);
  }
}
function office(world){
  const c=world.c,b=new Kit(c),s=c.desk,R=rng(2909);
  const f=s-5,e=s+5;
  b.strip(f,e,[[3.51,-.044],[3.51,.003],[10.944,.003],[10.944,5.048],[3.64,5.048],[3.51,4.83]],mint);
  b.strip(f,e,[[9.444,.04],[9.444,4.87],[9.603,4.94]],green);
  for(let i=-1;i<=1;i+=2){
    b.unit(s+4.92*i,6.83,2.466,.184,6.71,5.1,green);
    const t=s+i*3.201;
    ledger(b,t,8.622,.004,3.25,R,4);
    pot(b,t+i*1.13,8.51,1.519,1.043,R,1);
    pot(b,t-i*.484,8.514,1.519,.637,R,2);
    // 門內的人靠過來才看得到手杖。
    cane(b,t+.475,8.126,.016,2.062+R()*.238);
    const center=s+(i>0?3.972:-2.908),width=(i>0?1.119:3.488);
    b.unit(center,9.056,2.92,width+.156,.416,1.946,jade,K.trim);
    b.unit(center,8.827,2.92,width,.074,1.791,[.644,.583,.392],K.sunshade);
    for(let k=-2;k<3;k++)b.unit(center+.184*width*k,8.712,2.92,.029,.193,1.796,green,K.trim);
    linen(b,center-width*.49,center+width*.49,8.45,()=>3.904,i<0?.265:.654,mint,R,true);
    const x=s+i*2.893;
    b.unit(x,5.824,4.782,2.46,.396,.148,METAL,K.trim);
    b.unit(x,5.824,4.67,2.323,.371,.081,GOLD,K.window);
    b.unit(s+i*2.31,4.472,2.44,.129,.313,4.892,green);
  }
  round(b,s+1.089,9.203,2.451,1.929,489);
  world.add(b,f,e).name='抄單間';
}
// 前幾趟的單子疊在玻璃邊，四個紅印和空著的末行。紙的下緣卡在木槽裡。
function docket(b,s,R) {
  const x=s+.978,l=3.692,y=1.149,red=[.563,.073,.024],paper=[.851,.71,.47];
  b.contact(x,l-.062,y,.336,.217,.97);
  b.unit(x,l-.042,y+.034,.378,.158,.064,tint(WOOD,.71),K.wood);
  b.unit(x,l+.063,y+.139,.34,.032,.239,jade,K.trim);
  b.unit(x,l-.023,y+.051,.295,.166,.017,COPPER,K.trim);
  for(let i=0;i<5;i++)
    b.unit(x+.028*(R()-.5),l+.037-.007*i,y+.162+.037*R(),.268,.006,.219,tint(paper,.7+.302*R()),K.cloth);
  b.unit(x,l-.009,y+.161,.246,.014,.237,paper,K.cloth);
  ink(b,x,l-.018,y+.224,.204,.051,'shop');
  for(let k=0;k<6;k++)b.unit(x,l-.019,y+.069+.023*k,.205,.002,.002,tint(WOOD,.87),K.wood);
  for(let k=0;k<4;k++) {
    const h=y+.171-.023*k;
    // 保留原五個墨點用掉的亂數，避免紅印與後面的陳設跟著改位。
    for(let n=0;n<15;n++)R();
    ink(b,x+.027,l-.021,h,.087,.021,['seed','shade','soil','bell'][k]);
    const a=x-.069+.012*(R()-.5);
    b.bar([a,l-.025,h],[a,l-.021,h],.009,red,K.trim,10);
    b.bar([a,l-.026,h],[a,l-.023,h],.004,paper,K.cloth,8);
  }
  b.unit(x,l-.035,y+.269,.085,.043,.026,METAL,K.trim);
  b.unit(x,l-.053,y+.266,.061,.025,.018,COPPER,K.trim);
  const t=s+1.214,d=3.461;
  b.contact(t,d,y+.025,.102,.111,.896);
  b.unit(t,d,y+.041,.109,.103,.034,tint(WOOD,.37),K.wood);
  b.unit(t,d,y+.062,.085,.082,.01,red,K.cloth);
  b.lathe(b.set(t).pt(t,d,y+.061),[[.036,0],[.036,.016],[.024,.026],[.021,.052],[.033,.081],[.035,.098],[.028,.11],[0,.115]],WOOD,K.wood,12);
  b.lathe(b.pt(t,d,y+.067),[[.037,0],[.036,.009]],COPPER,K.trim,12);
}
function desk(world){
  const c=world.c,s=c.desk,b=new Kit(c),g=new Kit(c),R=rng(11245),f=s-5,e=s+5;
  // 頂眉接到頂棚，三層框在鏡片邊緣有一道窄窄的嵌條。
  b.strip(f,e,[[3.65,3.914],[3.65,4.86],[4.691,5.21],[6.423,5.21],[6.423,4.742]],green);
  b.unit(s,3.809,3.99,9.931,.725,.211,METAL,K.trim);
  b.unit(s,3.494,3.867,9.79,.184,.077,COPPER,K.trim);
  b.unit(s,3.462,3.824,9.734,.067,.041,soft,K.window);
  b.unit(s,3.896,.561,9.91,.629,1.122,green);
  b.unit(s,3.616,.165,10.04,.287,.317,METAL,K.trim);
  b.unit(s,3.902,1.071,10.14,1.11,.156,WOOD,K.wood);
  b.unit(s,3.336,1.063,10.12,.036,.047,COPPER,K.trim);
  b.unit(s,3.962,1.104,10.149,1.247,.054,tint(WOOD,1.362),K.wood);
  // 近玻璃用單獨的反光與起霧。箱子經過的下緣是一個可開的孔。
  const opening=s+ledge;
  for(const k of [-1,1]){
    const x=s+k*1.903;
    const a=k<0?s-1.947:opening+.454,d=k<0?opening-.454:s+1.946;
    b.unit(x,GLASS,2.488,.164,.191,2.794,METAL,K.trim);
    b.unit(x,GLASS-.099,2.506,.051,.06,2.726,COPPER,K.trim);
    b.unit(x,GLASS,1.232,.226,.216,.172,LIGHT);
    g.strip(a,d,[[GLASS,1.145],[GLASS,1.837]],WHITE,K.fog);
    const u=k<0?f:s+1.928,v=k<0?s-1.927:e;
    g.strip(u,v,[[GLASS,1.145],[GLASS,3.852]],mint,K.screen);
    for(let i=0;i<3;i++){
      const t=s+k*(2.902+.99*i);
      b.unit(t,GLASS,2.477,.075,.097,2.677,green,K.trim);
      b.unit(t,GLASS-.066,2.62,.191,.045,.076,COPPER,K.trim);
    }
    b.unit(s+k*4.94,GLASS+.068,2.381,.308,.582,4.872,WHITE);
    b.unit(s+k*4.94,GLASS-.16,1.05,.417,.303,2.101,METAL,K.trim);
    for(const h of [1.981,2.161,3.71])b.unit(s+k*4.94,GLASS-.014,h,.38,.63,.039,COPPER,K.trim);
    const m=k<0?f+.151:e-3.563,n=k<0?f+3.133:e-.15;
    linen(b,m,n,4.101,t=>3.856,2.85+.18*R(),k===1?WEAVE[5]:WEAVE[3],R,true);
    b.unit(s+k*1.307,GLASS-.027,3.753,1.09,.074,.083,green,K.trim);
    for(const j of [-1,1])b.unit(s+k*1.307+j*.476,GLASS-.078,3.747,.054,.035,.136,COPPER,K.trim);
    for(let i=0;i<3;i++) {
      const t=s+k*(2.66+.471*i),d=3.512+R()*.061;
      if(i!==1||k<0)pot(b,t,d,1.149,.452+R()*.314,R,i);
      else tea(b,t,d,1.15,R);
    }
    const u0=opening+.454*k;
    b.unit(u0,GLASS,1.487,.031,.116,.682,green,K.trim);
    b.unit(u0,GLASS,1.173,.09,.196,.057,green,K.trim);
  }
  b.unit(opening,GLASS,1.837,.942,.084,.034,green,K.trim);
  b.unit(opening,GLASS-.048,1.819,.921,.048,.013,COPPER,K.trim);
  g.strip(s-1.909,s+1.909,[[GLASS,1.837],[GLASS,3.862]],WHITE,K.fog);
  // 外側有手寫字牌，窄角度騎近也看得見。
  b.unit(s,3.439,4.366,3.619,.164,.864,METAL,K.trim);
  for(const i of [-1,1]){
    b.unit(s,3.346,4.366+.369*i,3.486,.051,.022,COPPER,K.trim);
    for(const k of [-1,1])b.unit(s+1.66*k,3.332,4.366+.251*i,.041,.049,.041,COPPER,K.trim);
  }
  ink(b,s,3.341,4.366,2.692,.661,'receive',false,true);
  b.unit(s-1.417,3.456,1.17,.78,.213,.037,green);
  ink(b,s-1.417,3.438,1.294,.656,.167,'place');
  for(let j=-5;j<=5;j++){
    const t=s+j*.829;
    b.unit(t,3.576,.632,.782,.048,.722,tint(mint,.58+R()*.42));
    for(let i=0;i<3;i++)b.unit(t,3.537,.706+.092*i,.544,.037,.041,green,K.trim);
    b.unit(t,3.533,.466,.19,.043,.087,COPPER,K.trim);
  }
  for(const j of [-1,1]){
    b.unit(opening+.301*j,3.824,1.149,.037,.965,.048,METAL,K.trim);
    b.unit(opening+.301*j,3.236,1.138,.106,.186,.056,COPPER,K.trim);
  }
  // 玻璃前的毛巾和收貨單，掛在真實的框上。
  b.unit(s-1.417,3.504,1.295,.716,.109,.249,WOOD,K.wood);
  for(const k of [-1,1])b.unit(s-1.417+k*.351,3.488,1.298,.021,.113,.243,COPPER,K.trim);
  b.unit(s+1.393,3.502,1.161,.475,.249,.024,WEAVE[3],K.cloth);
  for(const k of [-1,1])b.unit(s+1.391+.204*k,3.502,1.174,.013,.249,.004,green,K.cloth);
  tea(b,s+1.432,3.511,1.174,R);
  docket(b,s,R);
  // 黃銅蓋片和轉軸固定在框上，兩道磨亮的滑軌伸到玻璃內側。
  for(const k of [-1,1]) {
    const a=opening+.454*k;
    b.unit(a,GLASS-.057,1.809,.077,.04,.079,tint(COPPER,.67),K.trim);
    b.unit(a,GLASS-.064,1.468,.017,.014,.589,COPPER,K.trim);
    b.unit(a,GLASS-.029,1.228,.071,.09,.093,COPPER,K.trim);
    for(const h of [1.208,1.256,1.812]){
      b.bar([a,GLASS-.081,h],[a,GLASS-.074,h],.013,soft,K.trim,10);
      b.bar([a,GLASS-.084,h],[a,GLASS-.08,h],.006,jade,K.trim,6);
    }
    const r=opening+.301*k;
    b.unit(r,3.774,1.175,.014,1.113,.012,tint(COPPER,1.437),K.trim);
    b.unit(r,3.326,1.157,.116,.046,.069,green,K.trim);
    for(const j of [-1,1])
      b.bar([r+j*.033,3.294,1.163],[r+j*.033,3.309,1.163],.011,soft,K.trim,8);
    b.contact(r,3.52,1.149,.107,.344,.56);
    b.contact(s+1.896*k,3.76,1.149,.203,.201,.74);
  }
  b.contact(s-1.417,3.475,1.149,.567,.171,.84);
  world.add(b,f,e).name='收貨窗';
  const pane=world.add(g,f,e,world.glass);pane.renderOrder=839;pane.name='起霧的玻璃';
}
// 兩軌橫移的吊架，鈎爪依實際停車的位置下探。抓到前仍在車上，
// 抓到的那一格沿用貨架上的木箱網格、角度及位置，不用影格外的暫存狀態。
function hoist(world){
  const c=world.c,s=c.desk, t=s+ledge, y=c.bottom, b=new Kit(c);
  const groove=5.962;
  for(const j of [-1,1]){
    const u=s+j*3.49;
    b.unit(u,.467,groove,.18,7.671,.266,green,K.trim);
    b.unit(u,.467,groove-.135,.25,7.671,.041,COPPER,K.trim);
    for(let k=0;k<4;k++){
      const l=k*2.279-2.94;
      b.unit(u,l,6.811,.119,.158,1.661,METAL,K.trim);
      b.unit(u,l,6.159,.224,.319,.217,WHITE);
      if(k%2)b.unit(u,l,6.289,.183,.232,.053,COPPER,K.trim);
      b.unit(u,l,7.589,.438,.463,.185,DARK,K.trim);
    }
  }
  world.add(b,s-5,s+5).name='貨軌';
  const group=new THREE.Group();
  group.name='吊車、抽屜和夾具';world.group.add(group);world.chunks.push({m:group,l:s-5,r:s+5});
  const origin=b.pt(t,LATCH);
  function move(fn,mat=world.solid){
    const B=new Kit(c);fn(B);
    const geo=B.geo().translate(-origin.x,-origin.y,-origin.z);
    const part=new THREE.Mesh(geo,mat);
    part.position.copy(origin);part.renderOrder=mat===world.glass?838:12;
    group.add(part);return part;
  }
  const end=move(B=>{
    B.unit(s,LATCH,groove-.239,7.133,.205,.185,METAL,K.trim);
    B.unit(s,LATCH,groove-.361,7.17,.264,.054,WHITE);
    B.unit(s,LATCH,groove-.326,7.161,.238,.031,COPPER,K.trim);
    for(const j of [-1,1])B.unit(s+3.479*j,LATCH,groove-.193,.54,.429,.329,DARK);
  });
  const bob=move(B=>{
    B.unit(t,LATCH,groove-.453,.473,.501,.143,WHITE);
    B.unit(t,LATCH,groove-.56,.384,.38,.195,green,K.trim);
    B.unit(t,LATCH,groove-.658,.309,.274,.034,COPPER,K.trim);
  });
  const ropes=move(B=>{
    for(const j of [-1,1]){
      B.bar([t+j*.109,LATCH,.0],[t+j*.109,LATCH,1.],.0091,DARK,K.trim,6);
    }
  });
  const cap=move(B=>{
    B.unit(t,LATCH,.383,.329,.225,.144,METAL,K.trim);
    B.unit(t,LATCH,.318,.393,.402,.062,LIGHT);
    B.unit(t,LATCH,.461,.284,.134,.058,COPPER,K.trim);
    for(const j of [-1,1])B.unit(t+j*.097,LATCH,.337,.053,.52,.044,DARK);
  });
  const feet=[-1,1].map(j=>move(B=>{
    for(const a of [-1,1]){
      B.unit(t+.097*a,LATCH+.216*j,.245,.041,.036,.198,COPPER,K.trim);
      B.unit(t+.097*a,LATCH+.212*j,.175,.069,.039,.073,DARK,K.trim);
    }
  }));
  const tray=move(B=>{
    B.unit(t,LATCH,TRAY-.019,.668,.57,.038,COPPER,K.trim);
    B.unit(t,LATCH,TRAY,.552,.507,.016,green,K.cloth);
    for(const j of [-1,1]){
      B.unit(t+j*.294,LATCH,TRAY+.024,.033,.537,.059,DARK,K.trim);
      B.unit(t+j*.244,LATCH-.285,TRAY-.021,.064,.038,.066,LIGHT);
    }
  });
  const flap=move(B=>B.unit(t,GLASS,1.491,.856,.019,.61,WHITE,K.guard),world.glass);
  const edge=move(B=>B.unit(t,GLASS,1.791,.854,.034,.026,COPPER,K.trim));
  const cargo=world.g.story?.cargo?.M.box;
  const crate=new THREE.Group();crate.name='接手的空箱';group.add(crate);
  if(cargo) {
    const m=new THREE.Mesh(cargo.m.geometry,cargo.m.material);
    m.position.copy(cargo.m.parent.position);crate.add(m);
  }
  const start=V(0,0,0),point=V(0,0,0),Q=new THREE.Quaternion(),forward=new THREE.Quaternion().setFromAxisAngle(Y(1),Math.PI/2);
  const target=origin.clone().add(Y(TRAY+.007)),idle=origin.clone().add(Y(4.73));
  const shift=V(0,0,0),inv=forward.clone().invert();
  return (time,hand)=>{
    const atRack=smooth(0,1.127,time),rise=smooth(RELEASE,2.184,time);
    const across=smooth(2.111,3.728,time),settle=smooth(3.657,4.289,time);
    const grips=smooth(1.036,1.233,time)*smooth(4.559,4.288,time);
    const park=smooth(4.562,6.332,time);
    const pass=smooth(4.503,5.364,time),window=smooth(3.81,4.425,time)*smooth(10.69,9.729,time);
    start.copy(target);Q.copy(forward);
    if(cargo&&time>0&&time<4.4){
      cargo.g.getWorldPosition(start);cargo.g.getWorldQuaternion(Q);
    }
    // 貼右欄停時橫移會經過車手頭頂，先跟著後架向外退、抬過安全帽，再平移。
    shift.set(0,0,.117*smooth(1.254,1.707,time)).applyQuaternion(Q);
    point.copy(idle).lerp(start,atRack).add(shift).lerp(target,across);
    point.y=lerp(lerp(lerp(point.y,y+2.035,rise),target.y,settle),idle.y,park);
    Q.slerp(forward,smooth(2.14,3.37,time));
    // 第一根樑沿路寬橫移，小車沿著樑找後架。兩條吊索跟著往上收。
    end.position.z=point.z;
    bob.position.set(point.x,y,point.z);
    ropes.position.copy(point);ropes.scale.y=(y+groove-.63-point.y);
    cap.position.copy(point);
    cap.quaternion.copy(Q).multiply(inv);
    for(let i=0;i<2;i++){
      shift.set((i*2-1)*.116*(1-grips),0,0).applyQuaternion(Q);
      feet[i].position.copy(point).add(shift);feet[i].quaternion.copy(cap.quaternion);
    }
    tray.position.z=origin.z-.714*pass;
    edge.position.y=flap.position.y=y-.689*window;
    crate.visible=!!cargo&&time>=RELEASE;
    if(!crate.visible)return;
    crate.position.copy(point).lerp(target,smooth(4.151,4.29,time));
    crate.position.z-=.714*pass;
    crate.quaternion.copy(Q);
    // 手指扣住靠身側的提帶，抬起來收回。偏移從手腕換到木箱底部中心。
    hand.getWorldPosition(shift);
    shift.y-=.329;shift.x-=.091;shift.z+=.002;
    crate.position.lerp(shift,smooth(5.513,5.576,time));
  };
}
export function* counter(world){
  const {c}=world,s=c.desk;
  office(world);yield;
  desk(world);yield;
  const draw=hoist(world);yield;
  const person=new Citizen(world,s+.13,5,0,1);
  person.root.name='收貨人';person.head.name='頭';person.sides[1].hand.name='接箱的手';
  world.act(person.root,(clock,ride)=>{
    const on=world.g.W3.story;
    const t=on?(ride.received?MEET:ride.meet):0;
    const walk=smooth(.33,4.38,t),motion=smooth(.42,1.15,t)*smooth(4.58,3.623,t);
    const x=.035-1.283*(1-walk),l=5.005+2.685*(1-walk);
    const approach=c.at(s+x,l);approach.y+=.008;
    person.place(approach,Math.PI+.442*(1-smooth(2.929,4.511,t)));
    const reach=smooth(4.274,5.461,t), carry=smooth(5.58,6.838,t);
    // 先跨過箱口再勾住提帶。掌心落下時抽屜已停妥。
    const handDy=.157*smooth(4.274,4.967,t)*smooth(5.525,5.009,t)-.008*reach;
    const nod=smooth(5.314,6.06,t)*smooth(6.95,6.144,t)+.29*smooth(9.427,9.848,t)*smooth(10.34,9.97,t);
    const turn=.32*(1.-smooth(3.1,5.43,t))-.136*smooth(6.4,8.,t)+.042*Math.sin(.7*t);
    person.pose(clock,{walk:2.983*walk,motion,nod,turn,reach,carry,handDy,tilt:.08*carry});
    draw(t,person.sides[1].hand);
  });
}
