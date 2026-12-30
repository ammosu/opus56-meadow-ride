import * as T from 'three';
import {worldMat} from '../render/glsl.js';
import {reflections} from './reflections.js';
import {lakeReflection} from './lake.js';
import {capeUV} from './headland.js';
const vertex=`
in vec3 tint;
#ifdef ICE_SHEET
in vec3 flow;
out vec3 vFlow;
#endif
#if defined(FERN) || defined(GROVE)
in float tone;
#endif
#ifdef TIMBER
out vec3 vTimber;
#endif
#ifdef CEDAR
out vec3 vTrunk;
out vec2 vSection;
#endif
#ifdef WINDOW
out vec3 vGlass;
#endif
#ifdef BRIDGE
out vec3 vPier;
#endif
#ifdef TOWER
out vec2 vWindow;
flat out vec3 vBlock;
#endif
#if defined(LEAF) || defined(ICE)
uniform float uBreeze;
#endif
#ifdef LANE
in vec3 lane;
out vec3 vLane;
#endif
out vec3 vColor,vW,vN;
void main(){
  #ifdef LANE
    vLane=lane;
  #endif
  vec4 w=vec4(position,1.);
  vec3 n=normal;
  vColor=tint;
  #ifdef ICE_SHEET
    vFlow=flow;
  #endif
  #ifdef USE_INSTANCING
    w=instanceMatrix*w;
    mat3 m=mat3(instanceMatrix);
    #ifdef WINDOW
      vGlass=position;
    #endif
    #ifdef CEDAR
      vTrunk=vec3(position.xz*length(m[0])+instanceMatrix[3].xz*.27,(position.y+.5)*length(m[1]));
      vSection=abs(normal.y)>.99&&abs(m[1].y)<5.?position.xz/(normal.y>0.?.36:.5):vec2(2.);
    #endif
    #ifdef BRIDGE
      vPier=w.xyz-instanceMatrix[3].xyz;
    #endif
    #ifdef TOWER
      // 依棟寬取完整窗格，不跨到隔壁棟或讓窗戶在轉角被切半。
      bool endWall=abs(normal.x)>.5;
      float width=length(endWall?m[2]:m[0]),height=length(m[1]);
      vec3 center=instanceMatrix[3].xyz;
      bool landmark=abs(center.x+396.)<.01&&abs(center.z+224.)<.01;
      float style=landmark?1.:fract(center.x*.1824+center.z*.1137);
      float columns=round(width/mix(3.3,1.64,style));
      float floors=round(height/(landmark?1.4:2.5));
      vWindow=(vec2(endWall?position.z:position.x,position.y)+.5)*vec2(columns,floors);
      vBlock=vec3(style,center.x*.47+center.z*.14+center.y*.23,min(height,width));
    #endif
    #ifdef ICE
      // 只有浮冰使用實例化。上下起伏以公尺計，不放大長寬或偏離水面輪廓。
      vec2 origin=instanceMatrix[3].xz;
      float swell=sin(dot(origin,vec2(.09,.072))+uTime*.87);
      w.y+=uBreeze*min(.082,length(m[1])*.087)*swell;
    #endif
    #ifdef TIMBER
      vTimber=position*vec3(length(m[0]),length(m[1]),length(m[2]))+instanceMatrix[3].xyz*.37;
      #ifdef LAKE_POST
        vTimber.y=position.y*length(m[1])+.295;
      #endif
    #endif
    n=m*(n/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2])));
    #ifdef USE_INSTANCING_COLOR
      vColor=instanceColor;
    #endif
    #ifdef ICE
      vColor=mix(vColor*vec3(.28,.59,.7),vColor,smoothstep(-.03,.48,position.y));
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
#ifdef ICE_SHEET
in vec3 vFlow;
#endif
#ifdef RIVER_ROAD
  float stripe(vec2 p,vec2 a,vec2 b){
    vec2 v=b-a;
    return length(p-a-v*clamp(dot(p-a,v)/dot(v,v),0.,1.));
  }
  // 在柏油本身繪製雙向自行車標誌，沿路程方向拉長以抵消低視點的縮短。
  float cyclePaint(vec2 lane,vec2 aa){
    float s=lane.x;
    float station=s<153.?6.:s<493.?307.:s<798.?686.:922.;
    vec2 p=vec2(abs(lane.y)-1.17,(s-station)*sign(lane.y)*.46);
    if(abs(p.y)>.73||abs(p.x)>.9)return 0.;
    vec2 back=vec2(-.436,-.193),front=vec2(.436,-.193);
    vec2 axle=vec2(-.056,-.185),seat=vec2(-.18,.178),neck=vec2(.30,.186);
    float d=abs(length(vec2(abs(p.x),p.y)-front)-.285);
    d=min(d,stripe(p,back,axle));
    d=min(d,stripe(p,back,seat));
    d=min(d,stripe(p,axle,vec2(-.216,.29)));
    d=min(d,stripe(p,vec2(-.32,.29),vec2(-.127,.29)));
    d=min(d,stripe(p,seat,neck));
    d=min(d,stripe(p,axle,neck));
    d=min(d,stripe(p,front,vec2(.249,.33)));
    d=min(d,stripe(p,vec2(.249,.33),vec2(.395,.33)));
    float w=max(aa.y,aa.x*.46);
    return (1.-smoothstep(.035-w,.035+w,d))*(1.-smoothstep(.057,.14,w));
  }
  float railShade(vec3 p,vec3 normal,vec3 offset,float dist){
    float center=csm(p,normal,dist);
    return .4*center+.3*(csm(p+offset,normal,dist)+csm(p-offset,normal,dist));
  }
#endif
#ifdef TIMBER
in vec3 vTimber;
#endif
#ifdef CEDAR
in vec3 vTrunk;
in vec2 vSection;
#endif
#ifdef WINDOW
in vec3 vGlass;
#endif
#ifdef BRIDGE
in vec3 vPier;
#endif
#ifdef TOWER
in vec2 vWindow;
flat in vec3 vBlock;
#endif
#ifdef LANE
in vec3 vLane;
#endif
#if defined(FOREST_RIDGE) || defined(MORAINE)
  vec3 slopeGrain(vec3 p,vec3 n){
    vec3 w=n*n;
    return texture(tN,p.zy).rgb*w.x+texture(tN,p.xz).rgb*w.y+texture(tN,p.xy).rgb*w.z;
  }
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
  #if defined(DUFF) || defined(SOIL)
    // 林下和土徑外緣沿用同一層腐植土，青苔隨坡度漸變，近處散落乾針葉。
    vec2 soil=vW.xz+vec2(.29,-.46)*vW.y;
    vec3 bed=texture(tN,soil*.065+.058*speck.rg).rgb;
    vec3 bits=texture(tN,soil*.74).rgb;
    float cover=.63*bed.g+.21*bits.r+.16*speck.g+.26*(abs(n.y)-.87);
    vec3 humus=vec3(.083,.048,.021)*(.47+bed.b);
    vec3 velvet=mix(vec3(.032,.042,.012),vec3(.099,.125,.031),smoothstep(.34,.71,bed.r));
    vec3 duff=mix(humus,velvet,smoothstep(.35,.59,cover));
    duff*=.18+.68*bits.g+.64*grain+.37*speck.b;
    vec2 needles=mat2(.77,.64,-.64,.77)*soil;
    vec2 litter=texture(tN,needles*vec2(.31,2.2)+.15*bed.bg).ra;
    float closeUp=1.-smoothstep(4.,15.,dist);
    duff+=vec3(.15,.086,.029)*smoothstep(.68,.88,litter.x*.45+litter.y*.55)*closeUp;
    vec3 duffN=normalize(n+(bits-.5)*.62+(speck-.5)*.41);
  #endif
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
    col=mix(col,duff,moss);
    // 砂礫留在土面，不隨鏡頭游動。遠處混回土色，避免細亮點閃爍。
    vec2 dust=(mat2(.82,-.57,.57,.82)*vW.xz)*61.+grit.rg*4.;
    vec3 seed=fract(floor(dust).xyx*vec3(.1031,.1030,.0973));
    seed+=dot(seed,seed.yzx+33.33);
    float chip=fract((seed.x+seed.y)*seed.z);
    vec2 local=fract(dust)-.5;
    float grainMask=1.-smoothstep(.04,.28,dot(local,local));
    float near=1.-smoothstep(2.,10.,dist);
    col*=1.+near*(1.-moss)*grainMask*((chip-.5)*.37+smoothstep(.92,1.,chip)*.56);
    n=normalize(mix(n+vec3(grit.x-.5,0.,grit.y-.5)*.32,duffN,moss));
    rough=.97;
  #elif defined(LAKE_DECK)
    // 橫向木紋和沿岸的封邊板。板縫直接取樣，用像素尺寸抑制遠處的閃點。
    float across=vLane.z-abs(vLane.y);
    float row=vLane.x/.3;
    vec2 footprint=max(vec2(.0005),fwidth(vLane.xy));
    float border=1.-smoothstep(.16-footprint.y,.16+footprint.y,across);
    float board=floor(row);
    float tone=fract(board*.384+fract(board*.862)*.63);
    vec2 wood=mix(vLane.xy+vec2(0.,tone),vLane.yx,border);
    vec3 stain=texture(tN,wood*vec2(.47,.056)).rgb;
    float fiber=texture(tN,wood*vec2(4.3,.11)+.16*stain.r+.03*speck.b).g;
    float etch=texture(tN,wood*vec2(8.1,.28)+.13*fiber).a;
    col*=mix(.86+.23*tone,.62,border)*(.26+.55*fiber+.53*etch+.41*stain.b+.24*grain);
    float joint=.3*abs(fract(row+.5)-.5);
    float cut=min(1.,.012/footprint.x)*(1.-smoothstep(.002,.007+.55*footprint.x,joint));
    float rim=1.-smoothstep(.002,.008+footprint.y,abs(across-.16));
    float cap=1.-smoothstep(.022,.04+footprint.x,min(vLane.x,10.8-vLane.x));
    vec2 screw=vec2(joint-.048,across-.249);
    float bolt=1.-smoothstep(.005,.013+.5*length(footprint),length(screw));
    col*=1.-.71*max(max(cut*(1.-border),rim),cap);
    col*=1.-.83*bolt*(1.-smoothstep(3.,9.,dist));
    n=normalize(n+vec3(fiber-.5,0.,etch-.5)*.17);
    rough=.86;
  #elif defined(PAVED)
    vec2 aa=clamp(fwidth(vLane.xy)*.6,vec2(.001),vec2(.45,.055));
    float lateral=abs(vLane.y);
    float paint=1.-smoothstep(.047-aa.y,.047+aa.y,abs(vLane.z-lateral-.123));
    #ifdef RIVER_ROAD
      float dash=1.-smoothstep(1.-aa.x,1.+aa.x,abs(mod(vLane.x+1.5,5.)-2.5));
      paint+=dash*(1.-smoothstep(.047-aa.y,.047+aa.y,lateral));
      paint=max(paint,.79*cyclePaint(vLane.xy,aa));
    #endif
    float edge=vLane.z-lateral;
    float runoff=1.-smoothstep(.04,.48,edge+.23*(speck.g-.5));
    col*=1.-runoff*(.28+.32*(grain-.5));
    float chips=smoothstep(.63,.86,grain+.47*(speck.b-.5))*(1.-smoothstep(3.,14.,dist));
    col=mix(col,vec3(.84,.79,.62),paint*(1.-smoothstep(44.,98.,dist))*(1.-.5*chips));
    col*=.21+.74*grain+.31*speck.r+.4*texture(tN,vW.xz*.026).y;
    vec3 grit=fract(floor(vW.xzx*85.)*vec3(.1031,.11369,.13787));
    grit+=dot(grit,grit.yzx+19.19);
    float gravel=fract((grit.x+grit.y)*grit.z);
    col*=1.+(gravel-.5)*.61*(1.-smoothstep(.006,.036,length(fwidth(vW.xz))));
    n=normalize(n+vec3(speck.r-.5,0.,grain-.5)*.11);
    rough=.69;
    #ifdef GLACIER_ROAD
      // 縱向磨耗隨柏油的里程座標彎曲，路肩碎屑越過漆線，收進下方的冰磧層。
      vec3 wear=texture(tN,vLane.xy*vec2(.012,.12)).rgb;
      float track=abs(lateral-.91-.43*(wear.g-.5));
      float polish=1.-smoothstep(.08,.72,track+.19*(speck.r-.5));
      float bankDust=1.-smoothstep(.01,.49,edge+.41*(wear.r-.5)+.16*(speck.g-.5));
      col*=mix(.81+.24*wear.b-.085*polish,1.,paint);
      // 凍融留下的短補縫，散在左右肩線內側，靠近中央便逐漸消失。
      float cell=floor(vLane.x/21.);
      float drift=fract(cell*.373+.63);
      float along=vLane.x-cell*21.-4.-drift*13.;
      float reach=1.-smoothstep(.3,1.25,edge+.68*(wear.b-.5));
      float crack=along+.48*edge+1.46*(wear.g-.5)+.28*(speck.g-.5)+.055*(grain-.5);
      float tar=1.-smoothstep(.009,.021+aa.x,abs(crack));
      col*=1.-.64*tar*reach*(1.-paint)*(1.-smoothstep(5.,16.,dist));
      col=mix(col,vec3(.151,.131,.113)*(.17+1.15*grain+.52*speck.b),
        bankDust*(.24+.55*smoothstep(.63,.89,grain+.53*(speck.b-.5))));
      col*=.53+.47*smoothstep(-.11,.02,edge);
      rough=.81-.17*polish;
    #endif
    #ifdef RIVER_ROAD
      // 低矮混凝土收邊，伸縮縫依照欄杆柱距排列。
      float border=1.-smoothstep(-.012-aa.y,-.012+aa.y,edge+.009*(speck.g-.5));
      float joint=abs(fract(vLane.x*.4)-.5)*2.5;
      float seam=(1.-smoothstep(.004,.012+aa.x,joint))*(1.-smoothstep(4.,17.,dist));
      float outside=edge+(vLane.y>0.?.47:.18);
      float dirt=mix(.62,1.,smoothstep(.0,.115,outside+.043*(speck.b-.5)));
      vec3 kerb=vec3(.25,.232,.202)*(.3+.65*speck.g+.61*grain)*dirt*(1.-.69*seam);
      col=mix(col,kerb,border);
      rough=mix(.77,.9,border);
    #endif
    #ifdef COAST_ROAD
      // 僅海岸擋牆前有負向路肩。格柵與溝蓋直接取樣路面座標，避免疊面閃動。
      float shoulder=-vLane.y-vLane.z;
      if(shoulder>0.){
        float strip=smoothstep(.045-aa.y,.045+aa.y,shoulder+.015*(speck.b-.5));
        float joint=abs(fract(vLane.x*.5)-.5)*2.;
        float cut=1.-smoothstep(.007,.014+aa.x,joint);
        float drain=abs(mod(vLane.x+6.,24.)-12.);
        float rim=max(drain-.32,abs(shoulder-.2)-.117);
        float grate=1.-smoothstep(-aa.y,aa.y,rim);
        float slot=1.-smoothstep(.009,.024+aa.x,abs(fract(drain*16.)-.5)/16.);
        float detail=1.-smoothstep(4.,16.,dist);
        float opening=slot*(1.-smoothstep(-.025,-.014,rim));
        vec3 slab=vec3(.15,.14,.121)*(.4+.73*grain+.48*speck.r)*(1.-.48*detail*cut);
        vec3 iron=vec3(.06,.059,.054)*(.66+.55*grain)*(1.-mix(.34,.93*opening,detail));
        col=mix(col,mix(slab,iron,grate),strip);
        col*=1.-.69*smoothstep(.24,.36,shoulder);
        rough=mix(rough,.48,grate);
      }
    #endif
  #elif defined(VALLEY)
    vec3 shale=texture(tN,vW.xz*.0046).rgb;
    vec3 talus=texture(tN,vW.xz*.026+shale.rg*.08).rgb;
    float shelf=vW.y-.084*vW.x+.17*vW.z+shale.g*7.;
    vec3 strata=texture(tN,vec2(.006*(vW.x-.62*vW.z),shelf*.034)).rgb;
    float scree=smoothstep(.59,.86,abs(n.y)+shale.r*.16);
    float snow=smoothstep(263.,319.,vW.y+76.*(shale.r-.5)+137.*(abs(n.y)-.84)+64.*(talus.g-.5));
    col=mix(col*vec3(.58,.62,.74),col,scree);
    col*=.08+shale.g*.71+talus.g*.56+strata.r*.41;
    col*=mix(.5,1.,smoothstep(0.,7.,vW.y+2.*talus.r));
    col=mix(col,vec3(.77,.85,.95),snow);
    n=normalize(n+((shale-.5)*.91+(talus-.5)*.86+(strata-.5)*.74)*(1.-snow*.83));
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
  #elif defined(FOREST_RIDGE)
    // 支稜陰面是偏冷的密林，向陽的林冠分成深淺不一的樹叢。
    vec3 slope=texture(tN,vW.xz*.004).rgb;
    vec3 grove=slopeGrain(vW*vec3(.063,.036,.063)+slope*.077,n);
    vec3 needles=slopeGrain(vW*vec3(.21,.105,.21)+grove*.059,n);
    float clearing=smoothstep(.33,.68,slope.g+.45*(grove.r-.5));
    col=mix(vec3(.025,.062,.032),col,clearing);
    col*=.36+slope.b*.49+grove.g*.72+.65*(needles.b-.5);
    n=normalize(n+(grove-.5)*1.07+(needles-.5)*1.38);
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
  #elif defined(CEDAR)
    // 杉皮沿幹軸縱裂，細紋隨木紋轉向，樹腳與背陰面附生的苔斑更厚。
    vec2 fiber=vTrunk.xy+vec2(.016,-.011)*vTrunk.z;
    vec3 ridge=texture(tN,fiber*.82+.021*speck.rg).rgb;
    vec4 split=texture(tN,fiber*1.61+.078*ridge.rg+.014*speck.rg);
    float groove=1.-smoothstep(.27,.51,.64*split.a+.36*ridge.r);
    float foot=1.-smoothstep(.34,3.9,vTrunk.z);
    float lichen=texture(tN,vW.xz*.44+vec2(.26,-.34)*vW.y).g;
    float mottling=smoothstep(.56,.7,lichen*.45+.2*speck.r+.19*grain+.16*ridge.g+.079*foot+.034*n.z);
    col=mix(col*vec3(.74,.82,.89),col*vec3(1.28,1.11,.97),smoothstep(.32,.64,ridge.g));
    col*=(.34+.72*ridge.r+.31*split.b+.44*split.a)*(1.-groove*.46);
    col=mix(col,vec3(.074,.102,.031)*(.26+speck.g+.53*grain+.33*split.b),mottling*.82);
    col*=1.-.22*foot;
    // 倒木露出的斷口。消除遠處太細的年輪，樹皮留在外圍。
    float radius=length(vSection)+.069*(speck.r-.5);
    float rings=cos(radius*51.)*(1.-smoothstep(.027,.11,fwidth(radius)));
    vec3 cut=vec3(.264,.15,.065)*(.63+.31*grain+.35*speck.g+.16*rings);
    col=mix(cut,col,smoothstep(.76,.86,radius));
    n=normalize(n+vec3(split.b-.5,0.,split.g-.5)*.72+(ridge-.5)*.28);
    rough=.97;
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
    // 砌縫沿車道坡度分層，頂蓋的伸縮縫與牆身錯開。
    float cap=smoothstep(.94,.955,vLane.z);
    vec2 uv=vec2(vLane.x*1.19,vLane.y*3.19);
    uv+=.058*(texture(tN,vW.xy*.38).xy-.5);
    uv.x+=.5*mod(floor(uv.y),2.);
    uv=mix(uv,vec2(vLane.x*.5,.5),cap);
    vec2 face=abs(fract(uv)-.5);
    float seam=smoothstep(.46,.499,max(face.x,face.y))*(1.-smoothstep(7.,28.,dist));
    vec3 wear=texture(tN,vW.xy*vec2(.19,.047)).rgb;
    float bottom=1.-smoothstep(.01,.62,vLane.y);
    float moss=smoothstep(.55,.77,wear.r+.3*(speck.g-.5)+.2*bottom)*(1.-cap);
    vec3 slab=textureLod(tN,floor(uv)*.34,0.).rgb;
    col*=.17+.48*speck.g+.33*grain+.55*slab.b+.31*wear.b;
    col*=mix(vec3(.85,.84,.81),vec3(1.12,1.05,.92),slab.r);
    n=normalize(n+(wear-.5)*.38+(speck-.5)*.46);
    col=mix(col,col*vec3(.38,.56,.19),moss);
    col*=(1.-.52*seam)*(1.-.42*bottom)*(1.-.29*exp(-abs(.934-vLane.z)*48.));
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
    // 冰磧坡的岩層隨高程分布。近路肩換成缺角礫石與細砂，避免同一種圓斑鋪滿山壁。
    vec3 terrace=vec3(vW.x,vW.y+.15*vW.x+.07*vW.z,vW.z);
    vec3 bed=slopeGrain(terrace*vec3(.04,.064,.04),n);
    vec3 veins=slopeGrain(terrace*vec3(.098,.194,.11)+bed*.092,n);
    vec2 ground=vW.xz+vec2(.23,.54)*vW.y;
    vec3 chips=texture(tN,ground*vec2(.82,1.4)+speck.rg*.14).rgb;
    float face=1.-smoothstep(.57,.96,abs(n.y)+.12*(bed.r-.5));
    float closeUp=1.-smoothstep(7.,26.,dist);
    float flake=smoothstep(.61,.77,chips.b+.18*(speck.r-.5));
    float sand=.17+.62*speck.r+.44*chips.r+.42*grain;
    float grit=mix(sand,(.41+.72*grain+.65*speck.g),flake*closeUp);
    float fracture=smoothstep(.23,.71,veins.g+.61*(bed.r-.5));
    vec3 wall=mix(vec3(.46,.49,.56),vec3(1.09,1.04,.96),fracture);
    col*=mix(vec3(.94,.91,.88)*grit,wall*(.19+.86*bed.g+.61*veins.r+.32*veins.g),face);
    n=normalize(n+mix((chips-.5)*.63+(speck-.5)*.42,(veins-.5)*.92+(bed-.5)*.84,face));
    float wet=1.-smoothstep(.21,2.84,vW.y+veins.g);
    col*=1.-.56*wet;
    rough=.91-.53*wet;
  #elif defined(ICE_SHEET)
    // 同一層結晶從立面越過唇緣，縱裂隨冰流彎折，裂隙受光較弱。
    vec2 uv=vFlow.xy;
    vec3 shear=texture(tN,uv*vec2(.018,.009)).rgb-.5;
    vec2 flow=uv+shear.rg*1.26;
    vec3 chips=texture(tN,flow*vec2(.17,.125)).rgb;
    vec3 sheets=texture(tN,vec2(flow.x*.009,flow.y*.068+flow.x*.009)+chips.xy*.009).rgb;
    vec3 joint=texture(tN,flow*vec2(.073,.018)+chips.xy*.007).rgb;
    float core=smoothstep(.23,.8,vFlow.z+.38*shear.r+.26*(chips.g-.5));
    float split=smoothstep(.55,.77,joint.r+.34*shear.g+.14*(chips.r-.5));
    float cap=smoothstep(-6.,7.,uv.y+5.*shear.b);
    float silt=cap*smoothstep(.52,.76,sheets.r+shear.r*.39+.22*(chips.b-.5));
    col=mix(col,vec3(.18,.165,.169),silt*.66);
    col*=mix(vec3(1.),vec3(.14,.42,.7),split*.68);
    col*=.63+.24*chips.r+.35*sheets.g+.17*joint.g;
    col*=1.-.74*core;
    vec3 pane=normalize(cross(dFdx(vW),dFdy(vW)));
    n=normalize(mix(n,pane,.28)+(chips-.5)*.38+(joint-.5)*.25);
    rough=.51+.23*cap;
    emit=col*vec3(.01,.033,.058);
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
  #elif defined(BLUFF)
    // 同一片坡面沿坡度和岩層露出碎石，陰面保留苔被，淺灘留潮痕。
    vec2 slope=vec2(vW.x+.32*vW.z,.59*vW.y-.36*vW.z+.14*vW.x);
    vec3 outcrop=texture(tN,slope*vec2(.027,.068)).rgb;
    vec3 schist=texture(tN,slope*vec2(.172,.57)+.08*outcrop.rg).rag;
    float bare=smoothstep(.49,.85,1.-abs(n.y)+.97*(outcrop.g-.39)+.25*(schist.g-.5));
    float ledge=smoothstep(.19,.76,schist.r+.32*(outcrop.b-.5)+.34*(speck.b-.5));
    vec3 rock=mix(vec3(.042,.043,.036),vec3(.175,.154,.121),ledge)*(.55+.89*grain);
    col*=.23+.59*speck.g+.44*grain+.39*outcrop.b;
    col=mix(col,rock,bare);
    col*=.61+.51*outcrop.r+.25*schist.g;
    col*=.57+.43*smoothstep(.24,1.72,vW.y+speck.r*.6);
    n=normalize(n+(outcrop-.5)*.52+(schist-.5)*(.33+.68*bare));
    rough=.92;
  #elif defined(DUFF)
    col=duff;
    n=duffN;
    rough=.98;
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
    #ifdef LAKE_POST
      // 束環、反光帶與防潮套共用木柱輪廓，避免每根柱多投五層陰影。
      float h=vTimber.y,aa=clamp(fwidth(h)*.58,.002,.068);
      float rim=min(abs(h-.36),abs(h-.73))-.024;
      float band=abs(h-.856)-.029;
      float socket=min(h-.13,.894-h);
      float metal=1.-smoothstep(-aa,aa,min(socket,min(rim,band)));
      vec3 iron=mix(vec3(.062,.065,.061),vec3(.18,.19,.187),1.-smoothstep(-aa,aa,rim));
      iron=mix(iron,vec3(1.,.51,.106),1.-smoothstep(-aa,aa,band));
      col=mix(col,iron*(.87+.26*grain),metal);
      rough=mix(rough,.43,metal);
    #endif
  #elif defined(BRIDGE)
    // 牆面分模線與雨痕沿立面分布，墩腳的濕痕接到水面。
    float along=abs(n.x)>.5?vPier.z:vPier.x;
    vec2 form=vec2(along,vW.y-.82)/vec2(1.2,1.46);
    vec2 fw=max(fwidth(form),vec2(.002));
    vec2 seam=1.-smoothstep(vec2(0.),fw+.014,.5-abs(fract(form)-.5));
    float wall=(1.-abs(n.y))*(1.-smoothstep(40.,140.,dist));
    float stain=texture(tN,vec2(along*.92+vW.x*.03,vW.y*.057+vW.z*.015)).a;
    float joint=max(seam.x,seam.y)*(1.-smoothstep(.04,.19,max(fw.x,fw.y)));
    col*=.83+.21*speck.r+.13*grain;
    col*=1.+wall*((stain-.5)*.37-.24*joint);
    col*=.61+.39*smoothstep(.14,.51,vW.y+speck.g*.18);
    col*=1.-.29*(1.-smoothstep(.8,1.7,vW.y))*(.36+.64*stain);
    rough=.94;
  #elif defined(IRON)
    rough=.43;
    col*=.87+.26*grain;
  #elif defined(WOOD)
    float grainLong=texture(tN,vec2(vW.x*.15+vW.z*.08,vW.y*5.+speck.g*.13)).g;
    col*=.64+.55*grainLong+.14*grain;
  #elif defined(WINDOW)
    vec3 gaze=normalize(vW-uCam);
    vec3 ray=reflect(gaze,n);
    float edge=max(abs(vGlass.y),min(abs(vGlass.x),abs(vGlass.z)));
    float frame=1.-smoothstep(.38,.51,edge);
    float lamp=.54+.26*vGlass.y+.14*speck.g;
    // 窗格四周較暗，斜看側窗時讓林隙的天光映入。
    vec3 glint=skyAt(normalize(vec3(ray.x,abs(ray.y)+.08,ray.z)));
    float fresnel=pow(1.-abs(dot(n,gaze)),3.);
    emit=col*lamp*(.44+.56*frame)+glint*(.036+.16*fresnel);
    col*=.32;
    rough=.34;
  #elif defined(TOWER)
    float style=vBlock.x;
    float landmark=step(.99999,style);
    float curtain=smoothstep(.3,.83,style);
    vec2 cell=fract(vWindow);
    vec2 size=fwidth(vWindow);
    vec2 aa=clamp(size*.44,vec2(.016),vec2(.48));
    vec2 sill=mix(vec2(.19,.21),vec2(.044,.081),curtain);
    vec2 frame=smoothstep(sill-aa,sill+aa,.5-abs(cell-.5));
    // 遠景窗格小於一個像素時，依每扇窗的透光面積取平均。
    float fade=smoothstep(.49,1.2,max(size.x,size.y));
    frame=mix(frame,1.-2.*sill,fade);
    float facade=(1.-smoothstep(.45,.82,abs(n.y)))*step(3.,vBlock.z);
    float glass=frame.x*frame.y*facade;
    vec2 roomId=floor(vWindow)+vec2(vBlock.y,17.);
    vec3 room=textureLod(tN,roomId*.173,0.).rgb;
    float floorLight=textureLod(tN,vec2(vBlock.y,roomId.y*.24),0.).g;
    float lit=smoothstep(.63,.73,.78*room.r+.22*floorLight);
    lit=mix(lit,.067,fade);
    vec3 viewDir=normalize(vW-uCam);
    vec3 r=reflect(viewDir,n);
    vec3 pane=skyAt(normalize(vec3(r.x,.09+.31*abs(r.y),r.z)));
    vec3 inside=mix(vec3(.86,.41,.14),vec3(.52,.48,.38),smoothstep(.48,.75,room.b));
    col*=1.-glass*.66;
    emit=glass*(pane*(.085+.18*curtain)*(.65+.68*room.g)+inside*lit);
    emit+=landmark*(glass*vec3(.006,.024,.021)+(1.-facade)*vec3(.18,.108,.037));
  #endif
  #ifdef RIVER_ROAD
    // 低角度日光下，使用道路幾何法線移動投影取樣點，避免柏油碎粒扯斷細欄杆的長影。
    vec3 roadNormal=normalize(vN);
    if(roadNormal.y<0.)roadNormal=-roadNormal;
    vec3 receiver=vW+.022*roadNormal;
    vec3 across=normalize(vec3(-uSunDir.z,0.,uSunDir.x));
    vec3 penumbra=across*mix(.023,.054,smoothstep(3.,9.,dist));
    float shade=railShade(receiver,roadNormal,penumbra,dist);
    // 在投影貼圖的有效範圍內交疊，避免一條長影被切成兩種粗細。
    float edgeDist=dist<uShR.x?uShR.x:dist<uShR.y?uShR.y:uShR.z;
    if(dist>.69*edgeDist&&dist<edgeDist){
      float next=railShade(receiver,roadNormal,penumbra,edgeDist+.01);
      shade=mix(shade,next,smoothstep(.69*edgeDist,edgeDist,dist));
    }
    float sh=farShade(vW)*shade;
  #elif defined(SOIL) || defined(DUFF) || defined(MORAINE) || defined(GLACIER_ROAD) || defined(LAKE_DECK)
    // 半影沿坡面展開，在不同解析度的陰影圖間漸變，避免紋理法線拖動投影。
    vec3 slope=normalize(vN);
    #ifdef MORAINE
    if(!gl_FrontFacing)slope=-slope;
    #else
    if(slope.y<0.)slope=-slope;
    #endif
    vec3 receiver=vW+slope*.021;
    vec3 axis=normalize(cross(slope,vec3(.7,0.,.3)));
    vec3 side=cross(slope,axis);
    float blur=mix(.023,.052,smoothstep(2.,12.,dist));
    float shade=csm(receiver,slope,dist);
    if(dist<12.){
      float penumbra=csm(receiver+axis*blur,slope,dist)
         +csm(receiver+(.866*side-.5*axis)*blur,slope,dist)
         +csm(receiver-(.866*side+.5*axis)*blur,slope,dist);
      shade=mix(shade,penumbra/3.,.69*(1.-smoothstep(6.,12.,dist)));
    }
    float edgeDist=dist<uShR.x?uShR.x:dist<uShR.y?uShR.y:uShR.z;
    if(dist>.71*edgeDist&&dist<edgeDist){
      float next=csm(receiver,slope,edgeDist+.01);
      shade=mix(shade,next,smoothstep(.71*edgeDist,edgeDist,dist));
    }
    float sh=farShade(vW)*shade;
  #else
    float sh=farShade(vW)*csm(vW+n*.035,n,dist);
  #endif
  vec3 back=vec3(0.);
  #if defined(LEAF) || defined(CROWN)
    back=col*.58;
  #endif
  Surf surface=Surf(col,n,rough,0.,.9,back,emit,sh);
  oC=vec4(aerial(light(surface,vW),vW),1.);
}`;
export function material(kind){
  const defines={[kind]:1};
  if(kind.endsWith('_ROAD'))defines.PAVED=1;
  if(defines.PAVED||['SOIL','MASONRY','LAKE_DECK'].includes(kind))defines.LANE=1;
  if(kind==='FERN')defines.LEAF=1;
  if(kind==='LAKE_POST')defines.TIMBER=1;
  const uniforms=defines.LEAF||defines.ICE?{uBreeze:{value:1}}:{};
  return worldMat({vs:vertex,fs:base,defines,uniforms,side:T.DoubleSide});
}
export const shadow=(foliage,wind=false,broad=false)=>worldMat({vs:vertex,defines:wind?{LEAF:1}:{},uniforms:wind?{uBreeze:{value:1}}:{},fs:foliage?
  leaves+`in vec3 vW,vN;
  void main(){
    // 從日光方向看向樹冠邊緣時，葉片較稀疏，讓低面數外輪廓透出細碎亮斑。
    float edge=${broad?'1.-smoothstep(.16,.73,abs(dot(normalize(vN),uSunDir)))':'0.'};
    if(canopy(vW)<.51+.19*edge)discard;
    oC=vec4(0.);
  }`:
  'void main(){oC=vec4(0.);}',side:T.DoubleSide});
export function waterMaterial(route){
  const {river,glacier}=route;
  const sampler=river?'tProfile':glacier?'tIce':'tCape';
  const uniforms={[sampler]:{value:null}};
  if(glacier)uniforms.tShore={value:null};
  return worldMat({vs:vertex,side:T.DoubleSide,uniforms,fs:`
    ${river?reflections(route):'uniform sampler2D '+sampler+';'}
    ${glacier?'uniform sampler2D tShore;':''}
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
      ${glacier?lakeReflection:river?`
        float ripple=texture(tN,p*vec2(.092,.41)+vec2(.03,.14)*uTime).r-.5;
        float chop=ripple*.54+fine.g*.28+wave.r*.18;
        vec2 dir=normalize(-eye.xz+vec2(wave.r+ripple,fine.g-ripple*.43)*.064);
        float slope=max(.001,eye.y/max(.02,length(eye.xz))+chop*.095);
        float edge;
        float mask=riverSilhouette(vW,dir,slope,edge);
        float lane=dot(normalize(reflected.xz),normalize(uTrueSun.xz));
        float streak=pow(max(0.,lane),340.)*smoothstep(-.18,.32,ripple+wave.r*.25);
        float bank=1.-smoothstep(5.,18.,d);
        col=mix(col,sky*vec3(.59,.39,.26),(.16+.24*fres+.1*ripple)*(1.-.58*bank));
        col*=mix(vec3(1.),vec3(.47,.73,.74),bank);
        col*=max(.45,1.+chop*1.38);
        col+=uSunCol*(glint*1.25+streak*.91);
        col=mix(col,col*.2+vec3(.017,.026,.032),mask*(.84-.32*chop));
        if(edge<3.){
          float phase=edge*13.+wave.b*3.+ripple*4.-uTime*2.;
          float lap=smoothstep(.52,1.,cos(phase))*(1.-smoothstep(0.,2.1,edge));
          col*=.68+.32*smoothstep(.04,.68,edge);
          col+=vec3(.051,.045,.035)*lap*(.65+fine.r);
        }
      `:`
        col=mix(col,sky*vec3(.63,.78,.89),.065+.14*fres)+uSunCol*glint*2.1;
        float shallowBand=1.-smoothstep(30.,158.,d);
        float ripple=texture(tN,p*vec2(.037,.175)+vec2(.012,-.044)*uTime).a-.5;
        float roll=sin(p.y*1.42-p.x*.27+wave.g*5.2+wave.b*2.8-uTime*1.68);
        float crest=smoothstep(.76,.99,roll)*smoothstep(.06,.32,fine.g+wave.r*.48);
        col*=max(.53,1.+ripple*.63+wave.b*.44+fine.g*.26);
        col+=uSunCol*shallowBand*(vec3(.001,.017,.018)+crest*vec3(.13,.19,.22));
        // 湧浪斜向拍上岩岸；退水時，密實的白浪分散成淺色泡沫。
        float swell=sin(.37*p.y-.13*p.x+wave.b*3.2-uTime*.94);
        float surge=coast+wave.x*.48+fine.x*.59+.14*roll+ripple*.48+.13*swell;
        float wash=smoothstep(.16,.78,surge)*smoothstep(.02,.28,coast);
        float foam=smoothstep(.54,1.09,surge)*smoothstep(.045,.35,coast);
        float bubbles=smoothstep(-.22,.19,ripple+.56*fine.y-.22*wave.b);
        col+=vec3(.012,.105,.094)*wash;
        col=mix(col,uSunCol*vec3(.24,.29,.31),foam*(.38+.61*bubbles));
      `}
      oC=vec4(aerial(col,vW),1.);
    }`});
}
