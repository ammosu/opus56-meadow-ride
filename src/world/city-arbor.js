// 有些藤要牽到路的上方。拉藤架收在水管內側，最垂的葉子和瓜也留得下四公尺半。
import { rng, lerp } from '../core/noise.js';
import { K, Kit, DARK, METAL, WHITE, COPPER, tint } from './city-kit.js';
import { blade, WOOD } from './city-life.js';
import { TAU } from './build.js';
const LIME=[.14,.328,.081], BLUE=[.035,.17,.055], GOLD=[.718,.435,.085], green=[.065,.153,.084];
const plant=[[.065,.208,.057],[.194,.339,.048],[.036,.105,.073],[.097,.257,.078]];
function runner(b,path,R,kind) {
  b.cable(path,.012+R()*.016,green,K.leaf,4);
  let f=R()*TAU;
  for(let j=0;j<path.length;j++){
    const [s,l,y]=path[j],p=b.set(s).pt(s,l,y);
    const t=R(), col=tint(plant[(kind+j)%4],.72+.59*t), r=.61+.62*R();
    f+=2.21+R()*.32;
    blade(b,p,f,(.184+.175*R())*r,.216*r,(.34+.178*R())*r,(.099+R()*.072)*r,col,3,R()-.5);
    if(j%3===0) blade(b,p,f+1.74,.263*r,.171*r,.384*r,.085*r,tint(col,.813),3);
    if(kind%3===1&&j%8===3) {
      const a=(.46+R()*.39)*.84;
      b.lathe(p,[[0,0],[.04,-.091],[.083,-.147],[.121,-a*.73],[.107,-a*.889],[.076,-a*.972],[0,-a]],tint(R()>.51?GOLD:LIME,.78+.32*R()),K.leaf,7);
    }else if(kind%3===2&&R()<.14) {
      for(let i=0;i<5;i++) blade(b,p,TAU*i/5,.149,.096,.176,.053,WHITE,2);
    }
  }
}
function arbor(world,s,end,index){
  const b=new Kit(world.c),R=rng(41018+index*126),n=Math.max(1,Math.round((end-s)/3.7));
  const h=5.94+.44*R(),c=index%2?green:tint(WOOD,.74);
  // 淺色陶瓷腳座，節省材料的拉桿和卷揚繩。
  for(let i=0;i<=n;i++){
    const t=lerp(s,end,i/n);
    for(const j of [-1,1]) {
      b.unit(t,3.702*j,.39,.284,.286,1.2,WHITE);
      b.unit(t,3.702*j,h*.5,.125,.136,h,c,K.wood);
      b.unit(t,3.702*j,h-.11,.26,.25,.336,COPPER,K.trim);
      b.bar([t,3.698*j,h-1.012],[t,2.68*j,h-.038],.048,METAL);
      const path=Array.from({length:14},(_,k)=>[t+.151*Math.sin(k*.97),j*3.724+.138*Math.cos(k*.97),.89+k*(h-.89)/13]);
      runner(b,path,R,i+(j>0?1:2));
      b.bar([t,3.688*j,h],[t,4.54*j,7.13],.023,DARK);
    }
    b.unit(t,0,h,.118,7.718,.15,c,K.wood);
    b.unit(t,0,h+.073,.16,7.58,.035,METAL,K.trim);
  }
  for(let i=-3;i<=3;i++){
    const l=i*1.15;
    b.pipe(s,end,l,h+.099,.029,COPPER,K.trim,5);
    if(Math.abs(i)<2&&index%3===0)continue;
    for(let u=0;u<2;u++) {
      const count=Math.ceil((end-s)/.28), a=R()*TAU;
      const path=Array.from({length:count+1},(_,k)=>{
        const f=k/count;
        return [lerp(s,end,f),l+.17*Math.sin(k*.34+a),h+.089+.149*Math.cos(k*.34+a)-.176*Math.sin(f*Math.PI*n)**2];
      });
      runner(b,path,R,index+u+4+i);
    }
  }
  for (const j of [-1,1]) {
    for(let k=0;k<6;k++){
      const x=lerp(s+.41,end-.41,R()),r=1.23+R()*2.248;
      const path=Array.from({length:12},(_,i)=>[x+.172*Math.sin(i*.68),j*(3.43+.13*Math.cos(i*1.33)),h+.084-r*i/11]);
      runner(b,path,R,index+k);
    }
  }
  world.add(b,s,end).name='藤棚 '+index;
}
export function* arbors(world) {
  for(const [i,[s,t]] of [[530,540],[585,599],[623,634],[643,653],[689,703],[723,733]].entries()){
    arbor(world,s,t,i);yield;
  }
}
