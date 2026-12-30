import * as T from 'three';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {rng,gnoise,smooth} from '../core/noise.js';
import {floorY} from './ground.js';
import {clearing} from './deer.js';
import {sightEdge} from './forest-sight.js';
import {trunkRadius} from './cedars.js';
import {worldMat} from '../render/glsl.js';
import {debris,plant,plantShadow,stumpBark,cushionMoss} from './forest-materials.js';

const V=(x,y,z)=>new T.Vector3(x,y,z),up=V(0,1,0);
const paint=hex=>new T.Color(hex);

// 以頂點、索引和明暗組成一份網格。葉片雙面，明暗存在 tone。
class Mold{
  // leaf 記錄哪些頂點屬於羽片：[沿羽片, 跨羽片]，著色器據此裁出小羽片。
  constructor(){this.p=[];this.ix=[];this.tone=[];this.leaf=new Map()}
  point(x,y,z,tone=1){this.p.push(x,y,z);this.tone.push(tone);return this.tone.length-1}
  face(...i){this.ix.push(...i)}
  // 沿折線的窄片，中段最寬、兩端收尖。
  blade(points,width,normal,tone=1,pinna=false){
    let last;
    points.forEach((c,i)=>{
      const t=i/(points.length-1),w=width*(t<.25?.35+2.6*t:1.33*(1-t));
      const a=this.point(c.x-normal.x*w,c.y-normal.y*w,c.z-normal.z*w,tone*(.7+.5*t));
      const b=this.point(c.x+normal.x*w,c.y+normal.y*w,c.z+normal.z*w,tone*(.7+.5*t));
      if(last)this.face(last[0],a,last[1],last[1],a,b);
      if(pinna){const v=t<1?1:0;this.leaf.set(a,[t+20.02,-v]);this.leaf.set(b,[t+20.02,v]);}
      last=[a,b];
    });
  }
  // 漸細的管子，side 是截面邊數。
  tube(points,r0,r1,side=5,tone=1){
    let ring=[];
    points.forEach((c,i)=>{
      const t=i/(points.length-1),r=r0+(r1-r0)*t;
      const d=points[Math.min(i+1,points.length-1)].clone().sub(points[Math.max(0,i-1)]).normalize();
      const q=new T.Quaternion().setFromUnitVectors(up,d),next=[];
      for(let j=0;j<side;j++){
        const a=j/side*Math.PI*2,v=V(Math.cos(a)*r,0,Math.sin(a)*r).applyQuaternion(q).add(c);
        next.push(this.point(v.x,v.y,v.z,tone));
      }
      if(ring.length)for(let j=0;j<side;j++){
        const k=(j+1)%side;
        this.face(ring[j],next[j],ring[k],ring[k],next[j],next[k]);
      }
      ring=next;
    });
  }
  build(){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));
    g.setAttribute('tone',new T.Float32BufferAttribute(this.tone,1));
    if(this.leaf.size)g.setAttribute('leaflet',
      new T.Float32BufferAttribute(this.tone.flatMap((_,i)=>this.leaf.get(i)??[0,0]),2));
    g.setIndex(this.ix);g.computeVertexNormals();
    return g;
  }
}

// 杉苗：細幹、逐層變短的輪生枝，枝端微翹。高度正規化為一公尺。
function seedling(silhouette=false){
  const m=new Mold(),R=rng(4127);
  m.tube([V(0,-.12,0),V(.012,.5,.008),V(0,1,0)],.018,.004,3,.42);
  for(let j=0;j<7;j++){
    const y=.17+j*.115,r=.36*(1-j*.118),n=j%2?4:5;
    if(silhouette&&j%2)continue;
    for(let i=0;i<n;i++){
      const a=i/n*6.283+j*1.13+R()*.5,x=Math.cos(a),z=Math.sin(a),l=r*(.8+R()*.4);
      // 枝片裁成細齒，讀起來是一枝枝針葉，不是寬葉草。
      m.blade([V(0,y,0),V(x*l*.55,y-.03+.02*R(),z*l*.55),V(x*l,y+.05,z*l)],
        silhouette?.055:.072,V(-z,.35*(R()-.5),x).normalize(),.72+.055*j+.2*R(),!silhouette);
    }
  }
  return m.build();
}
// 掉落的乾枯杉枝。平貼地面，側枝向前收攏。
function fallenSpray(){
  const m=new Mold(),R=rng(902);
  m.blade([V(-.5,.012,0),V(-.1,.035,.02),V(.5,.012,-.03)],.017,V(0,0,1),.6);
  for(let i=0;i<9;i++){
    const t=-.36+i*.09,s=i%2?1:-1,l=.26-.015*i+R()*.06;
    m.blade([V(t,.02,0),V(t+l*.6,.036+R()*.022,s*l*.5),V(t+l*1.05,.008,s*l*.74)],.021,V(-.45*s,0,.9),.86+R()*.3);
  }
  return m.build();
}
// 彎折的細枯枝，兩節一岔。
function twig(){
  const m=new Mold();
  m.tube([V(-.5,.006,0),V(-.08,.03,.045),V(.23,.016,-.012),V(.5,.007,.04)],.017,.006,4,.8);
  m.tube([V(-.08,.028,.045),V(.12,.035,.16),V(.25,.01,.21)],.009,.003,3,.9);
  return m.build();
}
// 沿共用頂點擾動，保留平滑法線。壓低底面後埋進土裡。
function lump(detail,seed,rough,flat){
  let g=new T.IcosahedronGeometry(.5,detail);
  g.deleteAttribute('uv');g.deleteAttribute('normal');
  g=mergeVertices(g,1e-4);
  const p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const k=1+rough*(gnoise(x*3.1+seed,y*3.1+z*1.7,seed)+.5*gnoise(x*7+z*3,y*7+seed,seed+3));
    p.setXYZ(i,x*k,(y<0?y*.5:y)*k*flat,z*k);
  }
  g.computeVertexNormals();
  return g;
}
export const boulder=()=>{
  // 先削出幾個大斷面再擾動，保有石塊的重量，稜線由苔蓋過。
  let g=new T.IcosahedronGeometry(.55,2);
  g.deleteAttribute('uv');g.deleteAttribute('normal');
  g=mergeVertices(g,1e-4);
  const p=g.attributes.position,R=rng(662),v=V(0,0,0);
  const cuts=Array.from({length:8},()=>[V(R()-.5,(R()-.4)*.8,R()-.5).normalize(),.36+R()*.14]);
  for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i);
    for(const [n,d] of cuts){
      const over=v.dot(n)-d;
      if(over>0)v.addScaledVector(n,-over*.62);
    }
    // 斷面留住走向，再加上小凹凸，近看不是一片片平板。
    v.multiplyScalar(1.1+.2*gnoise(v.x*4,v.y*4+v.z*3,17)+.13*gnoise(v.x*9+v.z*4,v.y*9,23));
    p.setXYZ(i,v.x,v.y,v.z);
  }
  g.computeVertexNormals();
  return g;
};
// 路旁小石：滾過溪澗的圓角石，底面收平，貼著坡面不露出銳利的底稜。
export function cobble(){
  let g=new T.IcosahedronGeometry(.5,1);
  g.deleteAttribute('uv');g.deleteAttribute('normal');
  g=mergeVertices(g,1e-4);
  const p=g.attributes.position,v=V(0,0,0);
  for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i);
    v.multiplyScalar(1+.26*gnoise(v.x*2.6+3,v.y*2.6+v.z*2.2,41)+.1*gnoise(v.x*7+v.z*3,v.y*7,29));
    const l=Math.hypot(v.x,v.z);
    if(l>.52){v.x*=.52/l;v.z*=.52/l;}
    p.setXYZ(i,v.x,v.y<0?v.y*.8:v.y,v.z);
  }
  g.computeVertexNormals();
  return g;
}
// 林下薹草：一叢細長的葉片，先斜升再拱垂，末端收成尖。
// 占地與高度沿用共用草叢的尺寸，投影可以共用同一份輪廓。
export function sedge(){
  const p=[],ix=[],R=rng(3391);
  for(let i=0;i<11;i++){
    const a=i*2.39996+R()*.5,x=Math.cos(a),z=Math.sin(a),inner=i/11;
    const reach=(.66-.36*inner)*(.8+.35*R()),top=.42+.42*inner+.14*R(),w=.017+.012*R(),turn=(R()-.5)*.24;
    const n=p.length/3;
    [[.03,-.07,.7],[.2,.52,1],[.46,.88,.95],[.74,.98,.65],[1,.8-.42*(1-inner),0]].forEach(([d,h,k],j)=>{
      const out=d*reach,off=turn*d*d*reach,y=h*top;
      const point=side=>p.push(out*x-(off+side*w*k)*z,y+(side>0&&j===2?.012:0),out*z+(off+side*w*k)*x);
      if(j===4){point(0);ix.push(n+6,n+7,n+8);return;}
      point(-1);point(1);
      if(j)ix.push(n+2*j-2,n+2*j-1,n+2*j,n+2*j,n+2*j-1,n+2*j+1);
    });
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setIndex(ix);g.computeVertexNormals();
  return g;
}
// 順著坡面擺正。回傳的旋轉先繞自身豎軸轉，再倒向坡的法線。
export function settle(route,p,yaw,span=.22){
  const h=(x,z)=>floorY(route,p.x+x,p.z+z);
  const n=V(h(-span,0)-h(span,0),2*span,h(0,-span)-h(0,span)).normalize();
  return new T.Quaternion().setFromUnitVectors(V(0,1,0),n)
    .multiply(new T.Quaternion().setFromAxisAngle(V(0,1,0),yaw));
}
// 老樹頭：邊緣參差、中心朽空，根腳向外撐開。
function stump(){
  const m=new Mold(),n=18,rings=[[-.42,1.42],[.02,1.16],[.24,.95],[.6,.87],[1,.84]];
  let last=[];
  for(const [y,r] of rings){
    const ring=[];
    for(let i=0;i<n;i++){
      const a=i/n*6.283,rib=1+(y<.3?.2:.07)*Math.cos(a*5+.6)+.05*Math.sin(a*9);
      const top=y===1?.72+.36*gnoise(Math.cos(a)*1.3,Math.sin(a)*1.3,51)+.045*Math.sin(a*7)+.05*gnoise(i*2.3,0,53):y;
      ring.push(m.point(Math.cos(a)*r*rib*.5,top,Math.sin(a)*r*rib*.5,1));
    }
    if(last.length)for(let i=0;i<n;i++){
      const j=(i+1)%n;
      m.face(last[i],ring[i],last[j],last[j],ring[i],ring[j]);
    }
    last=ring;
  }
  // 內壁往下收成凹槽，不留平整的鋸面。
  const inner=last.map((k,i)=>{
    const a=i/n*6.283;
    return m.point(Math.cos(a)*.27,.5+.08*Math.sin(a*3),Math.sin(a)*.27,.5);
  });
  const pit=m.point(0,.4,0,.35);
  for(let i=0;i<n;i++){
    const j=(i+1)%n;
    m.face(last[i],inner[i],last[j],last[j],inner[i],inner[j]);
    m.face(inner[i],pit,inner[j]);
  }
  return m.build();
}
// 層孔菌：半圓菌蓋貼在朽木側面，+X 朝外。
function bracket(){
  const m=new Mold(),rim=[];
  const top=m.point(-.06,.1,0,.62),low=m.point(-.06,-.09,0,.5);
  for(let i=0;i<=7;i++){
    const a=(i/7-.5)*Math.PI;
    rim.push(m.point(Math.cos(a)*.5,.01,Math.sin(a)*.5,1.35));
  }
  for(let i=0;i<7;i++)m.face(top,rim[i+1],rim[i],low,rim[i],rim[i+1]);
  return m.build();
}
// 筆筒樹：樹冠一圈大型羽狀複葉，中心留幾支捲曲的新芽。
const frondCount=11;
function treeFern(silhouette=false){
  const m=new Mold(),R=rng(3391);
  for(let j=0;j<frondCount;j++){
    const a=j*2.39996+R()*.2,dx=Math.cos(a),dz=Math.sin(a);
    const rise=.42+.34*R(),length=1.72+.36*R(),droop=.92+.34*R();
    const at=t=>V(dx*length*(t-.12*t*t),rise*Math.sin(t*2.1)*1.05-droop*t*t*t,dz*length*(t-.12*t*t));
    const steps=silhouette?4:9,spine=Array.from({length:steps+1},(_,i)=>at(i/steps));
    if(silhouette){
      let last;
      spine.forEach((c,i)=>{
        const w=.3*Math.sin((i/steps*.86+.1)*Math.PI);
        const l=m.point(c.x-dz*w,c.y-.05,c.z+dx*w),r=m.point(c.x+dz*w,c.y-.05,c.z-dx*w);
        if(last)m.face(last[0],l,last[1],last[1],l,r);
        last=[l,r];
      });
      continue;
    }
    m.tube(spine,.021,.004,3,.55);
    // 羽片在葉軸兩側成對，中段最長，末端微垂並朝前。
    for(let i=1;i<22;i++){
      const t=.1+i*.041,c=at(t),d=at(Math.min(1,t+.03)).sub(c).normalize();
      const reach=.41*Math.sin((t*.9+.07)*Math.PI)**.8+.02;
      for(const side of [-1,1]){
        const out=V(-dz*side,0,dx*side).addScaledVector(d,.34).normalize();
        const mid=c.clone().addScaledVector(out,reach*.55),tip=c.clone().addScaledVector(out,reach);
        mid.y+=.012;tip.y-=.07+.05*R();
        m.blade([c,mid,tip],.047,d,.78+.3*t+.14*R(),true);
      }
    }
  }
  if(!silhouette)for(let j=0;j<3;j++){
    // 剛抽出的拳芽。
    const a=j*2.1+.5,x=Math.cos(a),z=Math.sin(a);
    const curl=Array.from({length:8},(_,i)=>{
      const t=i/7,b=t*5.2,r=.1*(1-t*.72);
      return i<3?V(x*(.05+.03*i),.16*i,z*(.05+.03*i)):V(x*(.13+r*Math.sin(b)),.44+r*Math.cos(b)*.9,z*(.13+r*Math.sin(b)));
    });
    m.tube(curl,.026,.012,4,.62);
  }
  return m.build();
}
// 幹身由密集的葉痕圍成，底部有外擴的氣根。
function fernTrunk(){
  const m=new Mold(),n=9;
  let last=[];
  for(let j=0;j<=14;j++){
    const y=j/14,ring=[],r=(.5+.55*(1-y)**5)*(1+.09*(j%2?1:-1));
    for(let i=0;i<n;i++){
      const a=(i+j*.5)/n*6.283;
      ring.push(m.point(Math.cos(a)*r,y,Math.sin(a)*r,(i+j)%3?.7:1.34));
    }
    if(last.length)for(let i=0;i<n;i++){
      const k=(i+1)%n;
      m.face(last[i],ring[i],last[k],last[k],ring[i],ring[k]);
    }
    last=ring;
  }
  return m.build();
}

// 山蘇：帶狀葉由中心向外拱起，圍成鳥巢形，附在杉幹上。
function nestFern(silhouette=false){
  const m=new Mold(),R=rng(5077),n=silhouette?7:15;
  for(let i=0;i<n;i++){
    const a=i*2.39996,x=Math.cos(a),z=Math.sin(a),l=.62+.34*R(),rise=.5+.32*R();
    const steps=silhouette?2:4,w=.062+.018*R();
    let last;
    for(let j=0;j<=steps;j++){
      const t=j/steps,r=.05+l*t,y=rise*Math.sin(t*2.35)-.16*t*t;
      const k=w*(j===steps?.12:.45+1.3*t*(1.35-t));
      // 中肋微凹，兩側葉緣翹起並帶波浪。
      const wave=silhouette?0:.02*Math.sin(j*2.7+i);
      const a0=m.point(x*r-z*k,y+.035+wave,z*r+x*k,.8+.4*t),b=m.point(x*r,y,z*r,.56+.3*t),
        c=m.point(x*r+z*k,y+.035-wave,z*r-x*k,.86+.4*t);
      if(last)m.face(last[0],a0,last[1],last[1],a0,b,last[1],b,last[2],last[2],b,c);
      last=[a0,b,c];
    }
  }
  return m.build();
}
// 姑婆芋：長柄頂著盾形大葉，葉尖朝外下垂。
function taro(silhouette=false){
  const m=new Mold(),R=rng(1186),uv=[];
  for(let i=0;i<6;i++){
    const a=i*2.39996+.4*R(),x=Math.cos(a),z=Math.sin(a),h=.44+.09*i+.12*R(),r=.42-.045*i;
    const head=V(x*r,h,z*r),size=.25+.09*R();
    if(!silhouette)m.tube([V(0,-.1,0),V(x*r*.42,h*.62,z*r*.42),head],.017,.01,3,.62);
    while(uv.length<m.tone.length*2)uv.push(0,0);
    const at=(u,v,y,tone)=>{
      uv.push(u+10,v);
      return m.point(head.x+(x*u-z*v)*size,head.y+y*size,head.z+(z*u+x*v)*size,tone);
    };
    // 葉基兩片圓耳往回收，葉身中央一道淺溝。
    const mid=at(.1,0,-.03,.62),tip=at(1.42,0,-.72,1.1),spine=at(.8,0,-.2,.72);
    for(const s of [-1,1]){
      if(silhouette){
        const ear=at(-.5,s*.38,-.1,.94),wide=at(.12,s*.76,.03,1.06),fore=at(.82,s*.5,-.23,1.16);
        m.face(mid,ear,wide,mid,wide,spine,spine,wide,fore,spine,fore,tip);
        continue;
      }
      // 葉緣沿圓滑的心形走，邊上略微起伏下垂。
      const rim=[[-.3,.1,-.06],[-.52,.3,-.11],[-.42,.56,-.06],[-.08,.73,.01],[.32,.73,-.01],[.7,.57,-.14],[1.08,.3,-.4]]
        .map(([u,v,y],k)=>at(u,s*v,y+.02*Math.sin(k*2+i),.92+.045*k));
      m.face(mid,rim[0],rim[1],mid,rim[1],rim[2],mid,rim[2],rim[3],mid,rim[3],rim[4],mid,rim[4],spine,
        spine,rim[4],rim[5],spine,rim[5],rim[6],spine,rim[6],tip);
    }
  }
  const g=m.build();
  g.setAttribute('leaflet',new T.Float32BufferAttribute(uv,2));
  return g;
}
// 水鴨腳秋海棠：葉片歪斜，左右裂片不對稱，低矮成叢。高度約為半個單位。
const begoniaRim=[[-.28,.1],[-.38,.38],[-.06,.62],[.14,.54],[.42,.68],[.54,.47],[.84,.47],[.84,.24],[1.16,-.04],
  [.76,-.26],[.62,-.46],[.34,-.38],[.12,-.49],[-.18,-.36],[-.2,-.06]];
function begonia(silhouette=false){
  const m=new Mold(),R=rng(6151),n=silhouette?4:7;
  for(let i=0;i<n;i++){
    const a=i*2.39996+.5*R(),x=Math.cos(a),z=Math.sin(a),h=.2+.045*i+.07*R(),r=.34-.036*i;
    const head=V(x*r,h,z*r),size=.25+.08*R(),flip=i%2?1:-1;
    if(!silhouette)m.tube([V(0,-.06,0),V(x*r*.45,h*.66,z*r*.45),head],.009,.006,3,.6);
    const at=(u,v,y,tone)=>{
      const id=m.point(head.x+(x*u-z*v)*size,head.y+y*size,head.z+(z*u+x*v)*size,tone);
      m.leaf.set(id,[u+10,v]);
      return id;
    };
    const mid=at(0,0,-.02,.66);
    const rim=begoniaRim.map(([u,v],k)=>at(u,v*flip,-.24*u*Math.abs(u)-.16*v*v+(k%2?.03:-.03),.9+.2*u));
    for(let k=0;k<rim.length;k++){
      const next=rim[(k+1)%rim.length];
      if(flip>0)m.face(mid,rim[k],next);else m.face(mid,next,rim[k]);
    }
  }
  return m.build();
}
// 秋海棠的花序：細梗高出葉面，頂端幾朵四瓣小花，兩大兩小。
function begoniaBloom(){
  const m=new Mold(),R=rng(2503);
  for(let j=0;j<3;j++){
    const a=j*2.2+.6,x=Math.cos(a),z=Math.sin(a),top=V(x*.15,.56+.07*j,z*.15);
    m.tube([V(0,0,0),V(x*.06,.33,z*.06),top],.006,.004,3,.5);
    for(let k=0;k<3;k++){
      const b=a+(k-1)*1.5,c=top.clone().add(V(Math.cos(b)*.05,.015-.035*k,Math.sin(b)*.05));
      m.tube([top,c],.004,.003,3,.6);
      // 花面朝外略仰，四瓣依次大小相間。
      const out=V(Math.cos(b),.55,Math.sin(b)).normalize(),e=V(-Math.sin(b),0,Math.cos(b)),f=e.clone().cross(out).negate();
      for(let q=0;q<4;q++){
        const t=q*Math.PI/2+R()*.2,l=q%2?.034:.05,w=q%2?.012:.024;
        const d=e.clone().multiplyScalar(Math.sin(t)).addScaledVector(f,Math.cos(t)),s=out.clone().cross(d);
        const p=(u,v,o,tone)=>{const g=c.clone().addScaledVector(d,u).addScaledVector(s,v).addScaledVector(out,o);return m.point(g.x,g.y,g.z,tone)};
        const root=p(.003,0,0,.72),left=p(l*.62,-w,.008,1.1),right=p(l*.62,w,.008,1.1),tip=p(l,0,.004,1.2);
        m.face(root,right,left,left,right,tip);
      }
    }
  }
  return m.build();
}
// 拳芽：幾支高低不同的新葉柄，頂端捲成螺旋，高度正規化為一公尺。
function fiddlehead(){
  const m=new Mold(),R=rng(2741);
  for(let j=0;j<4;j++){
    const a=j*2.1+R()*.6,x=Math.cos(a),z=Math.sin(a),h=.62-.13*j+.1*R(),lean=.07+.09*R(),r=.105-.014*j;
    const points=[V(x*.03,-.1,z*.03),V(x*(.04+lean*.3),h*.5,z*(.04+lean*.3))];
    const cx=.04+lean+r;
    for(let i=0;i<=9;i++){
      const b=Math.PI-i*.86,k=r*(1-.082*i);
      const out=cx+k*Math.cos(b);
      points.push(V(x*out,h+k*Math.sin(b),z*out));
    }
    m.tube(points,.026,.011,4,.8+.12*j);
  }
  return m.build();
}
// 林地小菇：一叢四朵，菌蓋中央深、邊緣淺，柄微彎。
function mushrooms(){
  const m=new Mold(),R=rng(618),n=9;
  for(let j=0;j<4;j++){
    const a=j*2.4+R(),d=j?.5+.2*R():0,x=Math.cos(a)*d,z=Math.sin(a)*d,h=.66-.14*j+.08*R(),r=.36-.07*j;
    const lean=.06*Math.cos(j*2);
    m.tube([V(x,-.14,z),V(x+lean*.4,h*.5,z),V(x+lean,h,z)],.056,.04,5,.92);
    const crown=m.point(x+lean,h+r*.62,z,.42),under=m.point(x+lean,h-.01,z,.5),rings=[];
    for(const [k,y,tone] of [[.62,.46,.74],[1,.02,1.62]])
      rings.push(Array.from({length:n},(_,i)=>{
        const b=i/n*6.283,w=1+.05*Math.sin(b*3+j);
        return m.point(x+lean+Math.cos(b)*r*k*w,h+r*y,z+Math.sin(b)*r*k*w,tone);
      }));
    for(let i=0;i<n;i++){
      const k=(i+1)%n,[p,q]=rings;
      m.face(crown,p[k],p[i],p[i],p[k],q[i],q[i],p[k],q[k],under,q[i],q[k]);
    }
  }
  return m.build();
}
// 藤葉：心形，葉柄在原點，葉尖朝下，沿中肋微折。
function ivyLeaf(){
  const m=new Mold();
  const top=m.point(0,.02,0,.62),tip=m.point(0,-1,.2,1.2),mid=m.point(0,-.42,.04,.74);
  for(const s of [-1,1]){
    const ear=m.point(s*.4,.08,.1,1.02),wide=m.point(s*.46,-.36,.17,1.12);
    m.face(top,ear,mid,mid,ear,wide,mid,wide,tip);
  }
  return m.build();
}

// 光束的帶狀面與日光平行，寬度由頂點著色器朝鏡頭展開。
const shaftVertex=`
in vec2 side;
out vec3 vW;out vec2 vSide;out float vSeed;
void main(){
  vec3 base=instanceMatrix[3].xyz;
  float width=instanceMatrix[0].x,height=instanceMatrix[1].y;
  vec3 sun=normalize(uSunDir);
  vec3 p=base+sun*(side.y*height/max(.35,sun.y));
  vec3 across=normalize(cross(sun,uCam-p));
  p+=across*side.x*width;
  vW=p;vSide=side;vSeed=instanceMatrix[2].z;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`;
const shaftFragment=`
in vec3 vW;in vec2 vSide;in float vSeed;
void main(){
  float dist=length(uCam-vW);
  // 樹冠投影沿著日光方向不變，帶面上就會自然分出一道道縫隙光。
  float lit=csm(vW,vec3(0.,1.,0.),max(dist,uShR.x*1.02));
  float edge=1.-vSide.x*vSide.x;
  float tall=smoothstep(0.,.12,vSide.y)*(1.-smoothstep(.45,1.,vSide.y));
  float dust=.55+.9*texture(tN,vec2(vW.x-vW.z,vW.y*.6)*.11+uTime*vec2(.004,-.0023)+vSeed).g;
  float range=smoothstep(5.,13.,dist)*(1.-smoothstep(38.,62.,dist));
  float glow=lit*farShade(vW)*edge*edge*edge*tall*dust*range;
  // 朝著太陽看才明顯，側面和背光時幾乎不見。
  float mu=max(0.,dot(normalize(vW-uCam),uSunDir));
  oC=vec4(uSunCol*vec3(1.,.93,.74)*glow*(.0095+.024*mu*mu),1.);
}`;
// 飄落的杉針與碎葉。位置固定在世界座標，以鏡頭為中心的方框循環，騎過去時不會跟著人走。
// 減少動態效果時 uBreeze 為 0，整組收掉，不留下懸在半空的靜止碎屑。
const needleVertex=`
in vec4 seed;
uniform float uBreeze;
out vec3 vW;out float vTone;
void main(){
  vec3 box=vec3(24.,6.4,24.);
  float t=uTime,speed=.22+.34*seed.w,phase=seed.w*41.;
  vec3 home=seed.xyz*box;
  home.y-=t*speed;
  home.xz+=t*vec2(.16,.07)+.26*vec2(sin(t*.9+phase),cos(t*.7+phase*1.3));
  vec3 rel=mod(home-uCam,box)-box*vec3(.5,.22,.5);
  vec3 p=uCam+rel;
  float d=length(rel);
  // 太近的不畫，才不會有碎屑撲到臉上；方框外緣漸漸縮小，不突然消失。
  float grow=smoothstep(1.9,3.2,d)*(1.-smoothstep(8.5,11.5,length(rel.xz)))*smoothstep(-1.4,-1.1,rel.y);
  float spin=t*(1.2+1.9*seed.w)+phase;
  vec3 along=normalize(vec3(cos(spin),.55*sin(spin*.73+phase),sin(spin)));
  vec3 across=normalize(cross(along,rel));
  float len=(.030+.028*fract(seed.w*7.3))*grow*uBreeze;
  p+=along*position.x*len+across*position.y*len*.34;
  vW=p;vTone=fract(seed.w*13.7);
  gl_Position=len<.001?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(p,1.);
}`;
const needleFragment=`
in vec3 vW;in float vTone;
void main(){
  vec3 col=mix(vec3(.52,.27,.10),vec3(.62,.52,.17),vTone);
  float lit=csm(vW,vec3(0.,1.,0.),length(uCam-vW))*farShade(vW);
  // 翻飛的薄片幾乎任何角度都會閃過日光，進到光斑裡才亮，陰影中不搶眼。
  oC=vec4(aerial(light(Surf(col,uSunDir,.8,0.,.9,col,col*uSunCol*lit*.09,lit),vW),vW),1.);
}`;
function fallingNeedles(breeze,count=130){
  const g=new T.InstancedBufferGeometry(),R=rng(9043);
  g.setAttribute('position',new T.Float32BufferAttribute([-1,0,0, 0,-1,0, 0,1,0, 1,0,0],3));
  g.setIndex([0,1,2,2,1,3]);
  g.setAttribute('seed',new T.InstancedBufferAttribute(Float32Array.from({length:count*4},()=>R()),4));
  g.instanceCount=count;
  const mesh=new T.Mesh(g,worldMat({vs:needleVertex,fs:needleFragment,uniforms:{uBreeze:breeze},side:T.DoubleSide}));
  mesh.name='forest-falling';
  mesh.frustumCulled=false;
  return mesh;
}
const shaftMaterial=()=>worldMat({vs:shaftVertex,fs:shaftFragment,transparent:true,depthWrite:false,
  blending:T.AdditiveBlending,side:T.DoubleSide});
function shafts(){
  const g=new T.PlaneGeometry(1,1);
  g.setAttribute('side',new T.Float32BufferAttribute([-1,1,1,1,-1,0,1,0],2));
  return g;
}

const SEGMENT=36;
export class ForestDetail{
  constructor(land,pipeline,fern){
    this.land=land;this.route=land.route;
    this.pipeline=pipeline;this.frames=0;
    this.kinds=new Map();this.meshes=[];
    const breeze=land.windDepth.uniforms.uBreeze;
    const solid=debris(),leaf=plant(breeze),shade=plantShadow(breeze);
    const bark=stumpBark(),moss=cushionMoss();
    // reach：顯示半徑；cast：投影要畫到第幾層。小東西只在近景兩層留下影子。
    this.kind('seedling',seedling(),leaf,{reach:50,cast:2,shadow:seedling(true),depth:shade});
    this.kind('spray',fallenSpray(),solid,{reach:27});
    this.kind('twig',twig(),solid,{reach:24});
    this.kind('pebble',lump(1,31,.5,.72),solid,{reach:20});
    this.kind('cushion',lump(2,12,.42,.8),moss,{reach:42});
    this.kind('tuft',lump(1,12,.42,.8),moss,{reach:32});
    this.kind('stump',stump(),bark,{reach:120,cast:3,depth:land.depth});
    this.kind('bracket',bracket(),solid,{reach:40});
    this.kind('crown',treeFern(),leaf,{reach:135,cast:3,shadow:treeFern(true),depth:shade});
    this.kind('stem',fernTrunk(),solid,{reach:135,cast:3,depth:land.depth});
    this.kind('nest',nestFern(),leaf,{reach:105,cast:2,shadow:nestFern(true),depth:shade});
    this.kind('taro',taro(),leaf,{reach:70,cast:2,shadow:taro(true),depth:shade});
    this.kind('curl',fiddlehead(),leaf,{reach:30});
    this.kind('cap',mushrooms(),solid,{reach:26});
    // 葉形與路旁蕨葉相同，座標加上偏移，讓共用的小植物著色器認出這是蕨葉。
    const drift=fern.leaf.clone(),mark=drift.attributes.leaflet;
    for(let i=0;i<mark.count;i++)mark.setX(i,mark.getX(i)+20);
    this.kind('drift',drift,leaf,{reach:62,cast:1,shadow:fern.shade,depth:shade});
    this.kind('ivy',ivyLeaf(),leaf,{reach:40});
    this.kind('shaft',shafts(),shaftMaterial(),{reach:66});
    this.kind('begonia',begonia(),leaf,{reach:38,cast:1,shadow:begonia(true),depth:shade});
    this.kind('bloom',begoniaBloom(),leaf,{reach:26});
    this.edges();this.banks();this.deadwood();this.treeFerns();this.damp();this.begonias();this.sprouts();this.drifts();this.veins();this.climbers();this.light();
    this.finish();
    this.falling=fallingNeedles(breeze);
    land.scene.add(this.falling);
  }
  kind(name,geometry,material,options){this.kinds.set(name,{geometry,material,items:[],...options})}
  put(name,p,x,y,z,color,rotation=0){
    const q=typeof rotation==='number'?new T.Quaternion().setFromAxisAngle(up,rotation):rotation;
    this.kinds.get(name).items.push({s:-p.x,matrix:new T.Matrix4().compose(p,q,V(x,y,z)),color:paint(color)});
  }
  // 看得到的地面：底層坡地，或蓋在上面、外緣漸薄的土徑。
  top(x,z){
    const s=-x,u=-z-this.route.bend(s),floor=floorY(this.route,x,z);
    const lateral=Math.abs(u)/this.land.trailWidth(s);
    if(lateral>1.32)return floor;
    return Math.max(floor,this.route.ground(s,u)+.012-.092*smooth(.97,1.31,lateral));
  }
  // 依實際地面貼齊坡向，另帶水平轉角。
  lay(p,span,yaw){
    const h=(dx,dz)=>this.top(p.x+dx,p.z+dz);
    const n=V(h(-span,0)-h(span,0),2*span,h(0,-span)-h(0,span)).normalize();
    return new T.Quaternion().setFromUnitVectors(up,n).multiply(new T.Quaternion().setFromAxisAngle(up,yaw));
  }
  ground(s,u,sink=0){
    const p=this.land.at(s,u);
    p.y=this.top(p.x,p.z)-sink;
    return p;
  }
  // 到最近一叢路緣蕨的距離，最多算到兩公尺。
  room(x,z){
    if(!this.ferns){
      this.ferns=[];
      const at=new T.Matrix4();
      for(const {objects} of this.land.chunks)for(const m of objects)
        if(m.isInstancedMesh&&m.geometry.attributes.leaflet)for(let i=0;i<m.count;i++){
          m.getMatrixAt(i,at);this.ferns.push([at.elements[12],at.elements[14]]);
        }
    }
    let d=2;
    for(const [a,b] of this.ferns)if(Math.abs(a-x)<2)d=Math.min(d,Math.hypot(a-x,b-z));
    return d;
  }
  // 林場空地和棧道不撒植栽。
  yard(s,u){return u<0&&s>943&&s<990}
  open(p,radius){
    return this.land.standing.every(o=>Math.abs(o.x-p.x)>3||(o.x-p.x)**2+(o.z-p.z)**2>(o.radius+radius)**2);
  }
  edges(){
    const R=rng(5521),w=this.route.width,end=this.route.length+20;
    for(let s=-12;s<end;s+=.19){
      // 小石與枯枝沿路緣成堆，疏密隨里程起伏，不排成等距的邊線。
      const side=R()<.5?-1:1,drift=.5+.5*gnoise(s*.21,side*7,61)+.3*gnoise(s*.9,side,62);
      if(this.yard(s,side*3)&&s>960)continue;
      if(R()<.28+drift*.75){
        const n=1+(R()*3.4|0);
        for(let k=0;k<n;k++){
          const size=.022+.085*R()**2.6,u=side*(w*.93+R()*.44+size);
          const p=this.ground(s+R()*.35,u,size*.08);
          this.put('pebble',p,size*(1.1+R()*.8),size,size*(.9+R()*.5),
            [0x65594a,0x72624e,0x5a4e40,0x7c6b53][R()*4|0],R()*6.28);
        }
      }
      if(R()<.12+.2*drift){
        const l=.17+R()*.34,p=this.ground(s,side*(w+l*.5+R()**1.6*2.6),.004+l*.045);
        this.put('spray',p,l,l*.9,l*(.7+R()*.5),[0x8e5630,0xa9713c,0x6d452a,0x7c6a35][R()*4|0],this.lay(p,.12,R()*6.28));
      }
      if(R()<.17){
        const l=.16+R()*.5,p=this.ground(s,side*(w+l*.42+R()**1.4*2.9),.002);
        this.put('twig',p,l,l,l,[0x5d4836,0x77624c,0x463729][R()*3|0],this.lay(p,.12,R()*6.28));
      }
    }
  }
  banks(){
    const R=rng(7703),w=this.route.width,end=this.route.length+20;
    for(let s=-10;s<end;s+=.42){
      for(const side of [-1,1]){
        if(this.yard(s,side*3))continue;
        const wet=.5+.7*gnoise(s*.093,side*3,71)+.35*gnoise(s*.41,side*5,72);
        // 苔墊貼著土坡結成群，中央一塊大的，旁邊散著幾塊小的。
        if(R()<.05+.29*wet){
          const u=side*(w+.34+R()**1.3*2.5),n=2+(R()*4|0),base=.16+.3*R();
          for(let k=0;k<n;k++){
            const d=k?base*(.7+R()*.7):0,a=R()*6.28,size=k?base*(.3+.4*R()):base;
            const p=this.ground(s+Math.cos(a)*d,u+Math.sin(a)*d);
            if(Math.abs(-p.z-this.route.bend(-p.x))<w+.14+size*.62||!this.open(p,size*.2))continue;
            p.y-=size*.05;
            // 巴掌大的小苔團用較少的面，看不出差別。
            this.put(size<.19?'tuft':'cushion',p,size*1.25,size*(.34+.2*R()),size,0xffffff,this.lay(p,size*.4,R()*6.28));
          }
        }
        // 幼苗散在有光的土坡，低矮的靠路，高的退到後面。
        if(R()<.05+.12*(1-wet)){
          const n=1+(R()*R()*5|0),u=w+.42+R()**1.4*3.8;
          if(clearing(s,side)>.6&&u<3.4)continue;
          for(let k=0;k<n;k++){
            const off=u+(R()-.5)*.8,h=Math.min(.16+R()**2*.75,.13+(off-w)*.42);
            if(off<w+.3+h*.4)continue;
            const p=this.ground(s+(R()-.5)*1.2,side*off,.01);
            if(!this.open(p,.12))continue;
            this.seed(p,h,R);
          }
        }
      }
    }
  }
  seed(p,h,R){
    this.put('seedling',p,h*(.85+R()*.4),h,h*(.85+R()*.4),[0x5b8138,0x46702f,0x73953f,0x3c6331][R()*4|0],R()*6.28);
  }
  deadwood(){
    const R=rng(2217);
    // 舊伐木留下的樹頭。幼苗從朽木頂端發出，是台灣杉林常見的更新方式。
    for(let s=22;s<this.route.length-24;s+=23+R()*21){
      for(let k=0;k<34;k++){
        const side=R()<.55?-1:1,width=.62+R()*.62,h=.42+R()*.55;
        const along=s+R()*11,u=side*Math.max(this.route.width+.45+width*.7+(Math.min(k,12)*.05+.1)*R()*3,sightEdge(this.route,along,side)+width*.3);
        const p=this.ground(along,u);
        // 前二十幾次只收朝路與來向都沒有蕨葉遮住的位置，找不到才放寬。
        if(k<24&&Math.min(this.room(p.x,p.z),this.room(p.x+.5,p.z+side*.5))<.42+width*.5)continue;
        if(clearing(along,side)>.3||this.yard(along,u)||!this.open(p,width*.78)||
          this.land.bushes.some(([x,z,size])=>Math.hypot(x-p.x,z-p.z)<size*1.5+width*.5))continue;
        // 陡坡上以下坡側為準，整圈根腳都留在土裡。
        for(let j=0;j<8;j++){
          const a=j*Math.PI/4,x=p.x+Math.cos(a)*width*.6,z=p.z+Math.sin(a)*width*.6;
          p.y=Math.min(p.y,floorY(this.route,x,z)+h*.3);
        }
        this.land.standing.push({x:p.x,z:p.z,radius:width*.62});
        this.put('stump',p,width,h,width,0xffffff,R()*6.28);
        const young=2+(R()*4|0);
        for(let j=0;j<young;j++){
          const a=R()*6.28,r=width*(.08+.24*R());
          this.seed(V(p.x+Math.cos(a)*r,p.y+h*.47,p.z+Math.sin(a)*r),.24+R()*.42,R);
        }
        for(let j=0;j<5;j++){
          const a=R()*6.28,r=width*.44;
          const size=width*(.16+.22*R());
          this.put('cushion',V(p.x+Math.cos(a)*r,p.y+h*(.12+.55*R()),p.z+Math.sin(a)*r),size,size*.7,size,0xffffff,R()*6);
        }
        this.fungi(p,width*.47,h,3+(R()*4|0),R);
        break;
      }
    }
    // 倒木也鋪苔、冒苗，菌類長在朝路的一側。
    for(const {a,b,width} of this.land.fallen){
      const axis=b.clone().sub(a),l=axis.length(),n=2+(l*1.7|0);
      axis.normalize();
      for(let j=0;j<n;j++){
        const t=.06+.88*(j+R())/n,p=a.clone().lerp(b,t),size=width*(.5+.65*R());
        p.y+=width*(.29-.1*t);
        const q=new T.Quaternion().setFromUnitVectors(V(1,0,0),axis);
        if(R()<.77)this.put('cushion',p,size*1.7,size*.42,size*.86,0xffffff,q);
        if(R()<.5)this.seed(p.clone().add(V(0,width*.09,0)),.13+R()**2*.42,R);
      }
      const away=a.clone().lerp(b,.5),side=Math.sign(-away.z-this.route.bend(-away.x));
      for(let j=0;j<4;j++){
        const p=a.clone().lerp(b,.2+R()*.55);
        p.z+=side*width*.4;p.y+=width*(R()-.35)*.3;
        const size=.08+.1*R();
        this.put('bracket',p,size,size*.8,size*1.3,[0xb98a58,0xd2b083,0x8d5a36][R()*3|0],-side*Math.PI/2);
      }
    }
  }
  fungi(p,radius,h,n,R){
    const start=R()*6.28;
    for(let j=0;j<n;j++){
      const a=start+R()*1.3,size=.09+.12*R();
      this.put('bracket',V(p.x+Math.cos(a)*radius,p.y+h*(.2+j*.11),p.z-Math.sin(a)*radius),
        size,size*.8,size*1.3,[0xb98a58,0xd2b083,0x9b6a40][R()*3|0],a);
    }
  }
  treeFerns(){
    const R=rng(8843);
    // 桫欏科喜濕，成對出現在谷側與坡腳，隔一段才有一叢，保留杉林的主調。
    for(let s=30;s<this.route.length+24;s+=26+R()*30){
      const side=R()<.62?1:-1,n=1+(R()*2.3|0);
      for(let k=0;k<n;k++)for(let tries=0;tries<8;tries++){
        const along=s+k*2.4+R()*5,h=(side>0?2.3:1.6)+R()*2.1,scale=.86+R()*.4;
        // 葉尖留在視線外，路過時葉冠不會掃到鏡頭。
        const u=side*(Math.max(sightEdge(this.route,along,side),this.route.width+.95)+2*scale+.16*h+R()*2.4);
        const p=this.ground(along,u,.12);
        if(clearing(along,side)>.2||this.yard(along,u)||!this.open(p,.34))continue;
        this.land.standing.push({x:p.x,z:p.z,radius:.3});
        const lean=new T.Quaternion().setFromAxisAngle(V(R()-.5,0,R()-.5).normalize(),.05+R()*.09);
        const top=V(0,h,0).applyQuaternion(lean).add(p);
        this.put('stem',p,.14*scale,h,.14*scale,0x4d3b2c,lean);
        this.put('crown',top.add(V(0,-.04,0)),scale,scale,scale,[0x4f7f2d,0x5f8c33,0x43702c][R()*3|0],R()*6.28);
        break;
      }
    }
  }
  damp(){
    const R=rng(9127),w=this.route.width,end=this.route.length+20;
    // 山蘇只附在路旁看得到的幾棵杉幹上，朝向林道的亮側。
    let next=8;
    for(const {base,width,h} of [...this.land.trunks].sort((a,b)=>b.base.x-a.base.x)){
      const s=-base.x,u=-base.z-this.route.bend(s),side=Math.sign(u);
      if(s<next||s>end||Math.abs(u)>8.5)continue;
      const scale=.62+R()*.5,y=2.1+R()*2.9;
      const t=(y-.36)/h,radius=width*(.49-.3*t);
      // 朝路側伸展的葉尖仍留在路肩外。
      if(Math.abs(u)-radius-scale*.98<w+.35)continue;
      const a=(R()-.5)*1.7,out=V(Math.sin(a),0,side*Math.cos(a));
      const p=V(base.x,base.y+y,base.z).addScaledVector(out,radius*.86);
      const q=new T.Quaternion().setFromUnitVectors(up,V(out.x*.55,1,out.z*.55).normalize())
        .multiply(new T.Quaternion().setFromAxisAngle(up,R()*6.28));
      this.put('nest',p,scale,scale,scale,[0x4a7329,0x5a8230,0x3f6826][R()*3|0],q);
      this.put('cushion',p.clone().addScaledVector(out,-.02).add(V(0,-.07*scale,0)),.36*scale,.42*scale,.36*scale,0xffffff,R()*6);
      // 常有兩三棵相鄰的樹都附著，接著空一大段。
      next=s+(R()<.42?1.5+R()*3:16+R()*32);
    }
    // 姑婆芋長在坡腳積水的凹處，幾株一叢。
    for(let s=14;s<end;s+=15+R()*25){
      const side=R()<.6?1:-1,n=2+(R()*3|0);
      for(let k=0;k<n;k++){
        const size=.72+R()*.62,along=s+R()*3.4,u=side*(w+.45+size*.82+R()*1.9);
        const p=this.ground(along,u);
        if(clearing(along,side)>.25||this.yard(along,u)||!this.open(p,.16))continue;
        this.put('taro',p,size,size,size,[0x3f6d2b,0x4f7d2f,0x376029][R()*3|0],R()*6.28);
      }
    }
  }
  // 水鴨腳秋海棠沿陰濕的山側坡腳成小群，部分植株開著淡粉白的花。
  begonias(){
    const R=rng(5903),w=this.route.width,end=this.route.length+20;
    // 蕨葉展開約一公尺，每群挑附近最空的一塊地。
    for(let s=6;s<end;s+=11+R()*21){
      const side=R()<.72?-1:1,n=4+(R()*4|0);
      let best=0,heart;
      for(let k=0;k<14;k++){
        const p=this.ground(s+R()*9,side*(w+.85+R()*1.1));
        const room=this.room(p.x,p.z);
        if(room>best){best=room;heart=p}
      }
      if(best<.62)continue;
      for(let k=0;k<n;k++){
        // 中央的植株最大，外圍漸小，葉片彼此交疊。
        const size=(k?.62:.95)+R()*.3,a=k*2.39996+R(),d=k?.24+.11*Math.sqrt(k)+.1*R():0;
        const x=heart.x+Math.cos(a)*d*1.35,z=heart.z+Math.sin(a)*d,along=-x,lateral=-z-this.route.bend(along);
        const u=side*Math.max(side*lateral,w+.22+size*.66),p=this.ground(along,u,.01);
        if(clearing(along,side)>.25||this.yard(along,u)||!this.open(p,.2))continue;
        const q=new T.Quaternion().slerp(this.lay(p,.2,0),.6).multiply(new T.Quaternion().setFromAxisAngle(up,R()*6.28));
        this.put('begonia',p,size,size,size,[0x55762a,0x66832f,0x4a6a2a][R()*3|0],q);
        if(R()<.5)this.put('bloom',p,size,size,size,[0xffd9cf,0xf7bdb9,0xffeadb][R()*3|0],q);
      }
    }
  }
  // 拳芽跟著濕潤的坡腳一叢叢冒出，小菇長在倒木、樹頭旁和落葉堆裡。
  sprouts(){
    const R=rng(3319),w=this.route.width,end=this.route.length+20;
    for(let s=-6;s<end;s+=2.6+R()*7.5){
      const side=R()<.56?-1:1,n=1+(R()*2.7|0),near=w+.3+R()**1.5*1.5;
      if(clearing(s,side)>.5||this.yard(s,side*3))continue;
      for(let k=0;k<n;k++){
        const h=.27+R()*.25,p=this.ground(s+R()*.8,side*(near+k*.16+h*.35));
        if(this.open(p,.1))this.put('curl',p,h,h,h,[0x7c8a3c,0x8f9445,0x6d7a35,0x8a7a40][R()*4|0],R()*6.28);
      }
    }
    const patch=(x,z,reach)=>{
      const n=1+(R()*3|0);
      for(let k=0;k<n;k++){
        const a=R()*6.28,d=reach+R()*.22,q=V(x+Math.cos(a)*d,0,z+Math.sin(a)*d),u=-q.z-this.route.bend(-q.x);
        const size=.075+.085*R();
        if(Math.abs(u)<w+.12+size*.5||this.yard(-q.x,u))continue;
        q.y=this.top(q.x,q.z);
        this.put('cap',q,size,size*(.8+.4*R()),size,[0xb58a58,0x9c673a,0xb79f7a,0x85503a][R()**1.4*4|0],this.lay(q,.08,R()*6.28));
      }
    };
    for(const {a,b,width} of this.land.fallen)for(let k=0;k<3;k++){
      const c=a.clone().lerp(b,.1+.8*R());
      patch(c.x,c.z+(R()<.5?-1:1)*width*.62,.02);
    }
    for(const {matrix} of this.kinds.get('stump').items){
      const e=matrix.elements;
      patch(e[12],e[14],Math.hypot(e[0],e[2])*.72);
    }
    for(let s=4;s<end;s+=9+R()*17){
      const p=this.ground(s,(R()<.5?-1:1)*(w+.35+R()*1.2));
      patch(p.x,p.z,.05);
    }
  }
  // 林內第二排蕨叢。離路三到十公尺成片聚散，路緣的蕨不會突然接到空曠的苔地。
  drifts(){
    const R=rng(4471),w=this.route.width,end=this.route.length+26;
    for(let s=-10;s<end;s+=.4)for(const side of [-1,1]){
      const u=w+2.1+R()**1.15*10.5;
      const patch=.5+.8*gnoise(s*.083,side*(3+u*.13),91)+.4*gnoise(s*.31,u*.4*side,92);
      if(R()>patch*1.35-.12)continue;
      const size=.92+R()*.78,at=Math.max(u,w+1.1+size*.75,sightEdge(this.route,s,side)+size*.8);
      const p=this.ground(s,side*at,.07);
      if(clearing(s,side)>.25||this.yard(s,side*at)||!this.open(p,.3))continue;
      const tilt=this.lay(p,.3,R()*6.28);
      this.put('drift',p,size,size*(1.15+.6*R()),size,[0x4f7a2e,0x6b8c35,0x5a8232,0x8c9a40][R()*4|0],
        new T.Quaternion().slerp(tilt,.6).multiply(new T.Quaternion().setFromAxisAngle(up,R()*6.28)));
    }
    // 灌叢的葉團底部離地，朝路與來向圍幾株蕨，葉團才接得上地面。
    for(const [x,z,girth] of this.land.bushes){
      const s=-x,u=-z-this.route.bend(s),side=Math.sign(u);
      if(Math.abs(u)>10.5||s<-10||s>end)continue;
      for(let k=0;k<5;k++){
        // 弧線偏向騎來的方向，那一側最常入鏡。
        const a=(k-2.9)*.72+(R()-.5)*.4,d=girth*(.86+.3*R()),size=.62+.34*girth+R()*.26;
        const along=s+Math.sin(a)*d,at=Math.max(Math.abs(u)-Math.cos(a)*d,w+1.2+size*1.08,sightEdge(this.route,along,side)+size*.8);
        const p=this.ground(along,side*at,.07);
        if(clearing(along,side)>.25||this.yard(along,side*at)||!this.open(p,.24))continue;
        this.put('drift',p,size,size*(1+.4*R()),size,[0x4f7a2e,0x648636,0x567c30][R()*3|0],
          new T.Quaternion().slerp(this.lay(p,.3,0),.6).multiply(new T.Quaternion().setFromAxisAngle(up,R()*6.28)));
      }
    }
  }
  // 攀附在部分路旁杉幹上的藤蔓。莖沿樹皮蜿蜒而上，葉片由下往上漸小漸疏。
  climbers(){
    const R=rng(7129),basis=new T.Matrix4(),groups=new Map();
    for(const {base,tip,width,h} of this.land.trunks){
      const s=-base.x,u=-base.z-this.route.bend(s),side=Math.sign(u);
      if(Math.abs(u)>6||s<-6||s>this.route.length+16||R()>.24)continue;
      const id=Math.floor(s/SEGMENT);
      if(!groups.has(id))groups.set(id,new Mold());
      for(let k=0,n=3+(R()*3.4|0);k<n;k++){
        // 朝路側為主，兩三股在幹面上各走各的。
        let angle=Math.atan2(side,0)+(R()-.5)*2.6;
        const reach=1.4+R()*R()*4.2,stem=[];
        const color=[0x3d6a2a,0x4d7a2f,0x5f8736,0x35602b][R()*4|0];
        for(let y=.42,j=0;y<.42+reach;y+=.075+.05*R(),j++){
          angle+=(R()-.5)*.2+.07*Math.sin(y*2.3+k*2.1);
          const on=(a,lift)=>{
            const r=width*trunkRadius(y/h,a)+lift;
            return base.clone().lerp(tip,y/h).add(V(Math.cos(a)*r,0,Math.sin(a)*r));
          };
          if(j%3===0)stem.push(on(angle,.002));
          const grown=1-.55*(y-.42)/reach;
          if(R()>.55+.45*grown)continue;
          const leafAngle=angle+(j%2?1:-1)*(.03+.24*R()*R()+.05*R())/width,p=on(leafAngle,.018);
          const out=V(Math.cos(leafAngle),.25+.3*R(),Math.sin(leafAngle)).normalize();
          const down=V(0,1,0).applyAxisAngle(out,(j%2?-1:1)*(.35+.5*R()));
          const across=down.clone().cross(out).normalize();
          down.crossVectors(out,across);
          const size=(.1+.075*R())*(.6+.4*grown);
          this.put('ivy',p,size,size,size,color,new T.Quaternion().setFromRotationMatrix(basis.makeBasis(across,down,out)));
        }
        if(stem.length>2)groups.get(id).tube(stem,.011,.005,3,1);
      }
    }
    this.merged('vine',groups);
  }
  // 路旁杉樹的側根貼著地面蜿蜒，時而沒入土裡。每個點都取實際地面高度，
  // 碰到路緣就轉向沿路走，不越過車道。
  veins(){
    const R=rng(5813),w=this.route.width,groups=new Map();
    for(const {base,width} of this.land.trunks){
      const s0=-base.x,u0=-base.z-this.route.bend(s0),side=Math.sign(u0);
      if(Math.abs(u0)>4.6||s0<-8||s0>this.route.length+16||this.yard(s0,u0))continue;
      const id=Math.floor(s0/SEGMENT),n=2+(R()*2.4|0);
      if(!groups.has(id))groups.set(id,new Mold());
      for(let k=0;k<n;k++){
        // 角度 0 指向路，正負往前後散開。座標用里程與橫距，不受彎道影響。
        let turn=(k-(n-1)/2)*1.05+(R()-.5)*.6,s=s0+Math.sin(turn)*width*.42,u=u0-side*Math.cos(turn)*width*.42;
        const steps=7+(R()*7|0),r0=width*(.045+.03*R()),phase=R()*6,points=[];
        for(let j=0;j<=steps;j++){
          const t=j/steps,r=r0*(1-.8*t),p=this.land.at(s,u);
          p.y=this.top(p.x,p.z)+r*(-.05+.6*Math.sin(phase+j*1.15))-(j===steps?r*2.4:0);
          points.push(p);
          turn+=(R()-.5)*.85;
          const step=.15+.09*R();
          let next=u-side*Math.cos(turn)*step;
          if(side*next<w+.07+r0){
            next=side*(w+.07+r0);turn=(Math.sin(turn)<0?-1:1)*(1.45+.2*R());
          }
          s+=Math.sin(turn)*step;u=next;
        }
        groups.get(id).tube(points,r0,r0*.2,5,1);
      }
    }
    this.merged('vein',groups);
  }
  merged(name,groups){
    for(const [id,m] of groups){
      if(!m.ix.length)continue;
      const mesh=new T.Mesh(m.build(),this.land.mats.ROOT);
      mesh.userData.detail=name;mesh.name='forest-'+name;
      this.land.scene.add(mesh);
      this.meshes.push({mesh,a:id*SEGMENT-3,b:(id+1)*SEGMENT+3,reach:36,cast:0});
    }
  }
  light(){
    const R=rng(646);
    // 透光沿林隙成組，組與組之間保留陰影。
    for(let s=-4;s<this.route.length+40;s+=17+R()*21){
      const side=R()<.5?-1:1,n=2+(R()*3|0);
      for(let k=0;k<n;k++){
        const along=s+R()*7,across=side*(1+R()*6.5);
        // 林場上方是開闊的天空，光束擋在山屋前會像煙。
        if(along>934&&across<2)continue;
        const p=this.ground(along,across);
        const m=new T.Matrix4().makeScale(1.05+R()*1.35,8+R()*5,R()*9);
        m.setPosition(p);
        this.kinds.get('shaft').items.push({s:-p.x,matrix:m,color:paint(0xffffff)});
      }
    }
  }
  finish(){
    const {scene,shadows}=this.land;
    for(const [name,k] of this.kinds){
      const segment=k.reach>100?72:SEGMENT,groups=new Map();
      for(const item of k.items){
        const id=Math.floor(item.s/segment);
        if(!groups.has(id))groups.set(id,[]);
        groups.get(id).push(item);
      }
      for(const list of groups.values()){
        const mesh=new T.InstancedMesh(k.geometry,k.material,list.length);
        let a=Infinity,b=-Infinity;
        list.forEach(({matrix,color,s},i)=>{
          mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color);
          a=Math.min(a,s);b=Math.max(b,s);
        });
        mesh.name='forest-'+name;
        mesh.userData.detail=name;
        if(name==='shaft'){mesh.frustumCulled=false;mesh.renderOrder=20}
        scene.add(mesh);
        const entry={mesh,a,b,reach:k.reach,cast:k.cast??0};
        if(k.cast){
          const sh=entry.shadow=new T.InstancedMesh(k.shadow??k.geometry,k.depth,list.length);
          sh.instanceMatrix=mesh.instanceMatrix;
          shadows.add(sh);
        }
        this.meshes.push(entry);
      }
    }
    // 林下全是靜物。陰影四層和主畫面每幀都會走訪整棵場景樹，不必重算這些固定的矩陣。
    const still=this.land.chunks.flatMap(c=>c.objects);
    for(const e of this.meshes)still.push(e.mesh,...(e.shadow?[e.shadow]:[]));
    for(const o of still){
      o.updateMatrixWorld(true);
      o.matrixAutoUpdate=o.matrixWorldAutoUpdate=false;
    }
    this.pipeline.casters.push({onShadow:level=>{
      for(const e of this.meshes)if(e.shadow)e.shadow.visible=e.near&&level<e.cast;
    }});
  }
  // 材質第一次入鏡才產生顯示卡程式，會讓騎行中途停頓兩百多毫秒。
  // 趁載入時的第一個畫面，每種材質各挑一個物件實際送出繪製，下一幀恢復裁切。
  warm(){
    if(!this.pipeline.r||this.frames>1)return;
    if(this.frames++){
      for(const o of this.warmed)o.frustumCulled=true;
      this.warmed=null;
      return;
    }
    const seen=new Set();
    this.warmed=[];
    for(const o of this.land.scene.children){
      if(!o.isMesh||!o.frustumCulled||o.count===0)continue;
      const key=o.material.uuid+(o.isInstancedMesh?'i':'');
      if(seen.has(key))continue;
      seen.add(key);
      o.visible=true;o.frustumCulled=false;
      this.warmed.push(o);
    }
  }
  update(s){
    for(const e of this.meshes){
      e.near=e.a-s<e.reach&&s-e.b<e.reach;
      e.mesh.visible=e.near;
    }
  }
}
