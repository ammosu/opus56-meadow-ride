// 觀景台開在錨島南側的岩裙裡。把南邊一小塊船殼切成內凹的四面，原來的不規則外緣保留。
// 上口微向外抬高，東面斜開到看得見谷底錨座。施工與測試使用同一個實體網格。
import { V } from './build.js';
const back=-166, east=-660, west=-726, roof=610.21;
const walls=[p=>p.z-back,p=>p.x-west-.022*(p.z+161),
  p=>east+1.43*(p.z+161)-p.x,p=>roof+.141*(p.z+161)-p.y];
const eye=V(-680,-340,-5), scale=walls.map(f=>f(eye));
function divide(poly,dist){
  const inside=[],outside=[];
  let p=poly.at(-1),a=dist(p.w);
  for(const q of poly) {
    const b=dist(q.w);
    if((a<0)!==(b<0)){
      const t=a/(a-b);
      const cross={w:p.w.clone().lerp(q.w,t),tex:p.tex.map((x,i)=>x+(q.tex[i]-x)*t)};
      inside.push(cross);outside.push(cross);
    }
    (b<0?outside:inside).push(q);p=q;a=b;
  }
  return [inside,outside];
}
export function carveBay(M,I){
  const C=Math.cos(I.yaw),S=Math.sin(I.yaw), idx=M.ix, cache=[], out=[];
  const local=p=>V(C*(p.x-I.x)-S*(p.z-I.z),p.y-I.y,S*(p.x-I.x)+C*(p.z-I.z));
  function sample(i) {
    if(cache[i])return cache[i];
    const x=M.p[i*3],y=M.p[i*3+1],z=M.p[i*3+2];
    return cache[i]={id:i,w:V(I.x+C*x+S*z,I.y+y,I.z-S*x+C*z),tex:M.k.slice(i*4+1,i*4+4)};
  }
  function face(polygon,k){
    if(polygon.length<3)return;
    const panel=(poly)=>{
      if(poly.length<3)return;
      const ids=poly.map(q=>{
        if(k===-1)return q.id??=M.vert(local(q.w),1,...q.tex);
        const p=q.w, u=k===0||k===3?p.x:p.z, v=k===3?p.z:p.y;
        return M.vert(local(p),k===3?2:3,u*3.42,v*3.42,.67,[.72,.813,.832]);
      });
      for(let i=2;i<ids.length;i++)out.push(ids[0],ids[i-1],ids[i]);
    };
    if(k===-1)return panel(polygon);
    // 以同一視點投影至各面。兩個面交界的頂點恰好落在同一條線。
    let part=polygon.map(q=>({w:eye.clone().lerp(q.w,1/(1-walls[k](q.w)/scale[k])),tex:[]}));
    if(k===3)return panel(part);
    // 東西兩端開出貨廊和南出口的洞。側牆、彎道的外殼在門框裡搭接。
    for(const f of [p=>p.y-601.29,p=>608.74-p.y,p=>-147.22-p.z]) {
      const [inside,rest]=divide(part,f);
      panel(rest);part=inside;if(!part.length)return;
    }
    if(k===0) panel(divide(part,p=>-668-p.x)[0]);
  }
  for(let i=0;i<idx.length;i+=3){
    const a=idx[i],b=idx[i+1],c=idx[i+2];
    if(M.k[4*a]!==1) {out.push(a,b,c);continue;}
    let poly=[sample(a),sample(b),sample(c)];
    if(walls.some(f=>poly.every(p=>f(p.w)<=0))) {out.push(a,b,c);continue;}
    for(const f of walls){
      const [inside,rest]=divide(poly,f);
      face(rest,-1);poly=inside;if(!poly.length)break;
    }
    for(let k=0;k<4;k++){
      let part=poly;
      for(let j=0;j<4&&part.length;j++) if(j!==k){
        part=divide(part,p=>walls[j](p)/scale[j]-walls[k](p)/scale[k])[0];
      }
      face(part,k);
    }
  }
  M.ix=out;
  // 肋腳、壓梁與外層護板屬於船殼，從山坡上也有。上緣留給城內的雙層地板。
  const plate=[1.12,1.087,.97],ash=[.52,.58,.61],dark=[.301,.336,.35],brass=[1.22,.742,.436];
  const unit=(x,y,z,w,h,d,col,k=2)=>M.box(local(V(x,y,z)),V(C*w,0,S*w),V(0,h,0),V(-S*d,0,C*d),k,col,.88);
  const rib=(a,b,w,h,col,k=2)=>M.beam(local(V(...a)),local(V(...b)),w,h,V(C,0,S),k,col,.906);
  unit(-695,597.21,-162,31.089,3.666,4.104,dark,3);
  unit(-695,600.624,-161.05,31.35,.516,4.221,plate);
  unit(-695,603.904,-165.724,26.86,4.867,.189,ash,3);
  unit(-695,609.674,-157,30.69,.315,8.812,plate);
  // 兩個彎道與船殼之間的外層門套，把內側的地板和退入岩壁的門洞一起包住。
  for(const [x,w] of [[-651.584,12.84],[-724.738,3.12]]){
    unit(x,604.379,-146.375,w,4.941,.502,dark,3);
    unit(x,600.032,-146.014,w,.587,.716,plate);
    unit(x,608.691,-145.92,w,.629,.749,plate);
    const n=Math.round(w/2.61);
    for(let i=0;i<n;i++) {
      const u=x+w*((i+.5)/n*2-1);
      unit(u,604.283,-145.829,w/n-.114,3.392,.361,i%3===1?ash:plate);
      unit(u,604.371,-145.475,w/n-.457,2.071,.16,dark,3);
      for(const j of [-1,0,1])unit(u,604.21+j*1.12,-145.299,w/n-.566,.122,.134,brass,3);
    }
  }
  // 空腔兩側看得到斜撐、管線和更低一層的窗。中段留出看地面的整塊角度。
  for(const side of [-1,1]){
    const u=(z,d)=>side===-1?-726+.022*(z+161)+d:-660+1.43*(z+161)-d;
    const a=(z,y,d=.6)=>[u(z,d),y,z];
    const rail=(p,q,w,h,col,k=2)=>M.beam(local(V(...p)),local(V(...q)),w,h,V(0,1,0),k,col,.82);
    const n=side===-1?10:7;
    for(let i=0;i<n;i++){
      const z=-145+i*7.1,t=z+7.1,h=593.7+i*.34;
      rail(a(z,h,1),a(t,h+.34,1),1.38,4.05,i%3===1?ash:plate);
      rail(a(z+.19,h+.37,2.59),a(t-.18,h+.69,2.59),.382,1.687,dark,3);
      const shade=[[1.41,.92,.523],[.269,.373,.39],[1.021,.81,.56],[1.233,.751,.311],[.54,.522,.396]];
      if(i%4!==2) for(let j=0;j<3;j++){
        const b=z+.566+j*2.086;
        const key=(i*3+j*2+side+1)%5;
        rail(a(b,h+.61,3.11),a(b+1.68,h+.689,3.11),.109,.794,shade[key],4.32);
        const hood=.432+.29*Math.sin(i*2.4+j*1.276);
        rail(a(b-.124,h+1.58,3.16),a(b+1.806,h+1.66,3.16),hood,.149,key%3===1?ash:plate);
        rail(a(b-.06,h-.305,3.18),a(b+1.74,h-.218,3.18),.461,.088,ash);
      } else {
        // 閉著的窗，三組外推式百葉只留一條縫。
        for(let j=0;j<5;j++){
          const k=h-.58+j*.473;
          rail(a(z+.496,k,3.093),a(t-.446,k+.289,3.093),.353,.125,j===3?brass:ash);
        }
      }
      rail(a(z,h+4.314,1.1),a(t,h+4.651,1.1),2.121,.43,ash,3);
      rail(a(z,h+5.096,1.1),a(t,h+5.434,1.1),.441,.29,brass,3);
      const k=h+5.59, cap=608.232+i*.952;
      rail(a(z,k,1.02),a(t,k+.355,1.02),.794,.246,ash);
      rail(a(z,k+.203),a(z+.295,cap),.508,.412,plate);
      rail(a(z+.193,k+.203),a(t,cap+.88),.291,.314,ash,3);
      if(i%3===0)rail(a(t,k,-.04),a(z,609.119+i*.952),.126,.148,brass,3);
      // 柱頂接入斜屋頂。大梁夾住管槽，每一跨都有一面可拆的蓋板。
      rail(a(z,cap,.86),a(t,cap+.952,.86),1.46,.574,dark,3);
      rail(a(z+.107,cap+.086,2.479),a(t-.094,cap+1.011,2.479),.224,.37,i%3===1?ash:plate);
      rail(a(z,cap-.624,2.394),a(t,cap+.328,2.394),.104,.088,brass);
      rail(a(z,cap+.56,1.19),a(z+.437,cap+4.94,3.22),.501,.454,ash);
      rail(a(z+.017,cap-.84,1.022),a(z+.878,cap-.772,1.022),.86,.29,brass,3);
      rail(a(z,cap+3.27,3.035),a(t,cap+4.222,3.035),.29,.285,brass,3);
      if (i===n-1) {
        rail(a(t-.266,k+.337),a(t,cap+.952),.533,.41,plate);
        rail(a(t,cap+1.355,1.237),a(t+.45,cap+5.9,3.267),.552,.482,ash);
      }
      // 外牆的檢修走道。有幾片是後來補的，深淺不同，兩道細欄杆。
      rail(a(z,k+.402,1.99),a(t,k+.742,1.99),1.277,.127,i%4===1?ash:plate);
      rail(a(z,k+.09,2.832),a(t,k+.43,2.832),.197,.23,dark,3);
      rail(a(z,k+.21,3.035),a(t,k+.55,3.035),.112,.064,brass,3);
      for (let j=0;j<2;j++) {
        const y=k+1.237+.699*j;
        rail(a(z,y,3.113),a(t,y+.34,3.113),.054,.07,j?brass:ash,3);
      }
      for(let j=0;j<3;j++){
        const b=z+j*7.1/3, y=k+j*.34/3;
        rail(a(b,y+.52,3.11),a(b+.066,y+2.02,3.11),.086,.079,ash,3);
      }
      if (i%3!==1) {
        rail(a(z+.655,k+.601,1.059),a(z+1.673,k+1.944,1.059),.65,.82,i%2?ash:plate);
        rail(a(z+1.48,k+.688,1.842),a(z+2.45,k+1.79,1.842),.162,.699,dark,3);
        for (let j=0;j<3;j++)
          rail(a(z+1.339,k+1.044+j*.253,2.174),a(z+2.413,k+1.044+j*.253,2.174),.137,.05,brass);
      }
    }
  }
  // 分節的外裝板有翻邊和退入一格的散熱片。
  for(let i=0;i<8;i++) {
    const x=-722.123+7.731*i;
    unit(x,597.16,-157.944,3.76,2.831,.44,i%3?plate:ash);
    unit(x,597.641,-157.437,2.685,1.144,.189,dark,3);
    for(let j=-1;j<2;j++)unit(x,597.646+.533*j,-157.116,2.369,.082,.196,ash,3);
    if(i%3!==1)unit(x-1.12,595.648,-157.475,.97,.147,.06,plate,5);
    for(const k of [-1,1])unit(x+3.188*k,597.515,-157.504,.171,2.07,.254,brass,3);
  }
  for(let i=0;i<4;i++) {
    const x=[-722.566,-716.876,-674.19,-668.49][i],a=x+(i>1?1.756:-1.756);
    unit(a,587.529,-165.233,1.744,10.05,2.538,dark,3);
    rib([a,579.42,-164.66],[x,600.76,-145.87],.79,.845,plate);
    rib([a,587.21,-164.66],[x,600.83,-146.2],.37,.45,ash,3);
    unit(x,600.443,-151.861,1.06,.564,6.623,ash,3);
    unit(x,600.714,-145.86,1.183,.736,.907,plate);
    unit(x,600.638,-144.909,.719,.15,.129,dark,3);
    rib([a,582.71,-163.03],[x,597.78,-146.647],.138,.173,brass,3);
  }
}
