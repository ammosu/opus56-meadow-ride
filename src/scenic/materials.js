import * as T from 'three';
import {worldMat} from '../render/glsl.js';
const vertex=`
in vec3 tint;
out vec3 vColor,vW,vN;
void main(){
  vec4 w=vec4(position,1.);
  vec3 n=normal;
  vColor=tint;
  #ifdef USE_INSTANCING
    w=instanceMatrix*w;
    mat3 m=mat3(instanceMatrix);
    n=m*(n/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2])));
    vColor=instanceColor;
  #endif
  vN=normalize(n);
  vW=w.xyz;
  gl_Position=projectionMatrix*viewMatrix*w;
}`;
const leaves=`
  float canopy(vec3 p){
    vec2 q=(p.xy+vec2(.42,.83)*p.z);
    return texture(tN,q*.31).r*.48+texture(tN,q*.062).a*.52;
  }`;
const base=`${leaves}
in vec3 vColor,vW,vN;
void main(){
  float dist=length(uCam-vW);
  vec3 n=normalize(vN);
  if(!gl_FrontFacing)n=-n;
  vec3 col=vColor;
  vec3 speck=texture(tN,vW.xz*.39+vW.y*.17).xyz;
  float grain=texture(tN,(vW.xz+vW.y*.55)*1.9).a;
  float rough=.83;
  vec3 emit=vec3(0);
  #ifdef CROWN
    float mask=canopy(vW);
    if(mask<.466)discard;
    n=normalize(n+1.55*(speck-.5));
    col*=.46+1.42*mask;
    rough=.95;
  #elif defined(PAVEMENT)
    col*=.21+.74*grain+.31*speck.r+.4*texture(tN,vW.xz*.026).y;
    float gravel=fract(52.982*fract(dot(floor(vW.xz*115.),vec2(.06711,.005837))));
    col*=1.+(gravel-.5)*.65*(1.-smoothstep(4.,16.,dist));
    n=normalize(n+vec3(speck.r-.5,0.,grain-.5)*.11);
    rough=.69;
  #elif defined(BARK)
    float bark=texture(tN,vW.xz*1.85+vW.y*.036).a;
    col*=.29+1.23*bark+.35*speck.b;
    col=mix(col,vec3(.136,.215,.029),smoothstep(.52,.76,speck.r*.3+texture(tN,vW.xz*.1+vW.y*.04).y*.7)*.8);
    n=normalize(n+vec3(speck.r-.5,0.,bark-.5)*.48);
  #elif defined(LEAF)
    col*=.69+.45*speck.x+.22*grain;
  #elif defined(MASONRY)
    vec2 uv=vec2((vW.x+vW.z*.27)*1.36,vW.y*3.2);
    uv.x+=.5*mod(floor(uv.y),2.);
    vec2 face=abs(fract(uv)-.5);
    float seam=smoothstep(.445,.49,max(face.x,face.y))*(1.-smoothstep(8.,32.,dist));
    float moss=smoothstep(.48,.7,texture(tN,vW.xy*.13).r);
    col*=.55+.56*speck.g+.28*grain+.31*texture(tN,floor(uv)*.34).b;
    col=mix(col,col*vec3(.37,.56,.18),moss);
    col*=1.-.58*seam;
  #elif defined(ROCK)
    col*=.5+speck.g*.55+grain*.32+texture(tN,(vW.xz+vW.y)*.05).g*.42;
  #elif defined(TOWER)
    vec2 grid=vec2((vW.x+vW.z)*.23,vW.y/3.4);
    vec2 cell=fract(grid);
    float windowMask=step(.19,cell.x)*step(.28,cell.y);
    float lit=step(.79,texture(tN,floor(grid)*.173).r);
    col*=1.-windowMask*.55;
    emit=vec3(2.6,1.24,.34)*lit*windowMask;
  #endif
  float sh=farShade(vW)*csm(vW+n*.035,n,dist);
  vec3 back=vec3(0.);
  #if defined(LEAF) || defined(CROWN)
    back=col*.58;
  #endif
  Surf surface=Surf(col,n,rough,0.,.9,back,emit,sh);
  oC=vec4(aerial(light(surface,vW),vW),1.);
}`;
export const material=kind=>worldMat({vs:vertex,fs:base,defines:{[kind]:1},side:T.DoubleSide});
export const shadow=foliage=>worldMat({vs:vertex,fs:foliage?
  leaves+'in vec3 vW;void main(){if(canopy(vW)<.51)discard;oC=vec4(0.);}':
  'void main(){oC=vec4(0.);}',side:T.DoubleSide});
export function waterMaterial(river){
  return worldMat({vs:vertex,side:T.DoubleSide,fs:`
    in vec3 vColor,vW,vN;
    void main(){
      vec2 p=vW.xz;
      float d=length(vW-uCam);
      vec3 eye=normalize(uCam-vW);
      vec2 q=p*vec2(.016,.034);
      vec3 wave=texture(tN,q+vec2(.004,.012)*uTime).rgb-.5;
      vec3 fine=texture(tN,q*3.2-vec2(.012,.018)*uTime).rgb-.5;
      vec3 n=normalize(vec3((wave.r+fine.g*.52)*.15,1.,(wave.g+fine.b*.64)*.25));
      float fres=pow(1.-max(0.,dot(eye,n)),4.);
      vec3 reflected=reflect(-eye,n);
      vec3 sky=skyAt(normalize(vec3(reflected.x,max(.009,reflected.y),reflected.z)));
      float glint=pow(max(0.,dot(reflected,uTrueSun)),560.);
      vec3 deep=${river?'vec3(.018,.066,.064)':'vec3(.007,.114,.229)'};
      float coast=vColor.r;
      vec3 shallow=vec3(.018,.39,.42);
      vec3 col=mix(deep,shallow,coast*.72)*uSunCol*.27;
      col=mix(col,sky*vec3(.63,.78,.89),${river?'.14+.37*fres':'.065+.14*fres'})+uSunCol*glint*2.1;
      float foam=smoothstep(.53,.9,coast+wave.x*.31+fine.x*.39+.056*sin(p.y*2.1+uTime*2.));
      col=mix(col,uSunCol*.36,foam*${river?'.06':'.94'});
      oC=vec4(aerial(col,vW),1.);
    }`});
}
