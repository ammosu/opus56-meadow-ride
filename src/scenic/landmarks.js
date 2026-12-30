import {Vector3,Quaternion,BufferGeometry,Float32BufferAttribute,Color} from 'three';
import {rng} from '../core/noise.js';
import {floorY} from './ground.js';

// 白浪岬。高窗和欄杆繞塔排列，入口朝向自行車道。
export function lighthouse(land){
  const base=land.at(1499,17);
  const P=(x,y,z)=>new Vector3(x,y,z).add(base);
  const white=0xe4e3d4,slate=0x28333a,red=0xbc462c;
  const ring=(y,d,h,c)=>land.place('pole','CONCRETE',P(0,y,0),d,h,d,c);
  ring(0,9,1,0x989280);
  ring(.78,6,.62,slate);
  land.place('beacon','CONCRETE',P(0,8.8,0),5.3,16,5.3,white);
  // 塔身由半徑 2.65 逐漸收至 1.802。窗面跟著錐度，免得只露出四角。
  const radius=y=>2.65-(y-.8)*.053;
  const tilt=Math.atan(.053);
  const east=new Quaternion().setFromAxisAngle(new Vector3(0,0,1),tilt);
  const south=new Quaternion().setFromAxisAngle(new Vector3(1,0,0),-tilt);
  for(let j=0;j<4;j++){
    const y=3.7+3.3*j;
    land.place('box','CONCRETE',P(radius(y),y,0),.13,1.19,.64,slate,east);
    land.place('box','CONCRETE',P(0,y+1.6,radius(y+1.6)),.64,1.19,.13,slate,south);
    land.place('box','CONCRETE',P(radius(y-.62),y-.62,0),.32,.14,.88,white,east);
    land.place('box','CONCRETE',P(0,y+.98,radius(y+.98)),.88,.14,.32,white,south);
  }
  land.place('box','CONCRETE',P(0,1.61,2.57),1.26,2.32,.23,red);
  ring(16.8,5.42,.55,slate);
  ring(17.2,4.9,.25,white);
  ring(18.58,2.8,2.5,slate);
  ring(18.7,2.97,1.52,0xffdb83);
  const radial=(i,r,y)=>P(Math.sin(i*Math.PI/8)*r,y,Math.cos(i*Math.PI/8)*r);
  for(let i=0;i<16;i++){
    land.beam(radial(i,2.5,17),radial(i,2.5,18.36),.082,slate);
    land.beam(radial(i,2.5,18.36),radial(i+1,2.5,18.36),.092,slate);
    if(i%2===0)land.beam(radial(i,1.5,17.8),radial(i,1.5,19.6),.135,slate);
  }
  ring(19.79,3.68,.35,red);
  land.place('cone','CONCRETE',P(0,20.5,0),3.66,1.4,3.66,red);
  ring(21.7,.146,2,slate);
  // 岬角邊緣的低灌木和露出的岩層。
  const random=rng(968);
  for(let j=0;j<146;j++){
    const s=1450+random()*68,u=7+random()*23;
    const p=land.at(s,u);
    if(p.y<0 || p.distanceTo(base)<5)continue;
    const size=1.15+random()*3;
    const rock=p.y<6;
    p.y=floorY(land.route,p.x,p.z)-size*.085;
    if(rock)land.place('reef','REEF',p,size*1.78,size*.83,size,0x625e57,random()*6);
    else land.place('scrub','CROWN',p,size,size*.81,size,random()>.5?0x435b2a:0x536d32,random()*6);
  }
}

// 供林場人員步行的棧道，從騎乘終點以外開始，不侵入車道。
export function walkOffset(s,r){
  const t=Math.min(1,Math.max(0,(s-964)/8.8));
  return 2.11+(7+r.bend(s)-r.bend(978)-2.11)*t*t*(3-2*t);
}
// 沿中心線法向切每一塊梯形踏板。轉彎處內緣不疊面、外緣不開三角縫。
function boardwalk(land){
  const p=[],tint=[],index=[],R=rng(657);
  const z=s=>walkOffset(s,land.route)-land.route.bend(s);
  const at=(s,offset,drop=0)=>{
    const tangent=(z(s+.01)-z(s-.01))/.02;
    const side=offset/Math.hypot(1,tangent);
    const y=38.405+.35*Math.min(1,(s-964)/2.4);
    return new Vector3(-s+tangent*side,y-drop,z(s)+side);
  };
  function face(a,b,c,d,color){
    const n=p.length/3;
    for(const v of [a,b,c,d]){
      p.push(v.x,v.y,v.z);
      tint.push(color.r,color.g,color.b);
    }
    index.push(n,n+1,n+2,n,n+2,n+3);
  }
  const wood=new Color(0x805d3c),edge=wood.clone().multiplyScalar(.46);
  for(let i=0;i<40;i++){
    const s=964+i*.22,t=s+.22;
    const top=new Color(0x996c44).multiplyScalar(.79+.37*R());
    const a=at(s+.007,-.6),b=at(t-.007,-.6),c=at(t-.007,.6),d=at(s+.007,.6);
    const e=at(s+.007,-.6,.11),f=at(t-.007,-.6,.11),g=at(t-.007,.6,.11),h=at(s+.007,.6,.11);
    face(a,b,c,d,top);
    face(a,d,h,e,wood);
    face(b,f,g,c,edge);
    face(a,e,f,b,edge);
    face(c,g,h,d,edge);
    for(const side of [-.46,.46]){
      const low=at(s,side,.167),high=at(t,side,.167);
      land.beam(low,high,.134,0x573823,'box');
      if(i%4===0){
        const foot=low.clone();
        foot.y=floorY(land.route,foot.x,foot.z)-.18;
        land.beam(foot,low,.155,0x533923);
      }
    }
  }
  const geo=new BufferGeometry();
  geo.setAttribute('position',new Float32BufferAttribute(p,3));
  geo.setAttribute('tint',new Float32BufferAttribute(tint,3));
  geo.setIndex(index);
  geo.computeVertexNormals();
  geo.userData.boardwalk=true;
  land.add(geo,'WOOD');
  const front=at(964.02,0,.321);
  const yaw=Math.atan2(z(964.01)-z(963.99),.02);
  land.place('box','ROCK',front,.36,.43,1.22,0x6d695b,yaw);
}
// 林場值班小屋和堆在枕木上的原木。正面朝向來車。
export function forestStation(land){
  const base=land.at(978,-7);
  const P=(x,y,z)=>new Vector3(x,y,z).add(base);
  const box=(x,y,z,w,h,d,color,angle=0,kind='WOOD')=>{
    const rot=new Quaternion().setFromAxisAngle(new Vector3(1,0,0),angle);
    land.place('box',kind,P(x,y,z),w,h,d,color,rot);
  };
  const timber=0x93633d,edge=0x523824,roof=0x334740,trim=0x75482b;
  box(0,.18,0,7,.62,7.4,0x767268,0,'ROCK');
  box(-.5,2,0,5.6,3.2,7,timber);
  for(let i=0;i<11;i++){
    box(-.5,.61+.295*i,0,5.7,.258,7.1,i%3?0x986443:0xae7b51);
  }
  for(const side of [-1,1]){
    for(let j=0;j<10;j++)box(-.5,3.6+j*.144,side*(1.7-j*.17),5.6,.155,3.5-j*.34,timber);
    box(0,4.31,side*2,8.5,.23,4.44,roof,side*.383,'CONCRETE');
    box(4.24,4.28,side*2,.15,.28,4.5,edge,side*.383);
    box(.02,3.465,side*4.02,8.62,.184,.16,edge);
    box(2.34,2.01,side*3.5,.22,3.19,.22,edge);
    box(-3.29,2.01,side*3.5,.22,3.19,.22,edge);
    box(4.01,3.26,side*3.03,.16,.16,1.02,trim,side*.77);
    // 柱腳、廊欄及兩側扶手，階梯正前方保持敞開。
    box(3.97,1.96,side*3.35,.21,3.67,.21,edge);
    box(3.97,.22,side*3.35,.34,.65,.34,0x71685e,0,'ROCK');
    box(3.97,.93,side*1.3,.145,.91,.145,edge);
    box(3.97,1.35,side*2.32,.18,.12,2.17,trim);
    box(3.97,.66,side*2.32,.116,.097,2.08,trim);
    for(let i=0;i<5;i++)box(3.97,1.01,side*(1.64+i*.34),.086,.65,.086,edge);
    box(3.16,1.35,side*3.35,1.64,.12,.17,trim);
    box(2.38,2.04,side*2,.1,1.34,1.62,edge);
    for(const i of [-1,1])for(const j of [-1,1]){
      box(2.45,2.04+j*.291,side*2+i*.35,.06,.51,.63,0xffbd68,0,'WINDOW');
    }
    box(2.45,1.32,side*2,.34,.14,1.86,edge);
    box(2.45,2.76,side*2,.34,.13,1.86,edge);
    // 靠林道的側窗在進入末彎時先露出。
    const x=-.54+side*1.33;
    box(x,2.03,-3.56,1.52,1.36,.1,edge);
    for(const i of [-1,1])for(const j of [-1,1])
      box(x+i*.342,2.03+j*.297,-3.636,.596,.52,.06,0xdda260,0,'WINDOW');
    box(x,1.32,-3.63,1.69,.13,.35,edge);
  }
  box(0,5.16,0,8.7,.16,.36,edge);
  box(4.09,4.27,0,.16,1.45,.17,trim);
  for(const side of [-1,1])box(4.08,4.01,side*.69,.14,.144,1.55,trim,side*.54);
  box(2.4,1.59,0,.12,2.21,1.22,edge);
  box(2.47,1.62,0,.05,2.08,1.03,0x4a6857);
  box(2.506,2.08,0,.032,.82,.76,0x30483d);
  for(const side of [-1,1])box(2.529,2.08,side*.169,.03,.681,.282,0xffc57e,0,'WINDOW');
  box(2.531,1.1,.353,.095,.21,.085,0xb38842,0,'IRON');
  box(2.48,2.75,0,.27,.124,1.38,trim);
  box(3.27,.39,0,2.35,.22,7.44,edge);
  box(4.79,.074,0,.83,.432,2.6,timber);
  box(3.95,3.58,0,.25,.23,7.39,edge);
  boardwalk(land);
  for(const x of [9,12])box(x,.05,1.24,.28,.36,3.36,edge);
  for(let layer=0;layer<3;layer++){
    for(let j=0;j<5-layer;j++){
      // 八角斷面相鄰兩層在斜面接觸，第一層直接落在枕木上。
      const y=.5025+layer*(.545-(Math.SQRT2-1)*.28),z=.09+j*.56+layer*.28;
      const start=P(7.8,y,z),end=P(13+.14*Math.cos(j*5+layer),y,z);
      land.beam(start,end,.545,edge,'pole','BARK');
      land.beam(end,end.clone().add(new Vector3(.019,0,0)),.46,0xd8a86b);
    }
  }
}
