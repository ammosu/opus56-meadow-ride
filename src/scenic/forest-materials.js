import {DoubleSide} from 'three';
import {worldMat} from '../render/glsl.js';

// 杉林專用的地表、樹皮、苔石和小植物。光照沿用共用的 light／csm／aerial，
// 只換掉近處看得到的紋理，遠處收斂到相同的平均色。
const vertex=`
#ifdef GROUND
  in vec3 tint;
#endif
#ifdef LANE
  in vec3 lane;
  out vec3 vLane;
#endif
#if defined(PLANT) || defined(GROVE) || defined(FERN)
  in float tone;
#endif
#if defined(PLANT) || defined(FERN)
  uniform float uBreeze;
#endif
#if defined(FERN) || defined(PLANT)
  in vec2 leaflet;
  out vec2 vLeaflet;
#endif
#ifdef BARKY
  out vec3 vStem;
  out vec2 vSection;
  out float vMossy;
#endif
#if defined(CROWN) || defined(GROVE)
  out vec4 vBough;
#endif
#ifdef CROWN
  in vec2 cord;
  out vec2 vCord;
#endif
out vec3 vColor,vW,vN;
void main(){
  #ifdef CROWN
    vCord=cord;
  #endif
  #if defined(FERN) || defined(PLANT)
    vLeaflet=leaflet;
  #endif
  vec4 w=vec4(position,1.);
  vec3 n=normal;
  vColor=vec3(1.);
  #ifdef GROUND
    vColor=tint;
  #endif
  #ifdef LANE
    vLane=lane;
  #endif
  #ifdef BARKY
    vStem=position;vSection=vec2(2.);vMossy=0.;
  #endif
  #ifdef USE_INSTANCING
    w=instanceMatrix*w;
    mat3 m=mat3(instanceMatrix);
    n=m*(n/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2])));
    #ifdef USE_INSTANCING_COLOR
      vColor=instanceColor;
    #endif
    #ifdef BARKY
      vStem=vec3(position.xz*length(m[0]),(position.y+.5)*length(m[1])).xzy;
      // 每棵樹取不同位置的樹皮，不會一排樹幹長得一模一樣。
      vStem.xz+=instanceMatrix[3].xz*.27;
      // 深淺、冷暖和苔量也各自不同，前後重疊的樹幹才分得開。
      vec2 own=fract(sin(vec2(dot(instanceMatrix[3].xz,vec2(12.99,78.23)),dot(instanceMatrix[3].xz,vec2(39.35,11.14))))*vec2(4375.5,2463.6));
      vColor=mix(vec3(.66,.70,.76),vec3(1.26,1.17,1.05),own.x);vMossy=own.y-.5;
      vSection=abs(normal.y)>.99&&abs(m[1].y)<5.?position.xz/(normal.y>0.?.36:.5):vec2(2.);
      #ifdef STUMP
        vSection=vec2(3.+position.y,length(position.xz));
      #endif
    #endif
    #ifdef CROWN
      // 樹冠高度都超過三公尺，低枝的枝葉不到兩公尺，兩者的針束走向不同。
      vBough=vec4(position*vec3(length(m[0]),length(m[1]),length(m[2])),step(length(m[1]),2.4));
    #endif
    #ifdef GROVE
      // 第二層樹林的幹和葉同一個網格，w 記錄這個頂點是不是葉。
      vBough=vec4(position*vec3(length(m[0]),length(m[1]),length(m[2])),step(.001,tone));
      vColor=tone>0.?vColor*tone:vec3(.064,.039,.022);
    #endif
    #ifdef FERN
      // 擺動與共用的投影材質同一條公式，葉和影子才不會錯開。
      float phase=dot(instanceMatrix[3].xz,vec2(.58,.33));
      float tip=smoothstep(.01,.54,position.y);
      float wave=sin(uTime*1.84+phase)+.38*sin(uTime*3.76+phase*1.3+w.z);
      w.xz+=vec2(.029,.014)*wave*tip*uBreeze;
      vColor*=mix(vec3(.55,.58,.51),vec3(1.26,1.13,.94),tip);
      // 羽片遠到不足一個像素時，最暗的葉基和最亮的葉尖會各自成點，明暗先往平均收斂。
      float blend=.8*smoothstep(11.,30.,length(cameraPosition-w.xyz));
      vColor*=mix(tone,.88,blend);
      n=normalize(mix(normalize(n),vec3(0.,.94,.34),.62*blend));
    #endif
    #ifdef PLANT
      float phase=dot(instanceMatrix[3].xz,vec2(.58,.33));
      float sway=position.y*length(m[1]);
      w.xz+=vec2(.034,.017)*uBreeze*min(1.,sway)*(sin(uTime*1.7+phase)+.4*sin(uTime*3.9+phase*1.7+w.z));
      vColor*=tone;
    #endif
  #endif
  vN=normalize(n);vW=w.xyz;
  gl_Position=projectionMatrix*viewMatrix*w;
}`;

const fragment=`
in vec3 vColor,vW,vN;
#ifdef LANE
  in vec3 vLane;
#endif
#ifdef BARKY
  in vec3 vStem;
  in vec2 vSection;
  in float vMossy;
#endif
#ifdef CROWN
  in vec2 vCord;
#endif
#if defined(FERN) || defined(PLANT)
  in vec2 vLeaflet;
  // 二回羽狀：羽片兩側各有八片小羽片，斜向葉尖。中肋略淺，小羽片之間略深。
  float pinnules(vec2 at,vec2 px){
    float across=abs(at.y),along=at.x*8.-across*.55;
    float fine=1.-smoothstep(.25,.7,px.x*8.+px.y*.55);
    float lobe=sqrt(max(0.,1.-pow(abs(2.*fract(along)-1.),2.4)));
    float width=min(1.,2.1*(1.-at.x));
    if(across>width*mix(.86,.42+.58*lobe,fine)+.01)discard;
    return mix(1.,(.70+.42*lobe)*(1.+.28*(1.-smoothstep(.05,.13,across))),fine*step(.001,at.x));
  }
#endif
#if defined(CROWN) || defined(GROVE)
  in vec4 vBough;
  float canopy(vec3 p){
    vec2 q=(p.xy+vec2(.42,.83)*p.z),side=p.zy+vec2(-.85,.37)*p.x;
    return texture(tN,q*.31).r*.44+texture(tN,side*.062).a*.56;
  }
  // 柳杉的針束細長下垂。樹冠沿圓周取樣、往下拉長，低枝則順著小枝的方向。
  vec2 tufts(vec4 b,vec2 seed){
    float out_=length(b.xz);
    vec2 d=b.xz/max(out_,.01);
    vec2 ring=d*1.55+(b.y*.11+out_*.05)*vec2(.8,-.6)+seed;
    vec2 comb=vec2(b.x*2.5-abs(b.z)*1.1,b.z*.24+b.y*.17)+seed;
    vec2 at=mix(ring,comb,b.w);
    return vec2(texture(tN,at).a,texture(tN,at*2.3+.37).a);
  }
#endif
// 一格一根的針葉與細枝。線段收在格子內，不必查相鄰格，三層錯開後看不出格線。
float needle(vec2 p,float cell,float px){
  vec2 q=p/cell,i=floor(q),f=q-i-.5;
  vec4 h=h4i(ivec2(i));
  if(h.w>.72)return 0.;
  float a=h.x*6.283;
  vec2 d=vec2(cos(a),sin(a));
  f-=(h.yz-.5)*.34;
  float along=dot(f,d),across=dot(f,vec2(-d.y,d.x))+.5*(h.z-.5)*along*along;
  float w=.021+.018*h.y,aa=max(px/cell,.006);
  return (1.-smoothstep(w,w+aa,abs(across)))*(1.-smoothstep(.24,.34,abs(along)))*(.55+.45*h.z)*min(1.,w*2.6/aa);
}
vec3 wall(vec3 p,vec3 n,float f){
  vec3 w=n*n;
  return texture(tN,p.zy*f).rga*w.x+texture(tN,p.xz*f).rga*w.y+texture(tN,p.xy*f).rga*w.z;
}
#ifdef GROUND
float cushion(vec2 p,float moss){
  // 苔墊是一顆顆擠在一起的小丘，腐植土則是細碎的顆粒。
  // 先把座標揉歪，再疊一層轉了角度的大苔墊，小丘才會大小不一，不排成魚鱗。
  vec4 a=texture(tN,p*.83);
  p+=(a.ra-.5)*.19;
  vec4 b=texture(tN,p*2.9),c=texture(tN,mat2(.79,-.61,.61,.79)*p*1.37);
  float mounds=.30*a.b+.30*c.b+.16*b.b*(.4+1.2*a.r)+.24*b.a;
  return mix(.46*b.a+.36*a.a+.18*b.r,mounds,moss);
}
// 回傳顏色，順便把近處凹凸寫回法線。
vec3 forestFloor(inout vec3 n,float dist,float extraSoil){
  // 山側往 +Z 升高、谷側往 -Z 下降。高度順著同一方向加進來，陡坡上的紋理才不會被拉長。
  vec2 p=vW.xz+vec2(.23,.78)*vW.y;
  vec4 broad=texture(tN,p*.061),mid=texture(tN,p*.31+broad.rg*.09);
  float flatness=sat(n.y*n.y);
  float moss=smoothstep(.43,.59,.50*broad.g+.33*mid.r+.17*mid.a+.17*(flatness-.62)-extraSoil);
  float near=1.-smoothstep(7.,17.,dist);
  float h=cushion(p,moss);
  if(near>.01){
    float e=.007+.0012*dist;
    vec2 g=vec2(cushion(p+vec2(e,0.),moss),cushion(p+vec2(0.,e),moss))-h;
    n=normalize(n-vec3(g.x,0.,g.y)*near*mix(.018,.046,moss)/e);
  }
  float relief=mix(.5,h,.35+.65*near);
  // 潮濕的黑土、曬乾的褐土與兩種苔色，邊界都由凹凸本身咬合。
  vec3 humus=mix(vec3(.040,.025,.013),vec3(.128,.079,.040),smoothstep(.31,.68,.6*mid.g+.4*broad.b));
  vec3 velvet=mix(vec3(.026,.045,.011),vec3(.105,.137,.028),smoothstep(.33,.66,.55*broad.r+.45*mid.g));
  float seam=smoothstep(.34,.62,moss+.7*(relief-.5));
  vec3 col=mix(humus*(.38+1.24*relief),velvet*(.27+1.52*relief),seam);
  // 落在土上的杉針，越靠近越能分出一根根。遠處以平均覆蓋率取代細線。
  float bed=smoothstep(.39,.63,.62*mid.b+.38*broad.a+.16*(1.-seam));
  float px=.0011*dist,detail=1.-smoothstep(3.5,11.,dist);
  float straw=0.;
  if(detail>.01)straw=max(max(needle(p,.052,px),needle(p.yx*mat2(.8,.6,-.6,.8)+3.1,.069,px)),.86*needle(p+7.7,.107,px));
  straw=mix(.17,straw,detail)*bed;
  col=mix(col,mix(vec3(.170,.088,.036),vec3(.262,.169,.078),mid.a)*(.62+.6*relief),straw*.82);
  return col;
}
#endif
void main(){
  float dist=length(uCam-vW);
  vec3 n=normalize(vN);
  if(!gl_FrontFacing)n=-n;
  vec3 face=n,col=vColor,back=vec3(0.);
  float rough=.96;
  #if defined(DUFF)
    col=forestFloor(n,dist,0.);
  #elif defined(SOIL)
    vec2 p=vW.xz;
    vec4 broad=texture(tN,p*.087),mid=texture(tN,p*.61+broad.rg*.04),fine=texture(tN,p*2.3);
    float dampness=smoothstep(.43,.7,.6*texture(tN,p*.21).g+.4*broad.g);
    col*=.33+.45*broad.g+.44*mid.r+.34*fine.a;
    col=mix(col,col*vec3(.70,.63,.53),dampness);
    float near=1.-smoothstep(3.,11.,dist);
    // 壓進土裡的細礫。每格一顆，暗的一側讓它貼住地面。
    vec2 q=(mat2(.82,-.57,.57,.82)*p)*27.+mid.rg*3.;
    vec4 seed=h4i(ivec2(floor(q)));
    vec2 local=fract(q)-.3-.4*seed.xy;
    float r=.09+.23*seed.z*seed.z,d=length(local*vec2(1.,1.3));
    float stone=(1.-smoothstep(r*.72,r,d))*step(.62,seed.w)*near;
    float rim=(1.-smoothstep(r,r*1.7,length(local*vec2(1.,1.3)+normalize(uSunDir.xz)*.07)))*step(.62,seed.w)*near;
    col*=1.-.2*rim;
    // 石色從所在的土色偏移，乾處偏淺、濕處偏深，不會像撒上去的白屑。
    col=mix(col,mix(col*.66,col*1.32+vec3(.012,.010,.006),seed.x)*(.78+.44*fine.g),stone*.56);
    n=normalize(n+vec3(local.x,0.,local.y)*stone*1.3/r*.4+vec3(mid.r-.5,0.,fine.a-.5)*.3);
    // 路幅外緣先是鬆土和杉針，再咬進青苔。界線跟著土粒走，不是一條柔邊。
    float verge=abs(vLane.y)+.34*(broad.g-.5)+.29*(mid.a-.5)+.17*(fine.b-.5);
    float crumb=smoothstep(.72,.91,verge),turf=smoothstep(.95,1.07,verge);
    vec3 duffN=face;
    vec3 duff=forestFloor(duffN,dist,.26*(1.-turf));
    col=mix(col,mix(duff,col*.62,.34*(1.-turf)),crumb);
    n=normalize(mix(n,duffN,crumb));
    // 壓實的低處帶一點濕氣，逆光時泛出柔和的亮面，乾土和苔維持霧面。
    rough=mix(.96,.52,dampness*(1.-crumb)*(1.-.7*stone));
  #elif defined(BARKY)
    // 沿樹軸剝落的長條樹皮，溝槽深、條片外翹。苔從根部和背陽面往上爬。
    vec2 ring=vStem.xz;
    vec2 fiber=ring+vec2(.013,-.009)*vStem.y;
    #ifdef ROOT
      fiber=vW.xz*.9;
    #endif
    vec4 strip=texture(tN,fiber*.93),split=texture(tN,fiber*2.3+.05*strip.rg);
    vec3 patchy=wall(vW,face,.27),fleck=wall(vW,face,1.3);
    float groove=1.-smoothstep(.28,.49,.6*split.a+.4*strip.r);
    #ifdef ROOT
      // 樹根表面磨得較平，裂縫淺，不留成片黑斑。
      groove*=.45;
    #endif
    float cross_=smoothstep(.61,.70,texture(tN,vec2(vStem.y*.33+strip.g,dot(ring,vec2(.71,.71)))).a);
    vec3 dry=mix(vec3(.122,.063,.038),vec3(.258,.135,.078),smoothstep(.3,.66,strip.g));
    dry=mix(dry,vec3(.196,.142,.104),smoothstep(.48,.7,patchy.g)*.5);
    col=dry*(.36+.68*strip.r+.5*split.a)*(1.-.62*groove)*(1.-.24*cross_)*vColor;
    float foot=1.-smoothstep(.15,2.7,vStem.y);
    #ifdef ROOT
      foot=.84;
    #endif
    #ifdef BOUGH
      // 枝條離地四公尺以上，不套用樹腳的苔。
      foot=-.3;col*=vec3(.74,.80,.88);
    #endif
    float mask=.40*patchy.r+.17*patchy.b+.29*fleck.r+.17*split.r-.09*groove+.19*foot+.05*face.z+.09*max(0.,face.y)+.13*vMossy;
    #ifndef ROOT
      // 倒木的頂面積著苔，底側貼地、終年潮濕而發黑。立木的側面接近垂直，不受影響。
      mask+=.17*smoothstep(.25,.85,face.y);
      col*=mix(vec3(.34,.33,.34),vec3(1.),smoothstep(-.75,-.12,face.y));
    #endif
    #ifdef STUMP
      // 截面座標改記高度與離心距離：苔聚在根腳，往上漸疏。
      float tall=vSection.x-3.,hollow=1.-smoothstep(.3,.4,vSection.y);
      mask-=.02+.13*smoothstep(.15,.8,tall);
    #endif
    float moss=smoothstep(.57,.71,mask);
    // 苔是附在樹皮條片上的薄層，底下的縱裂仍透出來。
    vec3 green=mix(vec3(.055,.074,.019),vec3(.139,.158,.045),fleck.b)*(.38+.72*fleck.g+.5*split.a);
    col=mix(col,green,moss*(.58+.22*foot));
    // 灰綠地衣只留小斑，避開苔。
    float lichen=smoothstep(.655,.70,.5*fleck.r+.5*patchy.g)*(1.-moss);
    col=mix(col,vec3(.205,.212,.146)*(.6+.6*fleck.b),lichen*.38);
    #ifdef STUMP
      // 頂緣是風化發白的裂木，根腳貼土處和朽空的中心最暗，陰影裡也看得出一截樹頭。
      vec3 raw=vec3(.245,.178,.116)*(.55+.55*strip.r+.35*fleck.g)*(1.-.45*groove);
      col=mix(col,raw,smoothstep(.56,.80,tall+.22*(fleck.r-.5))*(1.-.6*moss)*.85);
      col*=mix(.42,1.12,smoothstep(-.08,.5,tall))*mix(1.,.3,hollow);
    #endif
    #ifndef ROOT
      float radius=length(vSection)+.09*(strip.r-.5);
      float rings=cos(radius*51.)*(1.-smoothstep(.027,.11,fwidth(radius)));
      col=mix(vec3(.21,.131,.066)*(.6+.62*split.a+.15*rings),col,smoothstep(.76,.86,radius));
    #endif
    n=normalize(n+vec3(split.b-.5,0.,split.g-.5)*.62*(1.-.6*moss)+(fleck-.5)*.45*moss);
  #elif defined(STONY)
    vec3 a=wall(vW,face,.33),b=wall(vW,face,1.7);
    float moss=smoothstep(.33,.52,.5*a.g+.27*b.r+.34*(face.y-.32));
    #ifdef CUSHION
      moss=1.;
    #endif
    // 林蔭裡的環境光偏藍，石色要帶一點土色，才不會看起來像半透明的玻璃。
    vec3 stone=mix(vec3(.047,.038,.027),vec3(.142,.118,.084),.55*a.r+.45*b.b)*(.55+.8*b.g);
    stone=mix(stone,vec3(.176,.180,.122),smoothstep(.61,.68,.5*b.r+.5*a.b)*.5);
    // 貼地的一圈沾著濕土，石塊才坐得住。
    stone*=.62+.38*smoothstep(-.75,.1,face.y);
    vec3 green=mix(vec3(.036,.058,.013),vec3(.120,.156,.034),smoothstep(.32,.68,.6*a.r+.4*b.g))*(.42+1.05*b.b);
    col=mix(stone,green,moss);
    n=normalize(n+(b-.5)*mix(.62,.86,moss)+(a-.5)*.34);
    rough=mix(.82,.98,moss);
  #elif defined(CROWN)
    // 枝束兩側裁成朝前斜出的針齒。遠到分不清時改用平均寬度，避免閃爍。
    float along=vCord.x*13.-abs(vCord.y)*2.6,far_=smoothstep(.25,.8,fwidth(along));
    float tooth=mix(1.-abs(2.*fract(along)-1.),.62,far_);
    if(abs(vCord.y)>(1.-abs(2.*vCord.x-1.))*(.2+.8*tooth)+.012&&vBough.w>.5)discard;
    vec2 tuft=tufts(vBough,floor(vColor.rg*97.)*.31);
    float mask=.5+.72*(canopy(vW)-.5)+.62*(tuft.x-.5)+.46*(tuft.y-.5);
    // 冠心照不到光，越往外梢越亮、越稀疏。外緣磨成一束束，才看不出底下的錐面。
    float tip=mix(smoothstep(.9,2.7,length(vBough.xz)),.72,vBough.w);
    mask=mix(mask,.5+.3*(canopy(vW)-.5)+1.05*(tuft.x-.5)+.6*(tuft.y-.5),vBough.w);
    float rim=smoothstep(.70,1.,vCord.x);
    // 底面比頂面疏，抬頭能看進樹冠裡，錐底的稜線也不會連成一條直線。
    float below=smoothstep(.55,.95,abs(normalize(cross(dFdx(vW),dFdy(vW))).y))*step(vBough.y,length(vBough.xz)*.35);
    if(mask<mix(.462+.075*tip+.17*rim*rim+.055*below,.478,vBough.w))discard;
    col*=(.46+1.42*mask)*mix(mix(.84,1.2,tip),.92,vBough.w);
    col=mix(col,col*vec3(1.16,1.02,.72),smoothstep(.5,.72,tuft.y)*tip);
    n=normalize(n+vec3(tuft.x-.5,.5*(mask-.5),tuft.y-.5)*1.7);
    rough=.95;back=col*.58;
  #elif defined(GROVE)
    if(vBough.w>.5){
      vec2 tuft=tufts(vec4(vBough.xyz,0.),vec2(.17,.41));
      float mask=.5+.72*(canopy(vW)-.5)+.62*(tuft.x-.5)+.46*(tuft.y-.5);
      if(mask<.487)discard;
      col*=.31+1.38*mask+.6*(tuft.y-.5);
      n=normalize(n+vec3(tuft.x-.5,.5*(mask-.5),tuft.y-.5)*1.5);
    }else col*=.7+.6*texture(tN,vBough.xz*1.7).a;
    rough=.95;
  #elif defined(FERN)
    col*=pinnules(vLeaflet,fwidth(vLeaflet));
    vec4 fleck=texture(tN,vW.xz*1.7+vW.y*.6);
    col*=.70+.45*fleck.a+.16*fleck.r;
    back=col*.58;
  #elif defined(PLANT)
    vec4 vein=texture(tN,vW.xz*1.4+vW.y*.6);
    col*=.72+.56*vein.a;
    // 小植物共用一個著色器，由座標的偏移分辨：20 是蕨葉，10 是闊葉，0 是沒有葉脈的部分。
    vec2 pxLeaf=fwidth(vLeaflet);
    if(vLeaflet.x>16.)col*=pinnules(vLeaflet-vec2(20.,0.),pxLeaf);
    else if(vLeaflet.x>5.){
      // 闊葉的中肋和斜出的側脈，脈間微微鼓起。
      float v=abs(vLeaflet.y),run=(vLeaflet.x-10.-.62*v)*4.6,px=4.6*pxLeaf.x+2.9*pxLeaf.y;
      float bulge=abs(2.*fract(run)-1.),keep=1.-smoothstep(.22,.6,px);
      float line=max(smoothstep(.86-px,.96,bulge)*keep,1.-smoothstep(.018,.04+pxLeaf.y,v));
      col*=mix(1.,1.12-.3*bulge,keep);
      col=mix(col,col*vec3(1.75,1.55,1.5),.7*line);
      n=normalize(n+vec3(.0,.0,.34)*(fract(run)-.5)*keep);
      rough=.55;
    }
    if(col.g>col.r*1.02)back=col*.62;
  #elif defined(DEBRIS)
    vec3 g=wall(vW,face,2.1);
    col*=.52+.95*g.b;
    n=normalize(n+(g-.5)*.4);
  #endif
  vec3 receiver=face;
  float shade;
  #ifdef GROUND
    if(receiver.y<0.)receiver=-receiver;
    vec3 at=vW+receiver*.021;
    shade=csm(at,receiver,dist);
    if(dist<12.){
      vec3 axis=normalize(cross(receiver,vec3(.7,0.,.3))),side=cross(receiver,axis);
      float blur=mix(.023,.052,smoothstep(2.,12.,dist));
      float soft_=csm(at+axis*blur,receiver,dist)
        +csm(at+(.866*side-.5*axis)*blur,receiver,dist)
        +csm(at-(.866*side+.5*axis)*blur,receiver,dist);
      shade=mix(shade,soft_/3.,.69*(1.-smoothstep(6.,12.,dist)));
    }
    float edge=dist<uShR.x?uShR.x:dist<uShR.y?uShR.y:uShR.z;
    if(dist>.71*edge&&dist<edge)
      shade=mix(shade,csm(at,receiver,edge+.01),smoothstep(.71*edge,edge,dist));
  #else
    shade=csm(vW+n*.035,n,dist);
  #endif
  oC=vec4(aerial(light(Surf(col,n,rough,0.,.9,back,vec3(0.),farShade(vW)*shade),vW),vW),1.);
}`;

const make=(defines,uniforms={})=>worldMat({vs:vertex,fs:fragment,defines,uniforms,side:DoubleSide});
export const forestMaterials=()=>({
  DUFF:make({DUFF:1,GROUND:1}),
  SOIL:make({SOIL:1,GROUND:1,LANE:1}),
  CEDAR:make({CEDAR:1,BARKY:1}),
  ROOT:make({ROOT:1,BARKY:1}),
  MOSS:make({MOSS:1,STONY:1}),
  BOUGH:make({BOUGH:1,BARKY:1}),
  CROWN:make({CROWN:1}),
  FERN:make({FERN:1,LEAF:1},{uBreeze:{value:1}}),
  GROVE:make({GROVE:1})
});
export const stumpBark=()=>make({STUMP:1,BARKY:1});
export const cushionMoss=()=>make({CUSHION:1,STONY:1});
export const debris=()=>make({DEBRIS:1});
// 風擺沿用林下葉片的同一個 uniform，減少動態效果時會一起停下。
export const plant=breeze=>make({PLANT:1},{uBreeze:breeze});
export const plantShadow=breeze=>worldMat({vs:vertex,fs:'in vec3 vColor,vW,vN;void main(){oC=vec4(0.);}',
  defines:{PLANT:1},uniforms:{uBreeze:breeze},side:DoubleSide});
