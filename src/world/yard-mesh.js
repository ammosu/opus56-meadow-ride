// 山頂村的材料。沿用單車和交割台的木紋、陶石、麻布，門楣和桁架看得到木材端面。
import * as THREE from 'three';
import { inscription } from './glyphs.js';
import { Build, V } from './build.js';
import { solidMat } from '../bike/mesh.js';
import { rng, lerp } from '../core/noise.js';
import { BEDS, HOUSE, SHED, WORKERS, boot } from './yard.js';
import { crop, gable } from './yard-produce.js';
const colors = new Map();
const col = (x,k = 1) => {
  if (typeof x !== 'number') return x;
  if (!colors.has(x)) colors.set(x, new THREE.Color(x).toArray());
  const c = colors.get(x); return k === 1 ? c : c.map(a => k * a);
};
const wood = 0x875534, post = 0x553827, oak = 0xb88b55, dark = 0x282522, wall = 0xe3d0ac, iron = 0x495054;
export class Lot extends Build {
  block(x,y,z, w,h,d, c) { this.box(V(x,y,z), V(w/2,0,0), V(0,h/2,0), V(0,0,d/2), col(c)); }
  log(a,b,w,d,c) {
    const u = b.clone().sub(a).multiplyScalar(.5), v = V(0,0,1);
    if (Math.abs(u.z) > Math.abs(u.x)) v.set(1,0,0);
    const n = u.clone().cross(v).normalize(); v.crossVectors(n,u).normalize();
    this.box(a.clone().add(u),u,v.multiplyScalar(w/2),n.multiplyScalar(d/2),col(c));
  }
  sheet(P, c, back) {
    const [a,b,d] = P, n = b.clone().sub(a).cross(d.clone().sub(a)).normalize();
    const k = this.p.length/3;
    if (back) n.negate();
    for (const p of P) this.v(p,n,col(c),0);
    if (back) this.ix.push(k,k+2,k+1,k,k+3,k+2); else this.ix.push(k,k+1,k+2,k,k+2,k+3);
  }
  post(x,y,z,h,r,c,m = 10) { this.lathe(V(x,y,z),[[0,0],[r,0],[r,h],[0,h]],col(c),0,m); }
  result(rough) {
    const g = this.geo(), count = g.attributes.position.count, f = new Float32Array(count*2);
    for (let i = 0; i < count; i++) f[i * 2] = rough;
    g.setAttribute('aM', new THREE.BufferAttribute(f,2)); g.setAttribute('color',g.attributes.aCol);
    g.deleteAttribute('aCol'); g.deleteAttribute('aE'); g.computeBoundingSphere(); return g;
  }
}
// 屋簷遮住外光。把腳邊、工具和桌底的陰影烘到木板頂面，板縫保留獨立側邊。
function porch(g,right,z,y,d) {
  const {timber:T, misc:M, R}=g, n=28, m=7, up=V(0,1,0), span=d/14-.014;
  const occlusion=[];
  const mark=(x,z,w,h,a=.82)=>occlusion.push({x,z,w:1/(w*w),h:1/(h*h),a});
  mark(-3.5,-.41,.517,.973,.46);
  for(const w of WORKERS)for(const k of [-1,1]){
    const f=boot(k), c=w.size*Math.cos(w.yaw),s=w.size*Math.sin(w.yaw);
    const X=w.x+c*f.x+s*f.z,Z=w.z-s*f.x+c*f.z;
    mark(X,Z,.099+.094*Math.abs(s),.099+.094*Math.abs(c),.967);
    mark(X-.046,Z,.306,.303,.43);
  }
  for(const i of [-1,1])for(const j of [-1,1])mark(-3.5+.22*i,-.41+.63*j,.091,.092);
  for(const x of [-3.92,-3.41]) mark(x,1.7,.364,.34,.91);
  for(const p of [2.1,2.55,3])mark(-3.56,p,.137,.181,.815);
  for(const [x,z] of [[-3.34,3.75],[-3.95,-1.67],[-3.91,3.94]])mark(x,z,.224,.224,.937);
  for(let i=0;i<4;i++)mark(right+1.67,z+(i-1.5)*(d-.18)/3,.185,.18,.965);
  for(let i=0;i<14;i++) {
    const Z=z+(i-6.5)*d/14, C=col(oak,.72+R()*.36);
    T.block(right+.93,y-.041,Z,1.86,.086,span,C);
    for(let j=0;j<=m;j++)for(let k=0;k<=n;k++){
      const x=right+1.86*k/n,p=Z+span*(j/m-.5);
      let shadow=0;
      for(const o of occlusion) {
        const v=(x-o.x)**2*o.w+(p-o.z)**2*o.h;
        if(v<6)shadow=Math.max(shadow, o.a*Math.exp(-.917*v));
      }
      const shade=(1-shadow)*(.616+.405*Math.sqrt(k/n))*(j===0||j===m?.77:1);
      const a=T.v(V(x,y+.008,p),up,C.map(c=>c*shade),0);
      if(j&&k)T.ix.push(a-n-2,a-1,a-n-1,a-n-1,a-1,a);
    }
    for(const k of [-1,1]) M.post(right+1.73,y+.007,Z+span*k*.316,.004,.011,iron,6);
  }
  T.block(right+1.695,y-.168,z,.139,.172,d+.047,post);
  for(const k of [-1,1])T.log(V(right+1.67,y-.57,z+1.073*k),V(right+1.67,y-.164,z+1.745*k),.069,.078,wood);
}
// 前廊架在矮石基上，左右兩戶的門面分別朝東、朝南。坡屋頂由一壟壟疊瓦搭成。
function house(g, h, rear = false) {
  const T = g.timber, S = g.stone, M = g.misc, R = g.R;
  const { x,z,w,d,h:y } = h, top = y + (rear ? 2.38 : 2.92), left = x - w/2, right = x + w/2;
  const roof = rear ? 0x646564 : 0x99513b, ridge = top + 1.85;
  S.block(x,y-2.3,z,w+.1,4.54,d+.2,0x606057);
  for (let i = 0; i < 3; i++) {
    const a = y - .24 - i*.37;
    for (let j = 0; j < 10; j++) {
      S.block(right-.06, a, z + (j-4.5)*d/10,.39 + R()*.08,.338,d/10-.018,col(0x8e8774,.72+R()*.64));
      S.block(x+(j-4.5)*w/10,a,z-d*.5,w/10-.017,.34,.32+R()*.11,col(0x797566,.77+R()*.6));
    }
  }
  S.block(x,y + (top-y)*.5,z,w,top-y,d,wall);
  for (let i=0;i<6;i++) {
    const dz = d * (i/5-.5), dx = w * (i/5-.5);
    T.block(right+.025,(top+y)/2,z+dz,.14,top-y+.24,.14,post);
    T.block(x+dx,(top+y)/2,z-d/2,.135,top-y+.12,.15,wood);
  }
  for (const [height,thick] of [[y+.065,.13],[y+.58,.052],[top-.3,.12],[top,.13]]) {
    T.block(right+.05,height,z,.115,thick,d+.18,post);
    T.block(x,height,z-d*.5-.038,w+.1,thick,.12,post);
  }
  for (const s of [-1,1]) {
    const Z = z+s*d/2;
    S.sheet([V(left,top,Z),V(x,ridge-.08,Z),V(right,top,Z),V(x,top-.03,Z)],wall, s>0);
    for (const k of [-1,1]) T.log(V(x,ridge,Z+s*.06),V(x+k*w*.5,top,Z+s*.06),.13,.14,wood);
    for(let k=-3;k<=3;k++) {
      const t = 1.74*(1-Math.abs(k)*.235);
      T.block(x+k*.8,top+t/2,Z+s*.065,.09,t,.088,post);
    }
  }
  // 凸窗與背光的紙窗格。框內先嵌一片暗木板，內側留窄縫。
  for (const i of [.5,1.5,3.5,4.5]) {
    const p = z+d*(i/5-.5), w1 = d/5-.24;
    T.block(right+.08,y+1.45,p,.14,1.24,w1+.1,post);
    M.block(right+.16,y+1.45,p,.025,1.12,w1,rear?0x70747a:0x353333);
    for (let l=-2;l<=2;l++) T.block(right+.19,y+1.45,p+l*w1/5,.05,1.14,.025,wood);
    for (let j=-1;j<=1;j++) T.block(right+.185,y+1.45+j*.27,p,.05,.038,w1,wood);
    T.block(right+.21,y+.85,p,.36,.11,w1+.25,oak);
    S.block(x+w*(i/5-.5),y+1.52,z-d/2-.06,.98,1.15,.10,0x383b38);
    for (const l of [-1,0,1]) T.block(x+w*(i/5-.5)+.46*l,y+1.52,z-d/2-.128,.08,1.2,.07,wood);
  }
  // 門扇、立柱、百葉與簷下的工作區
  S.block(right+.025,y+1.12,z,.115,2.24,1.23,dark);
  for (let i=0;i<8;i++) T.block(right+.12,y+1.05,z+.61-.083*i,.11,2.1,.078,col(post,.85+R()*.6));
  M.block(right+.19,y+1.04,z+.137,.05,.24,.047,0xcca555);
  for (const i of [-1,1]) {
    T.block(right+.16,y+1.16,z+i*.67,.26,2.36,.17,wood);
    T.block(right+.56,y+1.17,z+i*(d/2-.18),1.34,2.29,.08,wood);
  }
  T.block(right+.18,y+2.3,z,.24,.15,1.76,wood);
  const over = rear ? .55 : 2.08;
  for (const k of [-1,1]) {
    const dx = w/2+(k>0?over:.51), dz=d*.5+.47;
    const edge = top-.34-(dx-w*.5)*.28;
    const run = u => V(x+k*dx*u,lerp(ridge,edge,u)-.18*Math.sin(Math.PI*u),z);
    for(let j=0;j<=12;j++) {
      const Z = lerp(-dz,dz,j/12);
      T.log(run(0).add(V(0,-.28,Z)),run(1).add(V(0,-.28,Z)),.112,.14,post);
    }
    T.block(x+k*dx,edge-.06,z,.17,.27,2*dz+.07,wood);
    // 三段坡度與搭接，在簷口露出瓦當
    for(let i=0;i<12;i++) {
      const a = run(i/12), b = run((i+1.06)/12);
      T.box(a.clone().lerp(b,.5),b.clone().sub(a).multiplyScalar(k*.5),V(0,.052,0),V(0,0,dz),col(roof,.86+R()*.24));
    }
    const n = Math.floor(2*dz/.188);
    for(let i=0;i<=n;i++) {
      const l = V(0,.06,lerp(-dz,dz,i/n));
      S.tube([0,.33,.67,1].map(u=>run(u).add(l)),.046,col(roof,.72+R()*.76),0,6);
      const b = run(1).add(l);
      T.log(b.clone().add(V(-.02*k,-.012,0)), b.clone().add(V(.043*k,-.033,0)),.12,.098,col(roof,.65));
    }
  }
  S.tube([V(x,ridge+.1,z-d/2-.63),V(x,ridge+.1,z+d/2+.63)],.148,col(roof,.67),0,12);
  T.block(x,ridge-.12,z,.19,.18,d+1.3,wood);
  if (rear) return;
  porch(g,right,z,y,d);
  for(let i=0;i<4;i++) {
    const p=z+(i-1.5)*(d-.18)/3;
    T.block(right+.87,y-.24,p,1.89,.33,.14,post);
    T.block(right+1.67,y-.55,p,.157,5.6,.17,col(wood,.77+R()*.35));
    T.log(V(right+1.67,y+1.57,p),V(right+.97,y+2.4,p),.085,.085,wood);
  }
  T.block(right+1.67,y+2.09,z,.17,.17,d+.56,post);
  S.block(right+1.95,y-.42,z,.55,.44,1.52,0x8d8877);
}
const leaf = (b, base, angle, w, l, height, c) => {
  const u = V(Math.cos(angle),0,Math.sin(angle)), v = V(-u.z,0,u.x), p = (t,k) =>
    base.clone().addScaledVector(u, l*t).addScaledVector(v, Math.sin(t*Math.PI)*w*k).add(V(0,height*(Math.sin(t*2.2)+.08*Math.abs(k)),0));
  for (const k of [-1,1]) {
    const C = col(c,k<0?.88:1.1);
    b.sheet([p(.013,0),p(.54,0),p(.54,k),p(.013,k)], C, k>0);
    b.sheet([p(.54,0),p(.99,0),p(.99,k),p(.54,k)], C, k>0);
  }
};
function beds(g) {
  const { R, stone:S, timber:T } = g;
  for(let i=0;i<BEDS.length;i++) {
    const z=BEDS[i],tops=[];
    for(let j=0;j<6;j++) {
      const x=-12.5+j*.92-i*.39, h=g.ground(x,z)+.52, soil=col(0x533728,.68+R()*.54);
      S.block(x,h-.65,z,.96,1.3,1.35,soil);
      for (const k of [-1,1]) {
        T.block(x,h-.24,z+k*.68,.93,.51,.058,col(wood,.72+R()*.3));
        T.block(x+.37,h-.32,z+k*.73,.067,.89,.095,post);
      }
      if(j===5) T.block(x+.48,h-.23,z,.085,.52,1.45,oak);
      for(let k=0;k<6;k++) {
        const o=V(x+(k%2-.5)*.435 + .07*(R()-.5),h,z+(Math.floor(k/2)-1)*.412+.08*(R()-.5));
        crop(g,o,i,j,k,tops);
      }
    }
  }
}
function work(g) {
  const { timber:T, stone:S, misc:M, R } = g, y=HOUSE.h;
  // 工作桌上有捆貨用的麻繩、剪刀、小刀，邊上掛著三把工具。
  const x=-3.5, z=-.41, h=y+.8;
  for (const i of [-1,1]) for (const j of [-1,1]) T.block(x+.22*i, y+.4, z+.63*j, .072,.8,.072,wood);
  for(let i=0;i<6;i++) T.block(x,h-.027,z+(i-2.5)*.266,.62,.065,.26,col(oak,.69+R()*.47));
  for (let j=0;j<6;j++) M.lathe(V(x+.09,h+j*.012,z-.52),[[.09,.006],[.095,.014],[.11,.013],[.115,.007],[.096,.002]],col(0xb29860),0,20);
  M.block(x+.05,h+.011,z-.25,.24,.016,.043,iron); T.block(x-.13,h+.016,z-.25,.13,.03,.044,post);
  for (const i of [-1,1]) {
    M.lathe(V(x-.04 +i*.036,h+.004,z+.48),[[.022,0],[.022,.013],[.028,.016],[.031,.003],[.026,0]],col(iron),0,12);
    M.log(V(x-.04+i*.032,h+.018,z+.51),V(x-.04-i*.025,h+.016,z+.329),.008,.019,iron);
  }
  // 檐口接雨的三只木桶，留空讓桶底接住第一晚的雨。
  for (const z of [.51,.98,1.45]) {
    const base=V(-2.96,y,z);
    T.lathe(base,[[.154,0],[.203,.36],[.18,.36],[.139,.04],[0,.04]],col(oak),0,18);
    for (const t of [.07,.303]) {
      const r=.159+.136*t;
      M.lathe(base,[[r-.005,t],[r,t],[r+.004,t+.027],[r-.001,t+.027]],col(iron),0,18);
    }
  }
  // 屋簷下的長柄耙、鏟和鋤頭。竹篩與陶缸靠著柱腳。
  for (let i=0; i<3; i++) {
    const l=2.3+i*.45;
    const a=V(-3.6,y,l-.2), end=V(-4.14,y+1.35+i*.16,l);
    const band=(u,w,c,r)=>M.tube([a.clone().lerp(end,u),a.clone().lerp(end,u+w)],r,col(c),0,8);
    T.tube([a,end],.026,col(oak),0,9);
    band(.107,.076,iron,.033); band(.184,.012,0xc29d64,.035);
    for(let j=0;j<11;j++)band(.815+j*.014,.0132,[0xbe9851,0x815a36,0x663c28][(i+j)%3],.03);
    if(i===1)T.tube([0,-.093,-.079,-.057,0,.057,.079,.093,0].map((t,k)=>end.clone().add(V(-.016,Math.max(0,Math.sin(Math.PI*(k-1)/6))*.105,t))),.02,col(wood),0,7);

    if (i===0) {
      M.block(-3.6,y+.08,l-.2,.055,.046,.44,iron);
      for(let k=-3;k<=3;k++) M.block(-3.58,y+.041,l-.2+k*.061,.016,.08,.017,iron);
    } else {
      M.log(V(-3.68,y+.19,l-.18),V(-3.47,y+.006,l-.22),.17+.042*i,.034,iron);
      M.tube([V(-3.68,y+.22,l-.18),V(-3.62,y+.092,l-.21)],.042,col(iron),0,8);
    }
  }
  for (const [a,b,k] of [[-3.34,3.75,.92],[-3.95,-1.67,.78],[-3.91,3.94,.64]]) {
    S.lathe(V(a,y,b),[[.14,0],[.25,.33],[.23,.51],[.16,.575],[.17,.62],[.13,.63],[.125,.52],[0,.29]].map(([r,v])=>[r*k,v*k]),col(0x874734,.6+R()*.43),0,20);
    for(let f=0;f<7;f++) leaf(M,V(a,y+.47*k,b),f*.89+R()*.2,.04+.055*R(),.14+R()*.23,.22+R()*.61,0x637a31);
  }
  // 舊木箱側面貼著同一個雙山記號
  for (const [a,b,h1] of [[-3.92,1.7,0],[-3.85,1.7,.47],[-3.41,1.66,0]]) {
    for(let i=0; i<4;i++) T.block(a,y+h1+.062+i*.115,b,.41,.108,.52,col(oak,.68+.42*R()));
    for(const i of [-1,1]) T.block(a+.219,y+h1+.24,b+.19*i,.03,.48,.044,post);
    for (const i of [-1,1]) for (const k of [-1,1]) T.log(V(a+.214,y+h1+.33,b+i*.062),V(a+.214,y+h1+.215,b+i*.062+k*.081),.012,.026,dark);
  }
  // 拴住防雨布的繩子與掛在門邊的擦手巾
  for (const [a,b,wi,he,C] of [[-2.884,-1.93,.68,.68,0x9b4e36],[-2.86,2.74,.41,1.19,0x556767],[-2.89,3.25,.47,.94,0xf0dbb2]]) {
    const p=(u,v)=>V(a+.041*Math.sin(u*25)+.019*Math.sin(2.2*u+v*6),y+2.07-he*v+.021*Math.sin(u*5),b+u*wi);
    for (let j=0;j<14;j++) for (let k=0;k<7;k++) {
      const u=j/14,v=k/7;
      M.sheet([p(u,v),p(u+1/14,v),p(u+1/14,v+1/7),p(u,v+1/7)],k===5?0xd0c7a1:C);
    }
    for(const u of [.1,.8]) T.block(a+.071,y+2.05,b+wi*u,.035,.13,.035,oak);
  }
}
export function buildYard(g, root) {
  const ground = (x,z) => { const p=root.localToWorld(V(x,0,z)); return g.data.height(p.x,p.z)-p.y; };
  const lot = { col, timber:new Lot(), stone:new Lot(), misc:new Lot(), R:rng(5104), ground };
  house(lot, HOUSE); house(lot, SHED, true); beds(lot); gable(lot); work(lot); details(lot); sign(g,root);
  const add = (m,t) => { const o = g.story.world.add(m,root,t); o.frustumCulled = true; return o; };
  add(lot.timber.result(.842),g.story.cargo.M.box.m.material);
  add(lot.stone.result(.74),g.story.world.stone);
  add(lot.misc.result(.81),solidMat({ side:THREE.DoubleSide, deco:-1, cloth:.30, mud:.10 }));
}
// 漆過的木招牌。把地上國筆畫印到頂點色，用和門板相同的日光與陰影。
function sign(g,root) {
  const w=224,h=60, canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#fff';
  inscription(ctx,'shop',w/2,h/2,164,44,false);
  ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.strokeRect(6.5,5.5,w-13,h-11);
  const tex=ctx.getImageData(0,0,w,h).data, geo=new THREE.PlaneGeometry(1.6,.45,w-1,h-1);
  const P=geo.attributes.position, colors=new Float32Array(P.count*3), mats=new Float32Array(P.count*2);
  const gold=col(0xffd58b), lacquer=col(0x693721);
  for(let i=0;i<P.count;i++){
    const k=tex[i*4+3]/255, l=.89+.11*Math.sin(2.1*Math.floor(i/w)+Math.sin(i*.002));
    for(let j=0;j<3;j++) colors[i*3+j]=lerp(lacquer[j]*l,gold[j],k);
    mats[i*2]=.84-k*.37; P.setZ(i,.007*k);
  }
  geo.computeVertexNormals();geo.setAttribute('color',new THREE.BufferAttribute(colors,3));
  geo.setAttribute('aM',new THREE.BufferAttribute(mats,2));
  const o=g.story.world.add(geo,root,g.story.cargo.M.box.m.material,false);
  o.position.set(-2.257,2.628,1.1);o.rotation.y=Math.PI/2;
}
function details(g) {
  const { timber:T, stone:S, misc:M, R }=g;
  T.block(-2.302,2.628,1.1,.084,.48,1.63,post);
  for(const z of [.38,1.82]) {
    T.log(V(-2.93,2.739,z),V(-2.31,2.737,z),.055,.05,dark);
    M.post(-2.685,2.72,z,.11,.012,iron);
    M.log(V(-2.31,2.643,z),V(-2.242,2.643,z),.027,.027,0xc0854c);
  }
  // 屋簷下的排水槽、托架、雨水鍊與接雨的石盆。
  for(let j=0;j<7;j++) {
    const z=-2.44 + j*1.21;
    M.log(V(-2.58,2.5,z),V(-2.36,2.5,z),.026,.035,iron);
    M.log(V(-2.38,2.5,z),V(-2.38,2.63,z),.025,.022,iron);
  }
  M.tube([V(-2.42,2.59,-2.54),V(-2.42,2.56,4.88)],.067,col(0x545048),0,10);
  for(let i=0;i<22;i++) {
    const a=2.50-i*.104, z=-2.47;
    M.lathe(V(-2.42,a,z),[[.012,-.057],[.015,.056]],col(iron),0,6);
    if(i%2===1) M.lathe(V(-2.42,a,z),[[.016,-.04],[.046,.035],[.041,.032],[.012,-.03]],col(0x90603e),0,8);
  }
  const bottom=g.ground(-2.42,-2.47);
  S.lathe(V(-2.42,bottom-.09,-2.47),[[.33,0],[.42,.56],[.33,.59],[.30,.41],[0,.34]],col(0x72675a),0,20);
  M.lathe(V(-2.42,bottom+.4,-2.47),[[.34,0],[0,0]],col(0x56676b),0,28);
  // 積水斑、幾塊從廊下踩到草徑的河石
  for(let i=0;i<4;i++) {
    const x=-2.5+.49*i,z=1.14-i*.07+(R()-.5)*.19;
    const h=g.ground(x,z);
    S.lathe(V(x,h-.19,z),[[.30,0],[.295,.207],[.243,.242],[0,.246]],col(0x8b8070,.72+.32*R()),0,7);
  }
  // 簷角的牽牛花，沿兩條麻繩繞開雨鍊，根部落到石盆後的土裡。
  const base=V(-3.046,g.ground(-3.046,-2.384)-.093,-2.384);
  for (const k of [-1,1]) {
    const end=V(-2.869+k*.173,2.717,-2.294+k*.104);
    T.tube([base,end],.008,col(0x84653e),0,6);
    const pts=[];
    for(let i=0;i<=42;i++){
      const a=i*.656+k, u=i/42;
      const p=base.clone().lerp(end,u).add(V(.035*Math.cos(a),0,.041*Math.sin(a)));
      pts.push(p);
      if(i<5||i>39||i%3)continue;
      const start=p.clone().add(V(.098*Math.cos(a),.068,.098*Math.sin(a)));
      T.tube([p,start],.004,col(0x586633),0,5);
      for(let j=0;j<2;j++){
        const w=.078+.048*R();
        leaf(M,start,a+.371+j*1.14,w,w*1.71,.026+.068*R(),[0x688040,0x4e702e,0x859f3c][(i/3+j)%3]);
      }
      if(i>8 && (i+3*k)%12===0) {
        const c=start.clone().add(V(.036,.024,-.032)),d=c.clone().add(V(.071,.026,-.051));
        M.tube([start,c,d],v=>.006+.045*v*v,col(k<0?0xf1dfb7:0xa2b8d7),0,9);
        M.tube([d.clone().lerp(c,.084),d],.052,col(0xfae9d5),0,9);
      }
    }
    T.tube(pts,u=>.008*(1.37-u),col(0x526526),0,6);
  }
}
