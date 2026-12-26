// 拆過的木箱。短邊的雙山烙印朝著來路，長邊朝車道，所以在轉彎處也認得出來。
import { K, DARK, METAL, COPPER, tint } from './city-kit.js';
import { ink } from './city-ink.js';
const planks=[[.284,.143,.061],[.371,.206,.097],[.273,.151,.07],[.417,.235,.117]];
export function returned(b,s,l,h,r,R,label='',type=0) {
  const j=Math.sign(l)||1, w=.79*r,d=.641*r,H=r*(type===1?.45:.556),n=type===2?4:3;
  const oak=planks[Math.floor(4*R())],beam=tint(oak,.714);
  const base=b.c0.level(s).y;
  const box=(x,z,y,a,c,f,C=oak,k=K.wood)=>b.unit(s+x,l+z,h+y+(base-b.c0.level(s+x).y),a,c,f,C,k);
  b.contact(s,l,h,w*.967,d,.84,false);
  box(0,0,.034,w,d,.067,beam);
  for(const i of [-1,1]){
    for(let m=0;m<n;m++) {
      const a=(m+.5)*H/n,C=tint(oak,.79+.28*R());
      box(i*(w/2-.021),0,a,.042,d-.073,H/n-.009,C);
      box(0,i*(d/2-.02),a,w,.041,H/n-.009,tint(C,.94));
    }
    for (const q of [-1,1]) {
      box(i*(w/2-.074),q*(d/2-.067),H/2,.072,.064,H,beam);
      if(type!==2){
        box(i*(w/2-.064),q*(d/2+.004),H*.5,.077,.013,H*.968,tint(beam,.67));
        for(const y of [.127,.862]) box(i*(w/2-.064),q*(d/2+.014),H*y,.031,.009,.031,METAL,K.trim);
      }
    }
    box(.024*r,i*(d/2+.006),H*.858,w*.264,.021,.052,DARK,K.trim);
    box(.024*r,i*(d/2+.019),H*.846,w*.266,.011,.022,COPPER,K.trim);
  }
  b.mark(s-w*.5-.01,l,h+H*.482+base-b.c0.level(s-w*.5-.01).y,.184*r,DARK,K.wood);
  if(label)ink(b,s,l-j*(d/2+.018),h+H*.441,w*.693,.169*r,label);
  else for (const i of [-1,1]) for(const q of [-1,1]){
    const x=s+i*.081*r;
    b.bar([x,l-j*(d/2+.011),h+H*.547],[x+q*.108*r,l-j*(d/2+.011),h+H*.339],.013*r,DARK);
  }
  return H;
}
