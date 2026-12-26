// 田裡有三種作物。靠牆的葉菜、綁在竹架上的豆子和最外側的一畦蔥。
// 葉沿著中肋展開，葉心有陰影，嫩葉朝上，外圍的老葉往下垂。
import { V, TAU } from './build.js';
import { rng } from '../core/noise.js';
import { HOUSE } from './yard.js';

const brown=0x895736, pale=0xd3ab66, dark=0x594132;
function leaf(g,p,a,l,w,h,bend,color,R) {
  const M=g.misc, k=M.p.length/3, x=Math.cos(a),z=Math.sin(a);
  const twist=R()-.5, phase=R()*TAU, n=w>.053?6:4;
  for(let i=0;i<=n;i++) {
    const t=i/n, u=t*(.6+.4*t), wide=w*(.022+.98*Math.sin(Math.PI*t)**.696);
    const m=h-2*t*bend;
    for(const j of [-1,0,1]) {
      const v=wide*j*(1+.118*Math.sin(14*t+phase+j*.97));
      const b=V(p.x+x*l*u-z*v,p.y+t*(h-bend*t)+v*twist+Math.abs(v)*.331,p.z+z*l*u+x*v);
      const N=V(-m*x+.093*j*z,l*(.66+.79*t),-m*z-.093*j*x).normalize();
      M.v(b,N,g.col(color,(.34+t*(1.58-.77*t))*(j===0?1.27:.88+j*.09)));
    }
    if(i)for(let r=0;r<2;r++) {
      const q=k+i*3+r;
      M.ix.push(q-3,q-2,q,q-2,q+1,q);
    }
  }
}
function vine(g,p,i,tops,R) {
  const {timber:T,misc:M,col}=g;
  const top=p.clone().add(V(.052+.113*R(),1.62+.21*R(),-.253));
  T.tube([p,top],.024,col(pale),0,7);
  const path=[];
  for(let j=0;j<=18;j++){
    const u=.907*j/18,a=i+u*TAU*2.94;
    const q=p.clone().lerp(top,u).add(V(Math.cos(a)*.029,0,Math.sin(a)*.029));
    path.push(q);
    if (j<3||j%2)continue;
    leaf(g,q,a,.125+.157*R(),.054+.053*R(),.221,.132,[0x588238,0x96b13b,0x659b38][(i+j)%3],R);
    if((j+i)%3===1) {
      const end=q.clone().add(V(.063,.021,-.075));
      M.tube([q,end],.006,col(0x648942),0,4);
      for(let k=-1;k<=1;k++) {
        const x=.041*k+R()*.015;
        const tip=end.clone().add(V(x,-.176-R()*.115,-.073));
        M.tube([end,end.clone().add(V(x*.38,-.073,-.042)),tip],t=>.018*(.13+.87*Math.sin(t*2.74)),col(k?0x9ca339:0xc2c748),0,5);
      }
    }
  }
  M.tube(path,.009,col(0x748745),0,4);
  const here=p.clone().lerp(top,.917);
  T.lathe(here,[[.025,-.026],[.042,-.024],[.04,.019],[.023,.029]],col(0xc6ac83),0,8);
  if(i){
    const a=tops.at(-1);
    T.tube([a,here],.017,col(pale),0,6);
    M.tube([a.clone().add(V(0,-.52,0)),a.clone().lerp(here,.5).add(V(0,-.573,0)),here.clone().add(V(0,-.52,0))],.006,col(0xd3b785),0,4);
  }
  tops.push(here);
}
export function crop(g,o,i,j,k,tops) {
  const R=rng(27136+37*(i*36+j*6+k));
  const a=TAU*R(),v=.76+.42*R();
  // 土面有簡單落影，個別葉面往上有明暗變化。
  const b=g.stone;
  b.lathe(o,[[.134*v,.002],[.078*v,.0035],[0,.004]],g.col(0x302015),0,7);
  for(let f=0;f<(i===2?7:10);f++){
    const angle=a+f*2.399+.22*R(), u=f/10;
    if (i===2) {
      const z=o.clone().add(V(.057*Math.cos(angle),0,.057*Math.sin(angle)));
      leaf(g,z,angle,v*(.067+.111*R()),.019,v*(.326+.261*R()),v*.184*u,[0x4e813d,0x699659,0x7ea763,0x438055][(f+j)%4],R);
    } else if(i===0){
      leaf(g,o,angle,v*(.028+.218*u),v*(.041+.058*u),v*(.321+.061*R()),v*(.084+.23*u),[0xc0d763,0x99bb46,0x769e32,0x648e3b][Math.floor(u*4)],R);
    } else {
      leaf(g,o,angle,v*(.085+.098*R()),v*(.034+.039*R()),v*(.26+.331*R()),v*(.081+u*.226),[0x799b43,0x729142,0x598239][(k+j+f)%3],R);
    }
  }
  if(i===1&&k===4)vine(g,o,j,tops,R);
}
// 牆上的竹篩。編過的竹片沿圓弧收邊，兩個釘頭卡住掛繩。
function sieve(g,x,y,z,r) {
  const T=g.timber, M=g.misc, R=rng(907);
  for(let k=0;k<24;k++){
    const at=(a,d)=>V(x+Math.cos(a*TAU/24)*d,y+Math.sin(a*TAU/24)*d,z);
    const a=at(k,r),b=at(k+1,r);
    T.tube([a,b],r*.061,g.col(brown,.76+.43*R()),0,6);
    M.sheet([at(k,0),a,b,at(k,0)],0x977046);
    if(k%3===1)T.tube([a,a.clone().lerp(b,.332)],r*.071,g.col(dark),0,7);
  }
  for(let j=-10;j<=10;j++){
    const h=j*r/11.45,w=Math.sqrt(r*r-h*h)*.97;
    T.block(x,y+h,z-.011,2*w,.027,.014,g.col(pale,.58+.46*R()));
    T.block(x+h,y,z-.019,.018,2*w,.012,g.col(pale,.72+.34*R()));
  }
  const p=V(x,y+r+.125,z+.028);
  M.tube([V(x-.127,y+r*.95,z),p,V(x+.127,y+r*.95,z)],.012,g.col(dark),0,4);
  T.log(p.clone().add(V(0,0,.137)),p.clone().add(V(0,0,-.05)),.034,.042,dark);
}
export function gable(g) {
  const {timber:T,misc:M,col}=g, {x,w,h,d}=HOUSE,z=HOUSE.z-d/2, R=rng(98311);
  // 兩邊的木窗有各自的簷板與木栓，雨只打到窗臺，窗後看得見紙窗上的影子。
  for(const j of [-1,1]){
    const m=x+j*w*.3;
    T.block(m,h+.912,z-.176,2.712,.103,.291,brown);
    T.block(m,h+2.141,z-.188,2.761,.094,.202,dark);
    for(const k of [-1,1]){
      const s=m+k*.934;
      T.log(V(s,h+2.126,z-.167),V(s,h+2.334,z-.597),.064,.06,brown);
      T.log(V(s,h+2.443,z-.067),V(s,h+2.324,z-.607),.073,.062,dark);
      const q=m+k*.68;
      for(let i=0;i<3;i++)T.block(q,h+1.239+i*.286,z-.135,.971,.032,.056,brown);
      for(const i of [-1,1])T.block(q+i*.219,h+1.523,z-.134,.026,1.136,.049,brown);
      for(let n=0;n<3;n++)T.block(s,h+.826-n*.057,z-.191+n*.031,.128,.063,.186-n*.037,brown);
    }
    for(let i=0;i<16;i++){
      const q=m+(i-7.5)*.183,C=col(0x704233,.86+R()*.42);
      T.log(V(q,h+2.455,z-.048),V(q,h+2.304,z-.721),.179,.057,C);
      M.tube([V(q,h+2.45,z-.055),V(q,h+2.309,z-.714)],.024,col(0x9c5439),0,5);
    }
    T.block(m,h+2.262,z-.711,2.962,.069,.069,dark);
    for(let i=0;i<4;i++) {
      const q=m-.622+i*.43;
      const r=.103+R()*.044;
      M.lathe(V(q,h+.962,z-.195),[[r*.671,0],[r,.182],[r,.215],[r*.816,.21],[r*.748,.126]],col([0xa55232,0x486053,0xc97e5b,0x78633d][i]),0,9);
      M.lathe(V(q,h+1.125,z-.195),[[r*.823,0],[0,0]],col(dark),0,9);
      for(let k=0;k<8;k++)leaf(g,V(q,h+1.102,z-.195),k*2.4,.059+.131*R(),.027+.019*R(),.14+R()*.217,.137,k%2?0x7ba243:0x547832,R);
    }
  }
  sieve(g,x,h+1.503,z-.164,.466);
  // 背靠牆根的柴，垂直排列的牆腳板留下打過補丁的痕跡。
  for(let i=0;i<15;i++){
    const q=x-2.976+i*.392;
    T.block(q,h+.309,z-.038,.378,.461,.062,col(0xa0774f,.747+.335*R()));
    for(let j=0;j<2;j++)M.block(q+.123,h+.135+.313*j,z-.073,.021,.018,.015,0x514b46);
  }
  for(let i=0;i<12;i++){
    const q=x-.679+(i%6)*.244,o=h+.086+Math.floor(i/6)*.235;
    const r=.104+.026*R(),u=z-.435-.17*R();
    T.tube([V(q,o,z-.08),V(q,o,u)],r,col(brown,.6+.42*R()),0,8);
    for(let k=0;k<8;k++){
      const point=t=>V(q+r*Math.sin(TAU*t/8),o+r*Math.cos(TAU*t/8),u);
      T.sheet([V(q,o,u),point(k),point(k+1),V(q,o,u)],col(pale,.77+.24*R()));
    }
  }
  for(const k of [-1,1]){
    T.block(x+k*.56,h-.107,z-.252,.172,.146,.53,dark);
    T.log(V(x+k*.56,h-.055,z-.531),V(x+k*.56,h-.429,z-.067),.076,.081,brown);
    T.block(x+k*.782,h+.154,z-.32,.059,.418,.534,brown);
  }
  T.block(x,h-.051,z-.321,1.792,.103,.577,brown);
}

