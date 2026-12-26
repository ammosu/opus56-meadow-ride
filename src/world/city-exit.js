// 從收貨處轉進升降間。外彎的陶磚畫是住戶從南窗看見的山，內彎放晾著的雨具。
import { Kit, K, WHITE, LIGHT, DARK, METAL, GOLD, COPPER, tint } from './city-kit.js';
import { tunnel, beam } from './city-hall.js';
import { ink } from './city-ink.js';
import { linen, pot, WOOD, WEAVE } from './city-life.js';
import { rng, lerp } from '../core/noise.js';
const JADE=[.063,.166,.146], OIL=[.04,.073,.067], BLUE=[.103,.215,.231], WASH=[.429,.496,.454];
const SLATE=[.225,.287,.273], STEEL=[.247,.313,.32];
const sky=[[.147,.323,.402],[.229,.466,.517],[.351,.622,.636],[.52,.688,.604]];
const slope=[[.264,.437,.437],[.147,.337,.334],[.069,.237,.204],[.102,.259,.138],[.071,.161,.122]];
const BRASS=[.896,.557,.181], ICE=[.738,.867,.71], SUN=[.895,.311,.108];
const road=y=>.514+(1-y)*(.092*Math.sin(13.426*(y-.764))+.021*Math.sin(22.2*(y-.764)));
function landscape(x,y) {
  const rock=(n,a,p)=>(1-Math.min(1,Math.abs(x-n)*p))*a;
  const up=rock(.514,.619,6)+rock(.639,.266,10);
  const edge=.201+up+.033*Math.sin(72*x)+.019*Math.sin(126*x);
  let C=sky[Math.max(0,Math.floor((1-y)*4))];
  if(Math.hypot(8.66*(x-.313),y-.711)<.194)C=SUN;
  // 橫雲、長短不同的幾道雨，留幾片釉色較亮的土黃色給彎來彎去的路。
  for(const [u,v,w] of [[.21,.82,.109],[.691,.848,.121],[.773,.779,.102],[.938,.693,.119],[.334,.526,.076]]) {
    if(Math.abs(y-v)<.021&&Math.abs(x-u)<w)C=ICE;
    if(Math.abs(y-v-.043)<.021&&Math.abs(x-u+.016)<w*.39)C=ICE;
  }
  if((x<.174||x>.675)&&Math.cos((x+y*.027)*537)>.677&&y<.738&&y>.242)C=LIGHT;
  if(y<.464+.097*Math.sin(34*x)+.042*Math.sin(62*x))C=slope[0];
  if(y<.258+rock(.46,.398,4)+.032*Math.sin(77*x))C=slope[1];
  if(y<edge)C=x<.514?slope[1]:slope[2];
  if(y<.196+.072*Math.sin(x*17.2)+.032*Math.cos(x*39.7)+rock(.767,.24,7))C=slope[3];
  if(y<.107+.046*Math.sin(51*x)+rock(.045,.21,4.22)+rock(.94,.178,5.1))C=slope[4];
  if(y<.252&&x>.155&&x<.334&&Math.cos(y*91)>.452)C=WASH;
  // 看上下兩片磚的去處，橫過兩列的轉彎才不會斷成一節節。
  const a=road(y-.0217),d=road(y+.0217);
  if(y<.805&&x>Math.min(a,d)-.0048&&x<Math.max(a,d)+.0048)C=BRASS;
  if(y<.845&&y>.796&&Math.abs(x-.514)<.009)C=WHITE;
  if(y>.835&&y<.888-Math.abs(x-.514)*3.64)C=SUN;
  return C;
}
function* mural(world,l,r,R) {
  const c=world.c, base=new Kit(c), low=.921, h=3.179;
  base.strip(l-.132,r+.132,[[5.66,.764],[5.294,.764],[5.294,4.254],[5.659,4.254]],OIL,K.trim,64);
  for(const y of [.814,4.182]) {
    base.strip(l-.125,r+.125,[[5.297,y-.097],[5.062,y-.092],[5.061,y+.093],[5.297,y+.092]],WHITE);
    base.pipe(l-.104,r+.104,5.055,y,.036,COPPER);
  }
  base.strip(l-.38,r+.38,[[4.78,.739],[4.818,.539],[5.766,.487],[5.784,.776],[4.78,.739]],JADE);
  for(const t of [l-.099,r+.093]) {
    base.unit(t,5.333,2.512,.212,.653,3.299,METAL,K.trim);
    base.unit(t,4.994,2.527,.115,.121,3.329,BRASS,K.trim);
  }
  world.add(base,l,r).name='壁畫陶框';yield;
  // 每塊磚有自己的厚度和釉色。磚縫沿實際外彎走，圓弧上也接得起來。
  const nx=198, ny=23;
  for(let k=0;k<nx;k+=33){
    const b=new Kit(c);
    for(let i=k;i<k+33;i++)for(let j=0;j<ny;j++) {
      const start=lerp(l,r,(i+.016)/nx),end=lerp(l,r,(i+.984)/nx);
      const u=(i+.5)/nx, v=(j+.5)/ny, y=low+(j+.026)*h/ny, y1=low+(j+.974)*h/ny;
      const patch=R()<.006, shade=.774+.38*R(), C=patch?WASH:landscape(u,v);
      const w=5.237+.016*R(), d=.006*(R()-.55);
      b.face(b.pt(start,w,y),b.pt(end,w-d,y),b.pt(end,w-d,y1),b.pt(start,w,y1),tint(C,shade),K.glaze);
      if(patch) b.face(b.pt(start,w-.009,y+.016),b.pt(end,w-.011,y1-.016),b.pt(end,w-.011,y1-.006),b.pt(start,w-.009,y+.027),METAL,K.trim);
    }
    world.add(b,lerp(l,r,k/nx),lerp(l,r,(k+33)/nx)).name='南窗的山';yield;
  }
}
function fixture(b,s,i) {
  const w=[1.08,.772,1.292][i%3];
  b.unit(s,4.507,4.671,w,.609,.388,METAL,K.trim);
  b.unit(s,4.49,4.53,w*.98,.506,.183,WHITE);
  b.unit(s,4.46,4.424,w*.827,.386,.063,[1,.778,.449],K.lamp);
  b.unit(s,4.46,4.614,.078,.822,.33,COPPER,K.trim);
  for(const x of [-1,1]){
    const t=s+.381*w*x;
    b.bar([t,4.467,4.722],[t,4.76,6.047],.052,JADE);
    b.unit(t,4.757,5.879,.138,.354,.128,METAL,K.trim,.773);
    b.bar([t,4.48,4.81],[t,4.778,4.943],.029,COPPER);
    b.unit(t,4.394,4.443,.033,.507,.154,DARK,K.trim);
  }
  const W=[1.069,.879,.784][(i+2)%3];
  b.unit(s,-3.661,5.672,.823,W,.336,SLATE,K.trim,.64);
  b.unit(s,-3.413,5.438,.716,.693,.131,METAL,K.trim,.64);
  b.unit(s,-3.319,5.38,.494,.608,.094,[.661,.832,.839],K.window,.64);
  b.bar([s,-3.736,5.751],[s,-4.169,6.713],.065,BRASS);
  b.unit(s,-4.119,6.339,.173,.453,.159,SLATE,K.trim,-.85);
}
// 上升口旁邊烘著剛收進來的衣服，下方一排有孔的陶槽把水送回去。
function wardrobe(b,s,i,R){
  const w=1.737+.15*R(), n=i%3+2;
  b.strip(s-w,s+w,[[-5.642,.048],[-4.13,.048],[-4.027,.424],[-4.107,.571],[-4.184,.513],[-4.164,.319],[-5.569,.316]],BLUE);
  b.strip(s-w,s+w,[[-4.115,.269],[-4.067,.429]],WASH);
  b.strip(s-w,s+w,[[-4.975,.377],[-4.17,.377]],DARK,K.trim);
  b.strip(s-w+.181,s+w-.181,[[-5.576,2.939],[-4.076,2.929],[-4.071,3.087],[-5.586,3.151]],WOOD,K.wood);
  b.pipe(s-w,s+w,-4.415,2.746,.042,COPPER);
  for(let k=0;k<22;k++){
    const x=lerp(s-w,s+w,(k+.397)/22);
    b.unit(x,-4.553,.41,.087,.872,.059,STEEL,K.trim);
  }
  for(const j of [-1,1]){
    const x=s+w*j;
    b.unit(x,-4.81,1.673,.147,1.474,3.27,JADE);
    b.unit(x,-4.095,1.702,.183,.136,3.267,LIGHT);
    b.unit(x,-4.02,.396,.276,.194,.739,BLUE,K.trim);
    b.unit(x,-4.112,2.963,.269,.28,.287,BRASS,K.trim);
  }
  if(i===1) {
    for(let k=-1;k<=1;k++) {
      pot(b,s+k*1.044,-4.689,.447,.963+.387*R(),R,k+2);
    }
    return;
  }
  for(let k=0;k<n;k++){
    const t=s-w*.71+2*w*.706*k/(n-1), L=-4.394;
    const len=.872+.772*R(), color=WEAVE[(i+k)%6];
    b.cable([[t,L-.041,2.618],[t,L-.062,2.788],[t,L+.016,2.833],[t,L+.085,2.716],[t,L+.064,2.554]],.021,DARK);
    b.bar([t-.359,L,2.417],[t+.359,L,2.417],.032,WOOD);
    for(const j of [-1,1]) b.bar([t,L,2.558],[t+j*.318,L,2.406],.028,WOOD);
    linen(b,t-.347,t+.347,L,()=>2.409,len,color,R,true);
  }
  const back=-4.951;
  for(let k=0;k<2;k++) pot(b,s+(k-.5)*.942,back,3.103,.433+R()*.382,R,2);
}
function post(b,s,j,n) {
  const L=4.127*j;
  b.unit(s,L,1.843,.537,1.032,3.823,METAL,K.trim);
  b.unit(s,L,1.779,.611,1.133,3.002,JADE);
  b.unit(s,L-.478*j,2.174,.313,.234,2.206,WHITE);
  b.unit(s,L-.616*j,2.537,.141,.093,.726,GOLD,K.window);
  b.unit(s,L-.664*j,1.584,.187,.076,.168,n%2?WASH:BRASS,K.trim);
  for(const y of [.26,.918,3.208,3.781])b.unit(s,L,y,.768,1.254,.101,COPPER,K.trim);
  b.unit(s,L,4.467,.172,.276,1.493,BLUE);
  b.bar([s,L,4.094],[s,L+.966*j,4.968],.087,STEEL);
  b.contact(s,L,-.038,.48,.718,.673);
}
export function* exitHall(world){
  const c=world.c, l=c.desk+17, r=c.len-8, R=rng(5803);
  const b=new Kit(c);
  tunnel(b,l,r);
  for(let i=0;i<3;i++)beam(b,[l+.893,r-7.778,r-.717][i],i,R,true);
  for(let k=0;k<6;k++){
    const s=l+2.37+k*4.489;
    fixture(b,s,k);
    if(k<5)wardrobe(b,s+1.76,k,R);
    b.unit(s,-5.124,3.983,.73,1.128,.312,SLATE,K.trim);
    b.unit(s,-4.428,3.954,.268,.42,.164,COPPER,K.trim);
    b.unit(s,-4.248,3.912,.231,.192,.096,[.737,.865,.863],K.window);
  }
  b.pipe(l+.33,r,-4.539,4.043,.073,BLUE);
  b.pipe(l+.32,r,-4.618,4.19,.054,BRASS);
  b.pipe(l,r,4.48,4.719,.07,STEEL);
  for(const j of [-1,1]){
    const L=j*4.917;
    b.unit(r-4.424,L,2.054,4.9,.704,4.076,BLUE);
    for(let k=0;k<3;k++){
      const t=r-5.92+k*1.51;
      b.unit(t,L-j*.44,2.121,1.367,.243,3.736,METAL,K.trim);
      b.unit(t,L-j*.59,2.104,1.255,.09,3.197,SLATE,K.grille);
      for(const y of [.57,3.632]) b.unit(t,L-j*.627,y,.916,.101,.077,COPPER,K.trim);
      b.unit(t,L-j*.693,3.242,.704,.071,.118,k%2?GOLD:WHITE,k%2?K.seam:0);
    }
    post(b,r-1.681,j,j+1);post(b,r-6.799,j,j+2);
    b.bar([r-1.771,j*1.559,5.303],[r-1.771,j*1.559,6.815],.035,COPPER);
  }
  b.unit(r-1.761,0,5.151,.214,3.841,.72,JADE);
  b.unit(r-1.893,0,5.141,.111,3.719,.65,WOOD,K.wood);
  ink(b,r-1.968,0,5.146,3.536,.598,'騎上升降台',true,true);
  b.unit(r-1.913,0,5.491,.337,3.771,.069,WHITE);
  b.unit(r-2.063,0,5.42,.071,3.642,.071,GOLD,K.seam);
  world.add(b,l,r).name='南口烘衣廊';yield;
  yield* mural(world,l+1.744,r-8.682,R);
}
