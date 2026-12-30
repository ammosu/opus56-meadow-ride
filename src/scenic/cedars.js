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

const sides=12,rings=[[-.075,.79,.42],[.025,.59,.21],[.15,.49,.04],[1,.20,0]];
const rib=(ring,i)=>ring[1]+(i%2?ring[2]:0)+.025*Math.sin(i*7);
// 幹面在高度 t、方位 angle 的半徑，以樹幹寬度為單位，供附生植物貼合樹皮。
export function trunkRadius(t,angle){
  let k=1;
  while(k<rings.length-1&&rings[k][0]<t)k++;
  const low=rings[k-1],high=rings[k],mix=Math.min(1,Math.max(0,(t-low[0])/(high[0]-low[0])));
  const at=ring=>{
    const x=(((angle-.16*ring[0])/(Math.PI*2)%1+1)%1)*sides,i=Math.floor(x)%sides,f=x-Math.floor(x);
    // 相鄰兩頂點之間是平面，沿弦線求交點，不能直接內插半徑。
    const a=rib(ring,i),b=rib(ring,(i+1)%sides),step=Math.PI*2/sides;
    return a*b*Math.sin(step)/(a*Math.sin(f*step)+b*Math.sin((1-f)*step));
  };
  return at(low)*(1-mix)+at(high)*mix;
}
// 樹幹下寬上窄，根頸往外展開。用同一圈的頂點承接上下兩層。
export function cedarTrunk(){
  const p=[],ix=[];
  // 讓開口的底圈伸進斜坡，地表附近仍留有向外展開的根頸。
  for(const ring of rings){
    const t=ring[0],start=p.length/3;
    for(let i=0;i<sides;i++){
      const a=i*Math.PI*2/sides+.16*t,r=rib(ring,i);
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
      const size=width*(.31+.16*R()),rise=width*(.58+R()*.46);
      const steps=near?7:3;
      // 橫切面 [橫向, 高度]。近處是六點圓背，兩肩一高一低；過直的側面會像一塊立起的木板。
      const tilt=j%2?1:-1;
      const profile=near?[[-1,0],[-.8,.44-.08*tilt],[-.4,.86-.07*tilt],[.12,1],[.6,.68+.09*tilt],[1,0]]:
        [[-1,0],[-.53,.83],[.53,1],[1,0]];
      // 朝路徑伸展時整根縮短，逐點壓到路肩會讓末段折回、翻面。
      const slope=route.bend(-base.x+.5)-route.bend(-base.x-.5);
      const toward=Math.sign(u)*(dz-slope*dx);
      const room=Math.abs(u)-route.width-.22-Math.abs(dx+slope*dz)*Math.max(size,Math.abs(bend)+size*.43);
      const scale=toward>0?Math.min(1,(room/toward-.23*width)/reach):1;
      for(let i=0;i<=steps;i++){
        const t=i/steps,along=.23*width+t*reach*scale;
        const across=bend*t*Math.sin(t*4.7)*scale;
        const x=base.x+along*dx-across*dz,z=base.z+along*dz+across*dx;
        const w=size*(1-.88*t),h=i===steps?-.12:rise*(1-t)**2.3+.054;
        for(let k=0;k<profile.length;k++){
          const [v0,rise0]=profile[k],v=v0*w;
          const px=x-v*dz,pz=z+v*dx;
          const buried=k===0||k===profile.length-1;
          const y=floorY(route,px,pz)+(buried?(near?-.17:-.22):h*rise0);
          const n=p.length/3,cols=profile.length;
          p.push(px,y,pz);
          const light=buried?.42:(1-.22*t)*(.62+.38*rise0);
          tint.push(.131*light,.072*light,.038*light);
          if(i&&k)ix.push(n-cols-1,n-cols,n-1,n-1,n-cols,n);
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
  // cord.x 由軸心的 0 走到枝梢的 1，著色器據此把錐面的外緣磨成一束束針葉。
  const p=[],ix=[],cords=[],R=rng(1578);
  for(let j=0;j<3;j++){
    const a=j*2.4,base=p.length/3,y=-.23+.177*j;
    const ox=(2-j)*.036*Math.cos(a),oz=(2-j)*.036*Math.sin(a);
    p.push(ox,y+(j===2?.46:.34),oz,ox,y-.092,oz);
    cords.push(0,0,0,0);
    for(let i=0;i<6;i++){
      cords.push(1,0);
      const b=a+i*Math.PI/3,r=(.29+R()*.21)*(1-j*.13);
      p.push(ox+r*Math.cos(b),y-.17*R()+.073*Math.sin(i*3+j),oz+r*Math.sin(b));
      const k=base+2+i,l=base+2+(i+1)%6;
      ix.push(base,l,k,base+1,k,l);
    }
  }
  const geo=mesh(p,ix);
  geo.setAttribute('cord',new Float32BufferAttribute(cords,2));
  return geo;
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

// 低處的枯枝與活枝。從幹心長出，穿出樹皮的地方有膨大的枝領，中段微彎，往梢漸細。
export function cedarLimb(){
  const p=[],ix=[],n=5;
  const rings=[[.08,.84,0,0],[.2,.54,.06,.03],[.46,.42,.42,.14],[.74,.33,.3,-.12],[1,.2,0,0]];
  rings.forEach(([t,r,x,z],j)=>{
    for(let i=0;i<n;i++){
      const a=i*Math.PI*2/n+j*.3,k=r*(1+.1*Math.sin(i*5+j*3));
      p.push(x+Math.cos(a)*k,t-.5,z+Math.sin(a)*k);
      if(!j)continue;
      const q=j*n+i,s=j*n+(i+1)%n;
      ix.push(q-n,q,s,s,s-n,q-n);
    }
  });
  return mesh(p,ix);
}

// 針葉從木質枝條的末段分叉。局部 X 軸指向枝梢，主枝拱起，兩側小枝下垂。
export function cedarSpray(){
  // 柳杉的小枝成束下垂，不是攤平的一片葉。主軸兩側各排一列細長枝束，
  // 靠幹處較長，往枝梢漸短並朝前收攏。
  // cord 記錄沿枝束的位置與橫向偏移，著色器據此把邊緣裁成一根根斜出的針葉。
  const p=[],ix=[],cords=[],R=rng(4406);
  const axis=t=>[-.52+1.14*t,-.37+.82*t-.42*t*t,.05*Math.sin(t*5)];
  function cord(x,y,z,dx,dy,dz,w,sag){
    const n=p.length/3,k=w/Math.hypot(dx,dz);
    // 根部收在主軸上，中段最寬，末端隨重量往下垂。
    p.push(x,y,z,
      x+dx*.46-dz*k,y+dy*.46+.01,z+dz*.46+dx*k,
      x+dx*.52+dz*k,y+dy*.52-.045,z+dz*.52-dx*k,
      x+dx,y+dy-sag,z+dz);
    cords.push(0,0,.5,1,.5,-1,1,0);
    ix.push(n,n+1,n+2,n+2,n+1,n+3);
  }
  for(let i=0;i<9;i++){
    const t=.06+i*.103,[x,y,z]=axis(t),l=.55*(1-t*.62);
    for(const side of [-1,1]){
      const forward=.42+.5*t+.16*R(),out=side*Math.sqrt(1-Math.min(.95,forward)**2);
      cord(x,y,z,l*forward,.02+.07*R(),l*out*(.9+.25*R()),.058+.022*R(),.12+.2*R());
    }
  }
  const [x,y,z]=axis(.9);
  cord(x,y,z,.24,-.02,.02,.06,.1);
  const geo=mesh(p,ix);
  geo.setAttribute('cord',new Float32BufferAttribute(cords,2));
  return geo;
}

// 杉枝投影只取外輪廓：主軸一片、兩側各兩束，葉隙交給 CROWN 的透光遮罩。
export function cedarSprayShade(){
  const p=[],ix=[];
  for(const [x,z,dx,dz,w] of [[-.52,0,1.18,.03,.1],[-.42,0,.42,-.44,.12],[-.4,0,.44,.43,.12],[-.02,0,.4,-.27,.09],[0,0,.4,.26,.09]]){
    const n=p.length/3,k=w/Math.hypot(dx,dz),y=-.2+.3*(x+.52);
    p.push(x,y,z,x+dx*.5-dz*k,y+.12,z+dz*.5+dx*k,x+dx*.5+dz*k,y+.08,z+dz*.5-dx*k,x+dx,y-.06,z+dz);
    ix.push(n,n+1,n+2,n+2,n+1,n+3);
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
