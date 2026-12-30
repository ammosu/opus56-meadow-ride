import * as T from 'three';
import {worldMat} from '../render/glsl.js';
import {rng,fbm,smooth} from '../core/noise.js';
import {floorY} from './ground.js';
import {underDeck} from './bridges.js';
import {frame,riverFurniture} from './river-furniture.js';
import {riverBoats} from './river-boats.js';
import {riverHomes} from './river-homes.js';
import {riverIslets} from './river-islets.js';
import {riverVines} from './river-vines.js';

// 河濱堤坡的近景。只使用獨立亂數，不移動原有的路樹、灌叢與欄杆。
const up=new T.Vector3(0,1,0);

// 頂點色與透光度寫在 paint。搖曳公式和共用的草影一致，葉片不會離開自己的影子。
const plantVS=/* glsl */`
in vec4 paint;
uniform float uBreeze;
uniform vec2 uFade;
out vec3 vColor,vW,vN;
out float vThin;
void main(){
  vec4 w=instanceMatrix*vec4(position,1.);
  vec3 root=instanceMatrix[3].xyz;
  mat3 m=mat3(instanceMatrix);
  // 到了批次邊界前縮回根部，離開可見範圍時沒有整片消失的界線。樹冠葉簇則縮進樹冠裡。
  float k=1.-smoothstep(uFade.x,uFade.y,distance(root.xz,uCam.xz));
  w.xyz=mix(root-vec3(0.,.04,0.),w.xyz,k);
  float phase=dot(root.xz,vec2(.58,.33));
  float tip=smoothstep(.01,.54,position.y);
  float wave=sin(uTime*1.84+phase)+.38*sin(uTime*3.76+phase*1.3+w.z);
  w.xz+=vec2(.029,.014)*wave*tip*uBreeze;
  vColor=paint.rgb*instanceColor;
  vThin=paint.a;
  vN=normalize(m*normal);
  vW=w.xyz;
  gl_Position=projectionMatrix*viewMatrix*w;
}`;
const plantFS=/* glsl */`
in vec3 vColor,vW,vN;
in float vThin;
void main(){
  float dist=length(uCam-vW);
  vec3 n=normalize(vN);
  if(!gl_FrontFacing)n=-n;
  // 草葉的明暗跟著坡面，避免一叢裡每片葉子各自閃爍。
  n=normalize(mix(n,vec3(0.,1.,0.),.46));
  float grain=texture(tN,vW.xz*.39+vW.y*.17).r;
  vec3 col=vColor*(.74+.52*grain);
  float sh=farShade(vW)*csm(vW+n*.035,n,dist);
  Surf surface=Surf(col,n,.88,0.,.9,col*vThin,vec3(0.),sh);
  oC=vec4(aerial(light(surface,vW),vW),1.);
}`;
// 樹下的落葉層。邊緣依雜訊碎開，與草地交錯。
const litterVS=/* glsl */`
in vec3 tint;
out vec3 vColor,vW,vN;
void main(){
  vColor=tint;vW=position;vN=normal;
  gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
}`;
const litterFS=/* glsl */`
in vec3 vColor,vW,vN;
void main(){
  float dist=length(uCam-vW);
  vec3 bed=texture(tN,vW.xz*.31).rgb,bits=texture(tN,vW.xz*1.37+.06*bed.rg).rgb;
  float cover=vColor.r+.72*(bed.g-.5)+.55*(bits.r-.5);
  if(cover<.37)discard;
  vec3 n=normalize(vN);
  if(n.y<0.)n=-n;
  vec3 soil=vec3(.112,.079,.047)*(.42+.72*bed.b+.45*bits.g);
  // 乾葉碎片以短邊互相錯疊，遠處收回平均的土色。
  vec2 q=vW.xz*9.5+bits.xy*1.7;
  vec2 cell=floor(q),f=fract(q)-.5;
  float id=fract(sin(dot(cell,vec2(12.9898,78.233)))*43758.5453);
  float a=id*6.283,c=cos(a),s=sin(a);
  vec2 r=vec2(c*f.x-s*f.y,s*f.x+c*f.y);
  float leaf=1.-smoothstep(.13,.21,length(r*vec2(.7,1.6)));
  leaf*=step(.38,id)*(1.-smoothstep(5.,17.,dist));
  vec3 dry=mix(vec3(.21,.121,.047),vec3(.30,.215,.082),fract(id*7.3));
  vec3 col=mix(soil,dry*(.7+.6*bits.b),leaf*.8);
  n=normalize(n+vec3(bits.r-.5,0.,bits.b-.5)*.5);
  float sh=farShade(vW)*csm(vW+n*.035,n,dist);
  oC=vec4(aerial(light(Surf(col,n,.95,0.,.86,vec3(0.),vec3(0.),sh),vW),vW),1.);
}`;

// 根皮沿著根的走向縱裂。陰影接收點沿幾何法線推開，低角度日光不會在斜面留下斑點。
const rootVS=/* glsl */`
in vec3 tint;
in vec2 fiber;
out vec3 vColor,vW,vN;
out vec2 vFiber;
void main(){
  vColor=tint;vFiber=fiber;vW=position;vN=normal;
  gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
}`;
const rootFS=/* glsl */`
in vec3 vColor,vW,vN;
in vec2 vFiber;
void main(){
  float dist=length(uCam-vW);
  vec3 g=normalize(vN);
  if(!gl_FrontFacing)g=-g;
  vec3 ridge=texture(tN,vFiber*vec2(.41,2.1)).rgb;
  vec3 split=texture(tN,vFiber*vec2(1.3,5.2)+.09*ridge.rg).rgb;
  float moss=texture(tN,vW.xz*.23+.11*vW.y).g;
  float groove=smoothstep(.3,.56,.6*ridge.r+.4*split.g);
  vec3 col=vColor*(.46+.52*split.b+.42*ridge.g)*mix(.58,1.16,groove);
  // 苔只長在朝上的背脊，泥土從兩側濺上來。
  col=mix(col,vec3(.078,.099,.032)*(.5+split.r),smoothstep(.5,.66,moss+.12*(split.r-.5))*smoothstep(.35,.9,g.y)*.75);
  vec3 n=normalize(g+vec3(split.r-.5,split.g-.5,split.b-.5)*.42);
  float sh=farShade(vW)*csm(vW+g*(.05+.004*dist),g,dist);
  oC=vec4(aerial(light(Surf(col,n,.96,0.,.86,vec3(0.),vec3(0.),sh),vW),vW),1.);
}`;

// 每種植物的批次長度與可見距離不同。span 是批次長度，收縮在整批還看得見時就結束。
export function plantMaterial(land,reach,span){
  const end=reach-span/2,key='RIVER_PLANT_'+end;
  return land.mats[key]??=worldMat({vs:plantVS,fs:plantFS,side:T.DoubleSide,defines:{RIVER_PLANT:1},
    uniforms:{uBreeze:land.windDepth.uniforms.uBreeze,uFade:{value:new T.Vector2(end*.6,end)}}});
}

// 每批植物自帶可見距離。投影只留給看得出輪廓的高草。
export function scatter(land,geometry,items,{center,cast=false,span=80,material}={}){
  if(!items.length)return;
  const m=new T.InstancedMesh(geometry,material??plantMaterial(land,geometry.userData.reach,span),items.length);
  items.forEach(([matrix,tint],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,tint)});
  m.userData.center=center;
  land.scene.add(m);land.chunk.objects.push(m);
  if(cast){
    const shade=m.clone();
    shade.material=material?land.depth:land.windDepth;
    land.detailShadows.push(shade);
    land.shadows.add(shade);land.chunk.objects.push(shade);
  }
}

// 以多段葉片組合植物。葉片由根到尖的寬度、垂度和顏色各自指定。
function sculpt(build){
  const p=[],paint=[],index=[];
  const vertex=(x,y,z,[r,g,b],thin)=>{p.push(x,y,z);paint.push(r,g,b,thin);return p.length/3-1};
  const blade=(x,z,a,height,reach,width,root,tip,thin=.55,steps=2)=>{
    const dx=Math.cos(a),dz=Math.sin(a);
    let left,right;
    for(let i=0;i<=steps;i++){
      const t=i/steps,w=width*(1-t)*(1+.7*t),r=reach*t*t,y=height*(t-.24*t*t*reach/Math.max(.1,height));
      const c=root.map((v,k)=>v+(tip[k]-v)*t);
      const px=x+dx*r,pz=z+dz*r;
      if(i===steps){
        const n=vertex(px,y,pz,c,thin);
        index.push(left,right,n);
      }else{
        const n=vertex(px-dz*w,y,pz+dx*w,c,thin),m=vertex(px+dz*w,y,pz-dx*w,c,thin);
        if(i)index.push(left,right,n,right,m,n);
        left=n;right=m;
      }
    }
  };
  build({vertex,blade,index});
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('paint',new T.Float32BufferAttribute(paint,4));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

const shade=[.36,.43,.30],bright=[1.26,1.14,.82];
// 貼地短草。九片葉子高低不一，鋪滿原本只靠貼圖表現的坡面。
const turf=sculpt(({blade})=>{
  const R=rng(5127);
  for(let i=0;i<9;i++){
    const a=i*2.4+R()*.7,r=.05+R()*.34,h=.34+R()*.62;
    blade(r*Math.cos(a),r*Math.sin(a),a+R()*1.4-.7,h*1.08,.2+R()*.42,.013+R()*.011,shade,bright,.5,i<4?2:1);
  }
});
turf.userData.reach=63;

// 咸豐草：白色舌狀花、黃色花心和對生的細葉。
const bidens=sculpt(({vertex,blade,index})=>{
  const R=rng(907),stem=[.17,.26,.07],leaf=[.20,.34,.075];
  for(let i=0;i<6;i++){
    const a=i*2.4+R()*.5,lean=.09+R()*.17,h=.5+R()*.45,x=.07*Math.cos(a),z=.07*Math.sin(a);
    blade(x,z,a,h,lean,.0085,stem,stem,.3,2);
    for(let j=0;j<3;j++){
      const t=.24+j*.2,r=lean*t*t;
      const lx=x+Math.cos(a)*r,lz=z+Math.sin(a)*r,b=a+j*1.9+R();
      const n=vertex(lx,h*t,lz,leaf,.5),m=vertex(lx+.075*Math.cos(b)-.026*Math.sin(b),h*t+.035,lz+.075*Math.sin(b)+.026*Math.cos(b),leaf,.5);
      const o=vertex(lx+.075*Math.cos(b)+.026*Math.sin(b),h*t+.03,lz+.075*Math.sin(b)-.026*Math.cos(b),leaf,.5);
      const q=vertex(lx+.17*Math.cos(b),h*t+.012,lz+.17*Math.sin(b),leaf,.5);
      index.push(n,o,m,m,o,q);
    }
    const cx=x+Math.cos(a)*lean,cz=z+Math.sin(a)*lean,cy=h*(1-.24*lean/h)+.006;
    if(i===5)continue;
    const white=[1.02,1.0,.93],gold=[.88,.51,.05],tilt=.32;
    const at=(r,b,y)=>{
      const px=r*Math.cos(b),pz=r*Math.sin(b);
      return [cx+px,cy+y+tilt*(px*Math.cos(a)+pz*Math.sin(a)),cz+pz];
    };
    for(let k=0;k<5;k++){
      const b=k*1.2566+R()*.2;
      const n=vertex(...at(.007,b,0),white,.45),l=vertex(...at(.036,b-.42,.004),white,.45);
      const r=vertex(...at(.036,b+.42,.004),white,.45);
      index.push(n,r,l);
    }
    const q=[0,1,2,3].map(k=>vertex(...at(.0125,k*1.571,.007),gold,.2));
    index.push(q[0],q[2],q[1],q[0],q[3],q[2]);
  }
});
bidens.userData.reach=74;

// 南美蟛蜞菊：貼地蔓生的厚葉，零星開著黃色小花。
const carpet=sculpt(({vertex,index})=>{
  const R=rng(3823);
  for(let i=0;i<17;i++){
    const a=i*2.4+R()*.6,r=.06+Math.sqrt((i+.5)/17)*.36,b=a+(R()-.5)*1.6,y=.045+R()*.11,len=.15+R()*.07,w=len*.3;
    const x=Math.cos(a)*r,z=Math.sin(a)*r,dx=Math.cos(b),dz=Math.sin(b),k=.7+R()*.6;
    const root=[.085*k,.135*k,.026*k],tip=[.175*k,.235*k,.036*k];
    const n=vertex(x-dx*.03,0,z-dz*.03,root,.35),o=vertex(x+dx*len,y-.01,z+dz*len,tip,.35);
    const l=vertex(x+dx*len*.5-dz*w,y+.028,z+dz*len*.5+dx*w,tip,.35),m=vertex(x+dx*len*.5+dz*w,y+.028,z+dz*len*.5-dx*w,tip,.35);
    index.push(n,l,o,n,o,m);
  }
  for(let i=0;i<3;i++){
    const a=i*2.2+R(),r=.1+R()*.24,x=Math.cos(a)*r,z=Math.sin(a)*r,y=.19+R()*.07,gold=[.98,.60,.045],heart=[.52,.27,.02];
    const c=vertex(x,y+.004,z,heart,.3),rim=[];
    for(let q=0;q<6;q++){
      const b=q*Math.PI/3,d=.038+.004*(q%2);
      rim.push(vertex(x+Math.cos(b)*d,y+.012+.012*Math.cos(b),z+Math.sin(b)*d,gold,.4));
    }
    for(let q=0;q<6;q++)index.push(c,rim[(q+1)%6],rim[q]);
  }
});
carpet.userData.reach=58;

// 芒草：下垂長葉圍著幾枝抽高的花穗。穗絲向同一側散開，逆光時邊緣透亮。
const plumes=sculpt(({vertex,blade,index})=>{
  const R=rng(1493),root=[.13,.19,.05],tip=[.37,.42,.14];
  for(let i=0;i<17;i++){
    const a=i*2.4+R()*.8,r=.03+R()*.1;
    blade(r*Math.cos(a),r*Math.sin(a),a,.62+R()*.52,.33+R()*.44,.011+R()*.006,root,tip,.55,3);
  }
  for(let i=0;i<7;i++){
    const a=i*2.4+R(),r=.035+R()*.05,h=1.05+R()*.42,lean=.1+R()*.17;
    const x=r*Math.cos(a),z=r*Math.sin(a),dx=Math.cos(a),dz=Math.sin(a);
    blade(x,z,a,h,lean,.0075,[.31,.29,.12],[.62,.5,.29],.3,2);
    const silk=[.60,.47,.33],end=[.93,.77,.57];
    // 每枝穗由十八縷細絲繞著穗軸錯開，愈近穗尖愈短，尾端被風帶向同一側。
    for(let k=0;k<18;k++){
      const t=k/17,b=a+(k%5-2)*.62+(R()-.5)*.6,y=h*(.76+.23*t),q=lean*(.76+.23*t)**2;
      const px=x+dx*q,pz=z+dz*q,len=(.185-.09*t)*(.85+.4*R()),w=.0078;
      const ex=px+Math.cos(b)*len*.4+dx*.012,ez=pz+Math.sin(b)*len*.4+dz*.012,drop=.022*Math.sin(k*1.7)-.01;
      const m=vertex(px-Math.sin(b)*w,y,pz+Math.cos(b)*w,silk,.8),n=vertex(px+Math.sin(b)*w,y+len*.12,pz-Math.cos(b)*w,silk,.8);
      index.push(m,n,vertex(ex,y+len*.82+drop,ez,end,.85));
    }
  }
});
plumes.userData.reach=150;

// 中坡草叢。葉片寬而少，只在灌叢後方以輪廓出現。
const tussock=sculpt(({blade})=>{
  const R=rng(2719),root=[.13,.165,.042],tip=[.41,.40,.12];
  for(let i=0;i<27;i++){
    const a=i*2.4+R()*.8,r=.03+R()*.38;
    blade(r*Math.cos(a),r*Math.sin(a),a+R()-.5,.26+R()*.5,.12+R()*.3,.0085+R()*.007,root,tip,.5,i%3?1:2);
  }
});
tussock.userData.reach=112;

// 落葉只有一道中折，從低角度仍看得到亮面和陰面。
const leaf=sculpt(({vertex,index})=>{
  const c=[1,1,1],q=(x,y,z)=>vertex(x,y,z,c,.25);
  const a=q(-.5,.05,0),b=q(-.04,0,0),e=q(.5,.13,.03),l=q(-.07,.15,.31),r=q(.02,.12,-.29);
  index.push(a,l,b,b,l,e,a,b,r,b,e,r);
});
leaf.userData.reach=56;

// 坡上第二排樹的葉緣。小葉散在樹冠外殼，遮住粗網格的折角。
const fringe=sculpt(({vertex,index})=>{
  const R=rng(6607);
  // 樹冠由六團枝葉組成，團的位置與 landscape.js 的 broadleaf 同一組亂數。小葉長在最外層的表面。
  const C=rng(312),lumps=Array.from({length:6},(_,j)=>{
    const a=j*2.4,r=j?.29+C()*.1:0,y=j?C()*.36-.21:.04;
    return [r*Math.cos(a),y,r*Math.sin(a),j?.28+C()*.13:.51];
  });
  const shell=(dx,dy,dz)=>{
    let far=0;
    for(const [x,y,z,size] of lumps){
      const b=dx*x+dy*y+dz*z,h=b*b-(x*x+y*y+z*z-size*size);
      if(h>0)far=Math.max(far,b+Math.sqrt(h));
    }
    return far;
  };
  for(let i=0;i<88;i++){
    const y=1-2*(i+.5)/88,a=i*2.39996,q=Math.sqrt(1-y*y);
    const k=shell(Math.cos(a)*q,y,Math.sin(a)*q)*(.97+.11*R());
    const cx=Math.cos(a)*q*k,cy=y*k*.92,cz=Math.sin(a)*q*k;
    // 葉面大致朝外，再各自偏轉。
    const n=new T.Vector3(Math.cos(a)*q,y+.35,Math.sin(a)*q).normalize();
    const u=new T.Vector3(R()-.5,R()-.7,R()-.5).cross(n).normalize(),v=n.clone().cross(u);
    // 每簇三片窄葉從同一點岔開，近看是一小段枝梢。
    for(let j=0;j<3;j++){
      const b=(j-1)*1.05+(R()-.5)*.5,len=.05+R()*.032,w=len*.21,dip=(R()-.5)*.03;
      const tone=.7+.42*R()+.16*y,c=[tone,tone,tone*.92],s=Math.sin(b),q0=Math.cos(b);
      const at=(l,t,h)=>{
        const f=q0*l-s*t,g=s*l+q0*t;
        return vertex(cx+u.x*f+v.x*g+n.x*h,cy+u.y*f+v.y*g+n.y*h,cz+u.z*f+v.z*g+n.z*h,c,.6);
      };
      index.push(at(.35*len,w,.006),at(.35*len,-w,-.004),at(len,0,dip));
    }
  }
});
fringe.userData.reach=94;
fringe.userData.fringe=true;

export const riverPlants={turf,bidens,carpet,plumes,leaf,tussock};

function upright(x,y,z,yaw,w,h=w){
  return new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromAxisAngle(up,yaw),new T.Vector3(w,h,w));
}
const tone=(hex,k=1)=>new T.Color(hex).multiplyScalar(k);

// 樹根貼著實際的三角地面起伏，部分入土後再露出。靠路一側提前收尾。
export function bankRoots(route,trees,seed){
  const p=[],index=[],tint=[],fiber=[],R=rng(seed);
  const clear=(x,z,w)=>-(-z-route.bend(-x))-route.width-.24-w;
  const run=(x,z,angle,length,width,height,steps)=>{
    const points=[];
    let a=angle;
    for(let i=0;i<=steps;i++){
      if(i&&clear(x,z,width*.7)<0)break;
      points.push([x,z,a]);
      a+=(R()-.5)*.62;
      const step=length/steps*(.8+.4*R());
      x+=Math.cos(a)*step;z+=Math.sin(a)*step;
    }
    const last=points.length-1;
    if(last<2)return points;
    const start=p.length/3;
    points.forEach(([px,pz,b],i)=>{
      const t=i/last,w=width*(1-t)**.72+.012;
      // 根背在靠近樹幹處較高，中段微微起伏，尾端完全收進土裡。
      const rise=i===last?-.05:height*(1-t)**2.1+w*(.46+.33*Math.sin(i*2.1+angle*3));
      for(let k=0;k<5;k++){
        const v=(k-2)*.5,x0=px-Math.sin(b)*v*w*1.25,z0=pz+Math.cos(b)*v*w*1.25;
        const buried=k===0||k===4;
        const y=floorY(route,x0,z0)+(buried?-.09:rise*(k===2?1:.69));
        p.push(x0,y,z0);
        const c=buried?.5:k===2?1.12:.83;
        tint.push(.158*c,.128*c,.094*c);
        fiber.push(start*.137+t*length,v*w*1.7);
      }
      if(!i)return;
      const n=start+i*5;
      for(let k=0;k<4;k++)index.push(n+k-5,n+k-4,n+k,n+k,n+k-4,n+k+1);
    });
    return points;
  };
  for(const {x,z,r} of trees){
    const first=R()*6.28,count=6;
    for(let j=0;j<count;j++){
      const a=first+j*Math.PI*2/count+(R()-.5)*.5;
      const length=r*(3.3+R()*3.6),w=r*(.25+.13*R());
      const path=run(x+Math.cos(a)*r*.55,z+Math.sin(a)*r*.55,a,length,w,r*(.55+.42*R()),7);
      // 較長的側根從中段岔出，粗細接近主根的一半。
      if(path.length>4&&R()<.72){
        const [bx,bz,b]=path[2];
        run(bx,bz,b+(R()<.5?-1:1)*(.55+.4*R()),length*.5,w*.62,r*.09,4);
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('tint',new T.Float32BufferAttribute(tint,3));
  g.setAttribute('fiber',new T.Float32BufferAttribute(fiber,2));
  g.setIndex(index);
  g.computeVertexNormals();
  g.userData.roots=true;
  return g;
}

function litterBed(route,trees,seed){
  const p=[],tint=[],index=[],R=rng(seed),spokes=16;
  for(const {x,z,r} of trees){
    const n=p.length/3,reach=r*(3.4+R()*1.3);
    const put=(px,pz,c)=>{p.push(px,floorY(route,px,pz)+.021,pz);tint.push(c,c,c)};
    put(x,z,1);
    for(const [ring,c] of [[.36,1],[.68,.68],[1,0]])for(let i=0;i<spokes;i++){
      const a=i*Math.PI*2/spokes;
      let q=reach*ring*(1+.16*Math.sin(a*3+r*9));
      // 縮短朝向路緣的一側，落葉層不跨過收邊。
      while(q>.08&&-(-(z+Math.sin(a)*q)-route.bend(-(x+Math.cos(a)*q)))<route.width+.2)q-=.08;
      put(x+Math.cos(a)*q,z+Math.sin(a)*q,c);
    }
    for(let i=0;i<spokes;i++){
      const j=(i+1)%spokes;
      index.push(n,n+1+j,n+1+i);
      for(let k=0;k<2;k++){
        const a=n+1+k*spokes;
        index.push(a+i,a+j,a+spokes+i,a+spokes+i,a+j,a+spokes+j);
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('tint',new T.Float32BufferAttribute(tint,3));
  g.setIndex(index);
  g.computeVertexNormals();
  g.userData.reach=110;
  return g;
}

export function riverBank(land,a,b){
  const r=land.route,w=r.width,R=rng(40127+a);
  // 樹幹底部實測半徑約為比例的三成。樹序包含本段剛種下的路樹。
  const trees=land.trees.filter(([x])=>-x>=a&&-x<b).map(([x,z,scale])=>({x,z,r:.335*scale}));
  if(trees.length){
    land.mats.RIVER_ROOT??=worldMat({vs:rootVS,fs:rootFS,defines:{RIVER_ROOT:1},side:T.DoubleSide});
    land.add(bankRoots(r,trees,7411+a),'RIVER_ROOT');
    const bed=new T.Mesh(litterBed(r,trees,2203+a),land.mats.RIVER_LITTER??=
      worldMat({vs:litterVS,fs:litterFS,defines:{RIVER_LITTER:1},side:T.DoubleSide}));
    land.scene.add(bed);land.chunk.objects.push(bed);
  }
  const blocks=riverFurniture(land,a,b);
  (land.decks??=[]).push(...blocks.filter(q=>q.deck).map(q=>q.deck));
  // 樹幹、平台與桿件占用的地面都不長草。
  const near=(x,z,k)=>{
    const s=-x,u=-z-r.bend(s);
    return blocks.some(q=>s>q.s0&&s<q.s1&&u>q.u0&&u<q.u1)||trees.some(t=>(t.x-x)**2+(t.z-z)**2<(t.r*k)**2);
  };
  const point=(s,u)=>[-s,-r.bend(s)-u];

  // 短草每四十公尺一批，兼顧繪圖次數與裁切。疏密由低頻噪聲決定，坡面仍露出幾塊草皮和泥土。
  const span=40;
  // 蟛蜞菊成片的範圍。邊界由噪聲決定，離路越遠越難蔓延。
  const mat=(s,u)=>fbm(s*.088+211,u*.31,2,4021)-.075*(-u-w-1.2)>.225;
  for(let start=a;start<b;start+=span){
    const items=[],flowers=[],leaves=[],mats=[],M=rng(6151+start);
    for(let i=0;i<920;i++){
      const s=start+M()*span,size=.5+M()*.34,u=-(w+.24+size*.6+M()*3.2),[x,z]=point(s,u);
      const yaw=M()*6.28,rise=.75+M()*.5,light=.78+M()*.45;
      if(!mat(s,u)||underDeck(s)||near(x,z,1.8))continue;
      mats.push([upright(x,floorY(r,x,z)-.05*size,z,yaw,size,size*rise),tone(0xffffff,light)]);
    }
    // fbm 以零為中心，先移到 0 至 1 再決定疏密。
    for(let i=0;i<2300;i++){
      const s=start+R()*span,size=.2+R()*.24,out=R()**1.45*5.4;
      const u=-(w+.25+size+out),[x,z]=point(s,u);
      const patch=.5+.8*fbm(s*.21,u*.38,3,614);
      if(R()>.2+patch*1.1||(underDeck(s)&&R()<.72)||near(x,z,1.9+R()*1.1))continue;
      const dry=smooth(.05,.36,fbm(s*.085+9,u*.17,2,97)+.24*(R()-.5));
      const c=tone(0x6f8430,.82+R()*.42).lerp(tone(0x9c9250,.8+R()*.3),dry*.68);
      const blades=[upright(x,floorY(r,x,z)-.022,z,R()*6.28,size,size*(.62+R()*.62)),c];
      if(!mat(s,u))items.push(blades);
    }
    // 花叢聚成小片，偏向日照較多的路側。
    for(let i=0;i<168;i++){
      const s=start+R()*span,u=-(w+.56+R()**1.3*4.1),[x,z]=point(s,u);
      const drift=.5+fbm(s*.135+31,u*.29,2,1183);
      if(drift<.55||underDeck(s)||near(x,z,2.4))continue;
      const size=.46+R()*.35;
      flowers.push([upright(x,floorY(r,x,z)-.035,z,R()*6.28,size*.8,size),tone(0xffffff,.84+R()*.24)]);
    }
    const tints=[0x8c5f2e,0xa8812f,0x6f4a26,0x9c9238,0x7d3c1f];
    const drop=(x,y,z,len)=>{
      const q=new T.Quaternion().setFromEuler(new T.Euler((R()-.5)*.34,R()*6.28,(R()-.5)*.34));
      leaves.push([new T.Matrix4().compose(new T.Vector3(x,y,z),q,new T.Vector3(len,len*.7,len*(.72+R()*.3))),
        tone(tints[R()*5|0],.8+R()*.45)]);
    };
    for(const t of trees){
      if(-t.x<start||-t.x>=start+span)continue;
      for(let i=0;i<20;i++){
        const a=R()*6.28,q=t.r*(1.7+R()*4.4),x=t.x+Math.cos(a)*q,z=t.z+Math.sin(a)*q;
        if(z+r.bend(-x)<w+.22||near(x,z,1))continue;
        drop(x,floorY(r,x,z)+.035,z,.06+R()*.055);
      }
      // 風把落葉推到堤側收邊，愈靠路中央愈少。
      for(let i=0;i<15;i++){
        const s=-t.x+(R()-.5)*7,u=-w-.13+R()**2.6*.8,[x,z]=point(s,u);
        drop(x,r.level(s)+.024,z,.045+R()*.05);
      }
    }
    // 平台檯面也積著落葉，多半被風掃到靠坡的後緣和椅腳邊。
    for(const {deck} of blocks){
      if(!deck||deck.s<start||deck.s>=start+span)continue;
      const D=rng(7753+Math.round(deck.s*2));
      for(let i=0;i<30;i++){
        const [x,z]=point(deck.s+(D()-.5)*4.6,-w-1.9+D()**1.7*1.45),len=.05+D()*.05;
        const q=new T.Quaternion().setFromEuler(new T.Euler((D()-.5)*.3,D()*6.28,(D()-.5)*.3));
        leaves.push([new T.Matrix4().compose(new T.Vector3(x,deck.y+.016,z),q,new T.Vector3(len,len*.7,len*(.72+D()*.3))),
          tone(tints[D()*5|0],.75+D()*.4)]);
      }
    }
    const center=start+span/2;
    scatter(land,turf,items,{center,span});
    scatter(land,bidens,flowers,{center,span});
    scatter(land,carpet,mats,{center,span});
    scatter(land,leaf,leaves,{center,span});
  }

  // 灌叢後方到堤頂的草叢，順著低頻噪聲聚成帶狀，愈往上愈疏。
  const slope=[];
  for(let i=0;i<1050;i++){
    const s=a+R()*(b-a),out=R()**1.35,u=-(w+3.9+out*24),[x,z]=point(s,u);
    const band=.5+.9*fbm(s*.062+17,u*.13,3,2087);
    if(R()>band*1.15-.14||underDeck(s)||near(x,z,2.2))continue;
    const size=.62+R()*.75,dry=smooth(-.08,.3,fbm(s*.05,u*.1+40,2,331));
    const tuft=[upright(x,floorY(r,x,z)-.05,z,R()*6.28,size*1.15,size),
      tone(0xffffff,.8+R()*.42).lerp(new T.Color(1.5,1.12,.72),dry*.55)];
    // 抽稀時仍消耗同樣的亂數，後面的芒草位置不變。
    if(i%8)slope.push(tuft);
  }
  // 坡上的草叢和葉緣也分成四十公尺一批，邊界收得準，近處就能撐到更遠才縮回。
  const halves=(geometry,items)=>{
    for(let start=a;start<b;start+=span)
      scatter(land,geometry,items.filter(([m])=>Math.min(b-1,Math.max(a,-m.elements[12]))-start>=0&&
        Math.min(b-1,Math.max(a,-m.elements[12]))-start<span),{center:start+span/2,span});
  };
  halves(tussock,slope);
  const edges=[];
  for(const [m,c] of land.batches.get('broadleaf:CROWN')??[]){
    const e=m.elements,u=-e[14]-r.bend(-e[12]);
    if(u<-34||e[13]<r.level(-e[12])+3)continue;
    edges.push([m,c.clone().multiplyScalar(.95+.4*R())]);
  }
  halves(fringe,edges);

  // 水線附近的拋石護岸。石塊大小相間，成段出現，中間留給草和泥灘。
  const tones=[0x7d766a,0x6b665d,0x8a8272,0x5e5a54];
  const Q=rng(1777+a);
  for(let s=a;s<b;s+=.34+Q()*.5){
    if(fbm(s*.043+71,3.7,2,1509)<-.02)continue;
    // 路緣遮住 7 公尺以內的水邊，外側幾塊半露在淺水中才看得見。
    const u=w+2.6+(Q()+Q())*2.75,[x,z]=point(s,u),y=Math.max(-.04,floorY(r,x,z));
    if(u>7.4+1.6*fbm(s*.31,1.3,2,77)&&Q()<.35)continue;
    const size=.34+Q()**2*.95,high=Math.min(.37,size*(.5+Q()*.3));
    const tilt=new T.Quaternion().setFromEuler(new T.Euler((Q()-.5)*.6,Q()*6.28,(Q()-.5)*.6));
    land.place('riprap','ROCK',new T.Vector3(x,y+high*.12,z),size*1.25,high,size,tones[Q()*4|0],tilt);
  }

  // 芒草成群，不沿路平均排列。水側穗尖低於扶手，讓河面留在視線裡。
  const tall=[];
  for(let s=a+R()*12;s<b;s+=9+R()*17){
    const water=R()<.62,count=water?3+R()*5|0:2+R()*4|0;
    for(let i=0;i<count;i++){
      const q=s+(R()-.5)*(water?6.5:5),size=water?1.08+R()*.42:1.05+R()*.55;
      if(q<a||q>=b||underDeck(q)||underDeck(q+3)||underDeck(q-3))continue;
      const u=water?w+1.74+R()*.75:-(w+4.4+R()*5.2),[x,z]=point(q,u);
      const y=floorY(r,x,z)-.09;
      if(near(x,z,2.6))continue;
      const h=water?Math.min(size,(r.level(q)+.86-y)/1.6):size;
      if(h<.55)continue;
      tall.push([upright(x,y,z,R()*6.28,size*.86,h),tone(0xffffff,.82+R()*.3)]);
    }
  }
  tall.push(...riverIslets(land,a,b,scatter));
  scatter(land,plumes,tall,{center:a+40,cast:true});
  riverVines(land,a,b,scatter,frame);
  riverBoats(land,a,b,frame);
  riverHomes(land,a,b,frame);
}
