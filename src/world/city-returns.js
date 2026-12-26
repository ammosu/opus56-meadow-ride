// 觀景台的退箱區。舊麻袋捲好了才綁車，另一扇窗前還有人在收拾包材。
import { K, DARK, METAL, COPPER, LIGHT, WHITE, tint } from './city-kit.js';
import { returned } from './city-freight.js';
import { WEAVE, WOOD, pot, cane } from './city-life.js';
import { ink } from './city-ink.js';

const green=[.047,.171,.169],canvas=[.626,.458,.233],leather=[.171,.072,.024];
// 車輪與輪叉。軸心、墊片和銅帽朝車道。
function wheel(b,s,l) {
  const z=.142;
  b.contact(s,l,0,.225,.195,.93);
  const disc=(r,d,C)=>{
    b.bar([s,l-d,z],[s,l+d,z],r,C,K.trim,16);
    const a=b.pt(s,l-d,z),p=t=>b.pt(s+Math.sin(t)*r,l-d,z+Math.cos(t)*r);
    for(let i=0;i<16;i++)b.face(a,p(i*Math.PI/8),p((i+1)*Math.PI/8),a,C,K.trim);
  };
  disc(.142,.046,DARK);disc(.099,.051,COPPER);disc(.081,.054,METAL);
  b.unit(s,l,.29,.157,.167,.041,METAL,K.trim);
  for(const j of [-1,1])b.unit(s,l+j*.066,.217,.059,.02,.189,green,K.trim);
  disc(.032,.085,LIGHT);
}
// 放著不要的草繩、油布。末端能看到一圈圈捲起來的布邊。
function roll(b,s,l,h,r,w,C) {
  const y=h+r,step=Math.PI/8;
  b.bar([s-w/2,l,y],[s+w/2,l,y],r,C,K.cloth,16);
  for(const j of [-1,1]) {
    b.bar([s+j*.241*w,l,y],[s+j*.241*w+.039,l,y],r+.004,leather,K.cloth,16);
    const x=s+j*w*.5,o=b.pt(x,l,y),q=(t,R)=>b.pt(x,l+Math.cos(t)*R,y+Math.sin(t)*R);
    for(let i=0;i<16;i++) b.face(o,q(step*i,r),q(step*(i+1),r),o,canvas,K.cloth);
    for(const R of [.34,.645,.92])b.rim(x+.004*j,l,y,r*R,.01,.012,0,Math.PI*2,tint(C,.37),K.cloth,13);
  }
}
function trolley(b,m,R) {
  const l=4.577;
  b.contact(m,l,0,2.41,1.126,.78);
  for (const j of [-1,1]){
    for(const k of [-1,1])wheel(b,m+j*1.04,l+k*.408);
    b.unit(m,l+j*.51,.341,2.886,.061,.107,green,K.trim);
    b.unit(m,l+j*.544,.338,2.85,.015,.025,COPPER,K.trim);
    b.unit(m+j*1.411,l,.335,.11,1.06,.112,green,K.trim);
  }
  for(let n=0;n<6;n++)b.unit(m,l+(n-2.5)*.166,.344,2.77,.161,.091,tint(WOOD,.73+.41*R()),K.wood);
  const x=m+1.387;
  for(const k of [-1,1]){
    b.bar([x,l+k*.464,.33],[x+.278,l+k*.464,1.432],.041,green);
    b.bar([x-.348,l+k*.464,.326],[x+.129,l+k*.464,.814],.024,METAL);
    b.bar([x+.278,l+k*.464,1.432],[x+.327,l+k*.398,1.496],.041,COPPER);
  }
  b.bar([x+.327,l-.412,1.496],[x+.327,l+.412,1.496],.049,leather);
  // 先疊箱、墊布，再把布帶扣到車緣。上端的扣帶沿箱子的實際高度收緊。
  for(let i=0;i<3;i++){
    const s=m+(i-1)*.871, size=1.015+.041*R(), C=WEAVE[[1,0,5][i]];
    let h=.39;
    for(let n=0;n<[2,3,1][i];n++)h+=returned(b,s,l,h,size,R,'',i);
    b.unit(s,l,h+.027,.85,.684,.057,tint(canvas,.74+R()*.26),K.cloth);
    h+=.054;
    if(i===2) {
      roll(b,s,l-.157,h,.153,.793,canvas);
      roll(b,s,l+.146,h,.149,.744,WEAVE[1]);
      h+=.306;
    }
    b.unit(s,l,h+.009,.071,.68,.016,C,K.cloth);
    for(const j of [-1,1]) {
      const y=Math.min(.853,h-.19);
      b.strip(s-.036,s+.036,[[l+j*.338,h+.015],[l+j*.362,h-.053],[l+j*.556,.349]],C,K.cloth);
      const u=l+j*(.361+.197*(h-.054-y)/(h-.402));
      b.unit(s,u,y,.104,.039,.131,COPPER,K.trim);
      b.unit(s,u+j*.021,y,.074,.011,.084,leather,K.trim);
      b.unit(s,u+j*.03,y,.073,.018,.019,COPPER,K.trim);
    }
  }
  b.unit(m+.538,l-.553,.343,1.159,.041,.239,LIGHT);
  ink(b,m+.538,l-.578,.343,.984,.175,'returns');
}
// 分箱架。下層的舊箱與墊布分開收，旁邊拉繩夾著清單。
function rack(b,m,R) {
  const l=5.103,s=m+.454;
  b.contact(s,l,0,2.78,1.014,.71);
  for(const j of [-1,1])for(const k of [-1,1]) {
    const x=s+j*1.513,z=l+k*.514;
    b.unit(x,z,1.125,.072,.076,2.25,green,K.trim);
    b.unit(x,z,.093,.134,.128,.186,METAL,K.trim);
    b.unit(x,z,1.968,.085,.085,.037,COPPER,K.trim);
  }
  for(let i=0;i<3;i++){
    const y=.146+i*.83;
    b.unit(s,l,y,3.113,1.084,.079,WOOD,K.wood);
    b.unit(s,l-.531,y-.034,3.17,.043,.078,green,K.trim);
    for(let k=-1;k<=1;k++){
      const x=s+k*.918, z=l+.21*R()-.141;
      if(i<2&&(i!==1||k!==0))returned(b,x,z,y+.039, .925+R()*.147,R,k===0?'returns':'',(k+2*i+1)%3);
      else if(i===1){
        for(let j=0;j<6;j++)b.unit(x+.047*R(),z,y+.066+j*.054,.682+.072*R(),.706,.054,WEAVE[(j+4)%6],K.cloth);
      }else if(k){
        for(let j=0;j<2;j++)roll(b,x,l+(j-.5)*.395,y+.039,.149+R()*.04,.613+.132*R(),WEAVE[(j+2-k)%6]);
      }else pot(b,x,l+.123,y+.039,.835,R,1);
    }
  }
  const x=m-1.89,z=4.44;
  const top=returned(b,x,z,0,1.127,R,'',2);
  b.unit(x,z,top+.026,.91,.748,.051,WOOD,K.wood);
  for(const k of [-1,1]) roll(b,x,z+k*.163,top+.052,.154,.694,WEAVE[k+3]);
}
function clips(b,m,left,right,h,R) {
  const l=5.188;
  for(const t of [left,right]){
    b.unit(t,l+.192,h,.079,.563,.079,COPPER,K.trim);
    b.unit(t,l,h,.046,.059,.16,METAL,K.trim);
  }
  b.cable([[left,l,h],[m,l,h-.104],[right,l,h]],.012,leather);
  for(let i=0;i<6;i++){
    const x=left+.772+i*.363+R()*.082;
    const y=h-.104*(x-left)/(m-left);
    const H=.347+.12*R();
    b.unit(x,l,y-H/2,.278,.016,H,i===3?canvas:tint(WHITE,.77+.28*R()),K.cloth);
    b.unit(x,l-.014,y,.031,.068,.139,tint(WOOD,.78+.28*R()),K.wood);
    // 舊橫條的兩次取樣只決定紙上縮排與行寬。內容固定，不隨亂數選字。
    for(let k=0;k<5;k++) ink(b,x+.016*R(),l-.012,y-.112-.038*k,.111+R()*.103,.036,
      ['shop','empty','freight','returns','surface'][k]);
    b.unit(x-.071,l-.012,y-H+.049,.043,.013,.039,[.4,.059,.018],K.wood);
  }
}
// 柱旁的拐杖有固定環，落地的一頭往外斜。
function hook(b,x,h,t) {
  cane(b,x,5.93,0,h,1,t);
  const s=x+.21*.587,l=5.93-(1-.587)*t,y=h*.587;
  b.bar([s,6.189,y],[s,l+.055,y],.024,METAL);
  b.lathe(b.set(s).pt(s,l,y),[[.053,-.027],[.084,-.027],[.084,.027],[.053,.027]],COPPER,K.trim,12);
}
export function returns(b,m,a,e,i,R) {
  if(i===2){
    rack(b,m,R);
    clips(b,m,a,e,3.137,R);
    hook(b,m+2.32,2.306,.643);
    const t=e-1.373;
    b.contact(t,4.244,0,.453,.414,.773);
    for(let i=0;i<3;i++)roll(b,t,4.244+(i===2?0:i?.144:-.144),i===2?.241:0,.14,.612+.11*R(),WEAVE[i+3]);
  }else{
    trolley(b,m-.16,R);
    pot(b,a+.838,5.081,0,1.13,R,2);
    hook(b,e-1.19,2.266,.75);
    pot(b,e-.62,4.552,0,.782,R);
  }
}

