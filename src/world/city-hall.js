// 從井口下來的收發間。吊軌往育苗室去，靠牆的輸送台把空箱送回井旁。
import { Kit, K, WHITE, LIGHT, DARK, METAL, GOLD, COPPER, tint } from './city-kit.js';
import { returned } from './city-freight.js';
import { ink } from './city-ink.js';
import { table, tea, pot, cane, WEAVE, linen, WOOD } from './city-life.js';
import { GLASS_PROFILE } from './goods.js';
import { rng, smooth } from '../core/noise.js';

const CELADON=[.133,.237,.205], STONE=[.319,.353,.341], PLATE=[.49,.496,.439], OIL=[.052,.093,.095];
const BEAM=[[-5.8,-.23],[-5.8,5],[-3.8,7],[3.8,7],[5.8,5],[5.8,-.23]];
const mirror=(p,j)=>p.map(([l,h])=>[l*j,h]);
const T=1.15;
export function tunnel(b,l,r,gallery=false) {
  b.strip(l,r,BEAM,gallery?PLATE:STONE);
  b.strip(l,r,[[-5.8,-.175],[5.8,-.175]],DARK,K.trim);
  // 屋頂兩側的集水管、電纜溝和走道外緣的踢腳。
  for(const j of [-1,1]){
    b.strip(l,r,mirror([[3.27,-.27],[3.27,-.038],[5.81,-.038],[5.81,-.27]],j),STONE,K.floor);
    b.strip(l,r,mirror([[5.81,1.09],[5.62,1.01],[5.62,.115],[5.52,.066],[5.52,-.064]],j),gallery?CELADON:OIL);
    b.pipe(l,r,j*5.54,.93,.039,COPPER);
    b.strip(l,r,mirror([[5.78,4.96],[5.78,4.61],[5.56,4.61],[5.51,4.86],[3.58,6.78],[3.58,7.0]],j),WHITE);
    b.pipe(l,r,j*5.26,4.69,.125,METAL);
    b.pipe(l,r,j*5.02,4.69,.082,COPPER);
    b.strip(l,r,mirror([[5.73,4.24],[5.56,4.24],[5.56,4.52],[5.65,4.6],[5.73,4.6]],j),DARK,K.trim);
    for(const x of [2.63,3.01]) b.pipe(l,r,j*x,6.672,.142,METAL);
    b.pipe(l,r,j*2.82,6.51,.064,COPPER);
    b.strip(l,r,mirror([[3.97,6.32],[4.07,6.42],[4.16,6.33],[4.06,6.24]],j),DARK,K.trim);
  }
}
export function beam(b,s,i,R,gallery=false) {
  const h=.27+.17*R(),gap=i%3===1?.13:.073;
  // 支撐弓架內側的陶瓷護角、檢修蓋與腳座各自鎖在鋼肋上。
  const inner=BEAM.map(([l,y])=>[l-Math.sign(l)*.447, y>0?y-.446:y]);
  const wedge=k=>BEAM.map(([l,y],a)=>[l+(inner[a][0]-l)*k,y+(inner[a][1]-y)*k]);
  b.strip(s-h,s+h,inner,DARK,K.trim,1);
  for(const d of [-1,1]){
    const t=s+d*h, rim=wedge(.41);
    b.strip(t-gap,t+gap,rim,WHITE,0,1);
    for(let a=1;a<BEAM.length;a++) {
      const p=v=>b.pt(t,...v);
      b.face(p(inner[a-1]),p(inner[a]),p(BEAM[a]),p(BEAM[a-1]),METAL,K.trim);
    }
    b.cable(wedge(.74).map(([l,y])=>[t+.016*d,l,y]),.034,(i%3+1)%2?COPPER:STONE);
  }
  for(const j of [-1,1]){
    const foot=j*5.21;
    b.unit(s,foot,.62,h*2+.49,.71,1.38,METAL,K.trim);
    b.unit(s,foot,2.72,h*2+.085,.48,3.24,gallery?CELADON:PLATE);
    for(const y of [1.26,1.38,3.99,4.32]) b.unit(s,foot,y,h*2+.234,.562,.087,y<1.4?COPPER:DARK,K.trim);
    b.unit(s,j*4.917,.66,.35,.082,.751,WHITE);
    b.unit(s,j*4.867,.66,.171,.031,.528,OIL,K.grille);
    b.contact(s,foot,-.039,.88,.627,.84,false);
    b.unit(s,j*4.071,5.447,h*2,.72,.42,METAL,K.trim,j*.787);
    b.unit(s,j*4.08,5.48,.21,1.37,.258,STONE,K.trim,j*.787);
  }
  b.unit(s,0,6.431,h*2-.064,7.462,.238,gallery?METAL:OIL,K.trim);
}
function track(b,l,r){
  // 左邊重軌有四個行走輪，右邊空鉤停在檢修架。
  for(const j of [-1,1]){
    const L=T*j;
    for(const z of [-.223,.223]) {
      b.strip(l,r,[[L+z-.036,6.84],[L+z-.036,6.12],[L+z+.036,6.12],[L+z+.036,6.84]],METAL,K.trim);
      b.strip(l,r,[[L+z*.75-.097,6.14],[L+z*.75+.097,6.14],[L+z*.75+.097,6.08],[L+z*.75-.097,6.08]],COPPER,K.trim);
    }
    b.pipe(l,r,L+j*.244,6.27,.048,DARK);
    for(let s=l+1;s<r-.5;s+=3.48){
      b.unit(s,L,6.64,.16,.658,.213,WHITE);
      b.unit(s,L+j*.312,6.63,.182,.08,.251,COPPER,K.trim);
      b.bar([s,L+j*.31,6.31],[s,L+j*.31,6.69],.037,DARK);
    }
  }
}
// 亮的玻璃才有這十一道稜。與下山貨箱共用截面，外面有一圈較大的陶瓷反光盤。
function ceilingLamp(b,fog,a) {
  const {s,l,h,i}=a, side=Math.sign(l), shade=tint(LIGHT,.83+.07*(i%3));
  b.unit(s,l,5.61,.159,.139,1.28,DARK,K.trim);
  b.unit(s,4.57*side,5.13,.17,2.11,.106,METAL,K.trim);
  b.bar([s,l,5.14],[s,side*5.37,4.563],.064,COPPER);
  b.bar([s,l,h],[s,l,5.15],.023,DARK);
  for(const x of [-1,1]){
    b.bar([s+x*.36,side*5.71,4.43],[s,l,4.54],.02,COPPER);
    b.bar([s,l,h+.084],[s+x*.307,l,h-.037],.011,METAL);
  }
  const center=b.set(s).pt(s,l,h);
  b.lathe(center,[[.058,.17],[.081,.138],[.081,.057],[.186,.047],[.26,.011],[.381,-.052],[.38,-.072],[.345,-.075],[.205,-.008],[.083,-.012]],shade,0,22);
  b.lathe(center,[[.038,.233],[.058,.204],[.057,.145],[.093,.145],[.093,.082]],COPPER,K.trim,14);
  b.lathe(center,[[.387,-.04],[.393,-.051],[.393,-.067],[.387,-.078]],METAL,K.trim,26);
  b.lathe(center,[[.037,.04],[.049,.03],[.039,-.012],[.022,-.026]],DARK,K.trim,11);
  const p=(r,y,k)=>{
    const a=k*Math.PI/22, R=r*(1+.055*Math.cos(a*11)*smooth(.02,.09,y));
    return b.pt(s+Math.cos(a)*R,l+Math.sin(a)*R,h-.024-y);
  };
  for(let j=1;j<GLASS_PROFILE.length;j++)for(let k=0;k<44;k++){
    const A=GLASS_PROFILE[j-1],B=GLASS_PROFILE[j],color=tint([1,.69,.316],(k+1)%4<2?1:.85);
    b.face(p(...A,k),p(...A,k+1),p(...B,k+1),p(...B,k),color,K.shade);
  }
  b.lathe(center,[[0,-.134],[.028,-.111],[.02,-.06],[0,-.046]],GOLD,K.shade,14);
  // 薄霧裡從反光盤往下散開的光。頂點帶距燈座的位置，亮度跟實際那一盞一起關。
  fog.set(s);
  fog.lathe(fog.pt(s,l,h),[[.34,-.07],[.63,-.64],[1.39,-1.92],[2.17,-3.16]],GOLD,K.glow,24);
}
function trolley(world,s,j,i,R) {
  const b=new Kit(world.c), l=T*j;
  // 以水平托盤承貨，行走輪的高度依坡度排。
  b.strip(s-.57,s+.57,[[l-.048,6.267],[l-.048,5.977],[l+.048,5.977],[l+.048,6.267]],DARK,K.trim,1);
  b.strip(s-.415,s+.415,[[l-.19,6.016],[l-.19,5.884],[l+.19,5.884],[l+.19,6.016]],COPPER,K.trim,1);
  for(const x of [-.42,.42]) {
    const t=s+x;
    for(const k of [-1,1]){
      b.bar([t,l+k*.092,6.213],[t,l+k*.173,6.213],.073,DARK,K.trim,18);
      b.bar([t,l,6.213],[t,l+k*.174,6.213],.024,LIGHT,K.trim,10);
    }
  }
  for(let k=0;k<3;k++) b.unit(s+(k-1)*.146,l,5.93,.074,.422,.132,k===1?DARK:WHITE);
  if(i%3===1) {
    b.bar([s,l,5.946],[s,l,5.641],.028,METAL);
    b.cable([[s,l-.02,5.64],[s,l-.057,5.53],[s,l-.108,5.444],[s,l-.076,5.362],[s,l+.047,5.334],[s,l+.106,5.44]],.037,COPPER);
  }else{
    for(const x of [-1,1]) for(const z of [-1,1]){
      b.bar([s+x*.373,l+z*.163,5.89],[s+x*.487,l+z*.474,5.016+.077*x*.487],.019,DARK);
      b.bar([s+x*.38,l+z*.189,5.81],[s+x*.421,l+z*.307,5.528],.031,COPPER);
    }
    b.unit(s,l,4.974,1.155,1.066,.099,CELADON,K.trim);
    b.unit(s,l,4.905,.976,.861,.05,WHITE);
    b.mark(s-.582,l,4.973,.113,GOLD,K.seam);
    returned(b,s,l,5.027,1.056,R,i===0?'empty':'returns',i%3);
    for(const k of [-1,1]) b.unit(s+k*.525,l,5.063,.087,1.11,.17,METAL,K.trim);
  }
  const m=world.add(b,s-6,s+6), f=world.c.at(s);
  m.name='吊軌 '+i;
  world.act(m,(t,ride)=>{
    // 在兩道定位栓之間徐徐往返。用同一條下坡切線，連輪子都不會脫軌。
    const d=3.73*Math.sin(.193*t+i*2.92)*j;
    m.position.set(f.dx*d,f.sl*d,f.dz*d);
  });
}
function store(b,s,j,i,R) {
  const l=4.59*j,center=b.set(s).f;
  const top=t=>center.y+.273-b.c0.level(t).y;
  b.unit(s,l,.054,4.05,1.518,.37,METAL,K.trim);
  b.unit(s,l,.247,4.09,1.541,.051,WHITE);
  b.contact(s,l,-.038,2.37,1.12,.68,false);
  for(const x of [-1.72,-.626,.626,1.72]){
    b.unit(s+x,l-j*.776,top(s+x)-.23,.129,.159,.454,DARK,K.trim);
    b.unit(s+x,l-j*.865,top(s+x)-.148,.058,.01,.177,COPPER,K.trim);
  }
  for(let k=-1;k<2;k++) {
    const t=s+1.247*k+.104*(R()-.5), x=l+j*.27*(R()-.5), size=.99+.272*R();
    const num=(i+Math.abs(k))%3;
    if(num===2&&i%2===1) {
      pot(b,t,x,top(t),1.1,R,k+1);
      continue;
    }
    const h=returned(b,t,x,top(t),size,R,k===0?'empty':k<0?'returns':'fragile',num);
    if((i+3+k)%3===2) {
      const a=returned(b,t,x-.044,top(t)+h,.907*size,R,'',1);
      if(k===1) returned(b,t,x,top(t)+h+a,.878*size,R,'',2);
    }
  }
}
function door(b,s,j,i,R) {
  const l=j*5.596,W=i%3===0?4.33:3.23;
  // 防火拉門與腰窗，旁邊的黃銅把手從下往上磨亮。
  b.unit(s,l,2.128,W+.36,.26,4.214,DARK,K.trim);
  b.unit(s,l-j*.181,2.061,W,.18,4.108,i%2?CELADON:METAL);
  for(const k of [-1,1]) {
    const t=s+W*k*.244;
    b.unit(t,l-j*.29,2.314,W*.425,.053,1.237,DARK,K.trim);
    b.unit(t,l-j*.332,2.32,W*.38,.034,1.08,tint([.843,.602,.323],.69+.44*R()),K.dim);
    b.unit(t,l-j*.327,3.592,W*.38,.19,.494,STONE,K.grille);
    for(const z of [-1,0,1])b.unit(t+z*W*.103,l-j*.373,2.321,.038,.047,1.138,STONE,K.trim);
    b.unit(s+k*.05,l-j*.274,2.067,.082,.077,4.096,DARK,K.trim);
    b.unit(s+k*(W*.5+.075),l-j*.251,2.19,.179,.26,4.126,WHITE);
    const x=s+k*.23;
    b.cable([[x,l-j*.322,1.55],[x,l-j*.44,1.56],[x,l-j*.44,.93],[x,l-j*.322,.93]],.029,COPPER);
  }
  for(const k of [-1,1]) {
    b.unit(s+k*W*.25,l-j*.338,.516,W*.431,.092,.49,STONE);
    for(const z of [-1,1])b.unit(s+k*W*.25+z*.2,l-j*.405,.508,.073,.057,.33,DARK,K.trim);
  }
}
export function* distribution(world) {
  const c=world.c, R=rng(1543);
  for(const a of c.shades) {
    const {s,l,h,i}=a, j=Math.sign(l), start=s-c.lampPitch/2,end=s+c.lampPitch/2;
    const b=new Kit(c),fog=new Kit(c);
    tunnel(b,start,end);
    beam(b,start+.60,i,R); beam(b,s+1.52,(i+1)%3,R);
    track(b,start,end);
    ceilingLamp(b,fog,a);
    door(b,s+3.995,j,i,R);
    if(i%3!==1) shelves(b,s-3.428,-j,i,R);
    else shelves(b,s+3.817,-j,i,R);
    if(i%2===0) bench(b,s-3.71,j,i,R);
    if(i%3!==1) tools(b,s+4.14,-j,i,R);
    if(i===0 || i===4 || i===7)
      waybill(b,s-.64,-j,i===0?'empty':i===4?'fragile':'nursery');
    if(i%3!==1) store(b,s-3.428,-j,i,R);
    else store(b,s+3.817,-j,i,R);
    if(i%2===1) store(b,s-3.829,j,i+2,R);
    for(const d of [-1,1]){
      for(let m=0;m<3;m++) {
        const x=start+2.33+m*4.87, h=4.381;
        b.unit(x,d*5.364,h,.77,.393,.521,METAL,K.trim);
        b.unit(x,d*5.154,h,.34,.064,.224,COPPER,K.trim);
        b.unit(x,d*5.11,h,.197,.057,.102,[.34,.49,.5],K.seam);
        b.unit(x,d*3.251,.433,.813,.153,.248,METAL,K.trim);
        b.unit(x,d*3.164,.451,.627,.038,.087,[.54,.733,.72],K.seam);
        for(const a of [-.274,.274]) b.bar([x+a,d*3.25,.562],[x+a,d*3.25,.273],.026,COPPER);
      }
    }
    world.add(b,start,end).name='收發間 '+i;
    world.add(fog,start,end,world.glass).userData.nonBlocking=true;
    yield;
    if(i!==5)trolley(world,s+1.74,i%3===2?1:-1,i,R);
    yield;
  }
}
// 往育苗場的吊牌不佔車道。從井邊進來就能先看見前方的木箱和貨物去處。
function waybill(b,s,j,text) {
  const l=j*3.32;
  for(const x of [-1,1]){
    const t=l+x*.87;
    b.bar([s,t,5.326],[s,t,6.43-.50*(x*j+1)],.028,COPPER);
    b.unit(s,t,5.327,.24,.25,.127,DARK,K.trim);
  }
  b.unit(s,l,4.981,.161,2.583,.821,OIL,K.trim);
  b.unit(s-.043,l,4.998,.116,2.411,.685,WOOD,K.wood);
  ink(b,s-.119,l,4.998,2.344,.604,text,true,true);
  b.unit(s,l,4.561,.214,2.48,.047,COPPER,K.trim);
  b.unit(s-.157,l,5.388,.254,2.527,.111,STONE,K.trim);
  b.unit(s-.224,l,5.318,.075,1.911,.026,GOLD,K.seam);
}
function shelves(b,s,j,i,R){
  const l=j*5.28,base=b.c0.level(s).y;
  const H=t=>base-b.c0.level(t).y;
  b.unit(s,l+j*.363,2.786,4.387,.174,2.561,OIL);
  for(let n=-2;n<=2;n++) {
    const t=s+n*1.032;
    b.unit(t,l-.284*j,H(t)+2.71,.078,.063,2.54,METAL,K.trim);
    b.unit(t,l+.102*j,H(t)+1.647,.054,.77,.103,COPPER,K.trim);
  }
  for(let k=0;k<4;k++){
    const y=1.739+.737*k;
    b.unit(s,l,y,4.33,.798,.077,WOOD,K.wood);
    b.unit(s,l-j*.39,y,4.348,.047,.089,CELADON,K.trim);
    if(k===3)continue;
    for(let a=-2;a<2;a++){
      const t=s+(a+.5)*1.032, h=H(t)+y+.04;
      if(k===2 && a===0) { pot(b,t,l,h,.774,R,1);continue; }
      if(R()<.19)continue;
      if((i+k+a)%2===0){
        const q=[.69,.837,.904][(a+2+i)%3];
        returned(b,t,l,h,q,R,k===1?'empty':'',2);
      }else{
        const d=R()*.193+.28,C=tint(STONE,.75+R()*.472);
        b.unit(t,l,h+d/2,.89,.709,d,C);
        b.unit(t,l-j*.36,h+d/2,.703,.051,d-.05,DARK,K.trim);
        b.unit(t,l-j*.39,h+d/2,.636,.043,d-.086,CELADON);
        b.unit(t,l-j*.429,h+.52*d,.219,.064,.041,COPPER,K.trim);
        b.unit(t+.212,l-j*.411,h+d*.59,.139,.032,.075,LIGHT,K.cloth);
      }
    }
  }
  b.unit(s,l-j*.44,3.708,2.13,.124,.454,DARK,K.trim);
  ink(b,s,l-j*.511,3.713,2.0,.439,i%3===0?'empty':'returns',false,true);
}
function bench(b,s,j,i,R) {
  const l=j*4.59, base=b.c0.level(s).y;
  const H=t=>base-b.c0.level(t).y+.197;
  b.unit(s,l,-.027,4.418,1.931,.422,METAL,K.trim);
  b.unit(s,l,.186,4.417,1.931,.022,PLATE);
  table(b,s,l,H(s),3.64,1.124,1.075,R);
  const h=H(s)+1.075, kit=i>>1, rack=[CELADON,WOOD,STONE,OIL][kit];
  const Y=t=>H(t)+1.075;
  for(const x of [-1,1])for(const z of [-1,1]) {
    const t=s+1.68*x;b.contact(t,l+z*.462,H(t),.23,.198,.64);
  }
  for(const x of [-1,1]){
    const t=s+1.48*x;
    b.bar([t,j*5.114,H(t)+.71],[t,j*5.114,H(t)+3.26],.037,METAL);
    b.unit(t,j*5.111,H(t)+2.162,.151,.157,.138,COPPER,K.trim);
  }
  b.unit(s,l+j*.653,h+.84,3.18,.197,1.554,CELADON);
  b.unit(s,l+j*.52,h+.82,3,.158,1.42,rack,kit===1?K.wood:0);
  b.unit(s,l+j*.415,h+1.35,2.924,.14,.127,DARK,K.trim);
  b.unit(s,l+j*.379,h+1.28,2.58,.078,.053,[.98,.63,.272],K.seam);
  b.unit(s+.79,l+j*.41,h+.939,1.234,.107,.367,WHITE);
  ink(b,s+.79,l+j*.351,Y(s+.79)+.939,1.185,.345,['returns','fragile','bags','fragile'][kit]);
  if(kit===0) {
    for(let k=0;k<3;k++){
      const t=s+1.12-k*.874,H=Y(t);
      const d=returned(b,t,l,H,.942,R,k===0?'empty':'',k);
      if(k===1) returned(b,t,l,H+d,.84,R,'',1);
    }
    tea(b,s-1.28,l-.284*j,Y(s-1.28),R);
  }else if(kit===2) {
    for(let k=0;k<4;k++){
      const t=s+1.27-k*.47;pot(b,t,l+.08,Y(t),.82+R()*.45,R,k);
    }
    const t=s-1.046;returned(b,t,l,Y(t),.78,R,'bags',1);
    b.bar([s-1.76,l-j*.483,Y(s-1.76)],[s-.611,l-j*.483,Y(s-.611)],.026,DARK);
    linen(b,s-1.732,s-.679,l-j*.554,t=>Y(t),.587,WEAVE[0],R);
  }else{
    returned(b,s+.756,l,Y(s+.756),.893,R,'empty',i%3);
    tea(b,s-1.181,l+.117*j,Y(s-1.181),R);
    for(let a=0;a<4;a++){
      const t=s-.767+.255*(a%2),q=l+j*(-.319+.344*(a>>1));
      b.contact(t,q,Y(t),.119,.116,.743);
      b.set(t).lathe(b.pt(t,q,Y(t)),[[0,.004],[.086,.004],[.086,.018],[.076,.037],[.074,.053],[.039,.115],[.013,.13]],
        a===0||kit===3&&a===2?COPPER:LIGHT,K.trim,11);
    }
    const t=s+.147;
    b.lathe(b.set(t).pt(t,l-.297*j,Y(t)),[[.127,0],[.13,.056],[.117,.084],[.021,.094],[.018,.247],[.012,.266]],COPPER,K.trim,17);
    b.lathe(b.pt(t,l-.297*j,Y(t)),[[.145,.226],[.09,.264],[.043,.295],[.038,.357],[.019,.374]],kit===3?METAL:PLATE,K.trim,17);
  }
  for(let k=0;k<5;k++){
    if(kit===0&&k%2===1||kit===2&&k===3)continue;
    const t=s-1.27+.268*k,y=H(t)+2.316;
    const e=R()*.245+.468;
    b.bar([t,l+.342*j,y],[t,l+.342*j,y-e],.014,DARK);
    b.bar([t,l+.342*j,y-.24],[t,l+.342*j,y-e],.027,kit===2?WOOD:COPPER);
    b.unit(t,l+.342*j,y,.068,.152,.055,METAL,K.trim);
    b.unit(t,l+.342*j,y-.07,k%2?.151:.069,.085,.069,STONE,K.trim);
  }
  if(kit!==1&&kit!==3)return;
  cane(b,s-1.981,j*4.93,H(s-1.981),2.26,j,.465);
}
function tools(b,s,j,i,R) {
  const l=j*5.44;
  b.unit(s,l,2.132,3.724,.307,3.864,METAL,K.trim);
  b.unit(s,l-j*.189,2.151,3.5,.14,3.698,PLATE);
  b.unit(s,l-j*.27,2.14,3.13,.112,3.409,OIL);
  for(let k=0;k<4;k++){
    const t=s-1.25+k*.466, side=l-j*.444;
    b.bar([t,side,.14],[t,side,3.928],k%2?.126:.085,k===1?METAL:COPPER,K.trim,10);
    for(const h of [.72,1.78,3.12]){
      b.unit(t,side,h,.346,.287,.081,STONE,K.trim);
      b.unit(t,side-j*.15,h,.058,.067,.054,DARK,K.trim);
    }
  }
  b.unit(s+1.01,l-j*.421,2.427,.935,.309,1.339,CELADON,K.trim);
  b.unit(s+1.01,l-j*.583,2.62,.707,.096,.749,DARK,K.grille);
  b.unit(s+1.01,l-j*.583,2.018,.163,.133,.331,COPPER,K.trim);
  for(const k of [-1,1]){
    const t=s+1.04+k*.32;
    b.cable([[t,l-j*.5,2.06],[t,l-j*.535,.967],[t+.07,l-j*.612,.86],[t+.07,l-j*.648,.104]],.023,DARK);
  }
  const L=j*4.634;
  b.bar([s-1.1,L,3.565],[s+.466,L,3.565],.033,WHITE);
  for(const x of [-1.1,.466])b.bar([s+x,L,3.565],[s+x,l,3.96],.027,COPPER);
  linen(b,s-.989,s-.21,L,t=>3.546,1.14+R()*.42,WEAVE[i%6],R);
}
