// 育苗桌。前幾趟送來的東西已拆開在用，泥土、空麻袋、幼苗和用過的鏟子一起放在手邊。
import { Builder } from '../bike/mesh.js';
import { unpacked } from './goods.js';
import { rng } from '../core/noise.js';
import { V } from './build.js';
import { Kit, K, WHITE, DARK, COPPER, METAL, tint } from './city-kit.js';
import { pot, cane, tea, table, WOOD, linen } from './city-life.js';
import { ink } from './city-ink.js';
const GREEN=[.071,.208,.157];
export const benches=[{i:2,dir:1,good:'seed'},{i:8,dir:-1,good:'earth'},{i:19,dir:1,good:'water'},{i:27,dir:-1,good:'pick'}];
function* sacks(b,s,j,h,soil){
  const n=soil?1:3;
  for(let i=0;i<n;i++) {
    const bags=new Builder();
    const t=s+i*.279,l=j*(4.26+.19*(i%2)), p=b.pt(t,l,h(t));
    unpacked(bags,p,soil?3:i,soil?.46:[.54,1,.78][i]);
    const r=soil?.4:.193;
    b.contact(t,l,h(t),r,r*.87,.84);
    const k=b.p.length/3;
    b.set(t);
    for (let n=0;n<bags.p.length;n+=3){
      const v=a=>V(a[n],a[n+1],a[n+2]);
      b.v(v(bags.p),v(bags.n),bags.c.slice(n,n+3),K.cloth);
    }
    for(const v of bags.i)b.ix.push(k+v);
    yield;
  }
}
export function waterCan(b,s,l,h,R){
  const p=b.set(s).pt(s,l,h), C=R()>.35?GREEN:COPPER;
  b.lathe(p,[[.163,0],[.184,.028],[.223,.312],[.218,.39],[.11,.432],[.11,.468],[.086,.468]],C,K.trim,15);
  b.lathe(p,[[.222,.312],[.226,.351]],METAL,K.trim,15);
  b.cable([[s-.11,l,h+.402],[s-.205,l,h+.669],[s-.148,l,h+.724],[s+.136,l,h+.728],[s+.213,l,h+.663],[s+.11,l,h+.4]],.023,METAL);
  b.cable([[s-.17,l,h+.086],[s-.33,l,h+.111],[s-.46,l,h+.307],[s-.65,l,h+.562]],.036,C);
  b.bar([s-.61,l,h+.51],[s-.68,l,h+.594],.069,DARK);
  b.contact(s,l,h,.306,.278,.86);
}
export function* workbench(world,l,r,{i,dir:j,good}){
  const c=world.c,b=new Kit(c),R=rng(1811+i),s=(l+r)/2,q=c.at(s);
  const h=(x,y=0)=>q.y+.23+y-c.level(x).y, work=t=>h(t,1.2);
  const soil=good==='earth',seed=good==='seed';
  b.strip(l+.09,r-.09,t=>[[3.72*j,-1.34],[3.72*j,h(t)],[6.99*j,h(t)],[6.99*j,-1.34]],WHITE);
  for(const x of [l+.09,r-.09])b.unit(x,5.35*j,(h(x)-1.34)*.5,.185,3.24,h(x)+1.34,GREEN,K.trim);
  b.strip(l+.08,r-.08,t=>[[3.692*j,h(t,-.16)],[3.692*j,h(t,-.065)]],GREEN,K.trim);
  table(b,s,4.513*j,h(s),4.32,1.36,1.2,R);
  b.unit(s,j*3.875,h(s,1.073),4.18,.12,.264,tint(WOOD,.79),K.wood);
  // 兩顆銅釘固定木牌。側面看得見貨名，靠走廊的那頭有發貨行。
  if(seed||soil){
    b.unit(s+.23,j*3.773,h(s,2.841),2.144,.099,.52,GREEN,K.trim);
    ink(b,s+.23,j*3.712,h(s,2.841),1.928,.46,soil?'groundSoil':'groundSeed');
    for(const k of [-1,1])b.unit(s+.23+k*.977,j*3.71,h(s,2.842),.042,.054,.052,COPPER);
    for(const k of [-1,1]) b.bar([s+.23+k*.824,j*3.762,h(s+.23+k*.824,2.97)],[s+.23+k*.824,j*4.12,h(s+.23+k*.824,3.73)],.021,COPPER);
    yield* sacks(b,s-.31,j,work,soil);
    b.unit(s-2.85,4.60*j,h(s-2.85,2.74),.14,1.69,.47,GREEN);
    ink(b,s-2.93,4.60*j,h(s-2.93,2.74),1.56,.39,soil?'groundSoil':'bags',true);
    for(const k of [-1,1]) b.bar([s-2.85,j*(4.6+k*.59),h(s-2.85,2.91)],[s-2.85,j*(4.6+k*.59),h(s-2.85,3.69)],.021,METAL);
    for(let u=0;u<56;u++){
      const t=s-.36+R()*.52,v=j*(3.99+R()*.18), p=b.set(t).pt(t,v,work(t));
      const a=(soil?.044:.015)*(.25+R()*.73);
      b.lathe(p,[[a,0],[a*.71,.92*a],[0,a*1.09]],soil?[.085,.053,.021]:[.607,.405,.103],K.soil,5);
    }
    b.unit(s+.03,5.23*j,h(s,1.377),1.89,.68,.35,WOOD,K.wood);
    ink(b,s+.03,4.879*j,h(s,1.377),1.42,.318,'shop',false,true);
  }else{
    for(let k=0;k<4;k++)pot(b,s-.72+.384*k,4.42*j,work(s-.72+.384*k),.46,R,k);
  }
  waterCan(b,s-.95,j*4.64,work(s-.95),R);
  tea(b,s+1.47,j*4.32,work(s+1.47),R);
  pot(b,s+1.04,j*4.633,work(s+1.04),.553,R,i);
  for(const k of [-1,1]){
    const t=s+k*2.85;
    b.unit(t,j*5.45,h(t,1.864),.121,.131,3.73,GREEN,K.trim);
    b.unit(t,j*5.45,h(t,.13),.288,.288,.26,COPPER,K.trim);
    b.bar([t,j*5.45,h(t,2.91)],[t,j*4.18,h(t,3.66)],.053,METAL);
    b.unit(t,j*4.813,h(t,3.72),.148,1.656,.185,GREEN,K.trim);
    const x=s+k*2.61;
    pot(b,x,4.189*j,h(x),.9+R()*.47,R,i);
  }
  for(const d of [4.08,5.48]) b.cable(Array.from({length:9},(_,i)=>{ const t=s-2.86+i*.715;return [t,d*j,h(t,3.71)]; }),.047,COPPER);
  const covering=soil?[.635,.387,.146]:[.674,.692,.478];
  for(let k=0;k<7;k++){
    const t=s+(k-3)*.824;
    b.strip(t-.412,t+.412,u=>[[3.976*j,h(u,3.775)],[5.576*j,h(u,3.775)]],k%2?GREEN:covering,K.cloth,2);
    linen(b,t-.388,t+.413,4.02*j,y=>h(y,3.76),.526+.13*R(),k%2?GREEN:covering,R);
  }
  // 倚桌的長拐杖和手鏟。
  cane(b,s+1.64,j*4.838,h(s+1.64),2.04,j,.66);
  const a=s-1.71;
  b.bar([a,j*4.08,h(a,.26)],[a+.166,j*4.56,h(a+.166,1.54)],.03,WOOD,K.wood);
  b.unit(a,j*4.03,h(a,.167),.192,.052,.329,METAL,K.trim,j*.34);
  b.unit(a+.171,j*4.61,h(a+.171,1.564),.222,.073,.075,WOOD,K.wood);
  const m=world.add(b,l,r);m.name='育苗桌 '+good;
}
