import {BufferGeometry,Color,Float32BufferAttribute,Matrix4,Quaternion,Vector3} from 'three';
import {inSight} from './glacier-seals.js';

// 停在冰崖前的橡皮艇，載著穿保溫衣的遊客。艇長約五公尺，用來對照冰牆的高度。
// 沿用海豹材質的起伏，nod 記為 -1 的頂點不套海豹斑紋。艇首朝正 x。
function dinghy(){
  const pos=[],tint=[],index=[];
  const add=(p,c)=>{pos.push(...p);tint.push(...c);return pos.length/3-1};
  // 斷面沿路徑掃出管狀，兩端收小封口。
  const tube=(path,radius,sides,color)=>{
    const rows=path.map((p,i)=>{
      const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)];
      const t=new Vector3(...b).sub(new Vector3(...a)).normalize();
      const across=new Vector3(0,1,0).cross(t);
      if(across.lengthSq()<1e-4)across.set(1,0,0);
      across.normalize();
      const up=t.clone().cross(across),r=radius[i],c=Array.isArray(color[0])?color[i]:color;
      return Array.from({length:sides},(_,j)=>{
        const e=j/sides*Math.PI*2,x=Math.cos(e)*r,y=Math.sin(e)*r;
        return add([p[0]+across.x*x+up.x*y,p[1]+across.y*x+up.y*y,p[2]+across.z*x+up.z*y],c);
      });
    });
    for(let i=1;i<rows.length;i++)for(let j=0;j<sides;j++){
      const k=(j+1)%sides;
      index.push(rows[i-1][j],rows[i][j],rows[i-1][k],rows[i-1][k],rows[i][j],rows[i][k]);
    }
  };
  const box=(x,y,z,w,h,d,color)=>{
    const at=[0,1,2,3,4,5,6,7].map(k=>[x+(k&1?w:-w)/2,y+(k&2?h:-h)/2,z+(k&4?d:-d)/2]);
    for(const [a,b,c,e] of [[0,2,3,1],[4,5,7,6],[0,1,5,4],[2,6,7,3],[0,4,6,2],[1,3,7,5]]){
      const n=[a,b,c,e].map(k=>add(at[k],color));
      index.push(n[0],n[1],n[2],n[0],n[2],n[3]);
    }
  };
  const hull=[.085,.09,.1];
  const loop=[[-2.5,.22,-.82],[-2.35,.22,-.82],[-1,.22,-.82],[.6,.24,-.8],[1.5,.32,-.62],[2.1,.44,-.32],[2.3,.5,0],
    [2.1,.44,.32],[1.5,.32,.62],[.6,.24,.8],[-1,.22,.82],[-2.35,.22,.82],[-2.5,.22,.82]];
  tube(loop,loop.map((_,i)=>i===0||i===12?.06:.24),8,hull);
  box(-.6,.12,0,3.3,.06,1.4,[.13,.13,.13]);
  box(1.4,.2,0,1.3,.06,.86,[.12,.12,.12]);
  box(2,.34,0,.3,.06,.4,[.12,.12,.12]);
  box(-2.15,.36,0,.07,.4,1.3,[.16,.16,.16]);
  // 船外機和舵柄。
  box(-2.42,.62,0,.34,.42,.3,[.03,.032,.036]);
  box(-2.4,.2,0,.1,.7,.1,[.06,.062,.066]);
  const suits=[[.8,.2,.03],[.74,.23,.032],[.82,.3,.035],[.76,.17,.03]];
  // 坐在兩側浮筒上的五位遊客，以及艇尾站著操舵的嚮導。
  const people=[[-1.1,-.72,0],[-.2,-.72,1],[.75,-.68,2],[-.65,.74,3],[.45,.7,1],[-1.75,.12,2,1]];
  for(const [x,z,k,stand] of people){
    const base=stand?.15:.42,in_=stand?0:-Math.sign(z)*.26,suit=suits[k],dark=suit.map(v=>v*.55);
    const hip=stand?.86:.12;
    // 腿、軀幹與頭。坐姿的膝蓋朝艇內。
    if(stand)tube([[x,base,z],[x,base+hip,z]],[.15,.17],6,dark);
    else tube([[x,base+.1,z],[x+.03,base+.12,z+in_],[x+.03,.16,z+in_*1.3]],[.15,.12,.09],6,dark);
    const y=base+hip;
    tube([[x,y-.05,z],[x,y+.22,z],[x,y+.45,z],[x,y+.56,z]],[.17,.21,.19,.07],7,suit);
    tube([[x,y+.54,z],[x,y+.61,z],[x,y+.72,z],[x,y+.81,z],[x,y+.84,z]],[.05,.105,.12,.08,.01],7,
      [[.36,.2,.13],[.36,.2,.13],k%2?[.05,.055,.07]:[.42,.36,.09],k%2?[.05,.055,.07]:[.42,.36,.09],[.1,.1,.1]]);
    for(const e of [-1,1])tube([[x+e*.2,y+.42,z],[x+e*.25,y+.2,z+in_*.4],[x+e*.14,y+.1,z+in_*1.1]],[.075,.065,.05],5,suit);
  }
  const g=new BufferGeometry();
  g.setAttribute('position',new Float32BufferAttribute(pos,3));
  g.setAttribute('tint',new Float32BufferAttribute(tint,3));
  g.setAttribute('nod',new Float32BufferAttribute(new Float32Array(pos.length/3).fill(-1),1));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

let shape;
// 在寬闊的冰灣裡找一處空水面：離冰崖留出安全距離，避開浮冰，騎來的路上看得見。
export function tourBoat(land,wall,floes){
  const r=land.route;
  let best;
  for(let s=560;s<=790;s+=5){
    const front=Math.min(...[-12,-6,0,6,12].map(d=>wall[s+128+d].edge));
    for(let u=front-34;u>front-62;u-=3){
      const off=u-r.bend(s);
      if(off<48)break;
      const room=Math.min(...floes.filter(o=>Math.abs(o.s-s)<40).map(o=>Math.hypot(o.s-s,o.u-u)-o.r));
      const matrix=new Matrix4().makeScale(1,3,1);
      if(room<4.2||!inSight(r,{s,u,matrix}))continue;
      // 近一點看得清楚，周圍水面寬一點也較合理。
      const score=Math.min(room,9)-.07*off;
      if(!best||score>best.score)best={s,u,score};
    }
  }
  if(!best)return;
  const q=new Quaternion().setFromAxisAngle(new Vector3(0,1,0),.62);
  const items=[[new Matrix4().compose(new Vector3(-best.s,0,-best.u),q,new Vector3(1,1,1)),new Color(-best.s,-best.u,.05)]];
  const mesh=land.glacier.scatter(shape??=dinghy(),land.glacier.materials.seal,items,260,best.s);
  mesh.userData.boat=true;
}
