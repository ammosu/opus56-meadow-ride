// 島面纜架。從柱腳經過大滑輪的兩股繩子，一股連著升降台，另一股連著柱內的配重。
import { Kit, K, LIGHT, WHITE, DARK, METAL, COPPER, GOLD, tint } from './city-kit.js';
import { ink } from './city-ink.js';
import { TAU, V } from './build.js';
import { rng } from '../core/noise.js';

const OIL=[.057,.083,.082], JADE=[.09,.213,.19], BRONZE=[.321,.169,.076], STEEL=[.293,.314,.303];
const R=1.162, AXIS=4.816, AXLE=6.632, FOOT=-6.564;
// 轉子用自身輪心作原點。照度仍取模型產生時留在 aWalk 的公尺座標。
export function rotor(world,b,s,l,h,name,outside=false) {
  const p=b.pt(s,l,h), m=world.add(b,s-3,s+3);
  m.geometry.translate(-p.x,-p.y,-p.z);m.position.copy(p);m.name=name;
  if(outside)world.outdoor(m);
  return m;
}
function pulley(world,j) {
  const c=world.c, s=c.len+FOOT, l=AXIS*j, h=c.rise+AXLE;
  const b=new Kit(c);
  const at=(r,a,d=0)=>[s+d,l+Math.sin(a)*r,h+Math.cos(a)*r];
  b.rim(s,l,h,R-.078,.113,.401,0,TAU,DARK,K.trim,44);
  for(const x of [-1,1]){
    b.rim(s+x*.228,l,h,R-.042,.209,.073,0,TAU,BRONZE,K.trim,44);
    b.rim(s+x*.281,l,h,R-.029,.031,.063,0,TAU,LIGHT,0,44);
    b.rim(s+x*.106,l,h,.35,.276,.259,0,TAU,JADE,K.trim,30);
  }
  for(let i=0;i<10;i++){
    const a=TAU*i/10;
    b.bar(at(.443,a),at(R-.119,a),.087,i%2===0?STEEL:METAL);
    b.bar(at(.94,a,-.257),at(.94,a,.257),.046,COPPER);
    if(i%2===0)b.bar(at(.43,a),at(.948,a+.277),.037,COPPER);
  }
  const rotorMesh=rotor(world,b,s,l,h,'升降機滑輪',true);
  world.act(rotorMesh,()=>{
    const dy=world.g.W3.zone==='city'?c.dy:c.rise;
    rotorMesh.rotation.z=j*dy/R;
  });
}
function lines(world,j) {
  const c=world.c, s=c.len+FOOT, h=c.rise+AXLE, l=(AXIS-R)*j;
  const b=new Kit(c),rope=new Kit(c),shoe=new Kit(c);
  for(const x of [-.11,.11]){
    const C=x<0?DARK:STEEL,L=(AXIS+R)*j;
    b.cable(Array.from({length:33},(_,i)=>[s+x,j*(AXIS-R*Math.cos(Math.PI*i/32)),h+R*Math.sin(Math.PI*i/32)]),.064,C,K.trim,8);
    b.bar([s+x,L,h],[s+x,L,c.rise+.294],.064,C);
    rope.bar([s+x,l,.313],[s+x,l,h],.064,C,K.trim,10);
    shoe.bar([s+x,l,.278],[s+x,l,.75],.088,COPPER);
    for(let k=0;k<3;k++)shoe.bar([s+x,l,.485+.092*k],[s+x,l,.523+.092*k],.097,STEEL);
  }
  b.unit(s,(AXIS+R)*j,c.rise+.278,.82,.437,.674,METAL,K.trim);
  b.unit(s,(AXIS+R)*j,c.rise+.613,.591,.548,.149,BRONZE,K.trim);
  shoe.unit(s,l,.143,.867,.402,.269,METAL,K.trim);
  shoe.unit(s,l,.331,.403,.329,.178,BRONZE,K.trim);
  const m=world.outdoor(world.add(rope,s-1,s+1)), y=c.bottom+h;
  m.name='升降機鋼纜';m.geometry.translate(0,-y,0);m.position.y=y;
  const foot=world.outdoor(world.add(shoe,s-1,s+1));foot.name='纜座';
  world.act(m,()=>{
    const dy=world.g.W3.zone==='city'?c.dy:c.rise;
    foot.position.y=dy;m.scale.y=(h-dy-.313)/(h-.313);
  });
  world.outdoor(world.add(b,s-1,s+1)).name='配重索';
}
export function gantry(world) {
  const c=world.c, t=c.len, s=t+FOOT, y=c.rise, b=new Kit(c),rand=rng(66);
  const beam=(x,h,w,d,v,C,e=0)=>b.unit(s+x,0,y+h,d,w,v,C,e);
  for(const j of [-1,1]){
    const L=AXIS*j;
    const box=(x,h,w,d,v,C,e=0)=>b.unit(s+x,L,y+h,d,w,v,C,e);
    box(0,.324,1.831,2.84,1.133,STEEL);
    box(0,.178,2.019,2.937,.421,METAL,K.trim);
    box(0,.413,1.923,2.877,.112,COPPER,K.trim);
    box(0,2.857,1.495,2.34,3.986,JADE);
    b.contact(s,L,y,2.42,1.21,.68);
    for(let i=0;i<4;i++){
      box(0,1.462+i*.834,1.611,2.179,.791,tint(WHITE,.912+rand()*.14));
      b.unit(s,L-j*.744,y+1.49+i*.838,.972,.181,.59,METAL,K.grille);
    }
    box(0,4.67,1.816,2.623,.516,JADE);
    box(0,4.581,1.86,2.66,.102,BRONZE,K.trim);
    box(0,4.991,1.483,2.36,.194,STEEL,K.trim);
    for(const k of [-1,1]){
      const x=k*1.176;
      box(x,2.793,.93,.286,4.01,OIL,K.trim);
      box(x*1.144,2.819,.714,.183,2.843,JADE);
      box(x*1.247,2.843,.376,.08,2.173,STEEL,K.grille);
      box(x*1.277,1.413,.63,.113,.136,BRONZE,K.trim);
      box(x*1.306,4.012,.24,.159,.446,WHITE);
      box(x*1.356,4.024,.173,.169,.231,GOLD,K.seam);
      b.bar([s+k*.47,L,y+AXLE],[s+x,L,y+4.949],.183,JADE);
      b.bar([s+k*.47,L,y+AXLE],[s+x*.23,L+j*.442,y+4.97],.107,BRONZE);
      for(const d of [-.46,.46]){
        const l=L+d;
        b.bar([s+x*.853,l,y+.559],[s+x*.853,l,y+1.036],.089,BRONZE);
        b.bar([s+x*.853,l,y+.926],[s+x*.853,l,y+1.029],.113,METAL);
      }
      b.rim(s+k*.492,L,y+AXLE,.168,.319,.316,0,TAU,STEEL,K.trim,24);
      b.rim(s+k*.682,L,y+AXLE,.124,.243,.094,0,TAU,COPPER,K.trim,16);
      b.rim(s+k*.537,L,y+AXLE,1.394,.143,.183,-1.197,1.197,WHITE,0,32);
    }
    for(let i=0;i<7;i++){
      const a=-1.197+i*.342;
      b.rim(s,L,y+AXLE,1.411,.139,1.045,a+.009,a+.335,i===3?JADE:LIGHT,0,5);
    }
    pulley(world,j);lines(world,j);
  }
  beam(0,6.138,8.202,.936,.372,METAL,K.trim);
  beam(0,6.414,8.25,1.107,.248,WHITE);
  beam(0,6.589,8.138,1.12,.092,COPPER,K.trim);
  beam(0,5.93,8.234,.771,.117,JADE);
  for(const j of [-1,1]){
    for(const x of [-.734,.734]) {
      b.cable([[s+x,j*4.291,y+4.413],[s+x,j*3.58,y+5.396],[s+x,j*2.077,y+6.199]],.146,JADE);
      b.bar([s+x,j*3.517,y+5.417],[s+x,j*3.282,y+6.243],.118,COPPER);
    }
    b.unit(s,j*2.919,y+6.293,1.62,.46,.801,STEEL,K.trim);
    b.unit(s,j*2.919,y+6.287,1.683,.19,.867,COPPER,K.trim);
  }
  beam(0,6.274,2.443,1.385,1.072,JADE);
  for(const j of [-1,1]) {
    beam(.712*j,6.284,2.211,.086,.817,BRONZE,K.trim);
    ink(b,s+.771*j,0,y+6.288,2.158,.727,'south',-j,true);
    beam(.74*j,6.768,2.573,.284,.128,LIGHT);
    beam(.764*j,6.684,2.033,.178,.06,GOLD,K.seam);
  }
  world.outdoor(world.add(b,t-9,t+1)).name='南口捲揚架';
}

// 矮路柱兩邊的舊布條順著風晃。高度取實際島面，底座和柱子的碰撞範圍一致。
export function wayposts(world) {
  const c=world.c, W=world.g.W3, b=new Kit(c);
  for(const [i,a] of c.posts.entries()){
    const {x,z,s,lat,angle}=a, y=W.isleH(x,z)+W.t.det(x,z)-c.bottom;
    const h=y+[1.442,1.356,1.504,1.218][i];
    b.set(s);
    const o=b.pt(s,lat,y);
    b.lathe(o,[[.193,-.17],[.194,.092],[.14,.157],[.132,.274],[.084,.392],[.059,h-y]],STEEL,K.trim,10);
    b.lathe(o,[[.147,.205],[.148,.265],[.089,.381],[.095,.631],[.088,.693]],LIGHT,0,12);
    b.lathe(o,[[.101,.468],[.101,.547]],COPPER,K.trim,12);
    b.contact(s,lat,y,.314,.307,.732);
    const p=b.pt(s,lat,h);
    b.lathe(p,[[.11,-.121],[.146,-.056],[.143,.078],[.014,.103]],JADE,K.trim,10);
    b.lathe(p,[[.137,-.036],[.156,-.032],[.156,.044],[.142,.052]],GOLD,K.seam,10);
    for(const u of [-.459,-.194])b.lathe(p,[[.084,u],[.083,u+.076]],BRONZE,K.trim,10);
    const flag=(u,d)=>{
      const len=.061+.931*u-.158*(1-Math.abs(d-.5)*2)*u**6;
      const q=p.clone().add(V(Math.sin(angle)*len,-.18-.282*d-.186*u*u,Math.cos(angle)*len));
      q.walk=[s,u,d];return q;
    };
    for(let k=0;k<14;k++)for(let n=0;n<2;n++){
      const l=k/14,r=(k+1)/14,m=n*.5;
      b.face(flag(l,m),flag(l,m+.5),flag(r,m+.5),flag(r,m),k===2||k===3?WHITE:i===3?JADE:[.72,.19,.043],K.ribbon);
    }
  }
  const m=world.add(b,c.len+7,c.len+31);
  world.outdoor(m);m.name='南崖路標';
}
