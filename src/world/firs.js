import * as T from 'three';
import {rng} from '../core/noise.js';
import {worldMat} from '../render/glsl.js';

// 同一根樹幹，近景展開小枝，中景合併成枝扇，遠景只保留分層的外緣。
function fir(level){
  const R=rng(5274),p=[],n=[],tone=[],index=[];
  const put=(a,r,y,light,ny=.52)=>{
    const x=Math.cos(a),z=Math.sin(a);
    p.push(x*r,y,z*r);n.push(x,ny,z);tone.push(light);
    return tone.length-1;
  };
  const sides=[9,6,4][level];
  for(let i=0;i<=sides;i++){
    const a=i/sides*6.283185;
    const k=put(a,.26,-.41,0,0);
    put(a,.026,10.1,0,0);
    if(i)index.push(k-2,k-1,k,k-1,k+1,k);
  }
  if(level===2){
    for(let row=0;row<3;row++){
      const h=2.2+row*2.02,r=2.23-row*.47;
      const tip=put(row,0,h+3.9,1.1);
      for(let i=0;i<=6;i++){
        const k=put(row+i*1.0472,r,h+.35*(i%2),.64+row*.09);
        if(i)index.push(tip,k-1,k);
      }
    }
  }else for(let row=0;row<11;row++){
    const u=row/10;
    for(let i=0;i<8;i++){
      const a=i*.7854+row*2.4+R()*.22;
      const length=(2.43-2.03*u)*(.69+R()*.55);
      const base=3.06+u*6.53+(R()-.35)*(.9-.44*u);
      const color=.63+.31*R()+u*.21;
      const y=t=>base-t*(1.2-.87*u)+t*t*.22;
      const k=put(a,0,base+.49,color*.48);
      put(a-.36,length*.59,y(.59)-.22,color*.83);
      put(a+.35,length*.59,y(.59)-.13,color*.83);
      put(a,length,y(1),color);
      index.push(k,k+1,k+2,k+1,k+2,k+3);
      if(level===0){
        for(let j=1;j<=7;j++)for(const side of [-1,1]){
          const t=.055+j*.1+.025*side;
          const m=put(a,t*length,y(t)+.23*(1.-t),color*.66);
          const span=(.77-.46*t)*(.9+.19*Math.sin(7*i+31*row+j));
          put(a+side*.16,(t+.21)*length,y(t)+.02,color*.93);
          put(a+side*span*.71,(t+.16)*length,y(t)-.28+.1*t,color);
          put(a+side*span,(t+.25)*length,y(t)-.55+.29*t,color*.84);
          index.push(m,m+1,m+2,m+1,m+2,m+3);
        }
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(n,3));
  g.setAttribute('tone',new T.Float32BufferAttribute(tone,1));
  g.setIndex(index);
  return g;
}

const vs=`in float tone;out float vTone;out vec3 vW,vN;
void main(){
  vTone=tone;vN=mat3(instanceMatrix)*normal;
  vW=(instanceMatrix*vec4(position,1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);
}`;

export function firBatch(data,group,shadows,inst,zoom){
  const list=data.world.trees.filter(t=>t[3]===2);
  if(!list.length)return;
  const mats=list.map(([x,z,s,,seed])=>new T.Matrix4().makeRotationY(seed*6.283)
    .scale(new T.Vector3(s,s,s)).setPosition(x,data.height(x,z),z));
  const mat=worldMat({vs,side:T.DoubleSide,fs:`
    in float vTone;in vec3 vW,vN;
    void main(){
      vec3 n=normalize(vN);
      vec2 q=vW.xz+vW.y*vec2(.43,.74);
      vec4 grain=nz(q*.68);
      vec3 noise=grain.rgb;
      float d=distance(uCam,vW);
      bool leaf=vTone>0.;
      vec3 a=leaf?mix(vec3(.016,.049,.021),vec3(.071,.139,.034),vTone*vTone):
        vec3(.084,.045,.025);
      if(leaf){
        float twig=nz(q*vec2(1.7,3.2)).g;
        float needles=.52*grain.a+.26*noise.r+.22*twig;
        // 鏡頭貼近枝條時沿針葉紋理疏開，避免整張葉片遮住視線。
        float thin=.62*(1.-smoothstep(.25,1.05,d));
        if(needles<thin+.468*(1.-smoothstep(17.,65.,d)))discard;
        a*=.24+.84*noise.g+.53*needles;
      }else{
        vec2 bark=vW.xz*2.65+vW.y*.072;
        a*=.12+1.43*nz(bark).b;
      }
      n=normalize(n+(noise-.5)*.74);
      float shade=farShade(vW)*csm(vW+n*.04,n,d);
      Surf s=Surf(a,n,.94,0.,leaf?.78:.65,leaf?a*.55:vec3(0.),vec3(0.),shade);
      oC=vec4(aerial(light(s,vW),vW),1.);
    }`});
  const depth=worldMat({vs,side:T.DoubleSide,fs:'void main(){oC=vec4(0.);}'});
  const models=[0,1,2].map(fir);
  const shadow=i=>[inst(models[i],depth,list.length,shadows)];
  return {list,mats,rad:4,tall:15,
    level:(t,d,k)=>d<55*t[2]*k*zoom()?0:d<260*t[2]*k*zoom()?1:2,
    casts:(t,d)=>d<260,
    main:models.map(g=>[inst(g,mat,list.length,group,5)]),
    near:shadow(1),nearFar:shadow(2),far:shadow(2)};
}
