import {DoubleSide} from 'three';
import {worldMat} from '../render/glsl.js';

const vertex=`
in vec3 tint;
out vec3 vColor,vW,vN;
void main(){
  vColor=tint;vW=position;vN=normal;
  gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
}`;
// 遠山由下往上分成崖錐、低矮苔原、裸岩與殘雪。岩層共用同一傾角，雪只積在背風的溝槽。
const peaks=`
in vec3 vColor,vW,vN;
vec3 tri(vec3 p,vec3 w){
  return texture(tN,p.zy).rgb*w.x+texture(tN,p.xz).rgb*w.y+texture(tN,p.xy).rgb*w.z;
}
void main(){
  float dist=length(uCam-vW);
  vec3 n=normalize(vN);
  if(!gl_FrontFacing)n=-n;
  vec3 w=n*n;w/=w.x+w.y+w.z;
  vec3 broad=tri(vW*.0031,w),mid=tri(vW*.0135+broad*.05,w),fine=tri(vW*.057,w);
  // 沿坡向下拉長的沖溝。橫向座標隨山壁方位切換，避免側面被壓成橫紋。
  float along=mix(vW.x,vW.z,step(abs(n.z),abs(n.x)));
  vec2 chute=vec2(along*.0105+broad.r*.13,vW.y*.0017+mid.g*.02);
  float gully=.72*texture(tN,chute*.42).r+.28*texture(tN,chute*1.3).g,rib=texture(tN,chute*vec2(2.1,1.6)+.4).g;
  float slope=1.-abs(n.y);
  float beds=abs(fract((vW.y+.11*vW.x-.08*vW.z)*.043+1.9*broad.g+.35*mid.r)-.5);
  float cliff=smoothstep(.15,.33,slope+.3*(mid.b-.5)+.14*(.5-beds));
  vec3 dark=vec3(.062,.06,.069),pale=vec3(.205,.183,.166),rust=vec3(.2,.139,.102);
  vec3 rock=mix(dark,pale,smoothstep(.25,.75,mid.g+.5*(fine.r-.5)));
  rock=mix(rock,rust,smoothstep(.52,.7,broad.b)*.34);
  rock*=.58+.72*smoothstep(.03,.2,beds)*(.6+.6*rib);
  // 每層岩帶深淺不同，層頂向陽、層底壓著一道陰影。沖溝把岩帶切成一段段岩柱。
  float course=(vW.y+.11*vW.x-.08*vW.z)*.031+.7*broad.g+.34*mid.r,bench=fract(course);
  float shadeOf=fract(sin(floor(course)*37.7+3.1)*4375.5),far=smoothstep(900.,2400.,dist);
  rock*=mix(.78,1.18,shadeOf)*vec3(.95,.99,1.05)*mix(1.,.62+.62*smoothstep(0.,.3,bench)*(1.-.35*smoothstep(.82,1.,bench)),1.-.5*far);
  float cut=1.-smoothstep(.0,.075,abs(gully+.1*(mid.g-.5)-.47));
  rock*=1.-.42*cut*(1.-.4*far);
  // 溝口往下展開的崖錐，越低越寬，顏色比岩壁淺。
  float mouth=texture(tN,vec2(along*.0044+.05*broad.r,.37)).r+.0011*(90.-vW.y)+.12*(mid.b-.5);
  float cone=smoothstep(.5,.6,mouth)*(1.-smoothstep(70.,150.,vW.y+40.*(broad.b-.5)));
  cliff*=1.-.8*cone;
  vec3 talus=mix(vec3(.118,.11,.104),vec3(.215,.195,.17),fine.g)*(.62+.7*gully)*(1.+.22*cone);
  vec3 col=mix(talus,rock,cliff)*mix(vec3(1.),vColor*6.5,.42);
  // 苔原止於兩百公尺以下的緩坡，前緣沿沖溝往上爬。
  float line=vW.y+58.*(broad.r-.5)+34.*(gully-.5);
  float felt=(1.-smoothstep(56.,128.,line))*(1.-cliff*.86)*smoothstep(.36,.6,mid.r*.6+fine.b*.45);
  vec3 moss=mix(vec3(.062,.07,.03),vec3(.139,.115,.05),smoothstep(.35,.7,fine.r+.3*(mid.b-.5)));
  col=mix(col,moss*(.6+.8*fine.g),felt*.68);
  col*=.72+.56*smoothstep(.3,.66,gully)*(.55+.45*rib)+.2*(fine.b-.5);
  // 雪線以上連成雪原，以下只在朝陰的沖溝裡留窄長的雪舌。
  float level=vW.y+84.*(broad.r-.5)+52.*(mid.g-.5)-96.*slope;
  float field=smoothstep(206.,262.,level+46.*(rib-.5)+38.*(fine.r-.5));
  // 雪舌往下收窄，長短隨溝而異；末端被岩屑截斷，只剩零星殘雪。
  float reach=smoothstep(96.,236.,vW.y+130.*(broad.g-.5)+70.*(mid.b-.5));
  // 粗溝決定大致位置，細溝把它分成幾道窄條，外露的岩層再橫著切斷。
  float narrow=texture(tN,chute*vec2(3.7,1.1)+.17).b;
  float edge=.42*gully+.34*rib+.24*narrow+.22*(fine.r-.5)+.16*(mid.r-.5);
  float tongue=(1.-smoothstep(0.,.055,edge-mix(.27,.47,reach)))*smoothstep(.02,.2,reach)*(1.-smoothstep(.62,.8,slope));
  tongue*=1.-.75*(1.-smoothstep(.04,.15,beds))*smoothstep(.45,.6,mid.b+.2*(fine.g-.5));
  // 雪原裡較陡的岩肋被風吹露，邊緣不再是一整片白。
  float bare=smoothstep(.47,.6,rib*.55+mid.g*.3+fine.b*.3)*smoothstep(.12,.32,slope)*(1.-smoothstep(275.,350.,level));
  float snow=clamp(field*(1.-.8*bare)+tongue*.85*(1.-.6*bare),0.,1.);
  vec3 firn=mix(vec3(.69,.755,.83),vec3(.83,.86,.89),smoothstep(.3,.7,fine.g))*(.7+.36*smoothstep(.36,.62,mid.b*.55+rib*.45));
  // 山鞍上的懸冰川露出藍灰冰面，裂隙橫過流向。
  float hanging=smoothstep(.57,.66,broad.g+.2*(mid.r-.5))*smoothstep(168.,214.,level)*(1.-smoothstep(262.,300.,level));
  float crevasse=smoothstep(.42,.5,abs(fract(vW.y*.071+mid.r*1.4)-.5));
  firn=mix(firn,mix(vec3(.39,.565,.68),vec3(.11,.26,.38),crevasse),hanging*.72);
  col=mix(col,firn,snow);
  // 雪原融水從崖口落下，近看是兩三道斷續的白線。
  float cell=floor(along/173.),spot=fract(sin(cell*91.7+step(abs(n.z),abs(n.x))*17.3)*4375.5);
  float drop=abs(along-(cell+.24+.52*spot)*173.-9.*(mid.r-.5)-3.4*sin(vW.y*.083+spot*6.));
  float width=.7+.0011*dist+.7*fine.r;
  float fall=(1.-smoothstep(width*.45,width,drop))*step(.38,spot)*smoothstep(10.,24.,vW.y)*(1.-smoothstep(130.,176.,vW.y+30.*broad.r));
  float strands=texture(tN,vec2(along*.31,vW.y*.021+uTime*.11)).r;
  col=mix(col,vec3(.56,.62,.66),fall*(.34+.62*smoothstep(.34,.6,strands))*smoothstep(.12,.3,slope));
  col*=mix(.42,1.,smoothstep(0.,8.,vW.y+3.*fine.r));
  n=normalize(n+((broad-.5)*.42+(mid-.5)*.92+(fine-.5)*.7*(1.-smoothstep(500.,1500.,dist)))*(1.-.78*snow));
  float sh=farShade(vW)*csm(vW+n*.035,n,dist);
  Surf surface=Surf(col,n,.93-.2*hanging,0.,.9,vec3(0.),vec3(0.),sh);
  oC=vec4(aerial(light(surface,vW),vW),1.);
}`;
export const peakMaterial=()=>worldMat({vs:vertex,fs:peaks,defines:{VALLEY:1},side:DoubleSide});
