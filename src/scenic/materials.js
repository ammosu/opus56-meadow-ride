import * as T from 'three';
import {worldMat} from '../render/glsl.js';
import {reflections} from './reflections.js';
import {capeUV} from './headland.js';
const vertex=`
in vec3 tint;
#if defined(FERN) || defined(GROVE)
in float tone;
#endif
#ifdef TIMBER
out vec3 vTimber;
#endif
#if defined(LEAF) || defined(ICE)
uniform float uBreeze;
#endif
#if defined(RIVER_ROAD) || defined(COAST_ROAD) || defined(SOIL)
in vec3 lane;
out vec3 vLane;
#endif
out vec3 vColor,vW,vN;
void main(){
  #if defined(RIVER_ROAD) || defined(COAST_ROAD) || defined(SOIL)
    vLane=lane;
  #endif
  vec4 w=vec4(position,1.);
  vec3 n=normal;
  vColor=tint;
  #ifdef USE_INSTANCING
    w=instanceMatrix*w;
    mat3 m=mat3(instanceMatrix);
    #ifdef ICE
      // 只有浮冰使用實例化。上下起伏以公尺計，不放大長寬或偏離水面輪廓。
      vec2 origin=instanceMatrix[3].xz;
      float swell=sin(dot(origin,vec2(.09,.072))+uTime*.87);
      w.y+=uBreeze*min(.082,length(m[1])*.087)*swell;
    #endif
    #ifdef TIMBER
      vTimber=position*vec3(length(m[0]),length(m[1]),length(m[2]))+instanceMatrix[3].xyz*.37;
    #endif
    n=m*(n/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2])));
    #ifdef USE_INSTANCING_COLOR
      vColor=instanceColor;
    #endif
    #ifdef GROVE
      vColor=tone>0.?vColor*tone:vec3(.064,.039,.022);
    #endif
    #ifdef LEAF
      float phase=dot(instanceMatrix[3].xz,vec2(.58,.33));
      float tip=smoothstep(.01,.54,position.y);
      float wave=sin(uTime*1.84+phase)+.38*sin(uTime*3.76+phase*1.3+w.z);
      w.xz+=vec2(.029,.014)*wave*tip*uBreeze;
      vColor*=mix(vec3(.55,.58,.51),vec3(1.26,1.13,.94),tip);
      #ifdef FERN
        vColor*=tone;
      #endif
    #endif
  #endif
  vN=normalize(n);
  vW=w.xyz;
  gl_Position=projectionMatrix*viewMatrix*w;
}`;
const leaves=`
  float canopy(vec3 p){
    vec2 q=(p.xy+vec2(.42,.83)*p.z);
    vec2 side=p.zy+vec2(-.85,.37)*p.x;
    return texture(tN,q*.31).r*.44+texture(tN,side*.062).a*.56;
  }`;
const base=`${leaves}
in vec3 vColor,vW,vN;
#ifdef TIMBER
in vec3 vTimber;
#endif
#if defined(RIVER_ROAD) || defined(COAST_ROAD) || defined(SOIL)
in vec3 vLane;
#endif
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
  #elif defined(SOIL)
    vec2 dirt=vW.xz+speck.rg*.048;
    vec3 grit=texture(tN,dirt*.66).rgb;
    float soilTone=texture(tN,dirt*.092).g;
    col*=.29+.47*soilTone+.51*grit.r+.38*grain;
    float dampSoil=texture(tN,dirt*.21+grit.rg*.04).g;
    col=mix(col,col*vec3(.71,.64,.53),smoothstep(.42,.8,dampSoil*.6+soilTone*.4));
    float verge=abs(vLane.y)+.39*(soilTone-.5)+.22*(grit.r-.5)+.12*(grain-.5);
    float moss=smoothstep(.81,1.18,verge);
    vec3 green=vec3(.064,.084,.019)*(.44+grit.g+.33*speck.b);
    col=mix(col,green,moss);
    // 砂礫留在土面，不隨鏡頭游動。遠處混回土色，避免細亮點閃爍。
    vec2 dust=(mat2(.82,-.57,.57,.82)*vW.xz)*61.+grit.rg*4.;
    vec3 seed=fract(floor(dust).xyx*vec3(.1031,.1030,.0973));
    seed+=dot(seed,seed.yzx+33.33);
    float chip=fract((seed.x+seed.y)*seed.z);
    vec2 local=fract(dust)-.5;
    float grainMask=1.-smoothstep(.04,.28,dot(local,local));
    float near=1.-smoothstep(2.,10.,dist);
    col*=1.+near*grainMask*((chip-.5)*.37+smoothstep(.92,1.,chip)*.56);
    n=normalize(n+vec3(grit.x-.5,0.,grit.y-.5)*(.32+.35*moss));
    rough=.97;
  #elif defined(RIVER_ROAD) || defined(COAST_ROAD)
    vec2 aa=clamp(fwidth(vLane.xy)*.6,vec2(.001),vec2(.45,.055));
    float lateral=abs(vLane.y);
    float paint=1.-smoothstep(.047-aa.y,.047+aa.y,abs(vLane.z-lateral-.123));
    #ifdef RIVER_ROAD
      float dash=1.-smoothstep(1.-aa.x,1.+aa.x,abs(mod(vLane.x+1.5,5.)-2.5));
      paint+=dash*(1.-smoothstep(.047-aa.y,.047+aa.y,lateral));
    #endif
    col=mix(col,vec3(.84,.79,.62),paint*(1.-smoothstep(44.,98.,dist)));
    col*=.21+.74*grain+.31*speck.r+.4*texture(tN,vW.xz*.026).y;
    vec3 grit=fract(floor(vW.xzx*85.)*vec3(.1031,.11369,.13787));
    grit+=dot(grit,grit.yzx+19.19);
    float gravel=fract((grit.x+grit.y)*grit.z);
    col*=1.+(gravel-.5)*.61*(1.-smoothstep(.006,.036,length(fwidth(vW.xz))));
    n=normalize(n+vec3(speck.r-.5,0.,grain-.5)*.11);
    rough=.69;
  #elif defined(CLIFF)
    vec2 wall=vec2(vW.x+.7*vW.z-.24*vW.y,.75*vW.y+.22*vW.x-.13*vW.z);
    vec3 ridges=texture(tN,wall*vec2(.011,.006)).rab;
    vec3 shale=texture(tN,wall*vec2(.036,.145)+.15*ridges.xy).agb;
    float fault=smoothstep(.22,.56,abs(n.y)+.85*(ridges.r-.5));
    vec3 stone=mix(vec3(.024,.03,.045),vec3(.146,.132,.094),shale.g);
    col=mix(stone,col,fault)*(.19+1.08*ridges.b+.53*shale.r+.18*speck.r);
    col*=.32+.88*smoothstep(.25,.59,ridges.g+.28*(shale.b-.5));
    float surf=1.-smoothstep(.24,2.45,vW.y+shale.g*.87);
    col*=1.-surf*.54;
    rough-=surf*.48;
    n=normalize(n+(shale-.5)*.78+(ridges-.5)*1.18);
  #elif defined(GROVE)
    vec3 branch=texture(tN,vW.xz*.053+vW.y*.022).rgb;
    if(canopy(vW)<.493&&col.g>col.r)discard;
    col*=.31+.82*branch.b+.75*branch.r;
    n=normalize(n+(branch-.5)*1.24);
  #elif defined(SCRUB)
    vec3 brush=texture(tN,vW.xz*.081+vW.y*.05).rgb;
    float gaps=canopy(vW);
    if(gaps<.398)discard;
    col*=.31+brush.b*.63+gaps*.75;
    n=normalize(n+(speck-.5)*1.36+(brush-.5)*1.2);
  #elif defined(FAR)
    // 岬角和遠山的岩脈。隨距離柔化小尺度的枝葉，留下稜線上的陰陽面。
    vec2 face=vec2(vW.x+vW.z*.73,vW.y*.84+vW.z*.11);
    vec3 ridge=texture(tN,face*.0037).rgb;
    vec3 crown=texture(tN,face*.035+ridge.xy*.13).rgb;
    float crag=smoothstep(.55,.84,1.-abs(n.y)+ridge.r*.38-.19);
    col=mix(col,vec3(.117,.127,.138),crag*.66);
    float nearK=1.-smoothstep(380.,2300.,dist);
    col*=.43+.92*ridge.b+.38*nearK*(crown.g-.5);
    n=normalize(n+(ridge-.5)*.48+(crown-.5)*.45*nearK);
  #elif defined(FUR)
    float topLight=dot(n,normalize(vec3(.31,.9,-.39)));
    float rim=pow(1.-clamp(dot(n,normalize(uCam-vW)),0.,1.),3.);
    col*=mix(.34,1.44,smoothstep(-.77,.94,topLight))*(.85+.31*grain);
    col+=rim*(col*.17+vec3(.013,.009,.005));
    rough=.94;
  #elif defined(BARK)
    vec2 st=vW.xz*1.16+vW.y*.021+.022*speck.xy;
    vec3 bark=texture(tN,st).rba;
    float lichen=smoothstep(.49,.72,speck.r*.3+texture(tN,vW.xz*.17+vW.y*.04).y*.7);
    col*=.22+.84*bark.x+.58*bark.z+.27*speck.b;
    col=mix(col,vec3(.093,.139,.027)*(.35+speck.g+.43*grain),lichen*.88);
    n=normalize(n+vec3(bark.y-.5,0.,bark.z-.5)*.65);
  #elif defined(MOSS)
    vec3 stone=texture(tN,(vW.xz+vW.y*.57)*.18).rgb;
    float moss=smoothstep(.25,.68,stone.g+.38*(speck.r-.5)+.21*(n.y-.5));
    col=mix(vec3(.052,.046,.042),vec3(.071,.108,.023),moss);
    col*=.16+.73*grain+.64*speck.b+.4*stone.r;
    n=normalize(n+(stone-.5)*.77+(speck-.5)*.51);
  #elif defined(LEAF)
    col*=.69+.45*speck.x+.22*grain;
  #elif defined(MASONRY)
    vec2 uv=vec2((vW.x+vW.z*.27)*1.36,vW.y*3.2);
    uv+=.067*(texture(tN,vW.xy*.38).xy-.5);
    uv.x+=.5*mod(floor(uv.y),2.);
    vec2 face=abs(fract(uv)-.5);
    float seam=smoothstep(.445,.49,max(face.x,face.y))*(1.-smoothstep(8.,32.,dist));
    vec3 wear=texture(tN,vW.xy*vec2(.28,.14)).rgb;
    float moss=smoothstep(.42,.62,wear.r+.33*(speck.g-.5));
    col*=.16+.59*speck.g+.31*grain+.45*texture(tN,floor(uv)*.34).b+.34*wear.b;
    n=normalize(n+(wear-.5)*.38+(speck-.5)*.46);
    col=mix(col,col*vec3(.37,.56,.18),moss);
    col*=1.-.58*seam;
  #elif defined(REEF)
    vec2 plane=vec2(vW.x*.87+vW.z*.53-vW.y*.31,vW.y+vW.z*.24+vW.x*.12);
    vec3 layers=texture(tN,plane*vec2(.076,.18)).rgb;
    vec3 pits=texture(tN,plane*vec2(.23,.09)+.29*layers.xy).bar;
    float fissure=smoothstep(.23,.55,pits.r+.57*(layers.g-.5));
    col=mix(col*vec3(.45,.55,.68),col*vec3(1.49,1.34,1.19),layers.r);
    col*=mix(.24,1.3,fissure)*(.48+speck.g*.87);
    n=normalize(n+(layers-.5)*1.26+(pits-.5)*1.72);
    float wet=1.-smoothstep(.45,1.46,vW.y+layers.g*.46);
    col*=1.-wet*.58;
    rough-=wet*.42;
  #elif defined(BANK)
    vec3 patchTone=texture(tN,vW.xz*.049+.014*speck.rg).rgb;
    vec3 stems=texture(tN,vW.xz*vec2(.39,.95)+.073*patchTone.xy).rgb;
    float tufts=.44*stems.g+.24*speck.b+.32*patchTone.r;
    col*=mix(vec3(.32,.39,.19),vec3(1.52,1.29,.78),smoothstep(.26,.71,tufts));
    n=normalize(n+.62*(stems-.5)+.8*(speck-.5));
    rough=.89;
  #elif defined(MORAINE)
    vec2 slope=vec2(vW.x+.46*vW.z,vW.y+.17*vW.x-.13*vW.z);
    vec3 rock=texture(tN,slope*vec2(.047,.093)).rgb;
    vec3 shale=texture(tN,slope*vec2(.11,.29)+rock.gb*.06).rgb;
    float face=1.-smoothstep(.64,.98,abs(n.y));
    float vein=smoothstep(.12,.86,shale.y+.55*(rock.r-.5));
    col*=mix(vec3(.52,.55,.63),vec3(1.14,1.07,.98),mix(.55,vein,face));
    col*=.39+.55*speck.b+.36*grain+.23*rock.b;
    n=normalize(n+.43*(shale-.5)*face+.36*(rock-.5)+.38*(speck-.5));
    col*=.55+.45*smoothstep(.1,2.6,vW.y+rock.g);
    rough=.92;
  #elif defined(ICE)
    vec2 face=vec2(vW.x+.59*vW.z+.12*vW.y,vW.y-.16*vW.z);
    vec3 strata=texture(tN,face*vec2(.012,.067)).rgb;
    vec3 veins=texture(tN,face*vec2(.086,.012)+.08*strata.xy).rgb;
    float seam=smoothstep(.56,.8,veins.r+.33*(strata.g-.5));
    col*=mix(vec3(1.),vec3(.32,.62,.77),seam);
    col*=.64+.41*strata.r+.28*speck.b;
    n=normalize(n+.57*(veins-.5)+.31*(speck-.5));
    rough=.55;
    emit=col*vec3(.012,.043,.066);
  #elif defined(ROCK)
    col*=.5+speck.g*.55+grain*.32+texture(tN,(vW.xz+vW.y)*.05).g*.42;
    float wet=1.-smoothstep(.3,1.75,vW.y+speck.r*.65);
    col*=1.-wet*.39;
    rough-=wet*.46;
  #elif defined(TIMBER)
    vec2 uv=vec2(vTimber.x+vTimber.z,vTimber.y);
    float stripe=texture(tN,uv*vec2(4.,.127)+.08*speck.r).r;
    float fiber=texture(tN,uv*vec2(3.1,.076)+.037*stripe).a;
    col*=.33+.52*stripe+.78*fiber+.12*grain;
    n=normalize(n+(speck-.5)*.14);
  #elif defined(IRON)
    rough=.43;
    col*=.87+.26*grain;
  #elif defined(WOOD)
    float grainLong=texture(tN,vec2(vW.x*.15+vW.z*.08,vW.y*5.+speck.g*.13)).g;
    col*=.64+.55*grainLong+.14*grain;
  #elif defined(WINDOW)
    emit=col*.84;
  #elif defined(TOWER)
    vec2 grid=vec2((vW.x+vW.z)*.47,vW.y/2.25);
    vec2 cell=fract(grid);
    vec2 aa=clamp(fwidth(grid)*.37,vec2(.016),vec2(.24));
    vec2 frame=smoothstep(vec2(.08,.14)-aa,vec2(.08,.14)+aa,.5-abs(cell-.5));
    float glass=frame.x*frame.y*(1.-smoothstep(.45,.82,abs(n.y)));
    vec3 room=textureLod(tN,floor(grid)*.173,0.).rgb;
    float lit=smoothstep(.69,.77,room.r);
    vec3 viewDir=normalize(vW-uCam);
    vec3 r=reflect(viewDir,n);
    vec3 pane=skyAt(normalize(vec3(r.x,.09+.31*abs(r.y),r.z)));
    col*=1.-glass*.61;
    emit=glass*(pane*(.082+.21*room.g)+vec3(.90,.44,.17)*lit);
  #endif
  float sh=farShade(vW)*csm(vW+n*.035,n,dist);
  vec3 back=vec3(0.);
  #if defined(LEAF) || defined(CROWN)
    back=col*.58;
  #endif
  Surf surface=Surf(col,n,rough,0.,.9,back,emit,sh);
  oC=vec4(aerial(light(surface,vW),vW),1.);
}`;
export function material(kind){
  const defines={[kind]:1};
  if(kind==='FERN')defines.LEAF=1;
  const uniforms=defines.LEAF||defines.ICE?{uBreeze:{value:1}}:{};
  return worldMat({vs:vertex,fs:base,defines,uniforms,side:T.DoubleSide});
}
export const shadow=(foliage,wind=false)=>worldMat({vs:vertex,defines:wind?{LEAF:1}:{},uniforms:wind?{uBreeze:{value:1}}:{},fs:foliage?
  leaves+'in vec3 vW;void main(){if(canopy(vW)<.51)discard;oC=vec4(0.);}':
  'void main(){oC=vec4(0.);}',side:T.DoubleSide});
export function waterMaterial(river,glacier=false){
  const sampler=river?'tProfile':glacier?'tIce':'tCape';
  return worldMat({vs:vertex,side:T.DoubleSide,uniforms:{[sampler]:{value:null}},fs:`
    ${river?reflections:'uniform sampler2D '+sampler+';'}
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
      float coast=${river||glacier?'vColor.r':'max(vColor.r,textureLod(tCape,'+capeUV+',0.).r)'};
      vec3 shallow=${river?'vec3(.053,.082,.048)':'vec3(.018,.39,.42)'};
      vec3 col=mix(deep,shallow,coast*.72)*uSunCol*.27;
      ${glacier?`
        float ripple=texture(tN,p*vec2(.038,.23)+vec2(.01,.021)*uTime).a-.5;
        vec2 uv=(vec2(128.5,60.5)-p)/vec2(1600.,380.);
        vec3 profile=texture(tIce,uv).rgb;
        float gap=profile.r*392.31-60.+p.y;
        float chop=ripple*.61+wave.g*.29+fine.x*.28;
        vec3 lake=mix(vec3(.009,.133,.157),vec3(.069,.39,.32),coast);
        col=lake*uSunCol*(.24+.17*chop+.07*wave.g);
        // 由眼高和入射方向估算倒影在冰壁上的高度，波紋打散上下邊界。
        float travel=max(0.,gap)/max(.12,eye.z);
        vec2 sampleUV=uv+vec2(eye.x*travel/1600.,0.);
        vec2 wall=texture(tIce,sampleUV).rg;
        float h=(travel+(wall.r-profile.r)*392.31)*eye.y+chop*24.;
        float reflectedIce=smoothstep(.08,.5,eye.z)*(1.-smoothstep(-6.,8.,h-wall.g*85.));
        vec3 mirror=mix(sky*vec3(.45,.65,.79),uSunCol*vec3(.052,.127,.16)*(.75+chop),reflectedIce);
        col=mix(col,mirror,.1+.31*fres)+uSunCol*glint;
        col*=mix(.46,1.,smoothstep(-2.,36.,gap+chop*4.))*(1.-.69*profile.b);
        col*=.83+.17*csm(vW,n,d);
      `:river?`
        float ripple=texture(tN,p*vec2(.092,.41)+vec2(.03,.14)*uTime).r-.5;
        float chop=ripple*.54+fine.g*.28+wave.r*.18;
        vec2 dir=normalize(-eye.xz+vec2(wave.r,fine.g)*.048);
        float slope=max(.001,eye.y/max(.02,length(eye.xz))+chop*.095);
        float mask=riverSilhouette(vW,dir,slope);
        float lane=dot(normalize(reflected.xz),normalize(uTrueSun.xz));
        float streak=pow(max(0.,lane),340.)*smoothstep(-.18,.32,ripple+wave.r*.25);
        float bank=1.-smoothstep(5.,18.,d);
        col=mix(col,sky*vec3(.59,.39,.26),(.16+.24*fres+.1*ripple)*(1.-.58*bank));
        col*=mix(vec3(1.),vec3(.47,.73,.74),bank);
        col*=max(.45,1.+chop*1.38);
        col+=uSunCol*(glint*1.25+streak*.91);
        col=mix(col,col*.15+vec3(.017,.026,.032),mask*.87);
      `:`
        col=mix(col,sky*vec3(.63,.78,.89),.065+.14*fres)+uSunCol*glint*2.1;
        float shallowBand=1.-smoothstep(30.,158.,d);
        float ripple=texture(tN,p*vec2(.037,.175)+vec2(.012,-.044)*uTime).a-.5;
        float roll=sin(p.y*1.42-p.x*.27+wave.g*5.2+wave.b*2.8-uTime*1.68);
        float crest=smoothstep(.76,.99,roll)*smoothstep(.06,.32,fine.g+wave.r*.48);
        col*=max(.53,1.+ripple*.63+wave.b*.44+fine.g*.26);
        col+=uSunCol*shallowBand*(vec3(.001,.017,.018)+crest*vec3(.13,.19,.22));
        float surge=coast+wave.x*.54+fine.x*.68+.08*roll+ripple*.28;
        float foam=smoothstep(.49,.94,surge)*smoothstep(.012,.16,coast);
        col+=vec3(.006,.092,.074)*smoothstep(.14,.84,surge);
        col=mix(col,uSunCol*.36,foam*.94);
      `}
      oC=vec4(aerial(col,vW),1.);
    }`});
}
