// 井壁的凝水經兩支立管送上來，分三股排進島面原有的石渠。
// 房子和閘門不能跟著螺旋走道傾斜。以石渠的水平面量管線和出水口。
import { V, TAU } from './build.js';
import { K, WHITE, LIGHT, COPPER, DARK, METAL, tint } from './city-kit.js';

const mid=63.17, green=[.044,.128,.114], brass=[.593,.359,.104];
const outlets=[[-1.174,.112,3.69],[.014,.151,3.46],[1.097,.096,3.74]];
function measure(b){
  const ref=b.c0.level(mid).y;
  return (s,y)=>ref-b.c0.level(s).y+y;
}
export function sluice(b) {
  const h=measure(b), p=([s,l,y])=>[s,l,h(s,y)];
  const box=(s,l,y,w,d,t,col,e=K.trim)=>b.unit(s,l,h(s,y),w,d,t,col,e);
  const face=(a,z,pr,c,e=K.trim)=>b.strip(mid+a,mid+z,s=>pr.map(([l,y])=>[l,h(s,y)]),c,e,Math.ceil(1.83*(z-a)));
  const plate=(s,l,y,r,col)=>{
    const at=f=>b.pt(...p([s+.816*r*Math.cos(f),l,y+r*Math.sin(f)])),o=b.pt(...p([s,l,y]));
    for(let i=0;i<24;i++)b.face(o,at(i*TAU/24),at((i+1)*TAU/24),o,col,K.trim);
  };
  const ring=(s,l,y,r,t,col,n=16)=>{
    const pts=Array.from({length:n+1},(_,i)=>p([s+r*.817*Math.cos(TAU*i/n),l,y+r*Math.sin(TAU*i/n)]));
    b.cable(pts,t,col,K.trim,7);
  };
  face(-4.17,4.17,[[3.4,-.53],[4.1,-.531],[5.91,-1.17]],METAL);
  face(-4.134,4.134,[[5.083,4.7],[4.83,4.92],[3.53,4.92],[3.434,4.68],[3.62,4.39],[5.14,4.39]],WHITE,0);
  face(-4.097,4.097,[[3.47,4.603],[3.516,4.543]],COPPER);
  face(-3.99,3.99,[[4.17,4.45],[4.17,4.278],[4.42,4.278],[4.42,4.45]],METAL);
  for (const k of [-1,1]){
    const s=mid+k*3.173;
    box(s,5.206,1.88,1.881,.73,5.54,green);
    box(s+k*.643,4.161,1.92,.284,1.727,5.163,METAL);
    box(s+k*.619,3.667,2.32,.229,.807,3.917,WHITE,0);
    for(const y of [.35,3.63,4.16])box(s+k*.633,3.619,y,.35,.867,.148,COPPER);
    b.cable([[s,4.352,-1.88],[s,4.352,3.419],[s-k*.057,4.352,3.657],[s-k*.193,4.352,3.791],[s-k*.379,4.352,3.852]].map(p),.207,COPPER,K.trim,16);
    for(const y of [.18,.954,1.28,2.49,3.362]){
      const q=b.set(s).pt(s,4.352,h(s,y));
      b.lathe(q,[[.196,-.094],[.285,-.063],[.286,.067],[.196,.096]],METAL,K.trim,16);
      b.lathe(q,[[.285,-.012],[.294,-.012],[.294,.012],[.285,.012]],brass,K.trim,16);
    }
    // 手輪、軸承和刻度盤。不同的開度，轉輪對著走道。
    const pin=(l,m,r,y,c)=>b.bar(p([s,l,y]),p([s,m,y]),r,c,K.trim,16);
    pin(4.443,3.724,.138,1.902,METAL);
    pin(3.92,3.866,.217,1.902,brass);
    pin(3.848,3.641,.09,1.902,DARK);
    box(s,3.641,1.902,.119,.061,.115,COPPER);
    ring(s,3.688,1.902,.396,.046,[.538,.118,.041],24);
    for(let j=0;j<5;j++) {
      const f=TAU*j/5+.274*k;
      b.bar(p([s,3.713,1.902]),p([s+.314*Math.cos(f),3.69,1.902+.395*Math.sin(f)]),.032,METAL);
    }
    const y=2.96;
    pin(4.428,3.919,.314,y,DARK);pin(3.957,3.864,.287,y,LIGHT);
    plate(s,3.854,y,.291,tint(LIGHT,.86));
    plate(s,3.812,y,.034,DARK);
    ring(s,3.873,y,.298,.039,brass,24);
    const dot=(a,r,l)=>p([s+r*.813*Math.cos(a),l,y+r*Math.sin(a)]);
    for(let i=0;i<17;i++) {
      const a=-.49+i*.2565;
      b.bar(dot(a,i%4?.193:.15,3.843),dot(a,.235,3.843),.01,METAL);
    }
    b.bar(dot(0,0,3.827),dot(1.141+.71*k,.19,3.827),.015,[.571,.034,.012]);
    pin(3.874,3.812,.034,y,DARK);
    for(let j=0;j<8;j++) {
      const a=TAU*j/8;
      box(s+.127*Math.cos(a),3.856,1.902+.165*Math.sin(a),.036,.057,.043,METAL);
    }
    box(s,3.868,.363,1.463,.802,.951,WHITE,0);
    for(let j=0;j<3;j++)box(s+.451*j-.451,3.456,.346,.326,.057,.591,green);
  }
  // 兩頭彎管由這支管接在一起。三個短管伸向井裡，折回朝下出水。
  face(-2.806,2.806,Array.from({length:17},(_,i)=>[4.352+.206*Math.cos(TAU*i/16),3.852+.206*Math.sin(TAU*i/16)]),COPPER);
  for(const ds of [-2.522,-1.627,-.711,.631,1.664,2.563]){
    const s=mid+ds;
    b.bar(p([s-.054,4.352,3.852]),p([s+.054,4.352,3.852]),.254,METAL,K.trim,16);
    box(s,4.352,4.216,.123,.115,.418,METAL);
  }
  for(const [ds,r,y] of outlets){
    const s=mid+ds;
    b.cable([[s,4.352,3.86],[s,4.352,y+.134],[s,4.193,y+.083],[s,4.05,y]].map(p),1.264*r,brass,K.trim,12);
    const q=b.set(s).pt(s,4.05,h(s,y));
    b.lathe(q,[[r*1.51,.061],[r*1.54,-.082],[r*1.23,-.104],[0,-.104]],METAL,K.trim,16);
  }
  // 迎水面蓋過舊井壁的背板。石渠前緣的出水口與葉柵。
  face(-2.782,2.782,[[3.641,-.631],[3.641,1.725],[3.753,1.813],[4.438,1.813],[4.46,1.43]],green);
  face(-2.676,2.676,[[3.584,1.54],[3.585,1.757],[3.726,1.867],[4.052,1.867]],WHITE,0);
  face(-2.117,2.117,[[3.554,1.643],[3.554,1.688]],COPPER);
  face(-2.486,2.486,[[3.513,.36],[3.513,1.271],[3.601,1.357],[3.751,1.357]],DARK);
  for(let i=-9;i<=9;i++)box(mid+i*.245,3.524,.837,.057,.184,1.007,i%3?METAL:COPPER);
  for(const y of [.417,1.18])face(-2.51,2.51,[[3.447,y],[3.419,y+.018],[3.417,y+.068],[3.553,y+.106]],WHITE);
  // 井緣集水，向外溢過一層陶槽。三道水收在井欄內，溢流才接上島面。
  face(-1.889,1.889,[[3.744,1.86],[3.744,2.018],[3.839,2.114],[4.343,2.114],[4.75,1.696]],METAL);
  face(-1.834,1.834,[[3.717,1.904],[3.731,1.977],[3.807,2.078]],tint(WHITE,.79),0);
  face(-1.807,1.807,[[3.842,2.095],[3.854,2.129],[4.43,2.128]],[.086,.269,.287]);
  for (let i=0;i<31;i++) {
    const s=mid+1.699*Math.sin(i*5.8857);
    box(s,3.947+.214*(1+Math.sin(i*1.617)),2.133,.047+.147*(.5+.5*Math.sin(i*4.366)),.034,.006,tint([.486,.766,.74],.417+.452*(1+Math.sin(4.73*i))));
  }
  for(const k of [-1,1]){
    const s=mid+2.141*k;
    box(s,4.061,1.798,.693,.924,1.756,METAL);
    box(s,4.072,2.738,.812,.989,.174,WHITE,0);
    for(let i=0;i<5;i++)box(s,3.57,1.931+i*.167,i%2?.263:.494,.093,.042,i%2?WHITE:brass);
  }
}

// 連續水柱略往外彎，流速往下增加。落點在舊溪槽起點上。
export function jets(b) {
  const h=measure(b);
  for(const [ds,r,y] of outlets){
    const s=mid+ds;
    for(let i=0;i<=14;i++) {
      const t=i/14,q=b.pt(s,4.046+.081*t,h(s,y-.091-(y-2.196)*t*t));
      for(let j=0;j<=12;j++) {
        const a=j*TAU/12, w=r*(1.13-.34*t+.731*t**9)*(.94+.057*Math.cos(a*7.));
        const N=V(Math.sin(a),0,Math.cos(a));
        const k=b.v(q.clone().addScaledVector(N,w),N,[a,t,ds],27);
        if(j&&i)b.ix.push(k-14,k-13,k,k-14,k,k-1);
      }
    }
  }
}

