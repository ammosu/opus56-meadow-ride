// 井北的橋樓。兩扇沉重的門縮進牆袋，陶殼扣住底下的石墨骨架。
// 結構件跟橋面一樣用 s,l,h，從草徑後退看也找得到同一個入口。
import { Kit, K, WHITE, LIGHT, METAL, DARK, COPPER, GOLD, tint } from './city-kit.js';
import { rng, smooth } from '../core/noise.js';
const PI = Math.PI;
const teal = [.081,.168,.166], bronze = [.26,.14,.073];
export function buildGate(city) {
  const c=city.c, a=c.gate, b=new Kit(c), R=rng(2498);
  // 深色拱骨與兩排前後錯縫的白色拱石
  const arch = (s,r,w,d,color,e=0) => b.rim(s,0,4.38,r,w,d,-PI/2,PI/2,color,e,36);
  arch(a+.56,4.25,1.72,2.88,DARK,K.trim);
  arch(a+.75,3.34,.17,2.02,COPPER,K.trim);
  arch(a-.86,3.52,.36,.25,bronze,K.trim);
  arch(a-.88,3.37,.102,.23,GOLD,K.lamp);
  arch(a+2.04,3.4,.24,.22,GOLD,K.lamp);
  for (let i=0;i<15;i++) {
    const t=PI*i/15-PI/2, l=t+.007, r=t+PI/15-.007;
    b.rim(a-.14,0,4.38,4.31,.99,1.92,l,r,tint(WHITE,.93+R()*.15),0,4);
    b.rim(a+1.56,0,4.38,4.28,1.17,1.31,l,r,tint(LIGHT,.94+R()*.08),0,4);
    b.rim(a-1.07,0,4.38,4.85,.21,.36,l,r,LIGHT,0,5);
    if(i%3===1) {
      b.rim(a-1.11,0,4.38,4.19,.61,.23,l+.049,r-.049,COPPER,K.trim,3);
      b.rim(a-1.24,0,4.38,4.27,.36,.064,l+.076,r-.076,GOLD,K.seam,2);
    }
  }
  // 拱頂的雙山印只用幾何，從橋背面也有壓製的同一塊銅牌。
  for (const [s,k] of [[a-1.24,-1],[a+2.2,1]]) {
    b.rim(s,0,8.65,.535,1.063,.34,0,PI*2,teal,K.trim,48);
    b.rim(s+.18*k,0,8.65,.984,.136,.17,0,PI*2,COPPER,K.trim,44);
    b.rim(s+.24*k,0,8.65,.858,.026,.045,0,PI*2,LIGHT,0,40);
    b.mark(s+.235*k,0,8.62,.73,GOLD,K.window);
  }
  for (const k of [-1,1]) {
    // 門袋有前後兩層，蓄在裡頭的暖光從縫裡透出來。
    const block = (f,l,h,ds,dl,dh,color,e=0) => b.unit(a+f,l*k,h,ds,dl,dh,color,e);
    block(.63,5.3,-1.88,3.05,4.07,4.1,METAL,K.trim);
    block(1.69,5.3,2.27,.78,4,4.62,DARK,K.trim);
    block(.54,7.07,2.03,2.5,.42,4.53,teal,K.trim);
    block(.57,5.22,4.25,2.75,3.95,.45,WHITE);
    block(.57,5.22,4.58,2.48,3.61,.2,DARK,K.trim);
    block(.57,5.24,4.84,2.25,3.3,.34,LIGHT);
    block(-.57,5.28,1.76,1.05,3.88,4.95,METAL,K.trim);
    block(.46,3.44,2.23,2.18,.21,4.43,COPPER,K.trim);
    block(-.84,3.34,2.26,.15,.127,4.44,GOLD,K.lamp);
    block(2.06,3.4,2.25,.23,.22,4.39,GOLD,K.lamp);
    for (let i=0;i<4;i++) {
      const h=.56+1.06*i;
      block(-1.06,4.21,h,.39,1.094,1.014,tint(WHITE,.89+.16*R()));
      block(-1.27,4.81,h,.18,.31,1.05,bronze,K.trim);
      block(2.13,4.32,h,.31,1.2,1.032,WHITE);
      block(-1.19,6.77,h,.34,.65,1.013,tint(WHITE,.89+.15*R()));
    }
    // 直立百葉和花窗。外牆的凹進去，走道內保留平整的橋墩。
    block(-1.105,5.68,2.54,.12,1.32,2.73,DARK,K.trim);
    block(-1.19,5.68,2.54,.042,1.11,2.57,[.96,.45,.14],K.lamp);
    for (let i=0;i<6;i++) block(-1.29,5.09+i*.237,2.52,.26,.09,2.71,teal,K.trim);
    for (const h of [1.26,2.25,3.12,3.84]) block(-1.31,5.68,h,.3,1.34,.077,COPPER,K.trim);
    block(-1.22,5.71,.56,.25,1.36,1.08,WHITE);
    block(-1.26,5.26,-.54,.51,3.37,1.24,WHITE);
    for(let i=0;i<5;i++) block(-1.1,4.57,-1.06-i*.495,.32,2.31,.425,tint(METAL,.8+R()*.36),K.trim);
    // 左右兩道推門。嵌著銅圈的門縫就是從草徑上看見的第一線光。
    const d=new Kit(c), q=(f,l,h,ds,dl,dh,color,e=0)=>d.unit(a+.53+f,l*k,h,ds,dl,dh,color,e);
    q(0,1.662,2.32,.39,3.315,4.67,DARK,K.trim);
    const t0=k===1?0:-PI/2,t1=k===1?PI/2:0;
    d.rim(a+.53,0,4.38,1.72,3.38,.39,t0,t1,teal,11,18);
    for (let i=0;i<4;i++) {
      const l=i*.79+.48;
      q(-.221,l,2.32,.16,.737,4.43,tint(teal,.76+R()*.37),K.trim);
      q(-.264,l,.62,.213,.74,.83,WHITE);
      q(-.322,l,3.9,.04,.59,.075,COPPER,K.trim);
    }
    q(-.23,.085,2.28,.20,.11,4.58,GOLD,K.lamp);
    q(-.226,.064,6.036,.20,.088,3.20,GOLD,K.lamp);
    for(const r of [1.25,1.4,1.65]) d.rim(a+.17,0,3.21,r,r===1.4?.151:.042,.10,k===1?.051:-PI+.051,k===1?PI-.051:-.051,r===1.65?GOLD:COPPER,r===1.65?K.seam:K.trim,28);
    city.doors.push([k,city.add(d,0,15)]);
  }
  // 兩側橋腳確實落在井欄。右邊草徑是繞過井口的舊路，留缺口讓自由騎通過。
  for(const side of [-1,1]) {
    for(let i=0;i<3;i++) {
      const s=4+i*3.25;
      b.unit(s,side*2.79,-2.51,1.07,.85,4.8,METAL,K.trim);
      b.bar([s,side*2.74,-2.72],[s+3.12,side*2.74,-.37],.23,WHITE,0,9);
      b.unit(s,side*2.78,-.46,1.46,1.03,.46,WHITE);
    }
  }
  city.add(b,0,20).name='北門';
}
// 草先退到兩旁，零星的小草從補過的石縫裡長出來。叉路邊沿用山坡草葉的窄尖與深色根。
export function bridgeGrass(c) {
  const b = new Kit(c), R=rng(5773);
  for (let i=0;i<6500;i++) {
    const s=R()*9.9, k=R()-.5, l=Math.sign(k)*(.46+Math.abs(k)*5.4);
    if(Math.abs(l)<s*.252+.56 || s>4 && R()<.68) continue;
    const h=(.045+.16*R())*(1-smooth(2,10,s)*.82), w=.003+.008*R();
    const p=b.pt(s,l,.002), q=b.pt(s+.051,l+.05*(R()-.5),h), n=q.clone().sub(p).cross(b.pt(s,l+w,0).sub(p)).normalize();
    const C = [.12+.087*R(),.146+.086*R(),.027+.018*R()];
    const u=b.v(b.pt(s,l-w,0), n, tint(C,.48), K.leaf);
    b.v(b.pt(s,l+w,0),n,tint(C,.48),K.leaf); b.v(q,n,tint(C,1.32),K.leaf); b.ix.push(u,u+1,u+2);
  }
  return b;
}
