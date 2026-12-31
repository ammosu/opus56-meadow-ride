// 觀景台懸在船腹南面的開口裡，頂樑咬進岩壁，跨中用整塊夾層玻璃。
// 往山上看的那一側只有短座和細扶手。東西端厚壁有給人停留下來的地方。
import { Kit, K, LIGHT, WHITE, METAL, DARK, COPPER, GOLD, TILE, tint } from './city-kit.js';
import { returns } from './city-returns.js';
import { counter, ledger } from './city-counter.js';
import { rng } from '../core/noise.js';
import { pot, cane, table, tea, linen, WEAVE, WOOD } from './city-life.js';
import { ink } from './city-ink.js';

const GREEN=[.088,.219,.218], BRUSH=[.429,.346,.21];
function span(world,l,r){
  const c=world.c,b=new Kit(c),g=new Kit(c);
  // 板間有一道止水膠、一對銅夾。廊道用煙燻玻璃，外緣才是清玻璃。
  g.strip(l,r,[[-8.6,0],[2.995,0]],[.11,.232,.237],K.floorGlass);
  b.strip(l,r,[[2.99,0],[6.8,0],[6.8,-.6],[2.99,-.6],[2.99,0]],TILE,K.floor);
  for(const j of [-1,1]){
    const e=j*3.23;
    g.strip(l,r,[[e,.13],[e,1.092]],GREEN,K.guard);
    b.pipe(l,r,e,1.11,.036,BRUSH,K.trim,9);
    b.strip(l,r,[[e-j*.009,1.028],[e-j*.009,1.078]],GREEN,K.direction);
    b.pipe(l,r,e,.119,.024,METAL,K.trim,6);
    b.strip(l,r,[[j*2.77,.003],[j*2.821,.003]],COPPER,K.trim);
    b.strip(l,r,[[j*3.06,.106],[j*3.15,.106]],GREEN,K.direction);
    for(let i=0;i<=14;i++) {
      const t=l+.022+i*(r-l-.044)/14;
      b.unit(t,e,.222,.133,.11,.238,METAL,K.trim);
      b.unit(t,e,.319,.11,.123,.037,COPPER,K.trim);
      if(i%3===0||i===14)b.unit(t,e,.661,.041,.06,.885,DARK,K.trim);
      if(i%2===1) {
        for(const k of [-1,1]) for(const x of [t,t+.263]){
          const d=j*2.53;
          b.face(b.pt(x-.189,d+k*.151,.011),b.pt(x,d,.011),b.pt(x+.094,d,.011),b.pt(x-.095,d+k*.151,.011),BRUSH,K.direction);
        }
      }
      if(j<0){
        b.unit(t,-2.79,-.051,.013,11.577,.08,DARK,K.trim);
        if(i===0||i===14||i%5===2){
          b.unit(t,-2.78,-.208,.154,11.582,.307,METAL,K.trim);
          b.unit(t,-2.78,-.32,.21,11.582,.061,WHITE);
        }
      }
    }
  }
  for(const a of [-1.62,1.62])b.strip(l,r,[[a-.009,.002],[a+.009,.002]],METAL,K.trim);
  // 厚截面集中在兩邊。跨中的薄包邊留出看谷底的視線。
  b.strip(l,r,[[-8.557,-.006],[-8.602,-.013],[-8.602,-.077],[-8.53,-.082]],GREEN,K.trim);
  for (const j of [-1,1]) {
    const a=j<0?l:r, u=j>0?r-11:l, v=j>0?r:l+11;
    b.strip(u,v,[[-8.51,-.013],[-8.79,-.057],[-8.68,-.26],[-8.51,-.357],[-8.51,-.013]],METAL,K.trim);
    b.strip(u,v,[[-8.61,-.42],[-8.31,-.69],[-8.07,-.77],[-8.07,-.4]],WHITE);
    b.pipe(u,v,-8.14,-.366,.117,COPPER);
    b.strip(a-(j>0?5:0),a+(j<0?5:0),[[-8.66,-.098],[2.98,-.098]],TILE,K.floor);
    for(const k of [1.23,5.56,10.68]) {
      const t=a-j*k;
      b.bar([t,-8.53,-.29],[t,12.2,-6.52],.221,WHITE);
      b.bar([t,-8.53,-.29],[t,12.2,-.29],.218,METAL);
      for(let i=1;i<=4;i++){
        const e=-8.53+4.146*i;
        b.bar([t,e,-.29],[t,e+1.97,-.92-i*1.23],.093,METAL);
        b.bar([t,e,-.29],[t,e-2.18,.32-i*1.23],.098,METAL);
      }
    }
  }
  world.add(b,l,r).name='懸台與底架';
  world.add(g,l,r,world.glass).name='南窗玻璃';
}
function roof(world,l,r) {
  const c=world.c,b=new Kit(c),R=rng(23743);
  b.strip(l,r,[[-9.03,7.67],[5.79,7.67],[6.44,6.89],[6.44,4.24]],tint(WHITE,.93));
  b.strip(l,r,[[-8.641,7.67],[-8.641,6.53],[-8.09,6.39],[-7.44,7.41],[-7.44,7.67]],METAL,K.trim);
  for(const i of [-1,1]) {
    const e=i<0?-7.16:4.31;
    b.pipe(l,r,e,7.42,.112,COPPER);
    b.pipe(l,r,e+.261,7.48,.082,METAL);
    b.strip(l,r,[[e-.62,7.624],[e-.59,7.409],[e-.397,7.409],[e-.39,7.625]],DARK,K.trim);
  }
  for(let i=0;i<=10;i++){
    const t=l+.34+(r-l-.68)/10*i, col=tint(LIGHT,.81+R()*.23);
    const sideLift=i<2||i>7, x=i%3, lip=sideLift?3.61:5.809+.33*R(),d=.398+R()*.18;
    b.strip(t-.281,t+.281,[[-8.92,7.81],[-8.92,lip],[-8.47,lip-.145],[-6.228,6.99],[3.77,6.99],[5.495,5.42],[6.44,5.42],[6.44,7.81]],DARK,K.trim);
    b.strip(t-d,t+d,[[-8.83,lip],[-8.44,lip-.14],[-6.17,6.836],[3.718,6.836],[5.382,5.265],[6.47,5.265]],col);
    for(const k of [-1,1]){
      b.unit(t,k*2.39,6.841,.9,.51,.35,METAL,K.trim);
      b.unit(t,k*2.39,6.634,.245,.403,.095,COPPER,K.trim);
      if(!x)b.unit(t,k*2.39,6.579,.111,.292,.034,GOLD,K.seam);
    }
    if(sideLift){
      b.unit(t,-8.511,3.073,.377,.528,6.82,METAL,K.trim);
      b.unit(t,-8.34,2.631,.273,.29,5.262,WHITE);
      for(const y of [.412,2.4,4.36])b.unit(t,-8.511,y,.471,.637,.117,COPPER,K.trim);
      b.bar([t,-8.28,2.48],[t,-6.15,6.99],.081,METAL);
    }
  }
  // 彎道交界。外觀對著凹槽的門套，內圈讓出兩台車的空間。
  for(const j of [-1,1]){
    const a=j<0?l+.015:r-.414;
    for(const k of [-1,1]){
      b.unit(a+.2,k*6.341,3.58,.43,4.71,8.12,GREEN);
      b.unit(a+.14,k*4.206,2.66,.589,.327,5.62,WHITE);
      b.unit(a+.129,k*4.004,1.64,.699,.081,2.89,COPPER,K.trim);
    }
    b.rim(a+.2,0,2.48,4.029,.57,.71,-Math.PI*.5,Math.PI*.5,LIGHT);
    b.rim(a+.2,0,2.48,3.694,.103,.69,-Math.PI*.5,Math.PI*.5,METAL);
    b.rim(a+.2,0,2.48,3.628,.033,.56,-Math.PI*.5,Math.PI*.5,GOLD,K.window);
    b.unit(a+.223,0,7.12,.57,9.24,1.61,GREEN);
    if(j===1){
      b.unit(a-.112,0,6.39,.128,3.29,.847,DARK);
      ink(b,a-.185,0,6.39,3.06,.78,'south',true,true);
    }
  }
  world.add(b,l,r).name='腹艙懸樑';
}
export function* observatory(world) {
  const {c}=world,l=c.deck-10,r=c.desk+17;
  span(world,l,r);yield;
  roof(world,l,r);yield;
  const b=new Kit(c);
  for(const [a,z] of [[l,c.desk-4.922],[c.desk+4.922,r]])
    b.strip(a,z,[[6.413,4.27],[6.413,-.18]],GREEN);
  for(const [u,v,n,id] of [[l+1.25,c.desk-5.04,5,0],[c.desk+5.04,r-1.029,2,5]]){
    for(let i=0;i<n;i++){
      waiting(world,u+(v-u)*i/n,u+(v-u)*(i+1)/n,id+i);
      yield;
    }
  }
  flags(world);yield;
  yield* counter(world);
  world.add(b,l,r);yield;
}
// 兩端是候車的長凳、抄單桌與退回地面的木箱，讓人從門外就分得出收貨口與出口。
function waiting(world,a,e,i){
  const b=new Kit(world.c),m=(a+e)*.5,R=rng(7251+i*43),wide=e-a;
  const C=tint(i%2?GREEN:LIGHT,.68+.32*R()),lamp=[[.72,.78,.657],[1.,.649,.284],[.823,.564,.302]][i%3];
  const step=wide/(i%2?4:3);
  b.strip(a,e,[[6.40,.02],[6.267,.02],[6.267,4.454],[6.404,4.672]],C);
  b.strip(a,e,[[6.173,.935],[5.86,.936],[5.86,1.081],[6.229,1.081]],WOOD,K.wood);
  b.strip(a,e,[[6.211,3.954],[5.829,3.954],[5.829,4.39],[6.306,4.707]],DARK,K.trim);
  b.strip(a+.213,e-.213,[[6.176,1.053],[6.176,3.962]],tint(lamp,.75+.51*R()),13+m/2048);
  const n=Math.round(wide/step);
  for(let k=0;k<=n;k++) {
    const t=a+step*k;
    b.unit(t,6.128,2.466,.092,.163,3.014,METAL,K.trim);
    if(!k||k===n) {
      b.unit(t,5.803,2.03,.277,.945,4.123,LIGHT);
      b.unit(t,5.764,.267,.338,1.211,.517,DARK,K.trim);
      b.unit(t,5.733,.528,.348,1.053,.048,COPPER,K.trim);
      b.unit(t,5.831,3.566,.462,1.124,.197,BRUSH,K.trim);
      b.unit(t,5.892,3.858,.513,1.282,.257,GREEN);
    } else {
      b.unit(t,6.046,2.836,.135,.08,.099,COPPER,K.trim);
      if((i+k)%4===1) {
        const L=1.25+R()*.994;
        linen(b,t-step+.04,t-.049,5.981,()=>3.964,L,WEAVE[(i+k)%6],R,true);
      }
    }
  }
  b.strip(a+.04,e-.04,[[6.087,3.14],[6.086,3.216],[6.152,3.216]],METAL,K.trim);
  const x=m-(wide*.5-1.106),y=m+wide*.5-1.082;
  if (i===0||i===4||i===6) {
    pot(b,x,4.834,.022,1.28+R()*.447,R,i%3);
    const l=4.728,f=m+.462,w=wide*.556;
    b.contact(f,l,.021,w*.663,1.109,.491,false);
    for(let k=0;k<4;k++){
      b.unit(f,l+(k-1.5)*.149,.533,w,.143,.074,tint(WOOD,.774+.301*R()),K.wood);
      if(k<3)b.unit(f,l+.307,.778+k*.139,w,.061,.127,WOOD,K.wood);
    }
    for(const k of [-1,1]){
      const t=f+k*w*.419;
      b.unit(t,l,.251,.186,.494,.507,GREEN);b.unit(t,l+.34,.861,.151,.093,.814,METAL,K.trim);
      b.unit(t,l,.823,.119,.492,.069,BRUSH,K.trim);
      b.unit(t,l-.178,.633,.072,.067,.371,GREEN,K.trim);
      b.unit(t,l,.088,.317,.664,.151,METAL,K.trim);
    }
    if(i!==6){
      cane(b,f-.646,l+.138,.018,1.96+R()*.39,1,.641);
      // 一塊摺起來的薄毯子。
      for(let k=0;k<3;k++)b.unit(f+.259*k*.12,l,.593+.052*k,.798-k*.045,.533-.028*k,.056,WEAVE[i+1],K.cloth);
    }else pot(b,y,5.461,.015,.877,R);
  } else if (i===1||i===5){
    ledger(b,m-.227,5.44,.011,wide*.538,R,5);
    table(b,m+.14,4.325,.015,wide*.611,.981,1.023,R);
    const d=m-.75;
    for(let k=0;k<7;k++)b.unit(d+.03*R(),4.286,1.082+.019*k,.384,.313,.019,WEAVE[k%2?5:3],K.cloth);
    tea(b,m+.418,4.351,1.046,R);
    pot(b,x,4.156,.016,1.22,R,i);
    pot(b,m-.732,5.41,1.527,.673,R,i);
    pot(b,y,5.612,.017,1.42,R,0);
    // 不等高的拉繩與罩燈。
    for(const j of [-1,1]){
      const t=m+j*1.34,h=2.356+R()*.53;
      b.bar([t,4.393,6.992],[t,4.393,h+.162],.012,DARK);
      b.lathe(b.set(t).pt(t,4.393,h),[[.306,0],[.291,.06],[.135,.188],[.079,.231],[.042,.25]],GREEN,K.trim,11);
      b.lathe(b.pt(t,4.393,h),[[.09,0],[.068,-.057],[0,-.069]],GOLD,K.lamp,11);
    }
  }else returns(b,m,a,e,i,R);
  world.add(b,a,e).name='收貨的長廊';
}
function flags(world){
  const {c}=world,b=new Kit(c),s=c.desk-5.658;
  for(const [x,word,k] of [[s-20.7,'empty',.18],[s,'receive',.08],[c.desk+8.723,'surface',-.15]]){
    const h=3.112+k;
    b.unit(x,4.776,h+.814,.167,3.446,.143,METAL,K.trim);
    for(const j of [-1,1]){
      b.unit(x,4.323+j*.852,h+.611,.049,.066,.497,COPPER,K.trim);
      b.unit(x,4.323+j*.945,h,.174,.087,.67,BRUSH,K.trim);
    }
    b.unit(x,4.323,h,.125,1.873,.646,GREEN);
    ink(b,x-.067,4.323,h,1.807,.514,word,true,x!==s);
    b.unit(x-.092,4.323,h+.364,.297,1.723,.041,GOLD,K.window);
  }
  world.add(b,s-22,s+16).name='吊牌';
}
