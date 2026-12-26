// 南口。井道與上面的小門廊都固定在島上，只有車台和四邊的護欄會升降。
// 車台停在上面時四邊落入槽內，草徑第 166 點仍可直接穿過。
import { Kit, K, WHITE, DARK, METAL, GOLD, COPPER } from './city-kit.js';
import { pot, tea, WOOD } from './city-life.js';
import { ink } from './city-ink.js';
import { gantry, rotor, wayposts } from './city-hoist.js';
import { TAU } from './build.js';
import { rng, smooth } from '../core/noise.js';
import { LIFT } from '../game/city-ride.js';

const PALE=[.483,.558,.521], BLUE=[.084,.162,.179], SLATE=[.179,.239,.24], OIL=[.041,.06,.071];
const GREEN=[.088,.21,.174], BRUSH=[.58,.473,.292], WASH=[.295,.343,.327], MUSTARD=[.857,.514,.146];
const H=1.14;
// 入口的白漆自行車，沿車道方向拉長，騎近才看得出完整的輪圈。
// 用同一個升降台網格，讓漆跟著地板一起上下。
function stencil(b,t) {
  const R=rng(7186);
  const point=(x,z)=>b.pt(t-3.296+z*2.043,x,.016);
  const stroke=(x,z,u,v,w)=>{
    const d=Math.hypot(u-x,v-z),X=w*(v-z)/d,Z=w*(x-u)/d;
    b.face(point(x-X,z-Z),point(x+X,z+Z),point(u+X,v+Z),point(u-X,v-Z),PALE,K.car);
  };
  for(const j of [-1,1]) {
    for(let i=0;i<32;i++) {
      const rim=(k,w)=>point(.586*j+Math.cos(k*TAU/32)*w,Math.sin(k*TAU/32)*w-.19);
      const v=.71+.29*R();
      b.face(rim(i,.292),rim(i,.359),rim(i+1,.359),rim(i+1,.292),[.792*v,.77*v,.61*v],K.car);
    }
  }
  for(const [x,z,u,v] of [
    [-.586,-.19,-.204,.256],[-.586,-.19,-.061,-.19],[-.061,-.19,-.255,.397],
    [-.061,-.19,.37,.237],[-.222,.249,.37,.237],[.586,-.19,.299,.441],
    [.277,.44,.472,.44],[.47,.449,.509,.372],[-.394,.407,-.142,.407]
  ])stroke(x,z,u,v,.035);
  for(let i=0;i<15;i++) {
    const a=i*TAU/15, d=(i+1)*TAU/15;
    b.face(point(-.067,-.185),point(-.067+.099*Math.cos(a),-.185+.099*Math.sin(a)),point(-.067+.099*Math.cos(d),-.185+.099*Math.sin(d)),point(-.067,-.185),PALE,K.car);
  }
}
function car(world) {
  const c=world.c, t=c.len, b=new Kit(c);
  const w=c.port.w-.026, l=t-7.993, r=t+5.966;
  // 整塊陶板、排水格柵、止滑金屬邊。從中間的雙山印和前緣的箭頭看方向。
  b.unit(t-1,0,-.355,13.976,2*w,.664,DARK,K.trim);
  b.strip(l,r,[[-w,-.092],[-w,0],[w,0],[w,-.092]],WASH,K.car);
  for(const j of [-1,1]) {
    const unit=(x,d,y,a,v,z,C,e=K.trim)=>b.unit(t+x,j*d,y,a,v,z,C,e);
    unit(-1,3.775,.004,13.934,.143,.03,BRUSH);
    unit(-1,3.553,.005,13.809,.266,.016,DARK);
    unit(-1,3.221,.009,13.87,.303,.034,OIL);
    unit(-1,3.194,.009,13.895,.113,.038,SLATE);
    for(let k=0;k<62;k++)unit(-7.694+k*.218,3.55,.021,.093,.267,.031,WASH);
    unit(-1,2.777,.007,13.93,.113,.015,COPPER);
    unit(-1,2.648,.006,13.93,.022,.012,MUSTARD);
    unit(-1,1.11,.001,13.961,.231,.009,SLATE);
    for(let k=0;k<15;k++){
      const x=-7.66+.929*k;
      unit(x,2.972,.014,.068,.102,.026,BRUSH);
      if(k%3!==1)continue;
      for(const z of [-1,1])for(const d of [-.218,.192]) {
        const a=t+x+d, L=j*2.127;
        b.face(b.pt(a-.316,L+z*.341,.023),b.pt(a-.056,L,.023),b.pt(a+.183,L,.023),b.pt(a-.079,L+z*.341,.023),MUSTARD,K.direction);
      }
    }
    for(const x of [-7.69,5.472]) {
      if(j===1)unit(x,0,.011,.374,6.746,.025,METAL);
      for(let k=0;k<9;k++) {
        const e=.11+k*.359;
        b.face(b.pt(t+x-.17,j*e,.028),b.pt(t+x-.17,j*(e+.154),.028),b.pt(t+x+.17,j*(e+.31),.028),b.pt(t+x+.17,j*(e+.156),.028),MUSTARD,K.trim);
      }
    }
    if(j===1)for(const q of [-6.12,3.87]){
      unit(q,0,.006,.044,5.282,.011,DARK);
      unit(q+.103,0,.006,.123,5.282,.011,PALE);
    }
    const s=t+.806;
    for(const a of [-1,1]) {
      const p=j*.283+a*.55;
      b.face(b.pt(s-.336,p,.013),b.pt(s+.393,j*.283,.013),b.pt(s+.126,j*.283,.013),b.pt(s-.336,p-a*.201,.013),MUSTARD,K.trim);
    }
  }
  stencil(b,t);
  const m=world.lift=world.add(b,l,r); m.name='升降台';world.outdoor(m);
}
function rail(world,end) {
  const c=world.c, t=c.len, b=new Kit(c);
  const side=!end, a=side?-7.708:end<0?-7.549:5.399;
  const span=side?13.18:6.45, n=side?6:3;
  for(const j of (side?[-1,1]:[1])) {
    const pt=(x,y)=>side?[t+a+x,j*3.225,y]:[t+a,x-span*.5,y];
    const unit=(x,y,w,d,h,C,k=K.trim)=>b.unit(...pt(x,y),side?w:d,side?d:w,h,C,k);
    for(let i=0;i<=n;i++){
      const x=i*span/n;
      unit(x,.56,.119,.135,1.071,BLUE);
      unit(x,.161,.192,.184,.253,WHITE,0);
      unit(x,.279,.196,.191,.046,COPPER);
      unit(x,1.012,.162,.187,.084,SLATE);
      if(i===n)continue;
      unit(x+span/n*.5,.392,span/n-.071,.076,.138,BLUE);
      unit(x+span/n*.5,.417,span/n-.2,.085,.019,BRUSH,K.direction);
      if(side&&i%3===0)unit(x+span/n*.67,.794,span/n*.506,.068,.215,SLATE);
      for(const k of [1,2,3])unit(x+span/n*k/4,.697,.036,.041,.497,DARK);
    }
    b.bar(pt(-.097,H),pt(span+.097,H),.066,BRUSH,K.trim,10);
    b.bar(pt(-.091,.951),pt(span+.091,.951),.026,COPPER);
    if(!side) {
      unit(span*.5,.749,1.588,.137,.432,METAL);
      unit(span*.5,.743,1.476,.164,.327,BLUE);
      if(end>0)b.mark(t+a-.096,0,.754,.279,BRUSH,K.seam);
    }
  }
  const m=world.add(b,t-8,t+6);
  m.position.y=end<0?-1.27:0;
  m.name=side?'車台扶手':end<0?'後閘':'前閘';
  world.outdoor(m);
  (world.rails??=[]).push(m);
  world.act(m,(_,ride)=>{
    const inside=world.g.W3.zone==='city', time=inside?ride.lift||0:LIFT;
    const close=end<0?smooth(.03,.931,time):1, low=smooth(LIFT-1.102,LIFT-.078,time);
    m.position.y=(inside?c.dy:c.rise)-1.269*(1-close*(1-low));
  });
}
// 對重的滑軌與輪架。升降台從它們中間通過，最頂的兩根柱子也是上層門廊的腳。
function guides(world,j) {
  const c=world.c,b=new Kit(c),t=c.len,Y=c.rise,h=Y-.396;
  b.unit(t-.272,j*5.521,h*.5,16.736,1.067,h-.623,WASH);
  for(const x of [-6.712,-2.253,2.696,5.206]){
    const s=t+x, metal=(l,w,d,C)=>b.unit(s,l*j,h*.5,w,d,h,C,K.trim);
    metal(4.958,.957,.581,BLUE);
    metal(4.632,.767,.106,PALE);
    metal(4.448,.091,.421,METAL);
    metal(4.232,.424,.102,BRUSH);
    for(const k of [-1,1]){
      const q=s+k*.642,L=j*4.751;
      b.bar([q,L,.064],[q,L,Y-.469],.076,COPPER,K.trim,8);
      b.bar([s+k*.22,j*4.552,.014],[s+k*.22,j*4.552,Y-.476],.038,DARK);
    }
    for(let k=0;k<12;k++){
      const y=1.612+k*4.49;
      b.unit(s,j*4.387,y,.983,.262,.188,METAL,K.trim);
      b.unit(s,j*4.216,y,.85,.117,.112,PALE);
      b.unit(s,j*4.131,y,.529,.057,.063,k%3===2?GOLD:BRUSH,k%3===2?K.seam:K.trim);
      for(const q of [-.638,.638]){
        b.unit(s+q,j*4.729,y,.264,.289,.169,SLATE,K.trim);
        b.unit(s+q,j*4.566,y,.081,.044,.072,COPPER,K.trim);
      }
    }
  }
  for(const d of [-4.392,.153,3.969]) {
    const s=t+d;
    b.unit(s,4.885*j,h*.5,1.43,.086,h,SLATE);
    for(let k=0;k<6;k++){
      const y=k*8.974;
      b.unit(s,j*4.784,y+3.99,1.303,.182,6.402,BLUE);
      b.unit(s,j*4.636,y+4.003,.95,.102,6.028,PALE);
      b.unit(s,j*4.562,y+4.311,.538,.086,1.903,OIL,K.grille);
      b.unit(s,j*4.552,y+2.52,.424,.07,.162,BRUSH,K.trim);
      if(d>3)continue;
      b.bar([s-.739,4.968*j,y+2.193],[s+.74,4.968*j,y+6.904],.054,METAL);
      for(const x of [-1,1]) {
        const z=s+x*.747;
        b.bar([z,j*4.507,y+.364],[z,j*4.507,y+8.602],.052,DARK);
        b.bar([z,j*4.401,y+.364],[z,j*4.401,y+8.602],.024,BRUSH);
      }
    }
  }
  const m=world.add(b,t-8,t+6);m.name='升降機導軌';
}
// 井道正面是六處樓層，會依序從車前經過。不同樓層分別能看見住家、風扇和換纜間。
function landing(world,i,R) {
  const c=world.c, t=c.len, b=new Kit(c), y=i*c.rise/6, h=c.rise/6-(i===5?.646:0), s=t+7.46;
  const unit=(x,l,z,a,d,v,C,e=0)=>b.unit(s+x,l,y+z,a,d,v,C,e);
  const set=i%3;
  unit(.233,0,h*.5,.426,11.86,h+.033,PALE);
  unit(.147,0,.186,.774,11.825,.416,BLUE,K.trim);
  unit(.134,0,.473,.639,11.89,.148,BRUSH,K.trim);
  if(i>0) {
    const u=t-8.453;
    b.unit(u-.331,0,y+h*.5,.619,11.42,h+.044,WASH);
    b.unit(u-.172,0,y+.594,.341,11.12,.286,BLUE,K.trim);
    for(const j of [-1,1]){
      b.unit(u-.023,j*1.872,y+4.58,.071,3.18,5.527,METAL);
      b.unit(u+.016,j*1.872,y+4.65,.073,2.791,4.986,BLUE,K.grille);
      b.unit(u+.096,j*4.56,y+4.42,.391,.486,8.695,COPPER,K.trim);
    }
    b.unit(u+.014,0,y+7.945,.162,6.553,.663,BLUE);
    b.unit(u+.109,0,y+7.955,.071,3.964,.124,[.57,.713,.774],K.window);
  }
  for(const j of [-1,1]){
    unit(-.008,j*3.949,h*.515,.713,1.472,h*.987,BLUE);
    unit(-.213,j*3.99,h*.5,.454,1.198,h*.844,DARK,K.trim);
    unit(-.433,j*3.98,h*.5,.118,.944,h*.796,WASH);
    for(let n=0;n<4;n++){
      const z=1.607+n*1.846;
      unit(-.499,3.993*j,z,.137,.606,.193,n%2?COPPER:PALE,K.trim);
      unit(-.591,3.985*j,z,.116,.239,.084,DARK,K.trim);
    }
    const x=s-.558, L=j*3.243;
    b.bar([x,L,y-.015],[x,L,y+h+.012],.086,COPPER,K.trim,10);
    b.bar([x-.219,L-.017*j,y-.015],[x-.219,L-.017*j,y+h+.012],.049,METAL);
    for(const y0 of [.641,3.059,7.322]){
      unit(-.518,j*3.301,y0,.561,.415,.171,METAL,K.trim);
      unit(-.79,j*3.296,y0,.077,.22,.121,WHITE);
    }
    const t0=s-.273, L0=j*2.86;
    b.bar([t0,L0,y+.544],[t0,L0,y+8.783],.089,SLATE,K.trim,7);
    b.bar([t0-.029,j*2.686,y+.544],[t0-.029,j*2.686,y+8.291],.063,BRUSH);
    unit(-.223,j*2.27,7.04,.491,.771,2.875,SLATE);
    for(const z of [1.4,2.98,5.29,6.945,8.332])unit(-.215,j*2.79,z,.346,.523,.085,DARK,K.trim);
  }
  unit(-.074,0,3.405,.279,5.218,5.332,BLUE);
  unit(-.192,0,3.507,.131,4.928,4.953,OIL,K.trim);
  unit(-.281,0,5.864,.284,5.068,.163,COPPER,K.trim);
  unit(-.34,0,.913,.395,5.192,.196,PALE);
  unit(-.265,0,5.212,.141,4.737,.753,SLATE);
  unit(-.338,0,5.269,.145,4.361,.491,PALE,K.grille);
  for(const j of [-1,1])unit(-.343,2.36*j,2.957,.165,.204,4.278,BRUSH,K.trim);
  for(let k=-1;k<2;k++){
    unit(-.174,k*1.143,7.201,.489,.982,2.057,PALE);
    unit(-.433,k*1.143,7.663,.037,.742,.324,BLUE,K.trim);
    unit(-.458,k*1.143,7.661,.04,.368,.082,BRUSH,K.trim);
    unit(-.438,k*1.143,6.88,.066,.289,.777,METAL,K.grille);
  }
  if(set===0){
    // 升降機的層門，手把與燈都磨得亮亮的。
    for(const j of [-1,1]){
      const L=j*1.127;
      if(!i){
        // 機房前的搪瓷方向牌與兩盞向上的箭頭，車台一動就會從視野下緣退出。
        const l=j*1.359;
        unit(-.487,l,2.156,.073,.904,1.235,BRUSH,K.trim);
        unit(-.522,l,2.156,.038,.813,1.154,OIL,K.trim);
        for(const u of [-1,1]){
          for(const z of [1.68,2.63])unit(-.549,l+u*.313,z,.032,.05,.05,BRUSH,K.trim);
          for(const z of [2.114,2.468]){
            const P=(x,h)=>b.pt(s-.546,l+u*x,y+z+h);
            b.face(P(0,0),P(0,-.159),P(.294,-.415),P(.294,-.253),GOLD,K.seam);
          }
        }
      }
      unit(-.258,L,2.897,.219,2.219,3.783,SLATE);
      unit(-.369,L,2.286,.096,1.972,2.032,BLUE);
      unit(-.429,L,2.17,.053,1.767,1.573,GREEN);
      unit(-.413,L,3.943,.132,1.89,1.201,METAL,K.trim);
      unit(-.497,L,3.953,.068,1.663,1.006,[.871,.667,.381],K.window);
      for(let n=0;n<3;n++)unit(-.543,L+.422*(n-1),3.946,.069,.036,1.11,SLATE,K.trim);
      unit(-.52,L,3.366,.182,1.889,.062,COPPER,K.trim);
      const a=s-.654;
      b.cable([[a+.254,j*.33,y+1.828],[a,j*.33,y+1.89],[a,j*.33,y+2.669],[a+.254,j*.33,y+2.73]],.047,BRUSH,K.trim,9);
      for(const z of [1.56,2.9])unit(-.381,j*2.13,z,.321,.529,.098,METAL,K.trim);
    }
    b.unit(s-.581,0,y+2.944,.182,2.607,.71,WOOD,K.wood);
    ink(b,s-.689,0,y+2.947,2.483,.597,i===0?'surface':'freight',true,true);
  } else if(set===1) {
    unit(-.371,0,2.885,.152,4.506,3.759,BLUE);
    const t0=s-.631, h=y+2.87, e=1.781;
    b.rim(t0,0,h,e,.292,.369,0,TAU,WHITE,0,40);
    b.rim(t0-.021,0,h,1.632,.126,.34,0,TAU,COPPER,K.trim,40);
    unit(-.483,0,2.889,.058,3.224,3.197,OIL,K.grille);
    const fan=new Kit(c).set(t0), N=i===1?7:9, C=i===1?WASH:GREEN;
    for(let k=0;k<N;k++){
      const a=TAU*k/N;
      const at=(r,u,x)=>fan.pt(t0+x,Math.sin(a+u)*r,h+Math.cos(a+u)*r);
      for(let n=0;n<5;n++){
        const A=n/5,B=(n+1)/5;
        const blade=(q,v)=>at(.262+q*1.32,q*.331+v*TAU/N*(.611-.153*q),-.023+.157*v-.081*q);
        fan.face(blade(A,0),blade(B,0),blade(B,1),blade(A,1),k%3?C:WASH,K.trim);
      }
    }
    const m=rotor(world,fan,t0,0,h,'南口風扇 '+i);
    world.act(m,time=>{m.rotation.z=time*(i===1?-.836:1.417);});
    for(let q=0;q<4;q++)b.rim(t0-.297,0,h,.536+.346*q,.028,.027,0,TAU,DARK,K.trim,40);
    for(let k=0;k<6;k++){
      const a=TAU*k/6;
      b.bar([t0-.334,0,h],[t0-.334,e*Math.sin(a),h+e*Math.cos(a)],.03,BLUE);
    }
    b.rim(t0-.264,0,h,.216,.415,.418,0,TAU,BRUSH,K.trim,12);
    b.rim(t0-.534,0,h,.094,.181,.12,0,TAU,METAL,K.trim,12);
    b.rim(t0-.197,0,h,1.713,.053,.219,0,TAU,[.718,.803,.595],K.seam,40);
  } else {
    unit(-.294,0,3.249,.084,4.371,2.651,i===2?[.874,.537,.226]:[.638,.826,.838],K.window);
    unit(-.34,0,1.53,.202,4.516,.991,SLATE);
    const y1=y+2.024;
    for(let j=-2;j<=2;j++) {
      const L=j*.791;
      unit(-.378,L,3.253,.07,.057,2.632,METAL,K.trim);
      unit(-.419,L,1.56,.107,.727,.597,BLUE,K.trim);
    }
    unit(-.414,0,3.844,.106,4.442,.048,COPPER,K.trim);
    unit(-.583,0,1.951,.778,4.724,.171,WOOD,K.wood);
    for(let k=0;k<4;k++){
      const L=-1.369+.906*k+.16*R(), q=y1+.013;
      if(k===2)tea(b,s-.637,L,q,R);
      else pot(b,s-.641,L,q,.611+.34*R(),R,k%4);
    }
    for(const j of [-1,1]){
      b.bar([s-.967,j*2.167,y1],[s-.967,j*2.167,y1+.819],.033,METAL);
      b.bar([s-.967,j*2.167,y1+.815],[s-.361,j*2.167,y1+.815],.033,COPPER);
    }
    b.bar([s-.964,-2.167,y1+.818],[s-.964,2.167,y1+.818],.025,BRUSH);
  }
  const m=world.add(b,t-8,t+6);m.name='升降機層門 '+i;
}
function surround(world) {
  const c=world.c, t=c.len, b=new Kit(c), h=c.rise;
  // 地面收邊壓在整平過的草皮上。四角落在下方的厚井壁上。
  for(const j of [-1,1]){
    b.unit(t-1,4.735*j,h-.637,14.8,1.708,1.25,SLATE);
    b.unit(t-1,4.27*j,h-.067,14.91,.765,.127,WHITE);
    b.unit(t-1,3.921*j,h-.032,14.16,.109,.078,COPPER,K.trim);
    b.unit(t-1,4.553*j,h-.011,14.79,.173,.023,METAL,K.trim);
    for(let k=0;k<18;k++){
      const s=t-8.067+.816*k;
      b.unit(s,4.268*j,h,.193,.362,.016,PALE);
      b.unit(s,4.268*j,h+.01,.089,.193,.018,METAL,K.trim);
    }
    b.unit(t-1,5.432*j,h-2.961,15.263,.828,5.763,BLUE);
    b.unit(t-1,4.128*j,h-.64,14.63,.46,1.23,METAL,K.trim);
    b.unit(t-1,3.983*j,h-.684,14.702,.217,.089,BRUSH,K.trim);
    const s=t-1+j*7.344;
    b.unit(s,0,h-.119,.672,7.79,.213,WHITE);
    b.unit(s,0,h,.031,7.78,.026,BLUE,K.trim);
    const e=t-1+j*7.039;
    b.unit(e,0,h-.073,.086,7.811,.158,COPPER,K.trim);
  }
  b.unit(t+7.266,0,h-.514,2.495,11.88,.839,BLUE,K.trim);
  b.unit(t-8.773,0,h-.539,1.502,11.99,.911,BLUE,K.trim);
  const m=world.add(b,t-8,t+6);m.name='島面收邊';world.outdoor(m);
}
export function* southPort(world){
  const c=world.c,t=c.len,R=rng(7088);
  car(world);for(const e of [-1,0,1])rail(world,e);yield;
  surround(world);yield;
  gantry(world);wayposts(world);yield;
  for(const j of [-1,1]) {guides(world,j);yield;}
  for(let i=0;i<6;i++){landing(world,i,R);yield;}
  const b=new Kit(c);
  b.unit(t-.26,0,-1.825,17.37,11.47,.731,OIL,K.trim);
  for(let k=0;k<5;k++) b.unit(t-6.64+2.829*k,0,-1.161,.43,10.4,.581,BLUE,K.trim);
  for(const j of [-1,1]) {
    b.unit(t-.34,j*5.228,-.731,16.924,.716,1.562,SLATE);
    b.unit(t-1,j*4.295,-1.119,14.542,.224,.562,SLATE,K.trim);
  }
  b.unit(t-8.467,0,7.87,.915,11.78,2.454,SLATE);
  for(const j of [-1,1]) b.unit(t-8.416,4.759*j,3.38,.768,2.04,6.753,BLUE);
  world.add(b,t-9,t+1).name='底層門框';
}
