import {BufferGeometry,Float32BufferAttribute} from 'three';
import {rng} from '../core/noise.js';
import {floorY} from './ground.js';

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
  // 讓開口的底圈伸進斜坡，地表附近仍留有向外展開的根頸。
  for(const [t,radius,flare] of [[-.075,.79,.42],[.025,.59,.21],[.15,.49,.04],[1,.20,0]]){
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

// 樹根的兩側和尾端都收進實際三角地面。共用一個區段網格，讓側根可以
// 順著等高線偏轉，向下坡延伸，避免五根直圓柱撐起樹幹的輪廓。
export function rootFlare(route,trees,seed){
  const p=[],ix=[],tint=[],R=rng(seed);
  for(const {base,width} of trees){
    const u=-base.z-route.bend(-base.x),near=Math.abs(u)<8;
    const direction=R()*6.28,branches=near?5:3;
    for(let j=0;j<branches;j++){
      const a=direction+j*2*Math.PI/branches+(R()-.5)*.6;
      const dx=Math.cos(a),dz=Math.sin(a);
      const reach=width*(1.6+R()*1.75),bend=(R()-.5)*.58;
      const size=width*(.31+.16*R()),rise=width*(.94+R()*.75);
      const steps=near?5:3;
      // 朝路徑伸展時整根縮短，逐點壓到路肩會讓末段折回、翻面。
      const slope=route.bend(-base.x+.5)-route.bend(-base.x-.5);
      const toward=Math.sign(u)*(dz-slope*dx);
      const room=Math.abs(u)-route.width-.22-Math.abs(dx+slope*dz)*Math.max(size,Math.abs(bend)+size*.43);
      const scale=toward>0?Math.min(1,(room/toward-.23*width)/reach):1;
      for(let i=0;i<=steps;i++){
        const t=i/steps,along=.23*width+t*reach*scale;
        const across=bend*t*Math.sin(t*4.7)*scale;
        const x=base.x+along*dx-across*dz,z=base.z+along*dz+across*dx;
        const w=size*(1-.88*t),h=i===steps?-.12:rise*(1-t)**3+.054;
        for(let k=0;k<4;k++){
          const v=(k-1.5)*w/1.5;
          const px=x-v*dz,pz=z+v*dx;
          const buried=k===0||k===3;
          const y=floorY(route,px,pz)+(buried?(near?-.17:-.22):h*(k===1?.83:1));
          const n=p.length/3;
          p.push(px,y,pz);
          const light=buried?.42:1-.22*t;
          tint.push(.131*light,.072*light,.038*light);
          if(i&&k)ix.push(n-5,n-4,n-1,n-1,n-4,n);
        }
      }
    }
  }
  const geo=mesh(p,ix);
  geo.setAttribute('tint',new Float32BufferAttribute(tint,3));
  geo.userData.roots=true;
  return geo;
}

// 枝端錯落，從下方看得到葉叢之間的天空，低處不會有整片平底。
export function cedarBoughs(){
  const p=[],ix=[],R=rng(1578);
  for(let j=0;j<3;j++){
    const a=j*2.4,base=p.length/3,y=-.23+.177*j;
    const ox=(2-j)*.036*Math.cos(a),oz=(2-j)*.036*Math.sin(a);
    p.push(ox,y+(j===2?.46:.34),oz,ox,y-.092,oz);
    for(let i=0;i<6;i++){
      const b=a+i*Math.PI/3,r=(.29+R()*.21)*(1-j*.13);
      p.push(ox+r*Math.cos(b),y-.17*R()+.073*Math.sin(i*3+j),oz+r*Math.sin(b));
      const k=base+2+i,l=base+2+(i+1)%6;
      ix.push(base,l,k,base+1,k,l);
    }
  }
  return mesh(p,ix);
}

// 由上方投影時只取外層。兩層錯開的枝梢將投影邊緣切碎，林隙仍可透光。
export function cedarShade(){
  const p=[],ix=[];
  for(let j=0;j<2;j++){
    const n=p.length/3,y=j*.28-.225;
    p.push(0,y+.51,0);
    for(let i=0;i<5;i++){
      const a=i*Math.PI*.4+j*1.87,r=.43+.093*Math.sin(i*4-j);
      p.push(Math.cos(a)*r,y+.092*Math.cos(i*5+j),Math.sin(a)*r);
      ix.push(n,n+1+(i+1)%5,n+1+i);
    }
  }
  return mesh(p,ix);
}

// 針葉從木質枝條的末段分叉。局部 X 軸指向枝梢，主枝拱起，兩側小枝下垂。
export function cedarSpray(){
  const p=[],ix=[];
  function fan(x,y,z,dx,dy,dz,w){
    const n=p.length/3,scale=w/Math.hypot(dx,dz);
    const v=(t,side,h)=>p.push(x+dx*t-dz*side*scale,y+dy*t+h,z+dz*t+dx*side*scale);
    v(0,0,0);
    v(.44,-1,-.09);v(.52,0,.16);v(.37,1,-.14);
    v(1,0,0);
    ix.push(n,n+2,n+1,n,n+3,n+2,n+2,n+4,n+1,n+2,n+3,n+4);
  }
  fan(-.51,-.37,0,1.12,.56,0,.19);
  fan(-.39,-.18,0,.42,-.11,-.52,.18);
  fan(-.31,-.13,0,.53,.04,.45,.19);
  fan(-.07,.03,0,.46,-.14,-.34,.132);
  fan(.02,.08,0,.51,-.02,.31,.127);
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
