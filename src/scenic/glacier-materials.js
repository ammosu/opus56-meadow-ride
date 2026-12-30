import {DoubleSide} from 'three';
import {worldMat} from '../render/glsl.js';
import {layoutGLSL} from './glacier-layout.js';

const vertex=`
in vec3 tint;
out vec3 vColor,vW,vN,vP,vM,vL;
out float vSeed,vSeat;
void main(){
  vec4 w=vec4(position,1.);
  vec3 n=normal;
  vSeat=0.;
  vColor=tint;
  vP=position;vM=tint;vL=normal;vSeed=0.;
  #ifdef USE_INSTANCING
    w=instanceMatrix*w;
    mat3 m=mat3(instanceMatrix);
    vec3 size=vec3(length(m[0]),length(m[1]),length(m[2]));
    vec2 home=instanceMatrix[3].xz;
    vSeed=fract(sin(dot(home,vec2(12.9898,78.233)))*43758.5453);
    // 岩紋跟著石塊本身，不沿世界座標拉長。每塊各取一段不同的紋理。
    vP=position*size+vSeed*vec3(31.,17.,23.);
    vL=normalize(normal/size);
    n=m*(n/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2])));
    #ifdef USE_INSTANCING_COLOR
      // 紅色的整數位是接地線高度，見 moraine.js。
      vColor=vec3(fract(instanceColor.r),instanceColor.gb);
      vSeat=floor(instanceColor.r)*.025;
    #endif
  #endif
  vN=normalize(n);
  vW=w.xyz;
  gl_Position=projectionMatrix*viewMatrix*w;
}`;

// 半影和分層交疊沿用原本的冰磧材質，路面與路肩的影子保持連續。
const softShade=`
float softShade(vec3 slope,float dist){
  vec3 receiver=vW+slope*.021;
  vec3 axis=normalize(cross(slope,vec3(.7,0.,.3)));
  vec3 side=cross(slope,axis);
  float blur=mix(.023,.052,smoothstep(2.,12.,dist));
  float shade=csm(receiver,slope,dist);
  #ifndef LIGHT
  if(dist<12.){
    float penumbra=csm(receiver+axis*blur,slope,dist)
      +csm(receiver+(.866*side-.5*axis)*blur,slope,dist)
      +csm(receiver-(.866*side+.5*axis)*blur,slope,dist);
    shade=mix(shade,penumbra/3.,.69*(1.-smoothstep(6.,12.,dist)));
  }
  #endif
  float edgeDist=dist<uShR.x?uShR.x:dist<uShR.y?uShR.y:uShR.z;
  if(dist>.71*edgeDist&&dist<edgeDist)
    shade=mix(shade,csm(receiver,slope,edgeDist+.01),smoothstep(.71*edgeDist,edgeDist,dist));
  return farShade(vW)*shade;
}`;

const moraine=`
in vec3 vColor,vW,vN,vP,vM,vL;
in float vSeed,vSeat;
${layoutGLSL}
${softShade}
vec3 tri(vec3 p,vec3 w){
  return texture(tN,p.zy).rgb*w.x+texture(tN,p.xz).rgb*w.y+texture(tN,p.xy).rgb*w.z;
}
// 地衣從小圓斑往外長，邊緣呈裂片狀。黃綠的地圖衣和灰白的殼狀地衣分處不同岩面。
vec3 lichen(vec3 col,vec3 p,vec3 w,float exposed,float detail){
  vec3 colony=tri(p*.23+.31,w),lobe=tri(p*1.7,w);
  float crust=colony.g*.55+colony.b*.28+.3*(lobe.r-.5);
  float pale=smoothstep(.49,.54,crust+.1*exposed-.05);
  float map=smoothstep(.575,.615,colony.r*.62+colony.b*.32+.26*(lobe.g-.5)+.1*exposed-.07);
  float rust=smoothstep(.72,.75,colony.b*.55+colony.g*.38+.24*(lobe.b-.5)+.05*exposed);
  col=mix(col,vec3(.31,.325,.285)*(.55+.8*lobe.g),pale*.42*exposed);
  col=mix(col,vec3(.235,.25,.075)*(.4+1.1*lobe.b),map*.72*exposed*detail);
  col=mix(col,vec3(.33,.15,.045)*(.5+.9*lobe.r),rust*.6*exposed*detail);
  return col;
}
void main(){
  float dist=length(uCam-vW);
  vec3 n=normalize(vN);
  if(!gl_FrontFacing)n=-n;
  vec3 slope=n,col=vColor,fill=vec3(0.);
  float rough=.93,ao=.9;
  float closeUp=1.-smoothstep(9.,38.,dist);
  // three 只在頂點著色器定義 USE_INSTANCING，片段著色器須另外以 STONE 分辨石塊與地表。
  #ifdef STONE
    vec3 w=vL*vL;w*=w;w/=w.x+w.y+w.z;
    vec3 broad=tri(vP*.13,w),mid=tri(vP*.57+broad*.09,w),fine=tri(vP*2.3,w);
    // 層理與兩組節理。裂縫寬度隨雜訊斷續，不把每塊石頭畫成格子。
    float bed=dot(vP,vec3(.21,1.,.13))*mix(1.6,3.4,vSeed)+2.2*(broad.r-.5)+.5*(mid.g-.5);
    float layer=abs(fract(bed)-.5);
    float seam=(1.-smoothstep(.012,.075,layer))*smoothstep(.42,.62,broad.g+.3*(mid.r-.5));
    float joint=abs(broad.b+.42*mid.r-.72);
    float crack=(1.-smoothstep(.004,.03,joint))*smoothstep(.4,.6,mid.g);
    // 顆粒依石面朝向取樣，側面才不會被拉成短橫紋。
    vec3 side=abs(vL);
    vec2 skin=side.y>max(side.x,side.z)?vP.xz:side.x>side.z?vP.zy:vP.xy;
    float grain=texture(tN,skin*5.3).a;
    col*=.36+.5*broad.r+.42*mid.g+.3*fine.b;
    // 淺色花崗岩本來就亮，顆粒明暗收小一些，近看才不像雜點。
    float pale=smoothstep(.16,.36,vColor.g);
    col*=1.+(.4*(grain-.5)+.3*(fine.r-.5))*closeUp*(1.-.45*pale);
    // 零星的長石亮點和雲母暗點，取代連成網的中頻明暗，石面才不像絨布。
    float mineral=texture(tN,skin*3.1+vSeed).r;
    col*=1.+closeUp*(.34*smoothstep(.66,.78,mineral)-.3*smoothstep(.34,.24,mineral));
    // 約三分之一的石塊保留冰擦痕，細溝彼此平行，只留在磨平的面上。
    float turn=vSeed*6.28;
    vec3 drag=vec3(cos(turn),.22,sin(turn));
    float stria=texture(tN,vec2(dot(vP,drag)*.045,dot(vP.zyx,vec3(-drag.z,1.3,drag.x))*1.15)).g;
    float ground=step(.72,vSeed)*(1.-vM.x)*smoothstep(.4,.62,broad.r+.2*(mid.b-.5))*closeUp*smoothstep(.35,.75,n.y);
    // 褐岩上的擦痕收淡，平行細紋才不會看成木紋。
    ground*=1.-.7*smoothstep(1.25,1.7,vColor.r/max(.001,vColor.b));
    col*=1.+ground*(.24*(smoothstep(.34,.66,stria)-.5)+.06);
    // 冰擦過的稜線較淺，石腳留著細泥。
    col=mix(col,col*1.42+.018,vM.x*(.35+.65*mid.r));
    // 裂得厲害的只占少數，多數石面只有零星幾道。
    float split=mix(.12,.6,smoothstep(.45,.95,fract(vSeed*7.3)));
    col*=1.-max(seam*.42,crack*split);
    float up=smoothstep(.25,.92,n.y);
    float silt=up*smoothstep(.42,.68,mid.r*.6+broad.g*.5);
    col=mix(col,vec3(.165,.148,.128)*(.5+fine.g),silt*.6);
    float exposed=smoothstep(.08,.62,n.y)*smoothstep(.2,.85,vSeed)*smoothstep(2.,4.5,vW.y);
    col=lichen(col,vP,w,exposed,1.-smoothstep(30.,90.,dist));
    // 石腳積土沿實際接地線分布。朝下的面離地越近，越收不到天光。
    float above=vM.z-vSeat+.09*(mid.g-.5);
    float foot=1.-smoothstep(-.12,.13,above);
    col=mix(col,vec3(.115,.1,.086)*(.5+.9*fine.r),foot*.7);
    float nook=1.-smoothstep(-.1,.26,above);
    ao*=vM.y*mix(.42,1.,smoothstep(-.75,.15,n.y))*(1.-.36*nook*step(.001,vSeat));
    col*=1.-.24*nook*step(.001,vSeat)*smoothstep(.45,-.35,n.y);
    // 石底少受日曬和鐵染，顏色比向陽面灰。
    col=mix(col,vec3(dot(col,vec3(.33,.5,.17)))*vec3(.98,1.,1.04),.55*smoothstep(.2,-.5,n.y));
    // 地面和湖面的反光會照進石底，暗部保留岩石紋理，不壓到全黑。
    ao=max(ao,.34);
    fill=(col+.012)*uSunCol*vec3(.066,.063,.058)*smoothstep(.5,-.7,n.y);
    // 斷口的鑿痕只在近處出現，邊緣比大塊明暗銳利。
    float scar=texture(tN,skin*1.35).b;
    col*=1.+(smoothstep(.35,.7,scar)-.5)*.24*closeUp*(1.-.5*pale);
    n=normalize(n+(mid-.5)*.42+(fine-.5)*.36*closeUp+(broad-.5)*.34);
    float wet=1.-smoothstep(.15,1.5,vW.y+.6*mid.r);
    col*=1.-.5*wet;
    rough=.9-.45*wet;
  #else
    float s=-vW.x,u=-vW.z-roadBend(s);
    vec3 w=n*n;w*=w;w/=w.x+w.y+w.z;
    vec3 broad=tri(vW*.017,w),mid=tri(vW*.083+broad*.05,w),fine=tri(vW*.47,w);
    // 陡處改沿坡面取樣，苔和細礫不會被拉成長條。
    #ifdef LIGHT
      vec3 speck=texture(tN,mix(vW.xz,vW.xy,step(n.y,.72))*1.35).rgb;
    #else
      vec3 speck=tri(vW*1.35,w);
    #endif
    float grain=texture(tN,mix(vW.xz,vec2(vW.x,vW.y),step(n.y,.72))*2.9).a;
    // 兩公尺大小的團塊隨距離收淡，遠坡留下溝稜與層理，不會鋪滿等大的斑點。
    fine=mix(fine,vec3(.48),.7*smoothstep(6.,75.,dist));
    float steep=1.-smoothstep(.55,.9,n.y+.24*(mid.r-.5));
    // 坡面的細溝順著落水方向延伸，淺色粉砂停在溝肩。
    vec2 fall=vec2(s*.047+.3*broad.r,u*.006+.02*mid.g);
    float runnel=.68*texture(tN,fall).r+.32*texture(tN,fall*vec2(1.,1.6)).a;
    float gully=smoothstep(.36,.62,runnel+.3*(mid.b-.5));
    vec3 till=mix(vec3(.078,.073,.071),vec3(.182,.162,.139),smoothstep(.25,.75,broad.g+.45*(mid.r-.5)));
    // 陡處是壓實的泥砂，夾著半埋的石塊，雨溝把它切成一道道淺稜。
    vec3 rock=mix(vec3(.082,.08,.081),vec3(.168,.155,.138),smoothstep(.2,.8,broad.g*.6+mid.g*.4+.3*(fine.r-.5)));
    float rill=texture(tN,vec2(s*.21+.22*mid.r+.1*broad.g,vW.y*.028)).r;
    rock*=.84+.34*smoothstep(.28,.7,rill+.12*(fine.g-.5));
    float strata=abs(fract((vW.y+.17*vW.x+.09*vW.z)*.42+1.8*broad.r+.5*mid.r)-.5);
    rock*=.84+.2*smoothstep(.02,.2,strata);
    // 不同時期的冰磧疊在一起：鐵染的暖褐土鏡、偏藍灰的壓實底磧，新滑落的細屑在坡面拖出淺色條帶。
    float lens=texture(tN,vec2(s*.0061+.021*vW.y,vW.y*.019+.11)).b+.22*(mid.g-.5);
    rock*=mix(vec3(1.),vec3(1.3,1.02,.76),smoothstep(.5,.64,lens)*.75);
    rock*=mix(vec3(1.),vec3(.76,.83,.93),smoothstep(.44,.32,lens)*.8);
    float slide=texture(tN,vec2(s*.083+.05*mid.r+.004*vW.y,vW.y*.0047+.6)).g;
    slide=smoothstep(.56,.68,slide+.12*(fine.r-.5));
    rock=mix(rock,vec3(.205,.188,.166)*(.75+.4*fine.g),slide*.5);
    col=till*(.42+.5*fine.g+.38*speck.r+.3*grain);
    col*=mix(1.,.62+.55*gully,smoothstep(-5.,-13.,u));
    rock*=.62+.36*fine.g+.24*speck.r+.22*grain;
    if(dist<48.&&steep>.05){
      // 夾石沿坡面展開。大塊看得較遠，細礫只在近處。
      vec2 face=vec2(s,vW.y*1.25+.35*u);
      vec3 clast=cobble(rock,face+31.,.62,.3);
      #ifndef LIGHT
      clast=cobble(clast,face*1.02+3.7,.21,.44);
      #endif
      rock=mix(rock,clast*.92,1.-smoothstep(22.,48.,dist));
    }
    // 湖側的陡面是冰蝕過的基岩。斜層理成排退縮，豎節理把每層切成大小不一的岩塊。
    float bluff=smoothstep(4.,8.,u)*(1.-smoothstep(.62,.86,n.y+.16*(mid.r-.5)));
    if(bluff>.01){
      float course=(vW.y+.17*s+4.4*(broad.r-.5)+.7*(mid.r-.5))*.52;
      course+=.42*sin(course*1.9+3.*broad.g)+.23*sin(course*4.3);
      float bedId=floor(course),bedAt=course-bedId,soft=clamp(dist*.0011,.02,.5);
      float tone=textureLod(tN,vec2(bedId*.173,.31),0.).r;
      // 岩面大多朝湖。彎道突出處的側面朝向來車，改以橫向距離排豎縫，不會被壓成斜紋。
      vec3 facing=normalize(vN);
      float along=abs(facing.x)>1.25*abs(facing.z)?-vW.z:s;
      float across=along*(.13+.17*tone)+bedId*.37+.5*(mid.g-.5),block=fract(sin(floor(across)*37.7+bedId*11.3)*4375.5);
      float gap=min(fract(across),1.-fract(across)),wide=clamp(dist*.0005,.01,.5);
      float parting=(1.-smoothstep(.02,.1+soft,min(bedAt,1.-bedAt)))*(1.-smoothstep(.25,.5,soft));
      float cleft=(1.-smoothstep(.01,.045+wide,gap))*(1.-smoothstep(.2,.45,wide));
      vec3 face=mix(vec3(.066,.069,.078),vec3(.215,.196,.17),smoothstep(.2,.85,.5*tone+.38*block+.35*(broad.g-.3)));
      face=mix(face,vec3(.17,.115,.08),smoothstep(.62,.8,mid.b)*.5);
      face*=(.55+.4*fine.g+.3*speck.r+.2*grain)*(1.-.62*max(parting,.8*cleft))*(.8+.4*bedAt);
      // 滲水沿豎縫流下，留下黑痕。水面上方兩三公尺被浮冰與浪刷得較淡。
      float weep=smoothstep(.56,.7,texture(tN,vec2(along*.093+.07*mid.r,vW.y*.011+.2)).r);
      face*=1.-.45*weep;
      float scour=smoothstep(1.7,2.5,vW.y+.8*mid.g)*(1.-smoothstep(3.2,4.6,vW.y+1.2*mid.r));
      face=mix(face,vec3(.215,.205,.19)*(.55+.6*fine.r),scour*.5);
      rock=mix(rock,face,bluff);
      n=normalize(n+vec3(0.,(bedAt-.45)*.75*(1.-smoothstep(.2,.5,soft)),0.)*bluff);
    }
    col=mix(col,rock,max(steep,bluff));
    // 大小兩層礫石僅在近處展開，遠處回到同一個平均色。
    float bedload=smoothstep(.34,.62,mid.b*.55+fine.g*.45);
    if(dist<26.&&steep<.8){
      vec3 stones=cobble(col,vW.xz,.23,.34+.5*bedload);
      #ifndef LIGHT
      stones=cobble(stones,vW.xz+7.3,.075,.62);
      #endif
      col=mix(col,stones*.86,(1.-smoothstep(12.,26.,dist))*(1.-steep));
    }
    // 濕潤低處的苔與地衣殼，和散布的植株使用同一張範圍圖。
    float brook=meltAt(s,u);
    float cover=tundraAt(s,u)+.55*(1.-smoothstep(1.,4.2,brook))+.9*(fine.g-.5)+.5*(speck.g-.5);
    float reach=smoothstep(2.9,4.2,abs(u))*(1.-smoothstep(13.,30.,-u))*(1.-steep)*smoothstep(3.5,6.,vW.y);
    vec3 moss=mix(vec3(.052,.062,.02),vec3(.15,.135,.045),smoothstep(.3,.7,fine.r+.4*(grain-.5)));
    moss=mix(moss,vec3(.16,.066,.035),smoothstep(.56,.72,mid.g+.3*(fine.b-.5))*.6);
    float felt=smoothstep(.12,.5,cover)*reach;
    col=mix(col,moss*(.45+.6*speck.b+.6*grain),felt*.82);
    // 退縮線。小冰期冰面曾停在這個高度，以上的坡面風化已久，長著地衣與矮石楠；以下的岩屑較新，顏色偏淺。
    float trim=smoothstep(-2.6,2.6,vW.y-41.-3.*sin(s*.011)-9.*(broad.r-.5)-5.*(mid.g-.5))*smoothstep(-9.,-15.,u);
    vec3 heath=mix(vec3(.071,.066,.036),vec3(.128,.088,.052),smoothstep(.35,.7,mid.b+.3*(fine.r-.5)));
    float patchy=smoothstep(.34,.58,mid.g*.55+fine.r*.5)*(1.-.55*steep);
    col*=mix(1.07,.8,trim);
    col=mix(col,heath*(.5+.7*fine.g+.3*speck.r),trim*patchy*.72);
    // 高處坡窪未融盡的舊雪，表面蒙塵，邊緣融成鋸齒。
    float hollow=texture(tN,vW.xz*vec2(.0052,.0083)+.37).r+.05*(mid.r-.5);
    float drift=smoothstep(.6,.625,hollow+.018*(fine.g-.5))*smoothstep(-17.,-27.,u+3.*(broad.g-.5))*smoothstep(.6,.72,normalize(vN).y);
    vec3 firn=mix(vec3(.5,.53,.56),vec3(.25,.235,.22),smoothstep(.45,.75,fine.r+.25*(speck.g-.5)));
    col=mix(col,firn*(.8+.3*grain),drift);
    // 融水浸濕的兩岸，顏色由外往內漸深。
    float seep=1.-smoothstep(.35,1.7+1.1*fine.r,brook+.7*(fine.g-.5));
    seep*=smoothstep(-46.,-38.,u);
    float wet=max(1.-smoothstep(.21,2.2,vW.y+mid.g),seep*step(2.6,abs(u)));
    // 陡坡的溪溝終年潮濕，水線兩側是發黑的岩屑，再往外長著一條斷續的深綠苔。
    float gorge=(1.-smoothstep(.84,.95,normalize(vN).y))*smoothstep(-46.,-38.,u)*smoothstep(-4.,-6.,u);
    float mossy=gorge*(1.-smoothstep(.9,2.7,brook+1.5*(mid.g-.5)+.8*(fine.r-.5)))*smoothstep(.36,.58,mid.r*.5+fine.g*.5);
    col=mix(col,vec3(.05,.062,.02)*(.5+.9*speck.g),mossy*.75);
    wet=max(wet,gorge*(1.-smoothstep(.3,1.5+.8*fine.r,brook+.8*(mid.b-.5)))*1.25);
    col*=1.-.55*wet;
    rough=.95-.22*wet*(1.-gorge);
    n=normalize(n+(fine-.5)*mix(.55,.38,steep)+(speck-.5)*.55*closeUp+(mid-.5)*.2*steep+(mid-.5)*.22);
  #endif
  float sh=softShade(slope,dist);
  Surf surface=Surf(col,n,rough,0.,ao,vec3(0.),fill,sh);
  oC=vec4(aerial(light(surface,vW)+bounce(col,n,sh)*vec3(.42,.36,.42),vW),1.);
}`;

const plantVertex=`
in vec3 tint;
in float sway;
uniform float uBreeze;
out vec3 vColor,vW,vN;
out float vPad;
void main(){
  vec4 w=instanceMatrix*vec4(position,1.);
  mat3 m=mat3(instanceMatrix);
  float phase=dot(instanceMatrix[3].xz,vec2(.71,.43));
  float wave=sin(uTime*2.1+phase)+.45*sin(uTime*4.7+phase*1.9+position.x*3.);
  w.xz+=vec2(.021,.012)*wave*max(0.,sway)*uBreeze;
  vPad=step(sway,-.5);
  // 細葉的面法線起伏過大，往天空方向收攏，整叢受光才連貫。
  vec3 n=normalize(m*(normal/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]))));
  vN=n;
  vColor=tint;
  #ifdef USE_INSTANCING_COLOR
    vColor*=instanceColor;
  #endif
  vW=w.xyz;
  gl_Position=projectionMatrix*viewMatrix*w;
}`;
const plant=`
in vec3 vColor,vW,vN;
in float vPad;
void main(){
  float dist=length(uCam-vW);
  vec3 n=normalize(vN);
  if(!gl_FrontFacing)n=-n;
  vec3 speck=texture(tN,vW.xz*2.7+vW.y).rgb;
  vec3 col=vColor*(.7+.6*speck.r);
  // 墊狀植物由密生的小蓮座組成。部分植株開著米粒大的淡紫花。
  if(vPad>.5){
    vec3 bud=texture(tN,(vW.xz+vW.y*.6)*1.55).rgb;
    float bloom=smoothstep(.7,.8,bud.b)*smoothstep(.5,.62,texture(tN,vW.xz*.19).g)*smoothstep(.55,.9,n.y);
    col*=.35+1.35*bud.b*speck.g+.35*bud.r;
    col=mix(col,vec3(.27,.13,.2),bloom*.6*(1.-smoothstep(8.,20.,dist)));
    n=normalize(n+(bud-.5)*.9+(speck-.5)*.7);
  }else n=normalize(n*.55+vec3(0.,.75,0.));
  float sh=farShade(vW)*csm(vW+vec3(0.,.03,0.),n,dist);
  Surf surface=Surf(col,n,.9,0.,.85,col*.62,vec3(0.),sh);
  oC=vec4(aerial(light(surface,vW),vW),1.);
}`;

const meltVertex=`
in vec3 lane;
out vec3 vLane,vW,vN;
void main(){
  vLane=lane;vW=position;vN=normal;
  gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
}`;
// 淺水露出溪床，陡處碎成白色水線。邊緣透明，接到已浸濕的岸土。
const melt=`
in vec3 vLane,vW,vN;
void main(){
  float dist=length(uCam-vW);
  vec3 n=normalize(vN);
  if(n.y<0.)n=-n;
  vec3 slope=n,eye=normalize(uCam-vW);
  float speed=mix(.16,1.25,smoothstep(.02,.5,vLane.z));
  vec2 flow=vec2(vLane.y*.42,vLane.x-uTime*speed);
  vec3 swirl=texture(tN,flow*vec2(.62,.17)).rgb-.5;
  vec3 chop=texture(tN,flow*vec2(1.9,.61)+.2*swirl.rg).rgb-.5;
  n=normalize(n+vec3(swirl.r+chop.g,0.,swirl.g+chop.b)*mix(.13,.5,smoothstep(.05,.5,vLane.z)));
  float shore=1.-smoothstep(.58,.98,abs(vLane.y)+.42*swirl.b+.2*chop.r);
  float fres=.035+.7*pow(1.-max(0.,dot(eye,n)),5.);
  vec3 ray=reflect(-eye,n);
  vec3 sky=skyAt(normalize(vec3(ray.x,abs(ray.y)+.03,ray.z)));
  float sh=farShade(vW)*csm(vW+slope*.03,slope,dist);
  // 水只有腳踝深，溪床的卵石透過水面仍看得見，天色壓淡一些。
  sky=mix(vec3(dot(sky,vec3(.3,.5,.2))),sky,.6)*.8;
  vec3 bed=texture(tN,vW.xz*.83).rgb;
  vec3 pebble=cobble(vec3(.058,.062,.054),vW.xz+.03*swirl.rg,.17,.7)*vec3(.4,.47,.45);
  vec3 col=mix(vec3(.032,.045,.043),pebble,1.-smoothstep(9.,24.,dist))*(.45+bed.g*1.1)*(uSunCol*.3*(.3+.7*sh)+ambient(slope));
  // 日光穿過水波，在淺窪底下聚成晃動的亮紋。兩層紋理反向漂移，交會處才亮。
  float web=abs(texture(tN,vW.xz*.93+vec2(.031,.019)*uTime+.05*swirl.rg).r-texture(tN,vW.xz*.81-vec2(.023,.034)*uTime).g);
  float caustic=sq(max(0.,1.-web*5.2))*(1.-smoothstep(.06,.25,vLane.z))*(1.-smoothstep(7.,20.,dist))*sh;
  col*=1.+.85*caustic;
  col+=uSunCol*vec3(.003,.0045,.0042)*caustic;
  float riffle=smoothstep(.1,.62,vLane.z)*smoothstep(-.06,.2,chop.r+swirl.g*.9);
  float bead=smoothstep(.17,.32,chop.g+.35*swirl.r)*smoothstep(.03,.22,vLane.z);
  float fleck=texture(tN,flow*vec2(3.1,1.3)+.3*chop.rg).b;
  float white=clamp((riffle*.62+bead*.4)*smoothstep(.3,.75,fleck+.5*chop.g),0.,.82);
  vec3 foam=vec3(.48,.55,.57)*(uSunCol*.3*max(.25,dot(slope,uSunDir))*(.25+.75*sh)+ambient(slope)*.8);
  // 陡坡上水層很薄，貼著濕岩分成幾股白線，不像平緩處映出整片天空。
  float plunge=smoothstep(.32,.62,vLane.z);
  float thread=texture(tN,vec2(vLane.y*.33+.12*swirl.r,vLane.x*.045-uTime*.16)).r;
  float rope=smoothstep(.5,.62,thread+.5*chop.g+.25*swirl.b)*smoothstep(.3,.55,fleck+.3*swirl.r);
  // 遠處紋理被平均掉，細股融成一片，改用整體的白水量，溪流才不會變成深色的線。
  // 沿程落差不一，水量在石階處散開變白，在岩縫間收成暗線，遠看才不像一條等寬的白繩。
  vec3 reach=texture(tN,vec2(vLane.x*.061+.17,vW.x*.013)).rgb,ledge=texture(tN,vec2(.43,vLane.x*.23)).rgb;
  float run=smoothstep(.34,.64,reach.g*.6+ledge.r*.4);
  float side=vLane.y+1.5*(reach.b-.5)+.9*(ledge.g-.5);
  shore*=mix(1.,1.-smoothstep(mix(.25,.55,run),mix(.7,1.1,run),abs(side)),plunge);
  rope=mix(rope,mix(.12,.72,run),smoothstep(14.,42.,dist));
  white=max(white,plunge*rope*.8);
  foam=mix(foam,vec3(dot(foam,vec3(.3,.5,.2)))*vec3(.98,1.,1.02),plunge*.7)*(1.+.45*plunge*smoothstep(14.,42.,dist));
  col=mix(col+sky*fres*(1.-.8*plunge),foam,white);
  float glitter=pow(max(0.,dot(ray,uTrueSun)),420.)*sh;
  col+=glint(uSunCol*glitter*.9);
  oC=vec4(aerial(col,vW),shore*mix(mix(.74,.94,max(white,fres)),.24+.66*rope,plunge));
}`;

// 路面上的滲水。lane 依序為離溪口的里程、橫向位置與溪流序號，半寬固定存在 uHalf。
const seep=`
in vec3 vLane,vW,vN;
uniform float uHalf;
void main(){
  float dist=length(uCam-vW),u=vLane.y,q=vLane.z;
  float lot=fract(sin(q*12.9898+4.1)*43758.5453);
  vec3 broad=texture(tN,vW.xz*.061).rgb,mid=texture(tN,vW.xz*.27+.03*broad.rg).rgb,fine=texture(tN,vW.xz*1.3).rgb;
  float path=vLane.x-1.5*sin(u*.23+q*1.7)-.55*sin(u*.61+q*2.9)-1.1*(broad.r-.5);
  // 水從山側滲上來，越往湖側越窄。有些溪口整路濕透，有些只濕到內側輪跡。
  float across=(u+uHalf)/(2.*uHalf),reach=mix(.34,1.35,lot);
  float span=mix(2.5,.75,smoothstep(0.,1.,across))*(.7+.6*lot);
  float edge=1.-abs(path)/span-.62*smoothstep(reach-.4,reach,across)+.62*(mid.r-.5)+.95*(broad.g-.5)+.13*(fine.g-.5);
  // 水先填滿柏油粗粒間的低處，邊緣因此是一圈由疏到密的深色顆粒，不是一條整齊的界線。
  float close=1.-smoothstep(8.,26.,dist);
  float grit=.6*texture(tN,vW.xz*5.7).a+.4*texture(tN,vW.xz*13.1).r;
  float damp=smoothstep(-.02,.46,edge+.62*(grit-.5)*close+.1*(fine.b-.5));
  float silt=smoothstep(-.3,-.05,edge)*(1.-damp)*smoothstep(.42,.62,mid.g+.3*(fine.r-.5));
  // 淺水只留在兩道輪跡略低的地方，水面近乎平靜。
  float rut=1.-smoothstep(.12,.62,abs(abs(u)-1.15+.5*(broad.b-.5)));
  float pool=smoothstep(.58,.76,edge*.45+.3*broad.b+.1*mid.b+.32*rut+.13*(grit-.5)*close)*damp;
  vec3 eye=normalize(uCam-vW),n=normalize(vec3((fine.r-.5)*.02,1.,(fine.b-.5)*.02));
  vec3 ray=reflect(-eye,n);
  float fres=.03+.8*pow(1.-max(0.,dot(eye,n)),4.);
  float sh=farShade(vW)*csm(vW+vec3(0.,.025,0.),vec3(0.,1.,0.),dist);
  vec3 sky=skyAt(normalize(vec3(ray.x,abs(ray.y)+.02,ray.z)));
  vec3 mud=vec3(.17,.155,.135)*(.6+.6*fine.g)*(uSunCol*.3*(.2+.8*sh)*max(.2,uSunDir.y)+ambient(vec3(0.,1.,0.)));
  // 薄水透出底下的柏油，天空的藍只剩淡淡一層，不像潑了藍漆。
  sky=mix(vec3(dot(sky,vec3(.3,.5,.2))),sky,.42);
  vec3 film=sky*(fres*mix(.35,.95,pool)+.05*pool)+vec3(.006,.008,.009);
  film+=glint(uSunCol*pow(max(0.,dot(ray,uTrueSun)),260.)*sh*.5*pool);
  float wet=damp*mix(.38,.6,pool);
  float a=max(wet,silt*.34)*(1.-smoothstep(38.,70.,dist));
  vec3 col=mix(mud,film,wet/max(.001,wet+silt*.34));
  oC=vec4(aerial(col,vW),a);
}`;
export const seepMaterial=half=>worldMat({vs:meltVertex,fs:seep,defines:{SEEP:1},uniforms:{uHalf:{value:half}},
  transparent:true,depthWrite:false,side:DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});

// 觀景台木板。lane 依序為離台口距離、橫向位置與半寬。板寬、封邊與兩端收口沿用原本的尺寸。
const deck=`
in vec3 vLane,vW,vN;
${softShade}
void main(){
  float dist=length(uCam-vW);
  vec3 n=normalize(vN);
  if(n.y<0.)n=-n;
  vec3 slope=n;
  float across=vLane.z-abs(vLane.y),row=vLane.x/.3,board=floor(row);
  vec2 aa=max(vec2(.0005),fwidth(vLane.xy));
  float border=1.-smoothstep(.16-aa.y,.16+aa.y,across);
  float tone=fract(sin(board*12.9898+1.7)*4375.5),other=fract(sin(board*78.233+.4)*2375.3);
  vec2 wood=mix(vLane.yx+vec2(tone*7.,other*3.),vLane.xy+vec2(0.,3.1),border);
  // 年輪順著板長拉長，遇到節疤時往兩側繞開。
  vec2 cell=wood*vec2(.9,3.3);
  vec3 stain=texture(tN,wood*vec2(.056,.47)).rgb,patch_=texture(tN,vLane.xy*.13+.2).rgb;
  float knot=smoothstep(.82,.95,texture(tN,cell*vec2(.09,.13)+tone).b)*smoothstep(.57,.64,texture(tN,cell*vec2(.05,.031)+other).g);
  float fiber=texture(tN,wood.yx*vec2(4.3,.11)+.16*stain.r+.09*knot).g;
  float etch=texture(tN,wood.yx*vec2(8.1,.28)+.13*fiber).a;
  // 中間常有人走，留著木色。兩側和板縫邊曬成銀灰，每塊換新的年份也不同。
  float walked=1.-smoothstep(.35,2.1,abs(vLane.y+.5*(patch_.r-.5))+.7*(patch_.g-.5));
  float grey=clamp(.72-.42*walked+.5*(tone-.5)+.35*(stain.g-.5),0.,1.);
  vec3 col=mix(vec3(.225,.142,.079),vec3(.205,.19,.17),grey);
  if(other>.86)col=mix(col,vec3(.27,.175,.095),.6);
  col*=mix(.8+.34*tone,.7,border)*(.3+.52*fiber+.5*etch+.36*stain.b);
  col*=1.-.45*knot*(1.-smoothstep(5.,14.,dist));
  float near=1.-smoothstep(3.,11.,dist);
  // 乾裂的細縫從板端往內走。
  float split=(1.-smoothstep(.0,.05,abs(texture(tN,wood.yx*vec2(1.7,.05)+other).r-.5)))*smoothstep(1.1,.25,across);
  col*=1.-.4*split*near*(1.-border);
  float joint=.3*abs(fract(row+.5)-.5);
  float cut=min(1.,.012/aa.x)*(1.-smoothstep(.002,.007+.55*aa.x,joint));
  float rim=1.-smoothstep(.002,.008+aa.y,abs(across-.16));
  float cap=1.-smoothstep(.022,.04+aa.x,min(vLane.x,10.8-vLane.x));
  col*=1.-.74*max(max(cut*(1.-border),rim),cap);
  vec2 screw=vec2(joint-.048,across-.249);
  float bolt=1.-smoothstep(.005,.013+.5*length(aa),length(screw));
  float rust=1.-smoothstep(.01,.075,length(screw*vec2(1.,.45)));
  col=mix(col,col*vec3(.75,.5,.36),rust*near*.7);
  col*=1.-.8*bolt*(1.-smoothstep(3.,9.,dist));
  // 輪胎和鞋底把路肩的細砂帶上木板，越往裡越少，停在板縫與纖維低處。
  vec3 grit=texture(tN,vW.xz*1.9).rgb,dust=texture(tN,vW.xz*7.7).rgb;
  float sand=(1.-smoothstep(.2,3.6,vLane.x+1.6*(patch_.b-.5)))*smoothstep(.38,.62,.5*grit.g+.3*dust.r+.25*(1.-fiber));
  col=mix(col,vec3(.17,.155,.135)*(.7+.6*dust.g),sand*.5);
  // 背光的外緣長著薄薄一層綠黴。
  float algae=(1.-smoothstep(.1,.75,across+.5*(grit.r-.5)))*smoothstep(.45,.65,stain.r);
  col=mix(col,vec3(.075,.085,.045)*(.5+fiber),algae*.45);
  n=normalize(n+vec3(etch-.5,0.,fiber-.5)*.22*near+vec3(tone-.5,0.,other-.5)*.045);
  float sh=softShade(slope,dist);
  Surf surface=Surf(col,n,mix(.8,.93,grey),0.,.92,vec3(0.),vec3(0.),sh);
  oC=vec4(aerial(light(surface,vW),vW),1.);
}`;
export const deckMaterial=()=>worldMat({vs:meltVertex,fs:deck,defines:{LAKE_DECK:1},side:DoubleSide});

export const plantMaterial=()=>worldMat({vs:plantVertex,fs:plant,defines:{TUNDRA:1},
  uniforms:{uBreeze:{value:1}},side:DoubleSide});
export const meltMaterial=()=>worldMat({vs:meltVertex,fs:melt,defines:{MELT:1},
  transparent:true,depthWrite:false,side:DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});

// MORAINE 是地表與遠級石塊，BOULDER 是近級石塊。stone 決定片段著色器走岩石還是地表。
export function moraineMaterial(sites,{kind='MORAINE',stone=false,light=false}={}){
  const defines={[kind]:1};
  if(stone)defines.STONE=1;
  if(light)defines.LIGHT=1;
  return worldMat({vs:vertex,fs:moraine,defines,uniforms:{uMelt:{value:sites}},side:DoubleSide});
}
