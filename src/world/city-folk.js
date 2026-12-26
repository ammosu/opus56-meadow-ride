// 井下的住民。動作由腳、杖頭與手的位置決定。相鄰兩次落腳間，支撐腳和杖尖留在地上。
// 顏色烘在衣料的摺痕裡，臉只做眉弓、下巴與鼻梁，隔一層玻璃能看出點頭就好。
import * as THREE from 'three';
import { Build, V, TAU } from './build.js';
import { K, Y, COPPER, tint } from './city-kit.js';
import { smooth, clamp, lerp } from '../core/noise.js';

const coat=[[.037,.154,.177],[.182,.097,.051],[.139,.20,.136]];
const shawl=[[.396,.466,.37],[.466,.314,.164],[.34,.44,.341]];
const pants=[.035,.047,.051], hair=[.048,.053,.048], skin=[.321,.185,.103], palm=[.236,.135,.073];
const edge=[.683,.459,.166], boots=[.079,.063,.045], iron=[.077,.085,.079];
const UP=Y(1);
function form(b,o,rings,C,pleat=0,kind=K.cloth,n=18) {
  const m=b.p.length/3;
  for(const [j,q] of rings.entries()){
    const [y,x,z,d=0,shade=1]=q, lo=rings[Math.max(0,j-1)], hi=rings[Math.min(j+1,rings.length-1)];
    for(let k=0;k<=n;k++){
      const t=TAU*k/n, w=1+pleat*(.54*Math.sin(t*7+y*.7)+.45*Math.sin(t*5-y*.41));
      const p=o.clone().add(V(Math.cos(t)*x*w,y,Math.sin(t)*z*w+d));
      const N=V(Math.cos(t)*(hi[0]-lo[0]),(lo[1]-hi[1]+lo[2]-hi[2])*.5,Math.sin(t)*(hi[0]-lo[0])).normalize();
      b.v(p,N,tint(C,shade*(.905+(w-1)*.89+.052*Math.cos(2*t))),kind);
      if(j&&k) {
        const a=m+j*(n+1)+k;
        b.ix.push(a-n-2,a-1,a,a-n-2,a,a-n-1);
      }
    }
  }
}
function oval(b,p,x,y,z,C) {
  form(b,p,Array.from({length:11},(_,i)=>{const a=i*Math.PI/10;return [-y*Math.cos(a),x*Math.sin(a),z*Math.sin(a)];}),C,0,0,14);
}
function torso(b,n) {
  const o=V(0,0,0),c=coat[n], scarf=shawl[n];
  // 裙襬隨後腳讓開。側襟是斜裁的一片布，不畫成硬質盔甲。
  form(b,o,[[-.39,.244,.211,.024,.63],[-.361,.242,.21,.023,.84],[-.07,.211,.162,0,.92],
    [.166,.18,.136,.006,.73],[.278,.167,.127,.007,.68],[.609,.208,.174,-.034,.97],[.769,.224,.171,-.053,.72],
    [.857,.205,.144,-.055,.7],[.938,.094,.096,-.068,.64]],c,.112);
  form(b,o,[[-.346,.248,.221,.023],[-.319,.246,.22,.021]],scarf,.095);
  form(b,o,[[.169,.183,.145],[.254,.181,.143]],boots,.07);
  form(b,o,[[.209,.186,.149],[.233,.186,.148]],COPPER,.067,K.trim);
  form(b,o,[[.647,.247,.201,-.037,.64],[.673,.252,.206,-.038],[.799,.254,.19,-.049],
    [.884,.235,.176,-.06],[.95,.116,.118,-.069]],scarf,.106);
  form(b,o,[[.642,.248,.208,-.038],[.657,.254,.209,-.038]],edge,.108);
  for(let i=0;i<2;i++) {
    const x=.092+i*.032;
    b.tube([V(x,.906,-.21),V(.036+i*.022,.714,-.258),V(-.059+i*.02,.516,-.217),
      V(-.109+i*.02,.263,-.127)],.0124,i?edge:boots,K.trim,6);
  }
  // 披肩的摺邊壓在銅扣下方，扣上穿過兩條同色的粗線。
  if(!n) {
    for (let i=0; i<4; i++) {
      const y=.715+i*.033;
      b.tube([V(-.235,y+.065,-.129),V(-.169,y-.002,-.195),V(-.091,y-.026,-.244),
        V(.013,y+.014,-.235)],.0042,tint(scarf,i%2?.63:1.24),K.cloth,6);
    }
    b.tube([V(.09,.948,-.163),V(.039,.913,-.213),V(-.038,.936,-.215),V(-.131,.972,-.13)],.0094,edge,K.trim,7);
    oval(b,V(-.097,.769,-.251),.046,.05,.015,boots);
    oval(b,V(-.097,.769,-.263),.037,.041,.012,COPPER);
  }
  oval(b,V(-.097,.769,-.265),.029,.034,.013,edge);
  form(b,o,[[.884,.071,.073,-.068],[1.096,.072,.076,-.094]],skin);
  form(b,o,[[.867,.154,.15,-.071,.63],[.904,.162,.163,-.071],[.981,.106,.102,-.081]],scarf,.048);
}
function head(b,n) {
  const p=V(0,0,0);
  form(b,p,[[-.058,.05,.067,-.086,.52],[-.017,.089,.113,-.059,.65],[.065,.13,.152,-.033],
    [.174,.137,.153,-.027],[.287,.119,.126,-.01],[.35,.05,.059,.01],[.355,.001,.001]],skin,0,K.cloth,n?18:27);
  // 後方束起的頭髮，髮髻低低的。頭巾折過一邊，玻璃前也能看見頭的朝向。
  form(b,p,[[.019,.091,.099,.076,.58],[.132,.146,.169,.036],[.254,.158,.184,.017],[.328,.139,.175,.024],[.361,.114,.131,.035],[.386,.075,.088,.043],[.398,.036,.041,.044],[.401,.001,.001,.04]],hair,.026,K.cloth,n?18:32);
  oval(b,V(n===0?.091:-.025,.208,.205),.104,.092,.088,hair);
  form(b,p,[[.185,.146,.188,-.015,.36],[.211,.162,.201,-.01,.97],[.26,.165,.19,.01],[.32,.148,.178,.013]],shawl[n],.056);
  form(b,p,[[.225,.166,.204,-.01],[.24,.168,.203,-.004]],edge,.046);
  if (!n) {
    // 頭巾塞在左耳之後，束起的布尾與側髮使低頭的輪廓好讀。
    for (let i=0;i<4;i++) {
      const y=.277+.009*i;
      b.tube([V(.153,y-.023,.041),V(.126,y-.013,-.115),V(.026,y,-.187),
        V(-.058,y+.013,-.174),V(-.143,y,.026)],.0051,tint(shawl[0],i%2?.71:1.09),K.cloth,6);
    }
    b.tube([V(.12,.258,.047),V(.148,.216,.051),V(.156,.104,.086),V(.165,.008,.049)],.0163,hair,K.cloth,7);
    for (const j of [-1,1]) {
      const a=V(.162*j,.086,.008);
      oval(b,a,.013,.017,.013,COPPER);
      oval(b,V(.16*j,.055,.009),.009,.022,.009,edge);
    }
  }
  oval(b,V(.002,.102,-.17),.026,.059,.032,skin);
  for(const j of [-1,1]){
    oval(b,V(.129*j,.111,.011),.032,.065,.043,skin);
    // 兩道柔和的凹面，眼神藏在毛玻璃與頭巾陰影下。
    oval(b,V(j*.051,.132,-.169),.034,.012,.006,tint(skin,.39));
  }
}
function limb(b,j,n) {
  const leg=j<2, lower=j%2, C=leg?pants:coat[n];
  const r=leg?(lower?.076:.091):(lower?.056:.076);
  form(b,Y(0),[[-.046,.78*r,.76*r,0,.68],[.038,.89*r,.97*r],[.194,r,r,0,.97],
    [.64,1.02*r,1.07*r,0,.89],[.897,.864*r,.928*r],[1.025,.77*r,.792*r]],C,.077,K.cloth,10);
  if(lower) {
    const band=leg?boots:shawl[n];
    form(b,Y(0),[[.79,1.1*r,1.1*r],[.971,1.096*r,1.08*r]],band,.078);
    form(b,Y(0),[[.824,1.114*r,1.119*r],[.869,1.114*r,1.119*r]],edge,.073);
  }
}
function foot(b) {
  form(b,Y(0),[[0,.071,.153,-.033,.55],[.04,.074,.157,-.033],[.088,.066,.143,-.029],[.127,.061,.083,.004],[.218,.058,.067,.005]],boots,.057);
  form(b,Y(0),[[.018,.074,.16,-.033],[.039,.076,.16,-.033]],iron);
}
function handle(b) {
  // 四指順提帶下緣收起。不要用手腕的原點代替真正接觸的指節。
  oval(b,V(.002,-.021,-.002),.037,.047,.047,palm);
  oval(b,V(.014,-.041,.001),.024,.024,.049,skin);
  for(let i=0;i<4;i++){
    const z=(i-1.5)*.021, h=.003*Math.abs(i-1);
    b.tube([V(.012,-.039,z),V(.017,-.067+h,z),V(.009,-.088+h,z),V(-.01,-.092+h,z),
      V(-.024,-.080+h,z)],.0106,skin,0,8);
    oval(b,V(-.024,-.080+h,z),.0106,.011,.0104,skin);
  }
  b.tube([V(-.014,-.008,-.028),V(-.031,-.044,-.041),V(-.029,-.066,-.016)],.014,skin,0,7);
  oval(b,V(-.029,-.066,-.016),.013,.014,.014,skin);
}
function hand(b,grip) {
  oval(b,V(0,-.022,-.02),.046,.082,.059,palm);
  for(let i=0;i<4;i++){
    const z=-.049+.022*i, k=grip?.035:.003;
    b.tube([V(0,-.057,z),V(k,-.106,z-.014),V(k*.9,-.137+i*.004,z-.031),V(-.009,-.139+i*.004,z-.036)],.0132,skin,0,5);
  }
  b.tube([V(.024,-.011,-.065),V(.044,-.051,-.089),V(.01,-.084,-.077)],.015,skin,0,6);
}
function staff(b,n) {
  const wood=tint(COPPER,.72+n*.09);
  form(b,Y(0),[[0,.032,.032],[.15,.032,.032],[.19,.022,.022],[1.35,.026,.026],[1.51,.037,.037],[1.78,.036,.036],[1.81,.026,.026]],wood,0,K.wood,12);
  for(const y of [.02,.176,1.32,1.66,1.77]) b.lathe(Y(y),[[.037,0],[.039,.03]],y<.05?boots:edge,K.trim,12);
  b.lathe(Y(1.4),[[.043,0],[.042,.195]],boots,K.trim,12);
  const crook=Array.from({length:13},(_,j)=>{const t=j*Math.PI/10;return V(.023*Math.sin(t),1.80+.155*Math.sin(t),.129*(Math.cos(t)-1));});
  b.tube(crook,.034,wood,K.wood,8);
  oval(b,crook.at(-1),.039,.061,.046,COPPER);
}
function mesh(parent,mat,s,lat,build) {
  const b=new Build(); build(b);
  const g=b.geo(),p=b.p,w=new Float32Array(p.length);
  for(let i=0;i<p.length;i+=3){w[i]=s;w[i+1]=lat;w[i+2]=p[i+1]+1.2;}
  g.setAttribute('aWalk',new THREE.BufferAttribute(w,3));
  const m=new THREE.Mesh(g,mat);parent.add(m);return m;
}
const A=V(0,0,0),B=V(0,0,0),D=V(0,0,0);
function segment(m,a,z) {
  D.subVectors(z,a);const d=D.length();
  m.position.copy(a);m.quaternion.setFromUnitVectors(UP,D.normalize());m.scale.y=d;
}
function joint(pair,a,z,axis,len) {
  A.subVectors(z,a);const h=A.length()*.5;
  B.copy(axis).projectOnPlane(A).normalize().multiplyScalar(Math.sqrt(Math.max(.001,len*len-h*h))).add(a).addScaledVector(A,.5);
  segment(pair[0],a,B);segment(pair[1],B,z);
}

function shade(b,x,z,power) {
  b.v(V(0,.008,0),UP,[power,0,0],K.contact);
  for(let i=0;i<=14;i++){
    const a=TAU*i/14;b.v(V(x*Math.cos(a),.008,z*Math.sin(a)),UP,[0,0,0],K.contact);
    if(i)b.ix.push(0,i,i+1);
  }
}
const knee=V(0,0,-1), elbow=[V(-.43,-.58,.96),V(.43,-.58,.96)];
function stride(walk,d) {
  const t=walk/1.12+d, u=t-Math.floor(t);
  const step=smooth(.55,1,u);
  return { z:1.12*(u-step-.254), y:.099*Math.sin(step*Math.PI) };
}
export class Citizen {
  constructor(world,s,l,n=0,size=1) {
    const root=this.root=new THREE.Group();root.scale.setScalar(size);
    this.n=n;this.world=world;
    const part=(fn,parent=root,mat=world.solid)=>mesh(parent,mat,s,l,fn);
    const trunk=this.trunk=part(b=>torso(b,n));
    this.head=part(b=>head(b,n),trunk);
    this.head.position.set(0,1.023,-.087);
    this.staff=part(b=>staff(b,n));
    // 收貨的人把杖拄在高桌旁，多一截手握上方的長度。
    if(!n){
      const h=this.staff.geometry.attributes.position;
      for(let i=0;i<h.count;i++)h.setY(i,h.getY(i)+.272*smooth(1.45,1.699,h.getY(i)));
    }
    const dim=(x,z,v)=>{const a=part(b=>shade(b,x,z,v),root,world.glass);a.renderOrder=817;return a;};
    this.shadow=dim(.53,.424,.58);this.point=dim(.079,.093,.83);
    this.sides=[-1,1].map(j=>{
      const lim=i=>part(b=>limb(b,i,n));
      return {j,leg:[lim(0),lim(1)],arm:[lim(2),lim(3)],foot:part(foot),hand:part(b=>!n&&j>0?handle(b):hand(b,j<0)),shade:dim(.164,.267,.9)};
    });
    root.name='住戶 '+s.toFixed(1);world.group.add(root);world.chunks.push({m:root,l:s-7,r:s+7});
    this.pose(0);
  }
  place(p,yaw) {
    this.root.position.set(p.x,p.y,p.z);this.root.rotation.y=-yaw;
  }
  pose(time,{walk=0,motion=0,nod=0,turn=0,reach=0,carry=0,tilt=0,handDy=0}={}) {
    const phase=walk/1.12*TAU, sway=motion*.038*Math.cos(phase);
    const breath=Math.sin(time*.98+this.n*.64)*.008;
    const hip=1.415+.023*motion*Math.sin(phase*2)+breath-.051*reach;
    const T=this.trunk;
    T.position.set(sway,hip,0);
    T.rotation.set(-.064-.141*reach-.086*nod+tilt,turn*.36-.047*motion*Math.cos(phase),sway*.54);
    this.head.rotation.set(-.082-.62*nod+.038*Math.sin(time*.88),turn*.64+.026*Math.sin(time*.53),.049*Math.sin(time*.65));
    const rod=stride(walk,.45), pivot=V(-.323,.004+motion*rod.y,-.298+motion*rod.z);
    const grip=V(-.325+sway,1.55+breath+.086*motion*rod.y,-.28+motion*rod.z*.54);
    this.staff.position.copy(pivot);this.staff.quaternion.setFromUnitVectors(UP,A.subVectors(grip,pivot).normalize());
    this.point.position.copy(pivot);this.point.position.y=0;
    for(const [k,q] of this.sides.entries()) {
      const {j}=q,f=stride(walk,k*.5), v=q.foot.position;
      v.set(.122*j,f.y*motion,j*.064+motion*f.z);
      q.foot.rotation.x=-motion*f.y*1.83;
      q.shade.position.set(v.x,0,v.z);
      const ankle=V(v.x,v.y+.124,v.z);
      joint(q.leg,V(.113*j+sway,hip,0),ankle,knee,.677);
      const wrist=q.hand.position;
      if(k===0) wrist.copy(grip).add(V(-.042,.041,.023));
      else {
        const rest=-.038-.204*motion*Math.cos(phase);
        wrist.set(.266+sway-.103*reach,lerp(1.255+breath,1.518,reach)+carry*.19+handDy,lerp(rest,-.876+.342*carry,reach));
        q.hand.rotation.x=reach*(this.n?.977:.041);
      }
      const shoulder=V(j*.22,.765,-.072).applyQuaternion(T.quaternion).add(T.position);
      joint(q.arm,shoulder,wrist,elbow[k],.48);
    }
  }
}
