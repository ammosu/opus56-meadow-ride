import {Color,Matrix4,Vector3} from 'three';
import {fbm,ridged,rng} from '../core/noise.js';
import {U} from '../render/glsl.js';
import {reducedMotion} from '../render/motion.js';
import {geometry,Kit} from './coast-shapes.js';
import {reefFoam} from './headland.js';

// 兩段岬角之間的海蝕拱和海蝕柱。拱腳寬、拱頂薄，迎浪面凹、背浪面留著碎塊。
// 位置以里程與離路距離計，離車道一百公尺以上，頂端不高過後方遠山的稜線。
export const stacks=[
  {s:628,u:132,yaw:.42,span:9.5,height:12.5,leg:4.6,crown:2.7,seed:41},
  {s:655,u:121,height:10.5,leg:3.7,crown:1.5,seed:57},
  {s:668,u:136,height:5.2,leg:3.1,crown:1.6,seed:63}
];

// 近海小漁船。離路兩百公尺以上，只看得到船形、駕駛艙和桅杆。
export const boats=[{s:742,u:268,yaw:.5,stripe:0x2f6f8e},{s:1215,u:236,yaw:-.35,stripe:0xa8452f}];
export function fishingBoats(land,start,detail){
  const r=land.route;
  for(const b of boats){
    if(b.s<start||b.s>=start+80)continue;
    const kit=new Kit(),n=9,half=4.6,white=0xe2e0d6;
    // 船艏上翹收尖、船艉方正。每站量舷寬與舷高。
    const station=i=>{
      const t=i/n,x=-half+2*half*t;
      return {x,w:1.28*Math.min(1,.8+t*.6)*(1-Math.max(0,(t-.55)/.45)**2.1),y:1.02+.95*Math.max(0,t-.4)**1.7,low:-.45+.5*Math.max(0,t-.75)*2};
    };
    const v=(x,y,z)=>new Vector3(x,y,z);
    for(let i=0;i<n;i++){
      const a=station(i),c=station(i+1);
      for(const q of [-1,1]){
        const wall=(h0,h1,k0,k1,hex)=>{
          const y=(o,h)=>o.low+(o.y-o.low)*h;
          kit.quad(v(a.x,y(a,h0),q*a.w*k0),v(c.x,y(c,h0),q*c.w*k0),v(c.x,y(c,h1),q*c.w*k1),v(a.x,y(a,h1),q*a.w*k1),hex);
        };
        wall(0,.62,.62,.9,white);wall(.62,.8,.9,.96,b.stripe);wall(.8,1,.96,1,white);
      }
      kit.quad(v(a.x,a.y-.22,-a.w),v(c.x,c.y-.22,-c.w),v(c.x,c.y-.22,c.w),v(a.x,a.y-.22,a.w),0x7d7a6c);
    }
    const s0=station(0);
    kit.quad(v(s0.x,s0.low,-s0.w*.62),v(s0.x,s0.low,s0.w*.62),v(s0.x,s0.y,s0.w),v(s0.x,s0.y,-s0.w),white,.85);
    const box=(x0,x1,y0,y1,w,hex)=>{
      kit.quad(v(x0,y0,-w),v(x1,y0,-w),v(x1,y1,-w),v(x0,y1,-w),hex,.9);kit.quad(v(x0,y0,w),v(x1,y0,w),v(x1,y1,w),v(x0,y1,w),hex);
      kit.quad(v(x0,y0,-w),v(x0,y0,w),v(x0,y1,w),v(x0,y1,-w),hex,.85);kit.quad(v(x1,y0,-w),v(x1,y0,w),v(x1,y1,w),v(x1,y1,-w),hex,.95);
      kit.quad(v(x0,y1,-w),v(x1,y1,-w),v(x1,y1,w),v(x0,y1,w),hex,1.1);
    };
    box(-1.7,.5,.8,2.65,.78,white);box(-1.55,.52,1.78,2.3,.8,0x27363d);box(-1.9,.8,2.65,2.76,.92,b.stripe);
    kit.tube(v(-.5,2.7,0),v(0,1,0),.05,2.3,0x5c5a52,0x5c5a52,5);
    kit.tube(v(-3.6,.9,0),v(-.25,1,0),.045,2.1,0x5c5a52,0x5c5a52,5);
    const g=kit.build('boat');
    g.userData.roots=false;
    const x=-b.s,z=-r.bend(b.s)-b.u;
    const pose=new Matrix4().makeRotationY(b.yaw).setPosition(x,0,z),tilt=new Matrix4(),next=new Matrix4();
    // 船身只有幾百個頂點，直接更新位置。與路旁零件同為一般網格，不必另編一支著色器。
    const rest=g.attributes.position.clone(),pos=g.attributes.position;
    g.applyMatrix4(pose);
    g.computeBoundingSphere();
    g.boundingSphere.radius+=.6;
    detail(land,g,'CEMENT',undefined,{range:430});
    const mesh=land.chunk.objects.at(-1),point=new Vector3();
    mesh.onBeforeRender=()=>{
      // 沿波浪微升微晃，時間取自共用時鐘，暫停時一起停。減少動態時停在水線。
      const t=U.uTime.value+b.s,still=reducedMotion();
      tilt.makeRotationX(still?0:.045*Math.sin(t*1.05)).setPosition(0,still?0:.12*Math.sin(t*.85),0);
      next.multiplyMatrices(pose,tilt);
      for(let i=0;i<pos.count;i++){
        point.fromBufferAttribute(rest,i).applyMatrix4(next);
        pos.setXYZ(i,point.x,point.y,point.z);
      }
      pos.needsUpdate=true;
    };
  }
}

function rock(sections,rings,at,radius,seed){
  const p=[],ix=[];
  for(let i=0;i<=rings;i++){
    const t=i/rings,{center,side,out}=at(t);
    for(let j=0;j<sections;j++){
      const a=j/sections*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a);
      // 兩層起伏：大尺度決定凹面與岩肋，小尺度留下缺角。
      const lump=fbm(ca*1.3+seed,sa*1.3+t*5,3,seed),rib=ridged(ca*2.1+t*3,sa*2.1+seed,3,seed+5);
      const r=radius(t)*(1+.62*lump+.34*(rib-.5));
      const v=center.clone().addScaledVector(side,ca*r).addScaledVector(out,sa*r);
      p.push(v.x,v.y,v.z);
      if(i<rings){
        const k=i*sections+j,m=i*sections+(j+1)%sections;
        ix.push(k,m,k+sections,m,m+sections,k+sections);
      }
    }
  }
  // 收頂只用一個頂點，海蝕柱的頂端不留洞。
  const top=at(1).center,n=p.length/3,last=rings*sections;
  p.push(top.x,top.y+radius(1)*.25,top.z);
  for(let j=0;j<sections;j++)ix.push(last+j,last+(j+1)%sections,n);
  const g=geometry(p,ix);
  g.userData.roots=false;
  g.name='stack';
  return g;
}

// 以單一實例加入，和近岸礁石共用同一支著色器，縮短冷啟動。
const single=()=>[[new Matrix4(),new Color(0x5f5b54)]];
export function seaStacks(land,start){
  const r=land.route,texture=land.mats.WATER.uniforms.tCape.value;
  for(const k of stacks){
    if(k.s<start||k.s>=start+80)continue;
    const R=rng(k.seed*97),x=-k.s,z=-r.bend(k.s)-k.u;
    const flat=new Vector3(1,0,0),deep=new Vector3(0,0,1);
    if(k.span){
      const c=Math.cos(k.yaw),s=Math.sin(k.yaw),dir=new Vector3(c,0,s),out=new Vector3(-s,0,c);
      const g=rock(12,26,t=>{
        const point=q=>{
          const a=Math.PI*(1-Math.min(1,Math.max(0,q)));
          return [Math.cos(a)*k.span,-3.4+(k.height+3.4-k.crown)*Math.max(0,Math.sin(a))**.72];
        };
        const [along,up]=point(t),[a0,h0]=point(t-.02),[a1,h1]=point(t+.02);
        // 斷面垂直於拱線：拱腳是水平切面，拱頂連續轉成直立切面。
        const da=a1-a0,dh=h1-h0,l=Math.hypot(da,dh);
        return {center:new Vector3(x,up,z).addScaledVector(dir,along),
          side:dir.clone().multiplyScalar(dh/l).add(new Vector3(0,-da/l,0)),out};
      },t=>k.crown+(k.leg-k.crown)*Math.abs(2*t-1)**2.2,k.seed);
      land.add(g,'REEF',single());
      for(const e of [-1,1])reefFoam(texture,x+dir.x*e*k.span,z+dir.z*e*k.span,k.leg*1.15,0);
    }else{
      const g=rock(11,13,t=>({center:new Vector3(x+.9*Math.sin(t*2.4+k.seed)*t,-3+(k.height+3)*t,z),side:flat,out:deep}),
        t=>k.crown+(k.leg-k.crown)*(1-t)**1.35,k.seed);
      land.add(g,'REEF',single());
      reefFoam(texture,x,z,k.leg*1.1,0);
      // 柱頂留一小叢耐鹽灌木。
      for(let j=0;j<4;j++){
        const a=R()*6.28,d=R()*k.crown*.6,w=.9+R()*1.1;
        land.place('scrub','CROWN',new Vector3(x+.9*Math.sin(2.4+k.seed)+Math.cos(a)*d,k.height+.1,z+Math.sin(a)*d),w,w*.6,w,0x4b6330,R()*6.28);
      }
    }
  }
}
