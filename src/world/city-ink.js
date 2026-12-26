// 印在實物上的字，全城共用一張油墨版。每列四格，UV 留空白避免縮圖串到隔壁。
import * as THREE from 'three';
import { V } from './build.js';
import { K, Y } from './city-kit.js';
import { inscription } from './glyphs.js';
const phrases=[
  'shop','groundSeed','groundSoil','nursery',
  'fragile','empty','south','receive',
  'returns','place','board','surface',
  'delivered','bags','growing','more',
  'groundBell','right','press','southExit',
  'toSurface','freight','stop','home',
  'seed','soil','bell','shade'
];
const rows=Math.ceil(phrases.length/4);
export function inkSheet(){
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas'); c.width=2048;c.height=128*rows;
  const ctx=c.getContext('2d');
  ctx.fillStyle='white';
  phrases.forEach((key,i)=>inscription(ctx,key,512*(i%4+.5),128*(Math.floor(i/4)+.5),460,96));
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
