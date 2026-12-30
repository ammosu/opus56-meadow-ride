import {BufferGeometry,Color,DoubleSide,Float32BufferAttribute,Matrix4,Quaternion,Vector3} from 'three';
import {rng,smooth} from '../core/noise.js';
import {worldMat} from '../render/glsl.js';
import {floorY} from './ground.js';

// 趴在低平浮冰上休息的髯海豹。身長兩公尺多，用來襯托浮冰與冰崖的大小。
// 身體沿 x 軸，頭在正向。頭尾微微翹起，肚腹貼著冰面。
function seal(){
  const pos=[],tint=[],nod=[],index=[],rings=15,sides=10;
  // 每列為前後位置、離地中心、半寬、半高。
  const body=[[-.8,.17,.035,.03],[-.7,.15,.075,.06],[-.56,.135,.125,.1],[-.38,.15,.18,.15],[-.18,.172,.22,.178],
    [.03,.185,.24,.19],[.22,.19,.228,.186],[.38,.2,.19,.168],[.5,.232,.15,.142],[.59,.272,.124,.122],
    [.67,.302,.112,.112],[.745,.31,.1,.098],[.805,.302,.072,.068],[.845,.293,.045,.043],[.86,.29,.012,.012]];
  for(const [i,[x,y,w,h]] of body.entries()){
    for(let j=0;j<sides;j++){
      const a=j/sides*Math.PI*2,dy=Math.sin(a);
      // 肚腹受體重壓平，兩側往外攤。
      const low=dy<0?.8:1;
      pos.push(x,Math.max(.012,y+h*dy*low),w*Math.cos(a)*(dy<0?1.08:1));
      const back=smooth(-.35,.6,dy);
      tint.push(.21-.105*back,.195-.095*back,.172-.078*back);
      nod.push(smooth(.4,.7,x));
      const k=(j+1)%sides;
      if(i)index.push((i-1)*sides+j,(i-1)*sides+k,i*sides+j,i*sides+j,(i-1)*sides+k,i*sides+k);
    }
  }
  const blade=(points,c)=>{
    const n=pos.length/3;
    for(const p of points){pos.push(...p);tint.push(...c);nod.push(0)}
    for(let i=1;i<points.length-1;i++)index.push(n,n+i,n+i+1);
  };
  const dark=[.07,.065,.06];
  for(const side of [-1,1]){
    // 後鰭合攏往後翹，前鰭貼在身側。
    blade([[-.76,.16,side*.01],[-.86,.2,side*.09],[-1.0,.265,side*.1],[-1.02,.25,side*.03]],dark);
    blade([[.3,.13,side*.19],[.2,.02,side*.31],[.07,.015,side*.33],[.13,.09,side*.21]],dark);
  }
  const g=new BufferGeometry();
  g.setAttribute('position',new Float32BufferAttribute(pos,3));
  g.setAttribute('tint',new Float32BufferAttribute(tint,3));
  g.setAttribute('nod',new Float32BufferAttribute(nod,1));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

// instanceColor 在此借放所在浮冰的中心與波幅，海豹才會和冰塊同步起伏，體色由位置雜湊決定。
const vertex=`
in vec3 tint;
in float nod;
uniform float uBreeze;
out vec3 vColor,vW,vN,vP;
out float vHide;
void main(){
  mat3 m=mat3(instanceMatrix);
  // nod 為負的是橡皮艇，不抬頭也不套斑紋。
  vHide=step(-.5,nod);
  vec3 q=position;
  float id=fract(sin(dot(instanceMatrix[3].xz,vec2(12.9898,78.233)))*43758.5453);
  // 偶爾抬頭張望，其餘時間伏著不動。
  float look=smoothstep(.55,.95,sin(uTime*.31+id*40.))*max(0.,nod)*uBreeze;
  q.y+=.075*look;
  q.z+=.07*look*sin(uTime*.23+id*17.);
  vec4 w=instanceMatrix*vec4(q,1.);
  w.y+=uBreeze*instanceColor.z*sin(dot(instanceColor.xy,vec2(.09,.072))+uTime*.87);
  vP=position+id*vec3(7.,3.,5.);
  vN=normalize(m*normal);
  vColor=tint*mix(1.,mix(.72,1.5,id),vHide);
  vW=w.xyz;
  gl_Position=projectionMatrix*viewMatrix*w;
}`;
const fragment=`
in vec3 vColor,vW,vN,vP;
in float vHide;
void main(){
  float dist=length(uCam-vW);
  vec3 n=normalize(vN);
  if(!gl_FrontFacing)n=-n;
  vec3 spots=texture(tN,vP.xz*.62+vP.y*.4).rgb;
  vec3 col=vColor*mix(1.,.8+.4*spots.g,vHide);
  col=mix(col,vColor*.42,smoothstep(.57,.68,spots.r)*smoothstep(-.2,.4,n.y)*vHide);
  // 肚腹旁的冰面把藍光反打上來。
  float under=smoothstep(.2,-.5,n.y);
  float sh=farShade(vW)*csm(vW+n*.03,n,dist);
  Surf surface=Surf(col,n,.46,0.,mix(1.,.55,under),vec3(0.),vec3(.02,.045,.06)*uSunCol*.05*under,sh);
  oC=vec4(aerial(light(surface,vW),vW),1.);
}`;
export const sealMaterial=()=>worldMat({vs:vertex,fs:fragment,defines:{SEAL:1},uniforms:{uBreeze:{value:1}},side:DoubleSide});

// 冰塊在某一點的最高表面。geometry 為未索引的三角形。
function summit(tri,x,z){
  let best=-Infinity;
  for(let i=0;i<tri.length;i+=3){
    const [a,b,c]=[tri[i],tri[i+1],tri[i+2]];
    const d=(b.z-c.z)*(a.x-c.x)+(c.x-b.x)*(a.z-c.z);
    if(Math.abs(d)<1e-9)continue;
    const u=((b.z-c.z)*(x-c.x)+(c.x-b.x)*(z-c.z))/d,v=((c.z-a.z)*(x-c.x)+(a.x-c.x)*(z-c.z))/d;
    if(u<0||v<0||u+v>1)continue;
    best=Math.max(best,u*a.y+v*b.y+(1-u-v)*c.y);
  }
  return best;
}

// 路面高出湖面二十公尺左右，靠岸的浮冰多半被岸坡擋住。
// 從接近途中的幾個騎乘位置往冰面拉線，只取大半路程都看得見的。
export function inSight(route,raft){
  let seen=0;
  for(const back of [75,60,45,30,15]){
    const s=raft.s-back,x0=-s,z0=-route.bend(s),y0=route.level(s)+1.55;
    const x1=-raft.s,z1=-raft.u,y1=raft.matrix.elements[5]*.45;
    let clear=true;
    for(let t=.06;t<.75&&clear;t+=.03){
      const x=x0+(x1-x0)*t,z=z0+(z1-z0)*t;
      if(-z-route.bend(-x)<44)clear=y0+(y1-y0)*t>floorY(route,x,z)+.1;
    }
    seen+=clear;
  }
  return seen>=4;
}

const shape=seal(),spacing=62,scale=1.36;
// 從看得見的低平浮冰挑幾塊，每塊三到七隻，彼此留出距離。
export function haulOut(land,rafts){
  const r=land.route,R=rng(27183),picked=[];
  const near=rafts.map(o=>({...o,off:o.u-r.bend(o.s)})).filter(o=>o.s>30&&o.s<r.length+40&&o.off<115&&o.r>2.8)
    .sort((a,b)=>a.off-b.off);
  for(const raft of near){
    if(picked.some(o=>Math.abs(o.s-raft.s)<spacing)||!inSight(r,raft))continue;
    const pos=raft.geometry.attributes.position,tri=[];
    for(let i=0;i<pos.count;i++)tri.push(new Vector3().fromBufferAttribute(pos,i).applyMatrix4(raft.matrix));
    const e=raft.matrix.elements,amp=Math.min(.082,Math.hypot(e[4],e[5],e[6])*.087);
    const items=[],seats=[],want=3+Math.floor(R()*5);
    for(let i=0;i<260&&items.length<want;i++){
      const a=R()*6.28,d=Math.sqrt(R())*raft.r*.7,x=e[12]+Math.cos(a)*d,z=e[14]+Math.sin(a)*d;
      if(seats.some(o=>Math.hypot(o.x-x,o.z-z)<1.7))continue;
      const yaw=R()*6.28,fx=Math.cos(yaw),fz=-Math.sin(yaw);
      const head=summit(tri,x+fx*.75,z+fz*.75),tail=summit(tri,x-fx*.75,z-fz*.75);
      const left=summit(tri,x-fz*.32,z+fx*.32),right=summit(tri,x+fz*.32,z-fx*.32),mid=summit(tri,x,z);
      if(![head,tail,left,right,mid].every(Number.isFinite)||mid<.3||mid>3)continue;
      if(Math.abs(head-tail)>.45||Math.abs(left-right)>.2||Math.abs(mid-(head+tail)/2)>.13)continue;
      const forward=new Vector3(fx*1.5,head-tail,fz*1.5).normalize();
      const side=new Vector3(-fz*.64,left-right,fx*.64).normalize();
      const up=side.clone().cross(forward).normalize();
      if(up.y<0)up.negate();
      const q=new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(forward,up,forward.clone().cross(up)));
      const size=scale*(.82+R()*.3);
      const base=Math.min(mid,(head+tail)/2)-.015;
      items.push([new Matrix4().compose(new Vector3(x,base,z),q,new Vector3(size,size,size)),new Color(e[12],e[14],amp)]);
      seats.push({x,z});
    }
    // 只躺得下一兩隻的冰塊留給後面更平的那幾塊。
    if(items.length<3)continue;
    picked.push(raft);
    land.glacier.scatter(shape,land.glacier.materials.seal,items,170,raft.s);
  }
  return picked;
}
