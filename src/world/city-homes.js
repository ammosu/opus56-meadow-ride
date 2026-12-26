// 井壁住宅。路在下坡，屋內與露台都是平的。相鄰兩戶的地板差約一階到三級。
import { rng, lerp } from '../core/noise.js';
import { Kit, K, WHITE, LIGHT, METAL, DARK, COPPER, GOLD, tint } from './city-kit.js';
import { sluice } from './city-sluice.js';
import { tenant } from './city-tenants.js';
import { pot, linen, table, tea, cane, WEAVE, WOOD } from './city-life.js';

function porch(b, a, z, i, R) {
  const c=b.c0, mid=(a+z)/2, base=c.level(mid).y+.28, wide=z-a;
  const h=(s,y=0)=>base+y-c.level(s).y;
  const panel=(start,end,p,color,e=0)=>b.strip(start,end,s=>p.map(([l,y])=>[l,h(s,y)]),color,e,Math.ceil((end-start)*1.4));
  const box=(s,l,y,w,d,t,col,e=0)=>b.unit(s,l,h(s,y),w,d,t,col,e);
  const sill= .56+R()*.44, top=3.47+R()*.63, roof=top+.87+R()*.83;
  const ceramic=tint(i%4?WHITE:[.47,.46,.399],.8+R()*.34), trim=i%3?METAL:[.105,.178,.166];
  const k=i%5, store=k===2, last=i%6===5, skin=4.86+R()*.18;
  // 退縮的外牆、上下封板和朝井心出挑的遮雨板
  panel(a,z,[[5.64,-.41],[5.64,roof],[5.37,roof+.22],[skin-.04,roof+.22],[skin-.04,roof-.15],[skin+.16,roof-.43],[skin+.16,-.4]],trim,K.trim);
  panel(a+.035,z-.035,[[5.41,roof+.18],[5.31,roof+.31],[3.56,roof+.26],[3.4,roof+.09],[3.4,roof-.1],[3.61,roof-.2],[5.22,roof-.2]],ceramic);
  panel(a+.03,z-.03,[[3.38,roof-.06],[3.38,roof]],COPPER,K.trim);
  panel(a+.11,z-.11,[[3.65,roof-.22],[3.81,roof-.22]],trim,K.trim);
  panel(a,z,[[5.51,-.81],[3.61,-.81],[3.34,-.66],[3.34,-.25],[3.34,-.09],[3.42,0],[5.6,0]],tint(ceramic,.86));
  panel(a+.02,z-.02,[[3.319,-.22],[3.319,-.18]],METAL,K.trim);
  for(const s of [a+.12,z-.12]) {
    b.contact(s,3.59,h(s),.48,.45,.66);
    box(s,4.57,roof*.5,.22,1.9,roof+.24,trim,K.trim);
    box(s,3.58,roof*.5,.24,.22,roof-.56,ceramic);
    box(s,3.555,.35,.27,.29,.7,trim,K.trim);
    box(s,3.528,roof-.54,.33,.32,.21,COPPER,K.trim);
    b.bar([s,3.6,h(s,roof-1.25)],[s,4.73,h(s,roof-.18)],.071,trim);
    b.bar([s,3.65,h(s,-.34)],[s,6.33,h(s,-1.54)],.096,trim);
  }
  // 一扇上懸氣窗，一扇透光格窗。高矮、凹進去的深度、百葉與門的位置不同。
  const door= (i%2?1:-1) * (wide*.5-1.04) + mid;
  const x=a+(i%2?.46:1.91), y=z-(i%2?1.91:.46), m=(x+y)/2;
  const roomLight=[[1,.571,.24],[.59,.73,.69],[1,.74,.396],[.92,.43,.185]][(i+Math.floor(R()*3))%4];
  const lamp=tint(roomLight,last?.104:store?.32:.76+R()*.83);
  const windowKind=(i%4===1 || i%9===4) && !last ? 14 : 13;
  panel(a+.21,z-.21,[[skin+.01,.014],[skin+.01,roof-.18]],tint(ceramic,.53));
  panel(x-.17,y+.17,[[skin-.075,.012],[skin-.075,top+.37]],trim,K.trim);
  panel(x,y,[[skin-.133,sill],[skin-.133,top]],lamp,windowKind+m/2048);
  // 有人會走到的窗前用奇數格，等在中央時臉不會和窗框疊在一起。
  let count=store?3:Math.ceil((y-x)/(i%2?1.47:1.13));
  if(windowKind===14 && count%2===0)count=Math.max(3,count-1);
  for(let j=0;j<=count;j++) {
    const s=lerp(x,y,j/count);
    box(s,skin-.188,(top+sill)/2,j&&j<count?.048:.122,.154,top-sill+.13,trim,K.trim);
  }
  panel(x-.15,y+.15,[[skin-.061,sill-.14],[skin-.43,sill-.14],[skin-.43,sill],[skin-.061,sill]],ceramic);
  for(const t of [top-.58,top+.035]) panel(x-.06,y+.06,[[skin-.26,t-.033],[skin-.26,t+.033],[skin-.08,t+.033]],trim,K.trim);
  if(k===0||k===4) {
    const u=k===4?y-.55:x;
    for(let j=0;j<12;j++) box(u+.28,skin-.34,lerp(sill+.12,top-.13,j/11),.79,.093,.137,WOOD,K.wood);
  }
  if(!store) {
    const t=WEAVE[(i+2)%6];
    b.bar([x-.08,skin-.385,h(x-.08,top-.51)],[y+.08,skin-.385,h(y+.08,top-.51)],.024,COPPER);
    for(const dir of [-1,1]) {
      const w=(y-x)*(last?.5:.092+R()*.17);
      linen(b,dir===1?y-w:x,dir===1?y:x+w,skin-.39,s=>h(s,top-.513),top-.559-sill,t,R,true);
    }
  }
  // 木推門。有的亮著門楣下的燈，有的掩著門簾。
  box(door,skin-.18,1.78,1.68,.31,3.55,trim,K.trim);
  box(door,skin-.375,1.69,1.41,.112,3.34,tint(WOOD,.67+R()*.39),K.wood);
  box(door,skin-.44,2.61,1.13,.047,.914,lamp,13+door/2048);
  for(let u=-1;u<=1;u++) box(door+.248*u,skin-.478,2.61,.035,.028,.915,trim);
  box(door+.35,skin-.524,1.47,.079,.113,.49,COPPER,K.trim);
  box(door,skin-.37,3.65,1.89,.87,.154,ceramic);
  if(k===2 || k===3) linen(b,door-.56,door+.47,skin-.735,s=>h(s,3.594),1.26+R()*.62,WEAVE[(i+4)%6],R);
  if(!last) {
    const p=b.set(door).pt(door,skin-.658,h(door,3.55));
    b.lathe(p,[[.115,0],[.095,-.12],[.188,-.22]],METAL,K.trim,9);
    b.lathe(p,[[.157,-.199],[.1,-.36],[0,-.391]],GOLD,K.lamp,9);
  }
  // 檐下晾著的布、木桌與水杯，在另一圈回望時看得到。
  if(k===3||k===1) {
    const at=s=>h(s,3.94-.29*Math.sin(Math.PI*(s-a)/wide));
    b.cable(Array.from({length:13},(_,j)=>{const s=lerp(a+.12,z-.12,j/12);return [s,3.657,at(s)];}),.016,DARK,K.trim,5);
    for(let j=0;j<2+i%3;j++) {
      const t=a+.55+j*1.14;
      const end=t+.69+.32*R(),len=.65+R()*1.42;
      // 家人走近的窗上方掛小方巾，大件留在兩側。
      const face=windowKind===14 && t<m+.84 && end>m-.94;
      linen(b,t,end,3.645,at,face?Math.min(len,.72+.139*(j%3)):len,WEAVE[(j+i)%6],R);
      for(const u of [t+.09,t+.61]) box(u,3.622,at(u)-h(u)+.032,.048,.064,.124,WOOD,K.wood);
    }
  }
  if(k===2||k===0) {
    table(b,m,3.968,h(m),2.67,.726,1.053,R);
    for(let j=0;j<3;j++) {
      const s=m-.57+j*.24;
      tea(b,s,4.015,h(s,1.054),R);
    }
    pot(b,m+.54,3.91,h(m+.54,1.054),.38+R()*.12,R,i);
    cane(b,door-.46,4.451,h(door-.46),2.058,1,.417);
  }
  if(k!==0) {
    const n=k===4?5:1+i%3;
    for(let j=0;j<n;j++) {
      const s=x+.35+j*.66, size=.54+R()*(j%2?.26:.48);
      pot(b,s,3.957,h(s),size,R,j+k);
    }
  }
  tenant(b,{i,a,z,x,y,skin,door,roof,sill,panel,box,h});
}
function structure(b) {
  const c=b.c0, loop=Math.PI*2*c.r, bay=loop/12;
  for (let i=0;i<35;i++) {
    const s=35.8+i*bay;
    const beam=(s,h,d)=> {
      b.unit(s,0,h,.294,6.95,d,METAL,K.trim);
      b.unit(s,0,h-.124,.192,6.9,.049,COPPER,K.trim);
      for (const k of [-1,1]) {
        b.unit(s,k*3.34,h+.112,.49,.32,.402,WHITE);
        b.unit(s,k*3.34,h-.11,.366,.351,.052,COPPER,K.trim);
      }
    };
    beam(s,-.49,.235);
    for (let j=0;j<3;j++) {
      const t=s+j*bay/3;
      if(t<c.turn-.3) b.unit(t,0,-.404,.123,6.302,.105,WHITE);
    }
    if(i>=12){
      const d=loop*.077;
      // 內側交錯支架留出整面的井景。撐桿都在欄杆外緣。
      if(i%3!==1) {
        const y=d-.64;
        b.unit(s,-3.52,(y-.46)/2,.21,.18,y+.46,METAL,K.trim);
        for(const k of [-1,1]) b.bar([s,-3.51,y-1.66],[s+k*1.7,-3.25,y+.22],.078,METAL);
        for (const h of [.42,y-1.78,y-.22]) b.unit(s,-3.514,h,.297,.285,.18,COPPER,K.trim);
      }
    }
  }
}
// 切口和 skyprops 的 uEntry 取同一座標。內外兩層四周包覆井壁，留厚度做收邊。
function westPort(b) {
  const s=b.c0.turn, arch=(w,h)=>[[-w,-.57],[-w,h-1.47],[-w+1.47,h],[w-1.47,h],[w,h-1.47],[w,-.57],[-w,-.57]];
  const outer=arch(4.73,6.41),inside=arch(4.31,6.03), rim=arch(4.06,5.78);
  b.strip(s+3.58,s+14.4,outer,METAL,K.trim);
  b.strip(s+3.58,s+14.4,inside,[.37,.36,.322]);
  b.strip(s+3.58,s+3.92,rim,METAL,K.trim);
  for (let i=1;i<rim.length;i++) {
    const P=a=>b.pt(s+3.58,...a);
    b.face(P(outer[i-1]),P(outer[i]),P(rim[i]),P(rim[i-1]),WHITE);
  }
  b.strip(s+3.91,s+4.01,rim,GOLD,K.seam);
  b.strip(s+4,s+4.16,rim,COPPER,K.trim);
  for (let j=0;j<3;j++) {
    const t=s+5.5+2.59*j; b.strip(t,t+.21,arch(4.2,5.92),METAL,K.trim);
    for (const k of [-1,1]) b.unit(t,k*3.78,2.644,.13,.14,2.1,GOLD,K.lamp);
  }
}
export function* homes(world) {
  const c=world.c, R=rng(819);
  const b=new Kit(c); sluice(b); structure(b); westPort(b);
  world.add(b,32,c.turn).name='井邊橫樑與導水槽';
  yield;
  let i=0;
  for (const [start,end] of [[37.4,59.08],[67.26,c.turn-3]]) {
    let s=start;
    while(s<end) {
      const q=new Kit(c), l=s;
      for(let n=0;n<2&&s<end;n++) {
        let next=s+6.73+R()*2.964;
        if (end-next<6.4) next=end;
        porch(q,s,next,i++,R); s=next;
      }
      const chunk=world.add(q,l,s); chunk.name='井壁住家 '+i;
      yield;
    }
  }
}
