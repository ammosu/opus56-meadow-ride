// 小草地的屋前。窗框用矮的刻度，屋簷、把手和杖架卻照住戶的身高裝。
import * as THREE from 'three';
import { Builder,V } from '../bike/mesh.js';
import { rng } from '../core/noise.js';
import { HOUSE } from './lawn-plan.js';

const ceramic={color:0xd4cbb7,rough:.46}, iron={color:0x343c43,rough:.6,metal:.33};
const jade={color:0x38625b,rough:.63}, pine={color:0x22423c,rough:.55};
const bronze={color:0xba8050,rough:.37,metal:.54}, wood={color:0xb68757,rough:.75};
const earth={color:0x452c22,rough:.93}, shadow={color:0x191c1b,rough:.77};
const sill={color:0x907c63,rough:.6}, ash={color:0x7e888a,rough:.41,metal:.39};
const trim=[-5.05,-3.31,-1.416,.403,3.11,5.05];
const R3=(a,b,c)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(a,b,c));

export function porch(add,o,plain,y0,gh,z0) {
  const b=new Builder(),r=rng(6433);
  const p=(x,h,z)=>V(HOUSE.x+x,y0+h,z0+z);
  const slab=(x,h,z,w,ht,d,m,q)=>b.box(p(x,h,z),V(w,ht,d),m,q);
  const line=(a,d,w,m)=>b.tube(p(...a),p(...d),w,w,m,7);
  const lip=(x,d)=>gh+.16+.78*(1-(x/6.65)**2)+.16*d*d-.06*d;
  // 檐口有磨暗的內槽、銅水管。屋頂每片瓦上跑一根壓條。
  for(let j=0;j<30;j++){
    const x=13.29*(j/30-.5),u=13.29*((j+1)/30-.5),y=lip(x,1),v=lip(u,1);
    const q=R3(0,0,Math.atan2(v-y,u-x));
    slab((x+u)/2,(y+v)/2-.054,1.985,Math.hypot(u-x,y-v)-.002,.229,.161,j%5===3?ash:iron,q);
    line([x,y-.152,2.054],[u,v-.152,2.054],.03,bronze);
    if (j%3===0&&j) {
      const a=Array.from({length:9},(_,i)=>p(x,lip(x,i*.25-1)+.063,-4.61+.825*i));
      b.curve(a,.029,ash,10,5);
    }
  }
  for (const d of [-1,1]) {
    const x=d*5.92;
    slab(x,1.862,1.189,.158,3.74,.164,iron);
    slab(d*5.69,3.15,1.189,.939,.168,.181,iron,R3(0,0,.855*d));
    slab(x,.225,1.19,.354,.413,.384,iron);
    for(const y of [.403,2.82,3.412])slab(x,y,1.19,.197,.066,.201,bronze);
    const pipe=[p(x,lip(x,1)-.139,2.01),p(d*6.19,3.278,1.526),p(d*6.115,2.859,1.22),
      p(d*6.115,.511,1.22),p(d*6.04,.24,1.16),p(d*5.493,.21,.46)];
    b.curve(pipe,.068,bronze,26,8);
    const sx=d*5.308;
    for(let i=0;i<4;i++) {
      const y=.469+i*.729;
      slab(sx,y,-1.847,.126,.707,3.827,i===0?jade:ceramic);
      slab(sx+.057*d,y,.04,.137,.718,.207,iron);
    }
    slab(sx+.077*d,1.748,-1.165,.089,1.773,1.459,pine);
    for(let i=0;i<10;i++)slab(sx+.16*d,1.015+i*.157,-1.17,.132,.087,1.426,i===2?wood:jade,R3(0,0,.38*d));
    slab(sx+.183*d,2.715,-1.16,.345,.135,1.793,iron);
  }
  for(let j=0;j<trim.length;j++){
    const x=trim[j];
    slab(x,1.696,.058,.089,3.274,.101,pine);
    slab(x,.324,.127,.105,.469,.065,iron);
    slab(x,3.002,.127,.105,.395,.065,iron);
    for (const y of [.571,2.782])slab(x,y,.117,.114,.074,.081,bronze);
    if(j===trim.length-1)continue;
    const w=trim[j+1]-x;
    slab(x+w/2,3.2,.093,w-.085,.168,.152,iTint(j));
    slab(x+w/2,.133,.111,w-.065,.143,.122,iTint(j+2));
    slab(x+w/2,.213,.167,w-.055,.039,.103,wood);
    // 走廊沿用的薄陶瓷裙板，從右邊才看得到立面。
    slab(x+w/2,-.368,.888,w-.02,.747,.081,iTint(j));
    slab(x+w/2,-.11,.929,w-.016,.055,.051,bronze);
    for(let i=0;i<4;i++)slab(x+w/2-.18+i*.12,-.35,.939,.047,.21,.022,pine);
  }
  function iTint(j) {return [jade,pine,{...jade,color:0x487569}][j%3];}
  for(let j=0;j<25;j++)slab(-5.018+j*.418,.081,.477,.407,.061,.806,j%4===0?sill:wood);
  slab(0,.056,.93,10.572,.122,.108,iron);
  slab(2.046,-.2,1.084,4.705,.193,.38,sill);
  // 右邊靠著長拐杖。窗邊留一張放陶杯的小凳子。
  const seat=3.411;
  slab(seat,.605,.507,1.26,.087,.461,wood);
  for(const d of [-1,1]){
    slab(seat+d*.445,.361,.507,.092,.496,.394,jade);
    slab(seat+d*.445,.54,.51,.134,.089,.434,bronze);
  }
  for(const [x,z,m,h] of [[3.007,.452,ceramic,.145],[3.265,.517,bronze,.111]]){
    b.tube(p(x,.647,z),p(x,.647+h,z),.047,.079,m,12);
    b.tube(p(x,.646+h,z),p(x,.649+h,z),.061,.061,earth,12);
    b.curve([p(x+.056,.67,z),p(x+.113,.69,z),p(x+.112,.709,z),p(x+.056,.636+h,z)],.009,m,7,5);
  }
  for (const [x,z,w,h,num] of [[-4.656,.531,.267,.45,21],[-4.036,.483,.202,.31,17],[-1.447,.458,.192,.223,12],[3.756,.519,.131,.641,10],[.405,.516,.143,.235,13]]){
    const base=x>3?.649:.109, tall=x>3?.192:h, rim=base+tall;
    b.tube(p(x,base,z),p(x,rim,z),w*.7,w,x<0?jade:ceramic,14);
    b.tube(p(x,rim-.069,z),p(x,rim+.004,z),w*1.1,w*1.08,wood,14);
    b.tube(p(x,rim+.003,z),p(x,rim+.01,z),w*.925,w*.925,earth,14);
    for(let i=0;i<num;i++){
      const a=i*2.39,d=.155+r()*.477,v=.387+r()*.955;
      const top=p(x+w*d*2*Math.cos(a),rim+w*v*1.98,z+w*d*1.6*Math.sin(a));
      const q=p(x+.33*w*Math.cos(a),rim,z+.33*w*Math.sin(a)),len=top.distanceTo(q);
      const dir=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),top.clone().sub(q).normalize());
      b.ball(q.lerp(top,.45),V(.253*w,len*.55,w*.104),{color:[0x709143,0x416e42,0x588548,0x92a349][i%4],rough:.85},dir,6,4);
      if(i%5===1)b.ball(top,V(.033,.062,.035),{color:i%2?0xf8db7f:0xd37841,rough:.73},dir,6,4);
    }
  }
  add(b.build(),o,plain);
}
