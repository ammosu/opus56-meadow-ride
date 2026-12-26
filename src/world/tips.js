// 石桌上送回來的零件。盤煞裝在叉腳，胎邊跟輪框轉，綁帶跟貨晃。
import * as THREE from 'three';
import { Builder, V } from '../bike/mesh.js';
import { TIPS } from '../game/delivery.js';
import { smooth } from '../core/noise.js';
const gold={color:0xdf972d,rough:.32,metal:.57}, dark={color:0x37322c,rough:.5,metal:.23},
  red={color:0xbc4d1f,rough:.8}, flax={color:0xf0c46f,rough:.74},
  green={color:0x236c61,rough:.71}, iron={color:0xd3b984,rough:.23,metal:.74};
const turn=(x,y=0,z=0)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z));
const full=Math.PI*2;

// 兩邊留一道裸銅，磨耗後可以拆下來換。外側三片散熱鰭。
function brake(b) {
  const v=V(-.014,0,0);
  b.box(v,V(.011,.057,.041),gold);
  b.box(V(-.021,.002,0),V(.005,.048,.026),red);
  for (const i of [-1,0,1]) {
    b.box(V(-.019,.029,.013*i),V(.014,.021,.004),iron,turn(0,0,.16));
    if(i) b.tube(V(-.027,i*.017,0),V(-.022,i*.017,0),.004,.004,dark,8);
  }
  b.box(V(.0095,0,0),V(.004,.044,.039),dark);
  b.tube(V(-.023,-.018,-.019),V(.018,-.018,-.019),.004,.004,iron,10);
}
function rubber() {
  // 在既有黑胎上加帆布胎壁和兩肩的胎塊。輪徑仍是 0.74 m。
  const b=new Builder(), g=new THREE.TorusGeometry(.339,.030,24,76);g.rotateY(Math.PI/2);
  const p=g.attributes.position,A=[];
  for (let i=0;i<p.count;i++) {
    const r=Math.hypot(p.getY(i),p.getZ(i));
    const c=new THREE.Color(r<.313 || r>.354 ? 0x211f1b : r>.346 ? 0x513c2b : r<.320 ? 0xe1b965 : 0xb48045);
    A.push(c.r,c.g,c.b);
  }
  g.setAttribute('color',new THREE.Float32BufferAttribute(A,3)); b.add(g,{rough:.89});
  for (let i=0;i<76;i++) for (const side of [-1,1]) {
    const a=(i+.24*side)*full/76, q=turn(a);
    b.box(V(.022*side,.361,0).applyQuaternion(q),V(.014,.008,.017),
      {color:i%3?0x302e29:0x282727,rough:.91},turn(a,.42*side,-.74*side));
  }
  return b.build();
}
function buckle(b,p,q,w=.036) {
  for(const side of [-1,1]) {
    b.box(p.clone().add(V(side*w*.50,0,0).applyQuaternion(q)),V(.004,.047,.007),iron,q);
    b.box(p.clone().add(V(0,.022*side,0).applyQuaternion(q)),V(w,.005,.007),iron,q);
  }
  b.box(p,V(w,.012,.009),gold,q);
  b.box(p.clone().add(V(0,.002,.005).applyQuaternion(q)),V(.017,.009,.003),dark,q);
}
function strap(b,x,profile,color) {
  // profile 是從架子前面繞到車尾的 [高、後]。
  for(let i=1;i<profile.length;i++){
    const [y,z]=profile[i-1], [h,s]=profile[i], m=V(x,(h+y)*.5,(s+z)*.5);
    const a=turn(Math.atan2(s-z,h-y)), d=Math.hypot(h-y,s-z);
    b.box(m,V(.037,d+.003,.006),color,a);
    for(const side of [-1,1])
      b.box(m.clone().add(V(side*.013,0,-.0034).applyQuaternion(a)),V(.0026,d+.003,.0011),flax,a);
  }
}
// 每條綁帶取袋身在自己寬度內的凸包。連多載那袋的歪斜和綁起來的皺褶都算進去。
function profile(C,kind,x) {
  if(kind==='box') return [[0,-.224],[.241,-.224],[.253,-.201],[.253,.197],[.245,.224],[0,.224]];
  const soil=kind==='earth'||kind==='heap', data=[];
  function slice(k,y,z) {
    const mesh=C.M[k].m, v=mesh.geometry.attributes.position, p=mesh.parent.position;
    for(let i=0;i<v.count;i++)
      if(Math.abs(v.getX(i)-x)<.024 && (k==='bell'||v.getY(i)+p.y<(k==='earth'?.321:.403))) data.push([v.getY(i)+p.y+y,v.getZ(i)+p.z+z]);
  }
  slice(soil?'earth':'bell',0,kind==='bells'?.082:0);
  if(kind==='heap'||kind==='bells') slice('more',soil?.10:-.17,soil?0:-.139);
  const hull=[[-.011,-.18]];
  for(let k=-16;k<=16;k++) {
    const a=k*.161, c=Math.cos(a),s=Math.sin(a);
    let v=-1, best;
    for(const p of data) {
      const t=p[0]*c+p[1]*s;
      if(t>v){v=t;best=p;}
    }
    const point=[best[0]+c*.007,best[1]+s*.007], [h,u]=hull.at(-1);
    if(point[0]>.009 && Math.hypot(h-point[0],u-point[1])>.006) hull.push(point);
  }
  hull.push([-.011,.21]);
  return hull;
}
function binding(C,kind) {
  const b=new Builder(), pair=kind==='box' || kind==='earth' || kind==='heap';
  for(const side of [-1,1]) {
    const x=side*(pair?.119:kind==='bells'?.101:.077),p=profile(C,kind,x);
    strap(b,x,p,side===1?red:green);
    const y0=kind==='bell'?.057:.092;
    for(let i=p.length-1;i>0;i--){
      const [y,z]=p[i-1], [h,s]=p[i];
      if(y<y0 || h>y0) continue;
      buckle(b,V(x,y0,s+(z-s)*(y0-h)/(y-h)+.005),turn(Math.atan2(z-s,y-h)));
      break;
    }
  }
  return b.build();
}

function packet(i) {
  const b=new Builder();
  if(i===0){
    // 一對煞車皮插在折起來的牛皮紙裡。
    b.rbox(V(0,.034,0),V(.226,.068,.135),.004,{color:0xad7b43,rough:.86});
    // 摺進底下的紙邊、封口和銅訂腳。
    for(const j of [-1,1]){
      b.box(V(0,.041,j*.0676),V(.224,.035,.0021),{color:0xc28c51,rough:.92});
      b.box(V(0,.024,j*.068),V(.219,.003,.002),{color:0x704125,rough:.96});
      for(const q of [-1,1]){
        b.box(V(.098*q,.033,.069*j),V(.012,.0017,.0023),iron);
        b.box(V(.111*q,.067,0),V(.008,.005,.134),flax);
      }
    }
    for(const side of [-1,1]) {
      b.rbox(V(.052*side,.078,0),V(.081,.018,.129),.006,gold);
      b.rbox(V(.052*side,.092,.006),V(.067,.012,.095),.004,dark);
      for(let j=-2;j<=2;j++) {
        const x=.052*side+.011*j;
        b.box(V(x,.098,-.013),V(.002,.001,.045),{color:0x181815,rough:.79},turn(0,.072));
      }
      for(const j of [-1,1])b.box(V(.052*side+j*.021,.098,.038),V(.005,.001,.012),{color:0x131110,rough:.98});
      for(let k=-1;k<=1;k++) b.box(V(.052*side+.022*k,.088,-.063),V(.009,.014,.061),iron);
      b.tube(V(.052*side,.098,.027),V(.052*side,.102,.027),.009,.009,iron);
    }
    b.box(V(0,.055,0),V(.023,.11,.146),red);
    for(const k of [-1,1]) {
      b.box(V(.008*k,.110,0),V(.001,.001,.146),flax);
      b.box(V(.008*k,.055,.073),V(.001,.111,.001),flax);
    }
    b.curve([V(0,.107,0),V(.055,.147,0),V(.027,.164,.012),V(0,.115,0),V(-.027,.151,-.01),V(-.052,.141,0),V(-.01,.108,0)],.004,flax,26);
  }else if(i===1){
    for(const side of [-1,1]){
      const x=.089*side, c=side>0?red:green;
      b.tube(V(x,.003,0),V(x,.073,0),.086,.086,c,34);
      b.tube(V(x,.073,0),V(x,.074,0),.023,.023,dark,24);
      for(let i=1;i<7;i++){
        const g=new THREE.TorusGeometry(.018+i*.011,.0016,5,28);
        g.rotateX(-Math.PI/2);g.translate(x,.074,0);b.add(g,flax);
      }
      // 捲起的帶子留一截穿過帶扣，從邊緣看得到和車上相同的縫線。
      for(const h of [.012,.064]){
        const loop=new THREE.TorusGeometry(.086,.00165,5,38);
        loop.rotateX(-Math.PI/2);loop.translate(x,h,0);b.add(loop,flax);
      }
      for(const j of [-1,1]){
        b.box(V(x+.014*j,.0775,0),V(.002,.002,.177),flax);
        b.box(V(x+.014*j,.039,.089),V(.002,.077,.002),flax);
      }
      b.box(V(x,.039,0),V(.039,.076,.178),c);buckle(b,V(x,.039,.091),turn(0),.05);
    }
  }else{
    // 折疊胎紮成三圈，最外圈露出淺色的胎壁。
    for(let j=0;j<3;j++) {
      const g=new THREE.TorusGeometry(.148,.028,10,38);
      g.scale(1.35,.89,1);g.rotateX(Math.PI/2);g.translate(0,.03+.052*j,0);b.add(g,j===1?{color:0xc68b51,rough:.76}:dark);
    }
    for(const s of [-1,1]){
      b.box(V(.199*s,.082,0),V(.081,.165,.024),red);
      b.box(V(.199*s,.165,0),V(.026,.004,.034),iron);
      b.box(V(.199*s,.168,0),V(.012,.004,.022),dark);
      b.box(V(0,.082,.132*s),V(.024,.165,.054),flax);
    }
    for(let j=0;j<44;j++) {
      const a=j*full/44;
      if(Math.abs(Math.sin(2*a))<.19)continue;
      for(const j of [-1,1]){
        const t=a+j*.012;
        b.box(V((.20+.014*j)*Math.sin(t),.159,(.132+.008*j)*Math.cos(t)),
          V(.014,.009,.017),dark,turn(0,a+.49*j));
      }
    }
  }
  return b.build();
}

export class Tips {
  constructor(rig,C,W) {
    const part=(geo,parent,mat=rig.mPart) => {
      const o=new THREE.Mesh(geo,mat); o.visible=false; o.renderOrder=1; o.frustumCulled=false;
      parent.add(o); rig.meshes.push(o); return o;
    };
    const b=new Builder();brake(b);
    const pad=b.build(), tire=rubber();
    this.pads=[part(pad,rig.lower),part(pad,rig.swing)];
    this.pads[0].position.copy(rig.wF.position).add(V(-.060,.066,.052));
    this.pads[1].position.copy(rig.wR.position).add(V(-.052,.070,-.070));
    this.wheels=[rig.wF,rig.wR].map(w=>part(tire,w,rig.mTire));
    this.ties={};
    for(const kind of ['earth','heap','box','bell','bells'])
      this.ties[kind]=part(binding(C,kind),C.load,C.M.seed.m.material);
    this.gifts=TIPS.map((k,i)=>{
      const m=W.add(packet(i),W.table,rig.mPart);
      m.visible=false; return m;
    });
  }
  update(d,held,u,on) {
    const rank=on ? d.p.upgrades : 0, kind=rank>=2 && held && (d.more ? d.n===2?'heap':'bells' : d.trip.good);
    for(const p of this.pads) p.visible=rank>=1;
    for(const p of this.wheels) p.visible=rank>=3;
    for(const k in this.ties) this.ties[k].visible=k===kind;
    const tip=u>=2.50 && u<8.4 ? TIPS.indexOf(d.res?.tip) : -1;
    for(let i=0;i<3;i++){
      const o=this.gifts[i];o.visible=i===tip;
      if(o.visible){
        const k=1-smooth(2.58,4.94,u), bounce=Math.max(0,u-4.81);
        o.position.set(0,.668+18*k*k+.018*Math.abs(Math.sin(bounce*26))*Math.exp(-12*bounce),0);
        o.rotation.set(.32*k,.45+2.6*k,-.22*k);
      }
    }
  }
}
