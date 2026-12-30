import * as T from 'three';
import {rng} from '../core/noise.js';
import {floorY} from './ground.js';
import {crossings} from './bridges.js';

// 爬上欄杆的牽牛花。每節長 1.25 公尺，正好是兩根立柱的一半，葉子聚在橫桿附近，不高過扶手。
// 高度以十分之一記錄，由實例放大，共用的風擺公式因此只剩葉尖輕晃，藤蔓不會滑離橫桿。
const squash=10;
export const vine=(()=>{
  const p=[],paint=[],index=[],R=rng(4409);
  const vertex=(v,[r,g,b],thin)=>{p.push(v.x,v.y,v.z);paint.push(r,g,b,thin);return p.length/3-1};
  const V=(x,y,z)=>new T.Vector3(x,y,z);
  // 藤莖由河岸翻過收邊外側，繞上橫桿後往兩旁走。
  const stems=[];
  for(let j=0;j<4;j++){
    const x=-.46+j*.3+R()*.08,lean=(R()-.5)*.5,path=[V(x,-.34,-.27),V(x+lean*.2,.06,-.21)];
    let side=1;
    for(const y of [.25,.49,.73]){
      path.push(V(x+lean*(y+.2)+(R()-.5)*.12,y+.01,side*.026));
      side=-side;
    }
    const last=path.at(-1);
    path.push(V(last.x+(lean<0?-1:1)*(.16+R()*.2),.8+R()*.12,.01));
    stems.push(path);
    path.forEach((v,i)=>{
      const w=.0045*(1-i*.1),c=[.105,.125,.045];
      const a=vertex(v.clone().add(V(-w,0,0)),c,.2),b=vertex(v.clone().add(V(w,0,0)),c,.2);
      if(i)index.push(a-2,b-2,a,a,b-2,b);
    });
  }
  // 心形葉沿中脈對摺，葉面多半朝光，左右各一片三角形加上寬肩。
  const leaf=(at,size,facing,tone)=>{
    const n=V((R()-.5)*1.1,.35+R()*.5,facing*(.7+R()*.5)).normalize();
    const down=V((R()-.5)*.9,-1,0).projectOnPlane(n).normalize(),across=n.clone().cross(down);
    const point=(along,wide,lift)=>at.clone().addScaledVector(down,along*size).addScaledVector(across,wide*size).addScaledVector(n,lift*size);
    const root=[.075*tone,.135*tone,.034*tone],tip=[.15*tone,.225*tone,.062*tone];
    const a=vertex(point(0,0,0),root,.42),b=vertex(point(1.12,0,-.08),tip,.42);
    for(const side of [-1,1]){
      const lobe=vertex(point(-.2,.3*side,.1),root,.42),wide=vertex(point(.26,.53*side,.15),tip,.42);
      if(side>0)index.push(a,wide,lobe,a,b,wide);
      else index.push(a,lobe,wide,a,wide,b);
    }
  };
  for(let i=0;i<62;i++){
    const path=stems[i%4],t=1.2+(1-R()**1.25)*(path.length-2.25),k=Math.min(path.length-2,t|0);
    const v=path[k].clone().lerp(path[k+1],t-k),facing=R()<.56?1:-1;
    v.x+=(R()-.5)*.3;v.y+=(R()-.5)*.13;v.z+=facing*(.012+R()*.022);
    v.y=Math.min(.95,Math.max(.03,v.y));
    leaf(v,.052+R()*.046,facing,.72+R()*.6);
  }
  // 喇叭狀花冠，喉部偏白。
  for(let i=0;i<5;i++){
    const path=stems[i%4],v=path[2+i%3].clone(),facing=i%5<3?1:-1;
    v.x+=(R()-.5)*.26;v.y+=.035+R()*.05;v.z+=facing*.045;
    const n=V((R()-.5)*.8,.4,facing).normalize(),u=V(0,1,0).cross(n).normalize(),w=n.clone().cross(u);
    const throat=vertex(v,[.85,.78,.86],.5),rim=[];
    for(let q=0;q<6;q++){
      const a=q*Math.PI/3,r=.034+.004*(q%2);
      rim.push(vertex(v.clone().addScaledVector(u,Math.cos(a)*r).addScaledVector(w,Math.sin(a)*r).addScaledVector(n,.026),[.30,.17,.66],.6));
    }
    for(let q=0;q<6;q++)index.push(throat,rim[q],rim[(q+1)%6]);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('paint',new T.Float32BufferAttribute(paint,4));
  g.setIndex(index);
  g.computeVertexNormals();
  // 高度壓縮後，法線同樣縮小，乘上實例矩陣才會還原。
  for(const name of ['position','normal']){
    const a=g.attributes[name];
    for(let i=0;i<a.count;i++)a.setY(i,a.getY(i)/squash);
  }
  g.userData.reach=82;
  return g;
})();

// 每處的里程與節數。避開救生圈、浮動碼頭與橋下。
export const vines=[[27,5],[97,3],[156,6],[207,4],[318,7],[389,4],[447,5],[534,3],[571,6],[718,5],[806,4],[894,6],[976,4],[1052,7],[1139,4]];

// 攀在橋墩上的薜荔。由牆腳分成幾股往上長，愈高愈窄，葉片像鱗片一樣疊著牆面。寬兩公尺、高三公尺。
export const creeper=(()=>{
  const p=[],paint=[],index=[],R=rng(5813);
  const strands=Array.from({length:7},(_,j)=>({x:-.86+j*.29+R()*.1,h:.9+R()*2.1,sway:(R()-.5)*.7,wide:.2+R()*.16}));
  for(let i=0;i<360;i++){
    const q=strands[i%7],t=R()**1.75,x=q.x+q.sway*t*t+(R()-.5)*2*q.wide*(1-.72*t),y=.02+t*q.h;
    const size=.095+R()*.07,turn=(R()-.5)*1.5,tone=.62+R()*.62;
    // 葉尖向下外翹，根部貼牆。
    const dx=Math.sin(turn),dy=-Math.cos(turn),z=.012+R()*.02,lift=.02+R()*.04,n=p.length/3;
    p.push(x,y,z, x+dx*size*.45-dy*size*.42,y+dy*size*.45+dx*size*.42,z+lift*.7,
      x+dx*size*.45+dy*size*.42,y+dy*size*.45-dx*size*.42,z+lift*.7, x+dx*size*1.1,y+dy*size*1.1,z+lift);
    for(const k of [.62,1,1,1.2])paint.push(.085*tone*k,.145*tone*k,.04*tone*k,.28);
    index.push(n,n+2,n+1,n+1,n+2,n+3);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('paint',new T.Float32BufferAttribute(paint,4));
  g.setIndex(index);
  g.computeVertexNormals();
  for(const name of ['position','normal']){
    const a=g.attributes[name];
    for(let i=0;i<a.count;i++)a.setY(i,a.getY(i)/squash);
  }
  g.userData.reach=96;
  return g;
})();

export function riverVines(land,a,b,scatter,frame){
  const r=land.route;
  for(const s of crossings){
    if(s<a||s>=b)continue;
    // 堤側橋墩中心在 u=-10，迎路面在 -8.925，來車面在里程前方 2.4 公尺。橋墩沿世界座標擺正。
    const R=rng(271+s),z=-r.bend(s),items=[];
    const put=(x,depth,yaw,wide,high)=>items.push([new T.Matrix4().compose(
      new T.Vector3(x,floorY(r,x,depth)-.06,depth),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),yaw),
      new T.Vector3(wide,squash*high,1)),new T.Color(1,1,1).multiplyScalar(.85+R()*.3)]);
    put(-s+1.02,z+8.92,Math.PI,.98,1.15+R()*.4);
    put(-s-1.08,z+8.92,Math.PI,-.9,.55+R()*.3);
    put(-s+2.405,z+10.02,Math.PI/2,.88,.95+R()*.5);
    scatter(land,creeper,items,{center:s,span:10,cast:true});
  }
  for(const [s,count] of vines){
    if(s<a||s>=b)continue;
    const R=rng(9043+s),items=[],start=Math.round(s/2.5)*2.5+.625;
    for(let i=0;i<count;i++){
      const q=start+i*1.25,{at,turn}=frame(land,q,r.width+.3,r.level(q));
      // 兩端剛爬上來，較矮較疏。
      const edge=Math.min(i,count-1-i),height=(edge?.93:.66)+R()*.07;
      const flip=R()<.5?-1:1;
      const m=new T.Matrix4().compose(at(0,0,0),turn,new T.Vector3(flip,squash*height,1));
      items.push([m,new T.Color(1,1,1).multiplyScalar(.82+R()*.34)]);
    }
    scatter(land,vine,items,{center:s+count*.6,span:12,cast:true});
  }
}
