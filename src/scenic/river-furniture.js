import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {worldMat} from '../render/glsl.js';
import {rng} from '../core/noise.js';
import {parkedParts,paints} from './river-parked.js';
import {floorY} from './ground.js';
import {material} from './materials.js';
import {crossings,underDeck} from './bridges.js';

// 河濱設施。全部放在路緣之外，並避開既有的路樹和灌叢。
const steel=0x4a5254,galvanized=0x8c9290,blue=0x174f86,white=0xe8e5da,wood=0x8a6440;
const benches=[34,214,366,452,596,756,872,1012,1132];
export const buoys=[62.5,232.5,417.5,612.5,787.5,957.5,1117.5];

const lampVS=/* glsl */`
out vec3 vW,vN,vColor;
void main(){
  vec4 w=instanceMatrix*vec4(position,1.);
  vColor=instanceColor;
  vW=w.xyz;vN=normalize(mat3(instanceMatrix)*normal);
  gl_Position=projectionMatrix*viewMatrix*w;
}`;
const lampFS=/* glsl */`
in vec3 vW,vN,vColor;
void main(){
  // 天色仍亮，燈罩只透出剛點亮的暖光。遠方的燈只剩幾個像素，不分燈罩朝向。
  float down=max(smoothstep(.2,-.8,normalize(vN).y),smoothstep(60.,150.,distance(vW,uCam)));
  oC=vec4(aerial(vColor*mix(vec3(.62,.5,.34),vec3(2.1,1.42,.74),down),vW),1.);
}`;
export const lampMaterial=()=>worldMat({vs:lampVS,fs:lampFS,defines:{RIVER_LAMP:1}});
const lens=new T.BoxGeometry();
lens.userData.reach=300;
export const fitting=new T.BoxGeometry();
fitting.userData.reach=210;
export const roundel=new T.CylinderGeometry(.5,.5,1,28);
roundel.userData.reach=210;

// 四段橘色浮體之間各露出一截白色反光布。
function ring(offset,arc,tube){
  const list=[0,1,2,3].map(i=>new T.TorusGeometry(.29,tube,7,arc>.6?7:3,arc).rotateZ(i*Math.PI/2+offset));
  const g=mergeGeometries(list);
  g.userData.reach=130;
  return g;
}
const float_=ring(.2,1.17,.058),cloth=ring(-.2,.4,.0615);

// 欄杆柱腳：四支錨栓各有六角螺帽與露出的牙條，外加兩片加勁板。
const anchors=(()=>{
  const list=[],part=(g,x,y,z)=>list.push(g.toNonIndexed().translate(x,y,z));
  for(const x of [-.056,.056])for(const z of [-.056,.056]){
    part(new T.CylinderGeometry(.0105,.0135,.016,6),x,.2145,z);
    part(new T.CylinderGeometry(.005,.005,.014,4),x,.2295,z);
  }
  for(const a of [0,1]){
    // 三角加勁板，直角邊貼著立柱與底板。
    const fin=new T.BufferGeometry(),p=[],t=.004;
    for(const s of [-1,1]){
      const v=[[s*.03,.206],[s*.066,.206],[s*.03,.252]];
      for(const [side,order] of [[1,[0,1,2]],[-1,[0,2,1]]])
        for(const i of s>0?order:[...order].reverse()){
          const [q,y]=v[i];
          p.push(...(a?[side*t,y,q]:[q,y,side*t]));
        }
    }
    fin.setAttribute('position',new T.Float32BufferAttribute(p,3));
    fin.computeVertexNormals();
    fin.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));
    list.push(fin);
  }
  const g=mergeGeometries(list);
  g.userData.reach=56;
  return g;
})();
// 基座與收邊石之間的灌漿斜腳。高度為一，由實例縮放成幾公分。
const grout=new T.CylinderGeometry(.5,.7,1,4,1,true).rotateY(Math.PI/4).toNonIndexed();
grout.computeVertexNormals();
grout.userData.reach=110;

// 七段字形，供里程樁使用。順序為上、右上、右下、下、左下、左上、中。
const digits=['1111110','0110000','1101101','1111001','0110011','1011011','1011111','1110000','1111111','1111011'];

// 局部座標：x 沿路、z 朝堤坡、y 向上。
export function frame(land,s,u,y){
  const r=land.route,yaw=-r.yaw(s)-Math.PI/2;
  const turn=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),yaw);
  const origin=new T.Vector3(-s,y,-r.bend(s)-u);
  const at=(x,h,z)=>new T.Vector3(x,h,z).applyQuaternion(turn).add(origin);
  const box=(x,h,z,w,t,d,hex,kind='IRON',shape='box',tilt)=>
    // fitting 是帶可見距離的方盒，遠處的小零件不再佔用繪圖與投影。
    land.place(shape==='box'?'fitting':shape,kind,at(x,h,z),w,t,d,hex,tilt?turn.clone().multiply(tilt):turn);
  const rod=(a,b,d,hex,kind='IRON')=>land.beam(at(...a),at(...b),d,hex,'tube',kind);
  // 石材沿用欄杆基座的批次，不另外增加繪圖次數。單塊高度保持在 .4 公尺以下。
  const stone=(x,h,z,w,t,d,hex)=>land.place('box','ROCK',at(x,h,z),w,t,d,hex,turn);
  return {at,box,rod,stone,turn};
}

// 找出離樹幹與灌叢最遠、地面起伏又最小的位置。
function clearance(land,s,u){
  const x=-s,z=-land.route.bend(s)-u;
  let gap=9;
  for(const [tx,tz,k] of land.trees)gap=Math.min(gap,Math.hypot(tx-x,tz-z)-.36*k);
  for(const [bx,bz,k] of land.bushes)gap=Math.min(gap,Math.hypot(bx-x,bz-z)-1.15*k);
  return gap;
}
function relief(land,s,u0,u1,half){
  const r=land.route;
  let low=Infinity,high=-Infinity;
  for(let q=s-half;q<=s+half+.01;q+=half/4)for(let i=0;i<=5;i++){
    const u=u0+(u1-u0)*i/5,y=floorY(r,-q,-r.bend(q)-u)-r.level(s);
    low=Math.min(low,y);high=Math.max(high,y);
  }
  return {low,high};
}
function choose(from,to,score){
  let best,value=Infinity;
  for(let s=from;s<=to;s+=.5){
    const v=score(s);
    if(v<value){value=v;best=s}
  }
  return {s:best,value};
}

function bench(land,s,blocks,board,bikes){
  const r=land.route,w=r.width,y=r.level(s),{low,high}=relief(land,s,-w-.24,-w-2.1,2.5);
  // 平台頂面高過最凸的草坡，底部埋到最低點以下。
  const top=Math.max(.035,high+.035),deep=top-low+.2;
  const {at,box,rod,turn}=frame(land,s,-w-1.17,y+top);
  // 每塊板各自跟著彎道轉向，長平台的邊角才不會切進收邊。
  for(let i=-2;i<=2;i++){
    const slab=frame(land,s-i*1.004,-w-1.19,y+top);
    slab.stone(0,-.035,0,.998,.07,1.86,i%2?0xa9a294:0xb3ab9b);
    // 側牆逐層疊砌，每層高度相近，接縫由錯開的石色區分。
    const rows=Math.ceil(deep/.27),h=deep/rows;
    for(let k=0;k<rows;k++)
      slab.stone(0,-.07-(k+.5)*h,0,.992,h-.008,1.81-.012*(k%2),[0x99917f,0x8d8677,0xa1998a][(i+k*2+6)%3]);
  }
  // 平台較高時，前緣加一階窄踏板，分段貼著收邊。
  if(top>.15)for(let i=-1;i<=1;i++)
    frame(land,s-i*.72,-w-.23,y).stone(0,top*.25-.05,0,.71,Math.min(.39,top*.5+.1),.1,0xa39c8e);
  // 坐面朝河。鑄鐵椅腳、五根坐板與兩根靠背板。
  for(const x of [-.72,.72]){
    rod([x,0,.05],[x,.41,.08],.055,steel);
    rod([x,0,.52],[x,.41,.49],.055,steel);
    rod([x,.41,.03],[x,.41,.54],.05,steel);
    rod([x,.41,.52],[x,.84,.66],.05,steel);
    rod([x,.41,.06],[x,.62,.05],.034,steel);
    rod([x,.62,.03],[x,.62,.56],.04,steel);
  }
  for(let i=0;i<4;i++)box(0,.447,.09+i*.122,1.76,.036,.1,wood,'WOOD');
  const lean=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),.31);
  for(const h of [.6,.755])box(0,h,.565+(h-.6)*.33,1.76,.1,.032,wood,'WOOD','box',lean);
  // 平台一端是不鏽鋼倒 U 形車架。
  for(let i=0;i<2;i++){
    const x=1.42+i*.66;
    rod([x,0,-.42],[x,.7,-.42],.05,galvanized);
    rod([x,0,.32],[x,.7,.32],.05,galvanized);
    rod([x,.7,-.42],[x,.7,.32],.05,galvanized);
    rod([x,.36,-.42],[x,.36,.32],.032,galvanized);
  }
  // 單車靠著車架停放，車頭朝河或朝坡，微微傾向車架。
  const pick=rng(s*10|0);
  for(const x of [1.33,1.99]){
    if(pick()<.42)continue;
    const back=pick()<.4,lean=back?.045:-.045;
    const q=turn.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(0,(back?Math.PI:0)+(pick()-.5)*.12,lean)));
    bikes.push([new T.Matrix4().compose(at(x,.002,.07+(pick()-.5)*.1),q,new T.Vector3(1,1,1)),
      new T.Color(paints[pick()*paints.length|0])]);
  }
  if(board){
    // 路線圖牌面向來車，畫出河道、步道和目前位置。
    const turn=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),.62);
    const c=[-1.92,0,.4],face=(x,h,z)=>{
      const q=new T.Vector3(x,h,z).applyQuaternion(turn);
      return [c[0]+q.x,q.y,c[2]+q.z];
    };
    for(const x of [-.41,.41])rod(face(x,0,0),face(x,1.72,0),.06,steel);
    const plate=(x,h,z,a,b,t,hex)=>box(...face(x,h,z),a,b,t,hex,'IRON','box',turn);
    plate(0,1.28,0,.96,.72,.045,0x2f4b45);
    plate(0,1.27,.027,.88,.62,.008,0xd7d2bd);
    for(let i=0;i<8;i++){
      const x=-.36+i*.103,bend=.05*Math.sin(i*.9);
      plate(x,1.22+bend,.034,.11,.12,.006,0x6d9fb4);
      plate(x,1.33+bend,.035,.108,.017,.006,0xb4553a);
    }
    for(let i=0;i<4;i++)plate(-.25+i*.15,1.49,.034,.1,.018,.006,0x56605c);
    plate(-.02,1.345,.04,.036,.036,.008,0xe0ac2f);
    plate(0,1.67,.0,1.02,.05,.13,0x2f4b45);
  }
  blocks.push({s0:s-2.75,s1:s+2.75,u0:-w-2.3,u1:-w-.1,deck:{s,y:y+top}});
}

function lamp(land,s,heads,blocks){
  const r=land.route,u=-r.width-.82,y=floorY(r,-s,-r.bend(s)-u);
  const {at,rod,stone,turn}=frame(land,s,u,y);
  stone(0,-.07,0,.36,.39,.36,0x9a948a);
  land.place('fitting','IRON',at(0,.145,0),.25,.035,.25,0x596164,turn);
  rod([0,.1,0],[0,.92,0],.155,steel);
  rod([0,.9,0],[0,4.65,0],.098,steel);
  const arc=[[0,4.63,0],[0,5.02,-.13],[0,5.22,-.42],[0,5.27,-.86]];
  for(let i=0;i<3;i++)rod(arc[i],arc[i+1],.072,steel);
  land.place('fitting','IRON',at(0,5.29,-1.03),.2,.072,.52,steel,turn);
  heads.push([new T.Matrix4().compose(at(0,5.246,-1.05),turn,new T.Vector3(.145,.03,.42)),new T.Color(0xffffff)]);
  blocks.push({s0:s-.26,s1:s+.26,u0:u-.26,u1:u+.26});
}

function marker(land,s,blocks){
  const r=land.route,u=-r.width-.5,y=floorY(r,-s,-r.bend(s)-u);
  const {box,stone}=frame(land,s,u,y);
  for(let i=0;i<3;i++)stone(0,-.03+i*.327,0,.15,.328,.2,0xb9b3a4);
  stone(0,.81,0,.166,.05,.216,0x8e887c);
  // 正反兩面都有字，從任一方向騎來都能讀。
  for(const side of [-1,1]){
    box(side*.078,.6,0,.006,.31,.168,blue);
    const text=[String(s/1000|0),'.',String(s/100%10|0)];
    let across=.058*side;
    for(const c of text){
      if(c==='.'){box(side*.083,.545,across,.004,.017,.017,white);across-=.03*side;continue}
      const cell=digits[+c],h=.052,d=.027;
      const mark=(on,dy,dz,t,q)=>{if(on==='1')box(side*.083,.6+dy,across-dz*side,.004,t,q,white)};
      mark(cell[0],h,0,.014,.05);mark(cell[1],h/2,d,h,.014);mark(cell[2],-h/2,d,h,.014);
      mark(cell[3],-h,0,.014,.05);mark(cell[4],-h/2,-d,h,.014);mark(cell[5],h/2,-d,h,.014);
      mark(cell[6],0,0,.014,.05);
      across-=.066*side;
    }
    box(side*.083,.7,0,.004,.02,.12,white);
  }
  blocks.push({s0:s-.22,s1:s+.22,u0:u-.24,u1:u+.24});
}

function sign(land,s,kind,blocks){
  const r=land.route,u=-r.width-.72,y=floorY(r,-s,-r.bend(s)-u);
  const {at,box,rod,turn}=frame(land,s,u,y);
  rod([0,-.35,0],[0,2.42,0],.06,galvanized);
  // 局部 +x 指向起點，也就是騎士來的方向。
  const facing=turn.clone().multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),Math.PI/2));
  const px=.045;
  if(kind==='bike'){
    land.place('roundel','IRON',at(px,2.12,0),.6,.02,.6,white,facing);
    land.place('roundel','IRON',at(px+.008,2.12,0),.56,.02,.56,blue,facing);
    const x=px+.022,line=(a,b)=>rod([x,2.1+a[1],a[0]],[x,2.1+b[1],b[0]],.02,white);
    for(const c of [-.115,.115])for(let i=0;i<9;i++){
      const p=k=>[c+.076*Math.cos(k*Math.PI/4.5),-.035+.076*Math.sin(k*Math.PI/4.5)];
      line(p(i),p(i+1));
    }
    line([.115,-.035],[.015,-.035]);line([.115,-.035],[.05,.065]);line([.015,-.035],[.05,.065]);
    line([.05,.065],[-.075,.07]);line([.015,-.035],[-.075,.07]);line([-.115,-.035],[-.065,.12]);
    line([.05,.065],[.06,.095]);line([-.065,.12],[-.02,.12]);
  }else{
    const diamond=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),Math.PI/4);
    box(px,2.08,0,.018,.5,.5,0x24241f,'IRON','box',diamond);
    box(px+.006,2.08,0,.018,.465,.465,0xe5ab25,'IRON','box',diamond);
    // 往左或往右的彎道箭頭。z 為正是騎士左側。
    const side=kind==='left'?1:-1,x=px+.02;
    const path=[[0,-.17],[0,-.03],[.035*side,.045],[.115*side,.095]];
    for(let i=0;i<3;i++)rod([x,2.08+path[i][1],path[i][0]],[x,2.08+path[i+1][1],path[i+1][0]],.036,0x24241f);
    rod([x,2.08+.13,.05*side],[x,2.08+.1,.135*side],.034,0x24241f);
    rod([x,2.08+.02,.115*side],[x,2.08+.1,.135*side],.034,0x24241f);
  }
  blocks.push({s0:s-.2,s1:s+.2,u0:u-.2,u1:u+.2});
}

// 堤坡石階。踏面很長，順著草坡走到堤頂，左右各有一段扶手。
const climbs=[188,548,934];
export const levee=33.6;
function climb(land,s,blocks){
  const r=land.route,w=r.width,tread=.72;
  let top;
  const tops=[];
  for(let u=w+.62;u<levee-.4;u+=tread){
    const y=floorY(r,-s,-r.bend(s)+u);
    // 遇到小凹地時最多降一階，石塊底部仍埋進土裡。
    top=top===undefined?Math.max(y+.05,r.level(s)+.02):Math.max(y+.05,top-.13);
    const f=frame(land,s,-u,top),shade=[0xa49d8d,0x968f80,0xada697][(u*7|0)%3];
    f.stone(0,-.17,0,1.56,.34,tread+.03,shade);
    // 靠路一側的防滑條，兩端留邊。
    f.stone(0,.001,-tread/2+.075,1.36,.01,.055,0x5d584f);
    tops.push([u,top]);
  }
  // 兩側的矮擋牆沿坡傾斜，每三階一塊，收住踏面的端頭。
  for(let i=0;i<tops.length-1;i+=3){
    const [u0,y0]=tops[i],[u1,y1]=tops[Math.min(tops.length-1,i+3)];
    const run=u1-u0,f=frame(land,s,-(u0+u1)/2,(y0+y1)/2);
    const tilt=f.turn.clone().multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-Math.atan2(y1-y0,run)));
    for(const side of [-1,1])
      land.place('box','ROCK',f.at(side*.855,-.1,0),.15,.37,Math.hypot(run,y1-y0)+.02,i%2?0x8c8678:0x989183,tilt);
  }
  for(const side of [-1,1]){
    const posts=tops.filter((_,i)=>i>2&&i%4===3&&i<30);
    posts.forEach(([u,y],i)=>{
      const f=frame(land,s,-u,0),x=side*.74;
      f.rod([x,y-.1,0],[x,y+.88,0],.05,steel);
      const next=posts[i+1];
      if(next)for(const h of [.88,.46])f.rod([x,y+h,0],[x,next[1]+h,next[0]-u],h>.8?.055:.034,steel);
    });
  }
  blocks.push({s0:s-1.05,s1:s+1.05,u0:-levee,u1:-w-.2});
}

// 堤頂胸牆，逐層砌石加壓頂。橋下和石階口留空。
function parapet(land,a,b,openings){
  const r=land.route;
  for(let s=a+2;s<b;s+=4){
    if(crossings.some(c=>Math.abs(c-s)<10))continue;
    // 石階口所在的一段只砌到開口邊緣。
    const gap=openings.find(o=>Math.abs(o-s)<3.1);
    const parts=gap===undefined?[[s-2.03,s+2.03]]:[[s-2.03,gap-1.1],[gap+1.1,s+2.03]];
    for(const [from,to] of parts){
      const length=to-from,mid=(from+to)/2;
      if(length<.3)continue;
      const y=floorY(r,-mid,-r.bend(mid)+levee),f=frame(land,mid,-levee,y);
      for(let k=0;k<2;k++)f.stone(0,.02+k*.39,0,length,.385,.42,[0x8f897c,0x9a9486,0x857f73][((s+80)/4+k*2|0)%3]);
      f.stone(0,.66,0,length+.02,.11,.56,0xaaa394);
    }
  }
}

export function riverFurniture(land,a,b){
  const r=land.route,w=r.width,blocks=[],heads=[],bikes=[],inside=s=>s>=a&&s<b&&s<r.length+1;
  const taken=(s,k)=>blocks.some(q=>s>q.s0-k&&s<q.s1+k);

  for(const [i,nominal] of benches.entries()){
    if(!inside(nominal))continue;
    const spot=choose(Math.max(a+3,nominal-19),Math.min(b-3,nominal+19),s=>{
      if(crossings.some(c=>Math.abs(c-s)<13))return Infinity;
      const {low,high}=relief(land,s,-w-.24,-w-2.1,2.5);
      const gap=Math.min(...[-2,-1,0,1,2].map(d=>clearance(land,s+d*1.15,-w-1.2)));
      return Math.max(0,high-.12)*7+Math.max(0,-.3-low)*5+Math.max(0,.95-gap)*4+Math.abs(s-nominal)*.012;
    });
    if(spot.value<2.4)bench(land,spot.s,blocks,i%3===0,bikes);
  }
  const trunks=(land.batches.get('trunk:BARK')??[]).map(([{elements:e}])=>[-e[12],-e[14]-r.bend(-e[12])]);
  const openings=[];
  for(const nominal of climbs){
    if(!inside(nominal))continue;
    const spot=choose(Math.max(a+2,nominal-26),Math.min(b-2,nominal+26),s=>{
      if(taken(s,1.3)||crossings.some(c=>Math.abs(c-s)<14))return Infinity;
      let gap=9;
      for(let u=3;u<10;u+=1)gap=Math.min(gap,clearance(land,s,-u));
      for(const [q,u] of trunks)if(u<-9)gap=Math.min(gap,Math.abs(q-s)-.7);
      return Math.max(0,1-gap)+.002*Math.abs(s-nominal);
    });
    if(spot.value<.9){climb(land,spot.s,blocks);openings.push(spot.s)}
  }
  parapet(land,a,b,openings);
  for(let s=100;s<r.length;s+=100)if(inside(s)){
    // 里程不能挪動。遇到樹幹時樁位留空，不讓兩者重疊。
    if(clearance(land,s,-w-.5)>-.35&&!taken(s,.3))marker(land,s,blocks);
  }
  for(const c of crossings)if(inside(c-38)){
    const spot=choose(c-46,c-30,s=>taken(s,.6)?Infinity:Math.max(0,1.3-clearance(land,s,-w-.72)));
    if(spot.value<1.1)sign(land,spot.s,'bike',blocks);
  }
  for(let s=Math.ceil(a/20)*20;s<b;s+=20){
    if(s<30||s>r.length-60||(s/20)%4!==1)continue;
    const turn=r.yaw(s+42)-r.yaw(s+10);
    if(Math.abs(turn)<.1)continue;
    const spot=choose(Math.max(a,s-9),Math.min(b-.5,s+9),q=>taken(q,.7)||underDeck(q)?Infinity:Math.max(0,1.2-clearance(land,q,-w-.72)));
    if(spot.value<.9)sign(land,spot.s,turn<0?'left':'right',blocks);
  }
  for(let s=a+4;s<b;s+=40){
    const spot=choose(s,Math.min(b-1,s+31),q=>{
      if(taken(q,.8)||crossings.some(c=>Math.abs(c-q)<11))return Infinity;
      return Math.max(0,2.6-clearance(land,q,-w-.82))+.004*Math.abs(q-s-16);
    });
    if(spot.value<2.2&&(spot.s>4||spot.s<-8))lamp(land,spot.s,heads,blocks);
  }

  // 護欄：立柱束環、扶手接頭與面向來車的反光片。
  const bolts=[],skirts=[],tint=rng(5519+a);
  for(let s=a;s<b;s+=2.5){
    const {at,box,rod,turn}=frame(land,s,w+.3,r.level(s));
    bolts.push([new T.Matrix4().compose(at(0,0,0),turn,new T.Vector3(1,1,1)),
      new T.Color([0x8b8f8d,0x7d7f7b,0x7a6250][tint()*3|0])]);
    // 截角方錐的 .5 是角到中心的距離，換算成邊長要乘以根號二。
    skirts.push([new T.Matrix4().compose(at(0,.022,0),turn,new T.Vector3(.327,.042,.341)),
      new T.Color(0x8d877b).multiplyScalar(.86+.24*tint())]);
    box(0,.232,0,.098,.052,.098,0x596164);
    if((s/2.5)%4===2)rod([-.07,1.03,0],[.07,1.03,0],.104,0x596164);
    if((s/2.5)%6===3){
      box(.038,.88,0,.012,.085,.05,0xe9b13a);
      box(-.038,.88,0,.012,.085,.05,0xc9372b);
    }
  }
  // 堤側收邊的洩水格柵，條孔與路線垂直。
  const drains=rng(8117+a);
  for(let s=a+6+drains()*6;s<b-1;s+=17+drains()*6){
    const {box}=frame(land,s,-w-.085,r.level(s));
    box(0,-.006,0,.62,.04,.148,0x23272a);
    for(let i=0;i<9;i++)box(-.264+i*.066,.008,0,.03,.026,.142,0x50585a);
    for(const z of [-.074,.074])box(0,.008,z,.62,.027,.014,0x50585a);
  }
  const loops=[],bands=[],rescue=buoys.filter(inside);
  for(const s of rescue){
    const {at,box,rod,turn}=frame(land,s+1.25,w+.3,r.level(s+1.25));
    // 白底牌固定在兩根橫桿之間，救生圈朝向步道。
    box(0,.69,.034,.8,.74,.018,0xdedbd0);
    box(0,1.115,.04,.8,.1,.024,0xc23a2a);
    rod([-.05,.98,.075],[.05,.98,.075],.03,steel);
    const m=new T.Matrix4().compose(at(0,.67,.1),turn,new T.Vector3(1,1,.92));
    loops.push([m,new T.Color(0xe45c1d)]);bands.push([m,new T.Color(0xefece2)]);
  }
  const add=(g,items,mat,cast)=>{
    if(!items.length)return;
    const mesh=new T.InstancedMesh(g,mat,items.length);
    items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)});
    land.scene.add(mesh);land.chunk.objects.push(mesh);
    if(cast){
      const sh=mesh.clone();sh.material=land.depth;
      land.shadows.add(sh);land.chunk.objects.push(sh);
    }
  };
  add(lens,heads,land.mats.RIVER_LAMP,false);
  add(anchors,bolts,land.mats.IRON??=material('IRON'),false);
  add(parkedParts.frame,bikes,land.mats.IRON,true);
  add(parkedParts.dark,bikes.map(([m])=>[m,new T.Color(0x202325)]),land.mats.IRON,true);
  add(grout,skirts,land.mats.ROCK??=material('ROCK'),false);
  if(rescue.length){
    const paint=land.mats.CONCRETE??=material('CONCRETE');
    add(float_,loops,paint,true);add(cloth,bands,paint,false);
  }
  // 原有的高草早於設施種下，只移除會從平台和基座穿出的幾叢。
  for(const key of ['grass:LEAF','reeds:LEAF']){
    const list=land.batches.get(key);
    if(!list)continue;
    land.batches.set(key,list.filter(([{elements:e}])=>{
      const s=-e[12],u=-e[14]-r.bend(s);
      return !blocks.some(q=>s>q.s0-.12&&s<q.s1+.12&&u>q.u0-.12&&u<q.u1+.12);
    }));
  }
  return blocks;
}
