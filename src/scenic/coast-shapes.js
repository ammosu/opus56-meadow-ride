import {BufferGeometry,Float32BufferAttribute,IcosahedronGeometry,Color,Vector3} from 'three';
import {rng} from '../core/noise.js';

// 原創的濱海植物網格。葉面共用 FERN 材質，tone 是逐頂點的明暗。
// roots 標記讓景觀以 130 公尺為限，並只投影到較近的三層陰影圖。
export function geometry(p,index,tone,tint){
  const g=new BufferGeometry();
  g.setAttribute('position',new Float32BufferAttribute(p,3));
  if(tone)g.setAttribute('tone',new Float32BufferAttribute(tone,1));
  if(tint)g.setAttribute('tint',new Float32BufferAttribute(tint,3));
  g.setIndex(index);
  g.computeVertexNormals();
  g.userData.roots=true;
  return g;
}

// 馬鞍藤：葉端凹入成兩瓣，沿貼地的走莖左右互生。
export function creeper(){
  const p=[],ix=[],tone=[],R=rng(4107);
  for(let k=0;k<6;k++){
    const heading=k*1.047+R()*.5,length=.62+R()*.4,curl=(R()-.5)*1.5;
    const at=t=>{
      const a=heading+curl*t;
      return [Math.cos(a)*t*length,.012+.018*Math.sin(t*9+k),Math.sin(a)*t*length,a];
    };
    for(let j=0;j<=4;j++){
      const [x,y,z,a]=at(j/4),n=p.length/3,w=.006;
      p.push(x-Math.sin(a)*w,y,z+Math.cos(a)*w,x+Math.sin(a)*w,y,z-Math.cos(a)*w);
      tone.push(.72,.72);
      if(j<4)ix.push(n,n+1,n+2,n+2,n+1,n+3);
    }
    for(let j=1;j<8;j++){
      const [x,y,z,a]=at((j+.4*R())/7.6),side=j%2?1:-1;
      const yaw=a+side*(.85+R()*.5),size=.105+R()*.062;
      const c=Math.cos(yaw),s=Math.sin(yaw),lift=.02+R()*.035,n=p.length/3;
      const put=(u,v,h,q)=>{
        p.push(x+(c*u-s*v)*size,y+lift+h*size,z+(s*u+c*v)*size);
        tone.push(q);
      };
      const shade=.82+R()*.42;
      put(.08,0,-.12,shade*.7);
      put(.34,-.47,.17,shade);put(.86,-.43,.12,shade*1.18);
      put(.76,0,-.03,shade*.84);
      put(.86,.43,.12,shade*1.18);put(.34,.47,.17,shade);
      ix.push(n,n+1,n+3,n+1,n+2,n+3,n,n+3,n+5,n+3,n+4,n+5);
    }
  }
  return geometry(p,ix,tone);
}

// 淡紫紅的喇叭花，喉部較深。
export function trumpet(){
  const p=[0,0,0],ix=[],tone=[.52];
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5,r=i%2?.5:.44;
    p.push(Math.cos(a)*r,.52+(i%2?.05:0),Math.sin(a)*r);
    tone.push(i%2?1.18:1.02);
    ix.push(0,1+(i+1)%10,1+i);
  }
  return geometry(p,ix,tone);
}

function blade(p,ix,tone,{x=0,y=0,z=0,a,length,rise,droop,width,dark=.5,light=1.2,steps=4,fold=.4}){
  const c=Math.cos(a),s=Math.sin(a),base=p.length/3;
  for(let i=0;i<=steps;i++){
    const t=i/steps,d=length*t*(1-.13*t),h=rise*t-droop*t*t;
    const w=width*(i===steps?0:(.6+1.5*t)*(1-t*t*.88));
    const q=dark+(light-dark)*t;
    p.push(x+c*d-s*w,y+h+w*fold,z+s*d+c*w, x+c*d,y+h,z+s*d, x+c*d+s*w,y+h+w*fold,z+s*d-c*w);
    tone.push(q*1.07,q*.78,q*.96);
    if(i<steps){
      const n=base+i*3;
      ix.push(n,n+1,n+3,n+1,n+4,n+3,n+1,n+2,n+4,n+2,n+5,n+4);
    }
  }
}

// 林投的葉叢：劍葉三列螺旋著生，中段後折垂，心葉直立。
export function pandanus(silhouette=false){
  const p=[],ix=[],tone=[],R=rng(6311);
  for(let i=0;i<30;i++){
    const t=i/29,a=i*2.17+R()*.24,length=.96-.5*t+R()*.12,rise=.42+.62*t+R()*.12;
    if(silhouette&&i%2)continue;
    blade(p,ix,tone,{y:.02+.13*t,a,length,rise,steps:silhouette?2:3,
      droop:.92*(1-t)**1.4+.05,width:silhouette?.045:.031,dark:.38+.2*t,light:1.05+.25*t,fold:.55});
  }
  return geometry(p,ix,tone);
}

// 五節芒：叢生長葉向四周彎垂。花穗另用淺色網格。每段只有一片，投影再取三分之一。
export function silvergrass(silhouette=false){
  const p=[],ix=[],tone=[],R=rng(2297),steps=silhouette?2:3;
  for(let i=0;i<30;i++){
    const a=i*2.4+R()*.5,t=R(),r=.05+R()*.13,yaw=a+R()*.7,rise=.95+R()*.5;
    if(silhouette&&i%3)continue;
    const c=Math.cos(yaw),s=Math.sin(yaw),length=.3+.42*t,droop=.36+.42*t,n=p.length/3;
    for(let j=0;j<=steps;j++){
      const k=j/steps,d=length*k,w=(silhouette?.026:.015)*(.7+1.3*k)*(1-k*k*.94);
      const x=Math.cos(a)*r+c*d,z=Math.sin(a)*r+s*d,y=-.05+rise*k-droop*k*k;
      p.push(x-s*w,y,z+c*w,x+s*w,y+.008,z-c*w);
      tone.push(.4+.86*k,.34+.72*k);
      if(j<steps){const m=n+j*2;ix.push(m,m+1,m+2,m+2,m+1,m+3);}
    }
  }
  return geometry(p,ix,tone);
}
// 路旁草叢：弧形細葉外彎，少數草莖頂著狗尾草般的圓柱穗。
// 占地與高度比照共用的草叢，既有的位置、傾角與遮海高度都不變。
export function foxtail(silhouette=false){
  const p=[],ix=[],R=rng(8196);
  for(let i=0;i<20;i++){
    const a=i*2.4,x=Math.cos(a),z=Math.sin(a),seed=i%5===0,root=.06+R()*.32;
    const h=seed?.84+.24*R():.36+.5*R(),bend=seed?.13:.16+.32*R(),n=p.length/3;
    if(silhouette&&!seed&&i%3)continue;
    const w=seed?.0065:.019,steps=silhouette?1:3;
    const at=t=>[root+bend*t*t,h*(seed?t:t*(1.25-.25*t))];
    for(let j=0;j<steps;j++){
      const t=j/steps,[r,y]=at(t),k=w*(seed?1:1-.45*t*t);
      p.push(x*r-z*k,y,z*r+x*k, x*r+z*k,y,z*r-x*k);
      if(j)ix.push(n+j*2-2,n+j*2-1,n+j*2,n+j*2,n+j*2-1,n+j*2+1);
    }
    const [r,y]=at(1),m=p.length/3;
    p.push(x*r,y,z*r);ix.push(m-2,m-1,m);
    if(!seed||silhouette)continue;
    // 小穗繞著穗軸排列，中段最寬，穗梢朝外微垂。
    for(let j=0;j<15;j++){
      const t=j/15,b=j*2.4+i,c=Math.cos(b),s=Math.sin(b),q=p.length/3;
      const fat=.021*Math.sin(Math.PI*(.2+.74*t))**.7,out=r+.075*t*t+.02*t,lift=y-.012+.15*t-.02*t*t;
      p.push(x*out-s*.011,lift,z*out+c*.011, x*out+s*.011,lift+.004,z*out-c*.011,
        x*(out+.008)+c*fat,lift+.034,z*(out+.008)+s*fat);
      ix.push(q,q+1,q+2);
    }
  }
  return geometry(p,ix);
}

// 近岸礁石：幾組斜節理面切出稜角，再以細碎起伏磨損邊緣。
// 側面朝上收，水線一帶最寬，海面上不會露出懸空的底緣。
export function crag(detail=2){
  const g=new IcosahedronGeometry(1,detail),p=g.attributes.position,R=rng(4421),cuts=[];
  for(let i=0;i<9;i++){
    const a=i*2.4+R()*.7,y=i<5?.1+R()*.3:.55+R()*.35,r=Math.sqrt(1-y*y);
    cuts.push([new Vector3(Math.cos(a)*r,y,Math.sin(a)*r),.29+R()*.2]);
  }
  const d=new Vector3();
  for(let i=0;i<p.count;i++){
    d.fromBufferAttribute(p,i).normalize();
    let k=.64;
    for(const [n,h] of cuts){const c=d.dot(n);if(c>.01)k=Math.min(k,h/c)}
    // 雜訊只取方向，三角面共用的頂點位移相同，網格不會裂開。
    k*=1+.035*Math.sin(d.x*11+d.z*7)*Math.cos(d.z*13-d.y*9)+.03*Math.sin(d.y*23+d.x*17);
    // 側面切面近乎垂直，側看是一刀直邊。基部向外斜出，並隨方位略有進退。
    const foot=Math.min(1,Math.max(0,(.42-d.y)/.7)),flare=1+foot*(.13+.09*Math.sin(d.x*6.1+d.z*4.3)+.05*Math.sin(d.z*9.7-d.x*5.3));
    p.setXYZ(i,d.x*k*flare,d.y*k,d.z*k*flare);
  }
  g.computeVertexNormals();
  return g;
}

// 山坡上的次生林冠：五團大小不一的樹冠擠在一起，底部壓平埋進坡面。只供三十公尺外使用。
export function copse(){
  const [fine,rough]=[1,0].map(k=>new IcosahedronGeometry(1,k).attributes.position),p=[],n=[],R=rng(733),d=new Vector3();
  for(let j=0;j<5;j++){
    const base=j?rough:fine;
    const a=j*2.4+R()*.6,r=j?.42+R()*.2:0,k=j?.36+R()*.2:.58;
    const x=Math.cos(a)*r,z=Math.sin(a)*r,y=j?.06+R()*.2:.3;
    for(let i=0;i<base.count;i++){
      d.fromBufferAttribute(base,i).normalize();
      const q=k*(1+.13*Math.sin(d.x*7+d.y*11+d.z*5+j*2));
      p.push(x+d.x*q,Math.max(-.25,y+d.y*q*.86),z+d.z*q);
      n.push(d.x+x*.6,d.y+.35,d.z+z*.6);
    }
  }
  const g=new BufferGeometry();
  g.setAttribute('position',new Float32BufferAttribute(p,3));
  g.setAttribute('normal',new Float32BufferAttribute(n,3));
  return g;
}

// 林投的聚合果：核果擠成球，瓣頂微凸而色淺，瓣縫深陷。
export function screwfruit(){
  const p=[],ix=[],tone=[],count=34;
  for(let i=0;i<count;i++){
    const y=1-(i+.5)*2/count,r=Math.sqrt(1-y*y),a=i*2.39996,axis=new Vector3(Math.cos(a)*r,y,Math.sin(a)*r);
    const u=new Vector3(0,1,0).cross(axis).normalize(),v=axis.clone().cross(u),n=p.length/3,shade=.86+.28*((i*7)%5)/4;
    const put=(k,e,d,q)=>{
      const o=axis.clone().multiplyScalar(d).addScaledVector(u,Math.cos(e)*k).addScaledVector(v,Math.sin(e)*k);
      p.push(o.x*.5,o.y*.56,o.z*.5);tone.push(q*shade);
    };
    put(0,0,1.03,1.2);
    for(let j=0;j<6;j++)put(.2,j*Math.PI/3,.965,.96);
    for(let j=0;j<6;j++)put(.27,j*Math.PI/3,.82,.3);
    for(let j=0;j<6;j++){
      const k=(j+1)%6;
      ix.push(n,n+1+j,n+1+k, n+1+j,n+7+j,n+1+k, n+1+k,n+7+j,n+7+k);
    }
  }
  return geometry(p,ix,tone);
}

// 穗軸向同一側微垂，細長小穗順著軸往上斂，不張開成羽毛球。
export function plume(){
  const p=[],ix=[],tone=[],R=rng(911);
  for(let k=0;k<5;k++){
    const a=k*2.4+R(),lean=.1+R()*.2,h=1+R()*.3,dx=Math.cos(a),dz=Math.sin(a);
    const axis=t=>[dx*lean*(.6+.75*t*t),h-.08+.34*t-.07*t*t,dz*lean*(.6+.75*t*t)];
    const n=p.length/3,w=.004,[tx,ty,tz]=axis(0);
    p.push(-dz*w,.2,dx*w, dz*w,.2,-dx*w, tx-dz*w,ty,tz+dx*w, tx+dz*w,ty,tz-dx*w);
    tone.push(.45,.45,.7,.7);ix.push(n,n+1,n+2,n+2,n+1,n+3);
    for(let j=0;j<16;j++){
      const t=j/17,b=j*2.4+a,[x,y,z]=axis(t),l=.062*(1-.5*t)*(.7+.6*R()),m=p.length/3;
      const cx=Math.cos(b),cz=Math.sin(b),rise=.085+.03*R();
      p.push(x-cz*.006,y,z+cx*.006, x+cz*.006,y+.006,z-cx*.006, x+cx*l+dx*.022,y+rise,z+cz*l+dz*.022);
      tone.push(.78,.9,1.2);ix.push(m,m+1,m+2);
    }
  }
  return geometry(p,ix,tone);
}

// 草海桐：匙形厚葉聚在枝端成輪，低矮成團，迎風面較密。
export function scaevola(){
  const p=[],ix=[],tone=[],R=rng(5077),count=38;
  for(let k=0;k<count;k++){
    const a=k*2.4,r=Math.sqrt((k+.5)/count)*.49;
    const x=Math.cos(a)*r+R()*.05,z=Math.sin(a)*r+R()*.05,y=.44*Math.sqrt(1-(r/.56)**2)+R()*.1;
    const shade=.5+.66*(y/.5)+R()*.2;
    for(let j=0;j<6;j++){
      const b=j*1.047+k,l=.07+R()*.03,w=.021,c=Math.cos(b),s=Math.sin(b),n=p.length/3;
      const up=.03+R()*.045;
      p.push(x,y,z, x+c*l*.62-s*w,y+up,z+s*l*.62+c*w, x+c*l,y+up*.72,z+s*l, x+c*l*.62+s*w,y+up,z+s*l*.62-c*w);
      tone.push(shade*.55,shade*1.05,shade*1.24,shade*.96);
      ix.push(n,n+1,n+2,n,n+2,n+3);
    }
  }
  return geometry(p,ix,tone);
}

// 覆在灌叢外層的小葉簇。分布比照共用灌叢的主球，枝端朝外，葉尖受光、叢底轉暗。
export function sprays(){
  const p=[],ix=[],tone=[],R=rng(7741),count=130;
  for(let k=0;k<count;k++){
    const y=1-(k+R())/count*1.25,r=Math.sqrt(Math.max(0,1-y*y)),a=k*2.39996+R()*.5;
    const axis=new Vector3(Math.cos(a)*r,y,Math.sin(a)*r),d=.66+(R()-.45)*.12;
    const u=new Vector3(0,1,0).cross(axis).normalize(),v=axis.clone().cross(u);
    const root=axis.clone().multiplyScalar(d).multiply(new Vector3(1,.88,1)),shade=.5+.42*(y+.25)+R()*.26;
    for(let j=0;j<3;j++){
      const e=j*2.1+R(),out=axis.clone().multiplyScalar(.5+R()*.5).addScaledVector(u,Math.cos(e)).addScaledVector(v,Math.sin(e)).normalize();
      const side=out.clone().cross(axis).normalize(),l=.085+R()*.05,w=.021+R()*.008,n=p.length/3;
      const mid=root.clone().addScaledVector(out,l*.55),tip=root.clone().addScaledVector(out,l);
      const b=mid.clone().addScaledVector(side,w),c=mid.clone().addScaledVector(side,-w);
      p.push(...root.toArray(),...b.toArray(),...tip.toArray(),...c.toArray());
      tone.push(shade*.6,shade*1.04,shade*1.2,shade*.92);
      ix.push(n,n+1,n+2,n,n+2,n+3);
    }
  }
  return geometry(p,ix,tone);
}

// 腎蕨：狹長羽葉由中心散開，羽片短而密，末端下垂。
export function swordfern(){
  const p=[],ix=[],tone=[],R=rng(3719);
  for(let k=0;k<9;k++){
    const a=k*2.4+R()*.5,c=Math.cos(a),s=Math.sin(a),length=.62+R()*.36,lift=.5+R()*.45;
    const at=t=>[length*t*(1-.12*t),lift*t*1.5-lift*1.28*t*t];
    for(let j=1;j<10;j++){
      const t=j/10,[d,y]=at(t),[e,h]=at(t+.075),w=.082*Math.sin(Math.PI*(.12+.86*t))**.7;
      for(const side of [-1,1]){
        const n=p.length/3,tip=d+.035,sx=-s*side*w,sz=c*side*w;
        p.push(c*d,y,s*d, c*e,h,s*e, c*tip+sx,(y+h)/2-.018,s*tip+sz);
        tone.push(.52+.3*t,.72+.4*t,.95+.35*t);
        ix.push(n,n+1,n+2);
      }
    }
  }
  return geometry(p,ix,tone);
}

// 山蘇：帶狀長葉輻射叢生，葉緣起伏、中肋深色。外輪拱起後下垂，心葉直立而短。
export function nestfern(silhouette=false){
  const p=[],ix=[],tone=[],R=rng(6047),count=12,steps=silhouette?2:4;
  for(let i=0;i<count;i++){
    const t=i/(count-1),a=i*2.4+R()*.4,length=.86-.42*t+R()*.12,rise=.52+.5*t+R()*.1,droop=.72*(1-t)**1.3+.06;
    const phase=R()*6.28,wide=.072-.022*t,c=Math.cos(a),s=Math.sin(a),n=p.length/3;
    if(silhouette&&i%2)continue;
    for(let j=0;j<=steps;j++){
      const k=j/steps,d=.03+length*k*(1-.16*k),y=-.04+rise*k-droop*k*k;
      // 基部窄、中段最寬，末端收尖。兩緣的起伏錯開，葉面不是一條平帶。
      const w=j===steps?0:wide*(.32+1.5*k-1.05*k*k),l=.022*Math.sin(k*11+phase),r=.022*Math.sin(k*11+phase+2);
      const q=(.5+.62*k)*(.92+.16*((i*5)%7)/6);
      p.push(c*d-s*w,y+.35*w+l,s*d+c*w, c*d,y,s*d, c*d+s*w,y+.35*w+r,s*d-c*w);
      tone.push(q*1.06,q*.62,q*.94);
      if(j<steps){
        const m=n+j*3;
        ix.push(m,m+1,m+3,m+1,m+4,m+3,m+1,m+2,m+4,m+2,m+5,m+4);
      }
    }
  }
  return geometry(p,ix,tone);
}

// 台灣百合：細莖斜出，狹葉沿莖互生，頂端一到三朵外翻的長喇叭花。
// 莖葉與花分成兩份網格，位置取自同一組亂數，花托一定接在莖頂。
export function lily(bloom=false){
  const p=[],ix=[],tone=[],R=rng(8263);
  for(let k=0;k<3;k++){
    const a=k*2.1+R()*.8,r=.05+R()*.08,h=.62+R()*.36,lean=.1+R()*.16,c=Math.cos(a),s=Math.sin(a);
    const stem=t=>[c*(r+lean*t*t),h*t-.03,s*(r+lean*t*t)];
    if(!bloom){
      const n=p.length/3;
      for(let j=0;j<=4;j++){
        const [x,y,z]=stem(j/4),w=.006;
        p.push(x-s*w,y,z+c*w,x+s*w,y,z-c*w);tone.push(.7+.08*j,.6+.08*j);
        if(j<4){const m=n+j*2;ix.push(m,m+1,m+2,m+2,m+1,m+3)}
      }
      for(let j=0;j<13;j++){
        const [x,y,z]=stem(.1+j*.062);
        blade(p,ix,tone,{x,y,z,a:j*2.4+k,length:.17-.007*j,rise:.07,droop:.075,width:.0075,steps:2,dark:.6,light:1.1,fold:.3});
      }
    }
    const [tx,ty,tz]=stem(1),heads=1+(k+1)%3;
    for(let j=0;j<heads;j++){
      // 花筒略高於水平，朝外微垂，六瓣在口緣外翻。
      const b=a+(j-(heads-1)/2)*1.5,dx=Math.cos(b),dz=Math.sin(b),n=p.length/3;
      if(!bloom)continue;
      const ring=(d,rad,back,q)=>{
        for(let i=0;i<12;i++){
          const e=i*Math.PI/6,f=rad*(i%2?.66:1),u=Math.cos(e)*f,v=Math.sin(e)*f,l=d-(i%2?0:back);
          p.push(tx+dx*l-dz*u,ty+.12*l+v,tz+dz*l+dx*u);tone.push(q*(i%2?.88:1.06));
        }
      };
      ring(0,.009,0,.5);ring(.118,.029,0,.98);ring(.155,.075,.018,1.2);
      for(let m=0;m<2;m++)for(let i=0;i<12;i++){
        const u=n+m*12+i,v=n+m*12+(i+1)%12;
        ix.push(u,v,u+12,v,v+12,u+12);
      }
    }
  }
  return geometry(p,ix,tone);
}

// 小零件收在同一份網格，避免每種管口、螺栓各增加一次繪製。
export class Kit {
  constructor(){this.p=[];this.ix=[];this.tint=[];}
  quad(a,b,c,d,hex,shade=1){
    const n=this.p.length/3,color=new Color(hex).multiplyScalar(shade);
    for(const v of [a,b,c,d]){this.p.push(v.x,v.y,v.z);this.tint.push(color.r,color.g,color.b);}
    this.ix.push(n,n+1,n+2,n,n+2,n+3);
  }
  // axis 是向外的單位方向。封口顏色另給，管口以深色內面表現孔洞。
  tube(center,axis,radius,length,hex,cap=hex,sides=8){
    const w=axis.clone().normalize(),u=new Vector3(0,1,0);
    if(Math.abs(w.y)>.9)u.set(1,0,0);
    u.cross(w).normalize();
    const v=w.clone().cross(u),point=(i,d,k=1)=>center.clone().addScaledVector(w,d)
      .addScaledVector(u,Math.cos(i*Math.PI*2/sides)*radius*k)
      .addScaledVector(v,Math.sin(i*Math.PI*2/sides)*radius*k);
    const end=center.clone().addScaledVector(w,length*(cap===hex?1:.4));
    for(let i=0;i<sides;i++){
      this.quad(point(i,0),point(i+1,0),point(i+1,length),point(i,length),hex);
      const k=cap===hex?1:.74;
      if(k<1)this.quad(point(i,length),point(i+1,length),point(i+1,length,k),point(i,length,k),hex,1.1);
      this.quad(end,point(i,cap===hex?length:length*.98,k),point(i+1,cap===hex?length:length*.98,k),end,cap);
    }
  }
  build(name=''){
    const g=geometry(this.p,this.ix,null,this.tint);
    g.name=name;
    return g;
  }
}
