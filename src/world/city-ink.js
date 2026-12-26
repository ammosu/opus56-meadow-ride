// 印在實物上的字，全城共用一張油墨版。每列四格，UV 留空白避免縮圖串到隔壁。
import * as THREE from 'three';
import { V } from './build.js';
import { K, Y } from './city-kit.js';
const phrases=['順風行','地上國　種子','地上國　泥土','育苗室','燈罩　輕放','空箱','南口','收貨處','退回地上國','請放這裡','騎上升降台','往島面','順風行　送到','種子　三袋','育苗中','還要加土','地上國　車鈴','收貨處　右轉','按一下','南側出口','上島面','送貨用','車子停中間','回家'];
const rows=phrases.length/4;
export function inkSheet(){
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas'); c.width=2048;c.height=128*rows;
  const ctx=c.getContext('2d');
  ctx.font='700 80px "Noto Serif TC","Songti TC","PMingLiU",serif';
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='white';
  phrases.forEach((s,i)=>ctx.fillText(s,512*(i%4+.5),128*(Math.floor(i/4)+.52),466));
  const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t;
}
// 正面朝來路，側面朝著車道。直接在板面印，不加任何面向鏡頭的轉動。
export function ink(b,s,l,h,w,y,text,front=false,light=false){
  const id=phrases.indexOf(text);
  if(id<0)throw Error(text);
  const a=b.set(s).f, j=Math.sign(l)||1, q=b.pt(s,l,h);
  const X=front?V(-a.dz,0,a.dx):V(-j*a.dx,0,-j*a.dz);
  const N=front?V(-a.dx,0,-a.dz):V(j*a.dz,0,-j*a.dx);
  if(front===-1){X.negate();N.negate();}
  const m=b.p.length/3;
  for(const [x,z] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
    const p=q.clone().addScaledVector(X,x*w*.5).add(Y(z*y*.5));
    b.v(p,N,[(id%4+.5+.493*x)/4,1-(Math.floor(id/4)+.5-.493*z)/rows,+light],K.ink);
  }
  b.ix.push(m,m+1,m+2,m,m+2,m+3);
}
