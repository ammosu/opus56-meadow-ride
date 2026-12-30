import {BufferGeometry,Color,DoubleSide,Float32BufferAttribute,Matrix4} from 'three';
import {rng} from '../core/noise.js';
import {worldMat} from '../render/glsl.js';

// 沿岸坡上升氣流盤旋的北極鷗。翼展約一公尺六，翼面寬，頭在正 x 向，翅膀沿 z 軸展開。
// 時間性抗鋸齒會抹掉只有一兩個像素寬又在移動的東西，所以選翼面寬、滑翔慢的大型鷗，也飛得離路近一些。
function gull(){
  const pos=[],tint=[],index=[];
  const white=[.7,.75,.8],grey=[.4,.46,.53],bill=[.55,.36,.06],pale=[.6,.65,.71];
  const add=(p,c)=>{pos.push(...p);tint.push(...c);return pos.length/3-1};
  const rings=[[-.3,.03,.02,white],[-.2,.06,.05,white],[-.04,.085,.078,white],[.12,.08,.08,white],[.22,.055,.06,white],
    [.29,.055,.056,white],[.34,.032,.034,white],[.35,.016,.018,bill]];
  const rows=rings.map(([x,w,h,c])=>[0,1,2,3,4,5].map(k=>{
    const a=k*Math.PI/3;
    return add([x,h*Math.cos(a),w*Math.sin(a)],k===0&&x<.15&&x>-.25?grey:c);
  }));
  for(let i=1;i<rows.length;i++)for(let j=0;j<6;j++){
    const k=(j+1)%6,a=rows[i-1],b=rows[i];
    index.push(a[j],b[j],a[k],a[k],b[j],b[k]);
  }
  const nose=add([.42,-.012,0],bill),end=rows.at(-1);
  for(let j=0;j<6;j++)index.push(end[j],nose,end[(j+1)%6]);
  // 翅膀由前緣、後緣兩排點組成，腕部略往前，翼尖收圓。後緣留一道白邊。
  const wing=[[.05,.17,-.16],[.2,.2,-.15],[.38,.215,-.11],[.56,.16,-.12],[.72,.07,-.12],[.8,-.02,-.1]];
  for(const e of [-1,1]){
    const strip=wing.map(([z,front,back])=>[add([front,.045,z*e],pale),add([back*.62+front*.1,.04,z*e],grey),add([back,.03,z*e],white)]);
    for(let i=1;i<strip.length;i++)for(let j=0;j<2;j++){
      const a=strip[i-1],b=strip[i];
      index.push(a[j],b[j],a[j+1],a[j+1],b[j],b[j+1]);
    }
  }
  // 扇形尾羽。
  const root=add([-.24,.012,0],white),fan=[-.11,-.05,.05,.11].map(z=>add([-.47+Math.abs(z)*.35,.005,z],white));
  for(let i=1;i<fan.length;i++)index.push(root,fan[i-1],fan[i]);
  const g=new BufferGeometry();
  g.setAttribute('position',new Float32BufferAttribute(pos,3));
  g.setAttribute('tint',new Float32BufferAttribute(tint,3));
  g.setIndex(index);
  return g;
}

// 矩陣的平移是盤旋中心，三軸縮放是盤旋半徑與起伏。instanceColor 依序為相位、角速度與體型。
const vertex=`
in vec3 tint;
uniform float uBreeze;
out vec3 vColor,vW;
vec3 path(float a,vec3 center,vec3 reach,float id){
  return center+vec3(reach.x*(cos(a)+.2*cos(2.*a+id*9.)),reach.y*sin(a+id*17.),reach.z*sin(a));
}
void main(){
  vec3 center=instanceMatrix[3].xyz,reach=vec3(instanceMatrix[0].x,instanceMatrix[1].y,instanceMatrix[2].z);
  float id=instanceColor.x,speed=instanceColor.y,t=uTime*uBreeze,a=6.2832*id+t*speed;
  vec3 p=path(a,center,reach,id),ahead=normalize(path(a+.05*sign(speed),center,reach,id)-p);
  vec3 inward=center-p;inward.y=0.;
  // 轉彎時往圈內傾身。
  vec3 lift=normalize(vec3(0.,1.,0.)+.38*normalize(inward+vec3(.001)));
  vec3 side=normalize(cross(ahead,lift)),up=cross(side,ahead);
  // 多半平伸滑翔，每隔十幾秒才拍幾下翅膀，外段比內段慢半拍。
  float power=smoothstep(.55,.9,sin(t*.43+id*37.)),beat=t*8.2+id*61.;
  float span=abs(position.z),outer=max(0.,span-.38);
  float inner=.13+power*.5*sin(beat),wrist=-.2+power*(.42*sin(beat-.9)+.1);
  vec3 q=position;
  q.y+=span*inner+outer*wrist;
  q.z*=1.-.16*inner*inner;
  vec3 w=p+(ahead*q.x+up*q.y+side*q.z)*instanceColor.z;
  vColor=tint;vW=w;
  gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
}`;
const fragment=`
in vec3 vColor,vW;
void main(){
  vec3 n=normalize(cross(dFdx(vW),dFdy(vW)));
  if(dot(n,uCam-vW)<0.)n=-n;
  // 羽翼薄，背光時透出一些亮度。翼下映著湖面與浮冰的反光。
  float below=smoothstep(.2,-.6,n.y);
  Surf surface=Surf(vColor*mix(1.,.86,below),n,.8,0.,1.,vColor*.35,vec3(.03,.045,.05)*uSunCol*.05*below,farShade(vW));
  oC=vec4(aerial(light(surface,vW),vW),1.);
}`;
export const gullMaterial=()=>worldMat({vs:vertex,fs:fragment,defines:{GULL:1},uniforms:{uBreeze:{value:1}},side:DoubleSide});

const shape=gull();
// 沿湖六小群，每群三到五隻。高度在騎士視線上下，後面襯著冰崖。
export function gulls(land,wall){
  const r=land.route,R=rng(44017);
  for(const at of [120,262,398,545,702,880]){
    const items=[],n=3+Math.floor(R()*3);
    const room=wall[at+128].edge-r.bend(at),middle=Math.min(room*.4,36);
    for(let i=0;i<n;i++){
      const s=at+(R()-.5)*30,reach=6+R()*4,u=r.bend(s)+middle+(R()-.5)*8;
      items.push([new Matrix4().makeScale(reach*1.25,.5+R(),reach*.8).setPosition(-s,r.level(s)+1.5+(R()-.35)*8,-u),
        new Color(R(),(R()<.5?-1:1)*(5+R()*1.6)/reach,.96+R()*.16)]);
    }
    // 位置由頂點著色器決定，外框不能拿來剔除。
    land.glacier.scatter(shape,land.glacier.materials.gull,items,150,at).frustumCulled=false;
  }
}
// 盤旋半徑沿里程方向最多再伸出兩成，供檢查工具使用。
export const sway=1.2;
