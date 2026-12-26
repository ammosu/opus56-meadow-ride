// 井邊人家。Z 形的雨槽從陶殼伸到牆邊的直管。每層屋頂和上層地板間有通風的夾層。
import { K, WHITE, LIGHT, METAL, DARK, COPPER, tint } from './city-kit.js';
import { WOOD, WEAVE, blade } from './city-life.js';
import { rng, lerp } from '../core/noise.js';
import { ink } from './city-ink.js';
import { V, TAU } from './build.js';

const sage=[.137,.245,.219], brass=[.63,.385,.173], tar=[.043,.046,.029];
const bottle=[.106,.185,.19], paint=[[.5,.212,.078],sage,[.162,.234,.289],[.633,.414,.18]];

function roofSpace(b,home,R) {
  const {a,z,i,roof,panel,box,h}=home,mid=(a+z)/2;
  const color=tint(i%2?sage:METAL,.65+R()*.49);
  if(a>146) {
    // 上層牆角收在屋頂後方。機房用紗網，另兩種裝陶片或活動木百葉。
    const y=roof+.30, top=7.14, ht=top-y, op=y+.48*ht;
    panel(a,z,[[5.66,y-.12],[4.931,y-.12],[4.931,top],[5.67,top]],color,K.trim);
    panel(a,z,[[4.928,y+.061],[4.928,top-.23]],tint(DARK,.51),K.trim);
    const n=2+i%3;
    for(let j=0;j<n;j++){
      const l=lerp(a,z,(j+.034)/n),r=lerp(a,z,(j+.972)/n);
      const cut=i%3===0||j===n-1;
      if(cut){
        panel(l,r,[[4.907,y+.064],[4.907,top-.232]],tint(METAL,.67),K.grille);
        for(const k of [0,1])panel(l,r,[[4.813,op+ht*.19*k],[4.813,op+ht*.19*k+.038],[4.929,op+ht*.19*k+.038]],color,K.trim);
      }else if(i%3===1){
        const C=tint(WHITE,.5+.21*R());
        panel(l,r,[[4.928,y+.077],[4.791,y+.19],[4.791,top-.298],[4.928,top-.24]],C);
      }else{
        const count=Math.max(2,Math.floor(ht/.211));
        for(let k=0;k<count;k++){
          const y0=lerp(y+.082,top-.274,k/count);
          panel(l,r,[[4.742,y0],[4.762,y0+.04],[4.926,y0+.139]],tint(WOOD,.49+R()*.37),K.wood);
        }
      }
      box(l,4.838,op,.134,.218,ht+.056,color,K.trim);
    }
    for(const t of [a+.19,z-.19]){
      b.bar([t,3.48,h(t,roof+.28)],[t,4.814,h(t,top-.059)],.061,METAL,K.trim,6);
      box(t,3.515,roof+.31,.213,.274,.154,METAL,K.trim);
    }
    panel(a,z,[[4.645,top-.247],[4.645,top-.146],[4.982,top-.086]],METAL,K.trim);
  }
  // 接縫、接水槽、洩水管。所有直管都貼柱靠住，視線不穿過車道。
  const s=i%2?a+.176:z-.176;
  const slot=3.381;
  panel(a+.083,z-.083,[[slot,roof-.123],[slot,roof-.17],[slot+.069,roof-.237],[slot+.26,roof-.237]],color,K.trim);
  for(let j=0;j<3;j++){
    const t=mid+(z-a)*(.298*(j-1)+.01*R());
    box(t,3.419,roof-.079,.064,.148,.32,brass,K.trim);
  }
  const tube=(l,y)=>[s,l,h(s,y)];
  b.cable([tube(3.435,roof-.201),tube(3.435,roof-.31),tube(3.689,roof-.51),tube(3.82,roof-.771),
    tube(3.82,.534),tube(3.98,.259),tube(4.088,-.122)],.058,tint(brass,.67+.23*R()),K.trim,8);
  for(const q of [1.04,roof*.517,roof-.849]) {
    box(s,3.77,q,.191,.231,.079,color,K.trim);
    box(s,3.68,q,.091,.116,.124,METAL,K.trim);
  }
}
// 過門檻的磨損、短扶手和一個塞進門邊的收信盒。
function entrance(b,home,R) {
  const {door,skin,i,h,box}=home,l=skin-.505;
  const c=tint(paint[(i+2)%4],.81+.23*R());
  const mat=tint(WEAVE[i%6],.42+R()*.24);
  box(door,l-.336,.019,1.432,.608,.037,mat,K.cloth);
  for(const a of [-1,1]){
    box(door,l-.338+a*.241,.04,1.381,.032,.008,tint(WEAVE[(i+1)%6],.8),K.cloth);
    box(door+a*.467,l+.049,.195,.047,.064,.245,c,K.trim);
    box(door+a*.54,l+.052,3.18,.147,.061,.166,brass,K.trim);
  }
  b.contact(door,l-.285,h(door),1.02,.584,.84);
  box(door,l+.05,.294,1.39,.046,.07,METAL,K.trim);
  box(door,l+.076,.977,1.368,.026,.053,brass,K.trim);
  for(let j=0;j<3;j++){
    const s=door+.31*(j-1);
    box(s,l+.063,.63,.268,.069,.52,tint(WOOD,.38+.246*R()),K.wood);
    box(s,l+.023,.651,.207,.049,.436,tint(WOOD,.60+.179*R()),K.wood);
  }
  // 外側可以用手肘推的銅把，內側有抽屜，露出一角收件紙。
  const t=door-.234;
  box(t,l-.014,1.437,.539,.159,.412,METAL,K.trim);
  box(t,l-.091,1.427,.51,.095,.353,c);
  box(t,l-.14,1.49,.437,.013,.077,DARK,K.trim);
  box(t,l-.151,1.349,.158,.021,.071,LIGHT);
  if(i%3!==2){
    box(t,l-.16,1.492,.361,.064,.024,LIGHT);
    box(t-.046,l-.183,1.438,.268,.013,.123,WHITE,K.cloth);
    ink(b,t-.041,l-.193,h(t-.041,1.439),.148,.04,'home');
  }
  box(t,l-.116,1.641,.589,.206,.064,tint(c,1.19),K.trim);
  for(const dy of [1.31,1.641])
    b.bar([door+.27,l-.082,h(door+.27,dy)],[door+.45,l-.082,h(door+.45,dy)],.018,brass,K.trim,8);
  if(i%3===0) {
    const u=door+.414;
    b.cable([[u,l+.02,h(u,2.171)],[u,l-.307,h(u,2.)],[u,l-.307,h(u,1.099)],[u,l,h(u,1.01)]],.037,COPPER,K.trim,8);
  }
}
// 澆過花的壺、接水的提桶。拎把在銅耳上，凹一點的底留黑邊。
function waterCan(b,s,l,y,size,R,pour){
  const p=b.set(s).pt(s,l,y), col=tint(pour?bottle:paint[Math.floor(R()*4)],.76+.36*R());
  const turn=R()>.5?1:-1;
  const curve=(profile,c)=>b.lathe(p,profile.map(([r,h])=>[r*size,h*size]),c,K.trim,12);
  curve([[.148,0],[.181,.023],[.178,.116],[.201,.377],[.211,.389],[.197,.411],[.176,.394]],col);
  curve([[.181,.067],[.187,.071],[.187,.107],[.179,.111]],brass);
  curve([[.192,.347],[0,.347]],tar);
  curve([[.204,.378],[.215,.391],[.21,.409]],tint(LIGHT,.56));
  const pt=(x,h,z=0)=>p.clone().addScaledVector(V(x*turn,h,z),size);
  b.tube(Array.from({length:11},(_,j)=>pt(.209*Math.cos(j*Math.PI/10),.328+.306*Math.sin(j*Math.PI/10))),.016*size,COPPER,K.trim,6);
  b.tube([pt(-.08,.611),pt(0,.633),pt(.08,.618)],.029*size,WOOD,K.wood,7);
  if(pour){
    b.tube([pt(0,.106,.136),pt(.1,.151,.226),pt(.193,.353,.338),pt(.224,.416,.37)],t=>(.071-.041*t)*size,col,K.trim,8);
    b.tube([pt(.213,.39,.36),pt(.235,.443,.382)],t=>(.03+.048*t)*size,brass,K.trim,9);
  }
  b.contact(s,l,y,size*.354,size*.34,.98);
}
function planter(b,home,R){
  const {x,y,skin,h,sill,i,box}=home;
  const wid=Math.min(1.367,(y-x)*.362);
  const s=i%2?x+wid*.59:y-wid*.59;
  // 窗簾在槽內側，兩支舊角鐵把花架固定到窗台下緣。
  const l=skin-.694,C=tint(WEAVE[(i+2)%6],.456);
  box(s,l+.103,sill-.032,wid+.094,.546,.064,tint(WOOD,.853),K.wood);
  for(const side of [-1,1]){
    const u=s+.305*side*wid;
    b.bar([u,l-.064,h(u,sill-.066)],[u,skin-.137,h(u,sill-.433)],.024,METAL,K.trim,6);
    box(u,l-.097,sill-.067,.064,.159,.026,COPPER,K.trim);
  }
  box(s,l,sill+.091,wid,.274,.172,C);
  box(s,l,sill+.18,wid+.043,.296,.044,tint(C,1.36));
  box(s,l,sill+.203,wid-.052,.228,.018,tar,K.soil);
  b.contact(s,l,h(s,sill),.72*wid,.258,.81);
  for(let j=0;j<4;j++){
    const k=s+wid*(j-1.5)*.157;
    const p=b.set(k).pt(k,l,h(k,sill+.213));
    for(let q=0;q<6;q++){
      const a=TAU*(q/6+R()*.18);
      blade(b,p,a,.074+R()*.171,.116+R()*.392,.063+.133*R(),.061+R()*.064,
        [[.133,.275,.094],[.107,.235,.047],[.264,.374,.019]][(q+j)%3],3);
    }
  }
}
export function tenant(b,home){
  const {i,x,y,h}=home, R=rng(1821+i*179);
  roofSpace(b,home,R); entrance(b,home,R);
  if(i%5===4 || i%5===1)planter(b,home,R);
  if(i%5===1||i%5===3||i%5===4) {
    const s=y-.65;
    waterCan(b,s,3.939,h(s),.792+.413*R(),R,i%3!==1);
    if(i%5===3 && y-x>4.72) waterCan(b,s-.427,4.012,h(s-.427),.81,R,false);
  }
}
