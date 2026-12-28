import {BufferGeometry,Float32BufferAttribute} from 'three';
import {rng} from '../core/noise.js';

function mesh(p,indices){
  const geo=new BufferGeometry();
  geo.setAttribute('position',new Float32BufferAttribute(p,3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// 樹幹下寬上窄，根頸往外展開。用同一圈的頂點承接上下兩層。
export function cedarTrunk(){
  const p=[],ix=[],sides=12;
  for(const [t,radius,flare] of [[0,.76,.39],[.052,.57,.15],[.15,.49,.04],[1,.20,0]]){
    const start=p.length/3;
    for(let i=0;i<sides;i++){
      const a=i*Math.PI*2/sides+.16*t,r=radius+(i%2?flare:0)+.025*Math.sin(i*7);
      p.push(Math.cos(a)*r,t-.5,Math.sin(a)*r);
      if(!start)continue;
      const j=start+i,k=start+(i+1)%sides;
      ix.push(j-sides,j,k,k,k-sides,j-sides);
    }
  }
  return mesh(p,ix);
}

// 枝端錯落，從下方看得到葉叢之間的天空，低處不會有整片平底。
export function cedarBoughs(){
  const p=[],ix=[],R=rng(1578);
  for(let j=0;j<3;j++){
    const a=j*2.4,ox=.13*Math.cos(a),oz=.13*Math.sin(a),base=p.length/3;
    const y=-.27+.16*j;
    p.push(ox,y+.46,oz,ox,y-.14,oz);
    for(let i=0;i<6;i++){
      const b=a+i*Math.PI/3,r=.19+R()*.18;
      p.push(ox+r*Math.cos(b),y-.18*R(),oz+r*Math.sin(b));
      const k=base+2+i,l=base+2+(i+1)%6;
      ix.push(base,l,k,base+1,k,l);
    }
  }
  return mesh(p,ix);
}

// 林道下坡側的第二層樹林。幹和葉共一個網格，不再細分枝條或投近景陰影。
export function distantCedar(){
  const p=[],ix=[];
  for(let i=0;i<3;i++){
    const a=i*2*Math.PI/3,x=Math.cos(a),z=Math.sin(a);
    p.push(x*.044,0,z*.044,x*.025,.62,z*.025);
    const j=2*i,k=(j+2)%6;
    ix.push(j,j+1,k,k,j+1,k+1);
  }
  for(let j=0;j<3;j++){
    const start=p.length/3,y=.34+j*.157;
    p.push(.13*Math.sin(5*j),y+.33,.14*Math.cos(j*5),0,y-.093,0);
    for(let i=0;i<5;i++){
      const a=1.257*i+j*1.7,r=.52-.086*j+.085*Math.sin(i*9+j);
      p.push(Math.cos(a)*r,y+.126*Math.cos(i*8+j),Math.sin(a)*r);
      const m=start+i+2,n=start+(i+1)%5+2;
      ix.push(start,n,m,start+1,m,n);
    }
  }
  const geo=mesh(p,ix);
  geo.setAttribute('tone',new Float32BufferAttribute(p.filter((_,i)=>i%3===1).map((y,i)=>i<6?0:.46+y*.66),1));
  return geo;
}
