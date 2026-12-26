// 井下的育苗場。半圈拱廊，靠外牆一排比一排高。採光筒穿過島體到草面上的玻璃蓋。
import { benches, workbench } from './city-work.js';
import { arbors } from './city-arbor.js';
import { nursery, NURSERY } from './city-nurse.js';
import { plantRain } from './city-weather.js';
import { specimens, sow, plantMat } from './city-leaves.js';
import { rng, lerp } from '../core/noise.js';
import { Kit, K, Y, WHITE, LIGHT, METAL, DARK, COPPER, GOLD, tint } from './city-kit.js';
import { V, TAU } from './build.js';
import { linen, WEAVE, WOOD, pot } from './city-life.js';

const MOSS=[.092,.184,.123], FRAME=[.089,.145,.138], JAR=[.37,.53,.414], SAND=[.72,.621,.425];
const HIGH=12.6;
function chimney(world,a,i) {
  const {s,r}=a, b=new Kit(world.c), p=b.set(s).pt(s), up=a.top-p.y;
  const side=(rad,y,t)=>p.clone().add(V(rad*Math.cos(t),y,rad*Math.sin(t)));
  function ring(y,w,d,c,e=K.trim) {
    b.lathe(p,[[r-.03,y],[r-w,y+.04],[r-w,y+d],[r-.025,y+d+.064]],c,e,48);
  }
  b.lathe(p,[[r,HIGH-.99],[r-.11,HIGH+.68],[r-.11,up]],tint(WHITE,1.67+.09*i),K.solid,48);
  ring(11.42,.47,.16,FRAME); ring(11.71,.32,.38,LIGHT,0); ring(12.15,.36,.081,COPPER);
  for(let y=HIGH+2.27;y<up-1;y+=4.5) ring(y,.24,.19,METAL);
  for(let j=0;j<12;j++) {
    const t=j*TAU/12;
    b.tube([side(r-.21,11.68,t),side(r-.21,up,t)],j%3?.088:.202,j%3?FRAME:COPPER,K.trim,7);
  }
  for(let j=0;j<6;j++){
    const t=j*TAU/6;
    b.tube([side(r,11.77,t),side(r*.69,11.33,t),side(r*.53,11.59,t)],.112,i%2?MOSS:METAL,K.trim,8);
  }
  b.lathe(p,[[r*.52,11.72],[r*.52,11.49],[r*.55,11.47],[r*.55,11.72]],FRAME,K.trim,36);
  b.lathe(p,[[r*.519,11.55],[r*.519,11.61]],COPPER,K.trim,36);
  world.add(b,s-11,s+11).name='溫室採光井 '+i;

  const cap=new Kit(world.c);cap.set(s);
  cap.lathe(p,[[r,up-4.8],[r+.58,up-4.8],[r+.58,up-.25],[r+.26,up+.19],[r-.29,up+.19],[r-.35,up]],WHITE,0,56);
  cap.lathe(p,[[r+.586,up-.49],[r+.586,up-.31]],FRAME,K.trim,56);
  for(let j=0;j<16;j++) {
    const t=TAU*j/16;
    cap.tube([side(r+.14,up+.156,t),side(r*.76,up+.59,t),side(r*.41,up+.946,t),side(.85,up+1.08,t)],j%4?.083:.154,j%4?FRAME:COPPER,K.trim,7);
  }
  cap.lathe(p,[[1.12,up+.91],[1.12,up+1.32],[.84,up+1.55],[0,up+1.55]],METAL,K.trim,24);
  cap.lathe(p,[[1.13,up+1.21],[1.13,up+1.29]],COPPER,K.trim,24);
  const cover=world.add(cap,s-11,s+11);world.outdoor(cover);cover.name='採光井蓋 '+i;
  // 透明弧頂的上表面反光濃，下方透過玻璃能直接看到天上的雲。
  const glass=new Kit(world.c);glass.set(s);
  glass.lathe(p,[[r,up+.15],[r*.76,up+.586],[r*.41,up+.942],[.77,up+1.066]],[.318,.551,.523],K.skylight,48);
  const g=world.add(glass,s-11,s+11,world.glass);world.outdoor(g);g.name='採光井天窗 '+i;
}
function vault(b,l,r) {
  // 拆開畫帶有霧氣的採光板和承重的拱形構件。
  b.strip(l,r,[[-13.7,-1.43],[13.7,-1.43]],MOSS);
  b.strip(l,r,[[-8.9,HIGH],[8.9,HIGH]],LIGHT,K.roof);
  for(const j of [-1,1]) {
    b.strip(l,r,[[13.65*j,-1.46],[13.65*j,5.96],[13.19*j,6.18]],FRAME);
    b.strip(l,r,[[13.2*j,6.154],[13.2*j,8.422],[12.5*j,10.12],[10.75*j,11.931],[8.87*j,HIGH]],JAR,K.greenhouse);
    for(const [x,y] of [[13.11,6.26],[13.11,7.92],[12.46,10.05],[10.68,11.838],[8.84,12.38]]) {
      b.pipe(l,r,x*j,y,.091,FRAME,K.trim,6);
    }
    b.pipe(l,r,12.79*j,5.54,.194,COPPER,K.trim);
    b.pipe(l,r,12.336*j,5.3,.085,FRAME,K.trim);
    for (const [x,y] of [[3.74,6.67],[4.54,7.13],[6.329,7.48],[9.52,6.32]]) {
      b.pipe(l,r,x*j,y,.036,FRAME,K.trim,5);
    }
    // 兩條淺渠。水位比鋪面低，承接從花槽溢出的水。
    b.strip(l,r,[[3.35*j,-.36],[4*j,-.36],[4*j,.11],[3.88*j,.145]],DARK);
    b.strip(l,r,[[3.34*j,-.128],[3.93*j,-.128]],[.046,.155,.104],K.pool);
  }
}
function rib(b,s,i,R) {
  const base=i%3===0, thick=i%4===2, w=base?.38:thick?.291:.154;
  const C=base?WHITE:tint(FRAME, .76+R()*.4), q=base?1:.7;
  for (const j of [-1,1]) {
    const path=[[13.3,-1.4],[13.3,5.9],[12.98,6.15],[12.98,8.39],[12.20,10.09],[10.51,11.76],[8.78,12.41]];
    b.cable(path.map(([x,h])=>[s,x*j,h]),w,C,K.trim,9);
    b.cable([[s,j*12.91,3.72],[s,j*11.51,5.37],[s,j*9.31,7.28],[s,j*8.72,8.66],[s,j*8.72,12.51]],w*.65,FRAME,K.trim,8);
    const corners=[[11.51,5.37],[9.31,7.28],[8.72,8.66],[8.72,10.35]];
    for (const [n,[x,y]] of corners.entries()) {
      const t=path[2+n];
      b.bar([s,x*j,y],[s,t[0]*j,t[1]],w*.27,FRAME);
    }
    for(const y of [1.5,3.25,5.35]) {
      b.unit(s,12.77*j,y,.76*q,1.25,.37*q,WHITE);
      b.unit(s,12.23*j,y,.39*q,.224,.197,COPPER,K.trim);
    }
    if(base) {
      // 將水霧管的重量吊回主樑，沒有橫穿單車淨空。
      b.cable([[s,11.7*j,5.77],[s,9.26*j,6.74],[s,6.18*j,7.44],[s,4.37*j,7.12],[s,3.66*j,6.55]],.114,FRAME,K.trim);
      b.bar([s,8.72*j,11.52],[s,6.18*j,7.44],.052,COPPER);
      for(const [x,h] of [[3.74,6.67],[6.32,7.43]]) {
        b.bar([s,x*j,h+.32],[s,x*j,h-.53],.042,COPPER);
        b.lathe(b.set(s).pt(s,x*j,h-.54),[[.039,.156],[.16,.04],[.196,0],[.164,-.045]],METAL,K.trim,8);
      }
    }
  }
  if(!b.c0.lights.some(p=> Math.abs(s-p.s)<8.4)) {
    b.unit(s,0,12.249,w*1.72,17.59,.328,C,K.trim);
    if(base) {
      b.bar([s,-9.26,8.72],[s,9.26,8.72],.166,FRAME);
      for(let j=-5;j<=5;j++) {
        b.bar([s,1.57*j,8.71],[s,1.57*j+1.43,12.33],.062,FRAME);
        if(j%2) b.bar([s,1.57*j,8.71],[s,1.57*j,12.33],.06,METAL);
      }
    }
  }
}
function shield(b,s,dir) {
  const inner=[[-5.76,-1.4],[-5.76,4.99],[-3.74,6.987],[3.74,6.987],[5.76,4.99],[5.76,-1.4]];
  const outer=[[-13.68,-1.44],[-13.68,9.29],[-9.17,12.8],[9.17,12.8],[13.68,9.29],[13.68,-1.44]];
  for (let j=1;j<inner.length;j++) {
    const p=v=>b.pt(s,...v);
    b.face(p(inner[j-1]),p(inner[j]),p(outer[j]),p(outer[j-1]),tint(JAR,.65));
  }
  b.cable(inner.map(([l,h])=>[s,l,h]),.274,FRAME,K.trim,9);
  b.cable(inner.map(([l,h])=>[s+.42*dir,l,h]),.102,COPPER,K.trim,9);
  b.strip(s-.39,s+.39,inner,WHITE);
  b.mark(s+.09*dir,0,8.38,1.32,FRAME);
  for(const j of [-1,1]){
    for(let k=0;k<4;k++) {
      b.unit(s+.055*dir,j*(7.2+1.14*k),5.47,.27,.78,6.12,METAL,K.trim);
      for(let u=0;u<11;u++) b.unit(s+.184*dir,j*(7.2+1.14*k),2.84+u*.52,.32,.86,.18,JAR);
    }
  }
}
// 吸飽水的栽植槽。牆腳的土養第一趟的苗，第三趟要是多帶了一袋，靠走道的花槽也填滿。
function tray(b,l,r,k,j,i,R) {
  const x=[3.96,7.026,10.21][k], z=[6.64,9.79,12.91][k];
  const h=[.61,1.32,2.722][k]+R()*(k===2?1.15:.41);
  const begin=l+.159,end=r-.159;
  const band=(a,d,c,e=0)=>b.strip(begin,end,a.map(([x,y])=>[x*j,y+d]),c,e);
  const face=tint(i%3===1?JAR:WHITE,.68+R()*.3);
  band([[x,-1.429],[x,h-.193],[x+.122,h],[z-.15,h],[z,h-.122],[z,-1.429]],0,face);
  band([[x-.021,-.09],[x-.021,.043]],h-.12,MOSS,K.trim);
  band([[x-.037,-.035],[x-.037,.045]],h-.067,COPPER,K.trim);
  const extra=k===0 && i%4===(j>0?1:2);
  const soil=h+.068+(extra?.207:0);
  if(extra)band([[x+.165,0],[x+.294,.214],[z-.294,.22],[z-.165,0]],h+.051,[.134,.064,.023],K.bed);
  band([[x+.15,0],[x+.24,.168],[z-.25,.186],[z-.128,0]],h-.115,[.111,.056,.026],K.soil);
  for (const t of [begin,end]) {
    b.unit(t,j*(x+z)/2,h/2-.68,.218,z-x,h+1.432,FRAME,K.trim);
    b.unit(t,j*(x+z)/2,h-.031,.236,z-x+.07,.146,face);
  }
  for(const u of [x+.157,z-.14]) b.pipe(begin,end,u*j,h+.07,.084,FRAME,K.trim);
  if(k===0&&i%3===1) {
    const t=lerp(begin,end,.33);
    b.unit(t,j*(x-.041),h*.52,.662,.099,.369,WOOD,K.wood);
    for(const u of [-1,1]) for (const v of [-1,1]) {
      b.bar([t+u*.066,j*(x-.098),h*.52+.072],[t+u*.066+v*.105,j*(x-.098),h*.52-.066],.017,SAND,K.trim,5);
    }
  }
  return { k, dir:j, i, extra, a:begin+.24,z:end-.24, x:x+.25, w:z-x-.5,h:soil };
}
export function* greenhouse(world) {
  const c=world.c, l=c.garden, r=c.south+30, R=rng(17127);
  for(const [i,a] of c.lights.entries()) { chimney(world,a,i); yield; }
  const samples=yield* specimens(); world.plant=plantMat(world.u);
  yield* arbors(world);
  const bays=36;
  for(let k=0;k<bays;k+=3){
    const b=new Kit(c), plan=[], start=lerp(l,r,k/bays),end=lerp(l,r,(k+3)/bays);
    vault(b,start,end);
    if(k===0) shield(b,l,1);
    if(k===bays-3) shield(b,r,-1);
    for(let i=k;i<k+3;i++) {
      const s=lerp(l,r,i/bays), t=lerp(l,r,(i+1)/bays);
      if(i>0) rib(b,s,i,R);
      for (const j of [-1,1]) {
        if(j===1&&i===NURSERY){nursery(world,s,t);yield;continue;}
        const bench=benches.find(v=>v.i===i&&v.dir===j);
        if(bench){yield* workbench(world,s,t,bench);yield;}
        for(let u=bench?1:0;u<3;u++) plan.push(tray(b,s,t,u,j,i,R));
      }
    }
    world.add(b,start,end).name='育苗場 '+k; yield;
    sow(world,samples,plan,start,end); yield;
    plantRain(world,start,end,k); yield;
  }
}
