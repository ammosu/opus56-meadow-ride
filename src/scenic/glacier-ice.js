import {DoubleSide} from 'three';
import {worldMat} from '../render/glsl.js';

const sheetVertex=`
in vec3 tint,flow;
out vec3 vColor,vW,vN,vFlow;
void main(){
  vColor=tint;vFlow=flow;vN=normal;vW=position;
  gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
}`;
// vFlow 依序為沿冰壁的位置、由唇緣往上游的深度（立面為負），以及裂隙深淺。
const sheet=`
in vec3 vColor,vW,vN,vFlow;
void main(){
  float dist=length(uCam-vW);
  vec3 n=normalize(vN);
  if(!gl_FrontFacing)n=-n;
  vec2 uv=vFlow.xy;
  vec3 shear=texture(tN,uv*vec2(.018,.009)).rgb-.5;
  vec2 flow=uv+shear.rg*1.26;
  vec3 chips=texture(tN,flow*vec2(.17,.125)).rgb;
  vec3 crumbs=texture(tN,flow*vec2(.61,.43)+chips.rg*.06).rgb;
  vec3 sheets=texture(tN,vec2(flow.x*.009,flow.y*.068+flow.x*.009)+chips.xy*.009).rgb;
  vec3 joint=texture(tN,flow*vec2(.073,.018)+chips.xy*.007).rgb;
  float cap=smoothstep(-6.,7.,uv.y+5.*shear.b);
  float nearK=1.-smoothstep(90.,420.,dist);
  // 崩落面分成新舊。新斷口致密偏藍，久曬的表層風化成粗白的冰殼。
  float scar=texture(tN,vec2(uv.x*.0088,.37+uv.y*.0034)).b*.6+.4*texture(tN,vec2(uv.x*.031,uv.y*.013)).r;
  float fresh=smoothstep(.49,.61,scar+.1*shear.g)*(1.-cap);
  // 立面的風化沿著融水往下拖成長條，冰頂才是散開的粗粒。
  vec3 drape=texture(tN,flow*vec2(.13,.021)+chips.rg*.02).rgb;
  float weather=mix(drape.g*.62+drape.r*.3+.08*chips.g,chips.g*.45+sheets.g*.4+.15*crumbs.b,cap);
  float crust=smoothstep(.36,.66,weather)*(1.-.75*fresh);
  vec3 dense=vec3(.078,.27,.46),rind=vec3(.69,.765,.82);
  vec3 col=mix(vColor*mix(vec3(.82,.9,.95),vec3(.4,.68,.88),fresh*.8),rind,crust*mix(.46,.6,cap));
  // 兩組豎向裂縫。粗縫沿冰柱，細縫把大面切成冰塔。
  float column=abs(texture(tN,vec2(flow.x*.033,flow.y*.0042)+shear.rg*.016).r-.5);
  float split=(1.-smoothstep(.006,.052,column))*smoothstep(.36,.6,joint.r+.2*chips.b)*(1.-.72*cap);
  float hair=(1.-smoothstep(.004,.04,abs(texture(tN,flow*vec2(.105,.0125)+.31).g-.5)))*nearK*(1.-.6*cap);
  float core=smoothstep(.2,.8,vFlow.z+.38*shear.r+.26*(chips.g-.5));
  col=mix(col,dense*.45,max(split*.85,hair*.5));
  col*=.52+.16*chips.r+.3*sheets.g+.36*drape.b+.12*(crumbs.r-.5)*nearK;
  // 冰頂受拉張開的橫向冰隙，略呈弧形，成組出現，兩壁透出深藍，邊緣各有一道亮雪。
  float arc=(uv.y+.0016*sq(mod(uv.x+40.,210.)-105.)+7.*shear.r+2.4*(chips.r-.5))*.112;
  float rift=abs(fract(arc)-.5),group=smoothstep(.44,.6,texture(tN,uv*vec2(.0071,.0119)+floor(arc)*.137).g);
  float open=.035+.075*drape.b,wide=fwidth(arc);
  float gash=(1.-smoothstep(open*.45,open+wide,rift))*group*smoothstep(1.,9.,uv.y)*(1.-smoothstep(.16,.42,wide));
  float lipSnow=(1.-smoothstep(open,open+.07+wide,rift))*group*cap*(1.-gash)*(1.-smoothstep(.1,.3,wide));
  col=mix(col,rind*1.05,lipSnow*.45);
  col=mix(col,vec3(.02,.13,.26),gash*.86);
  // 裂隙深處只剩透過冰體的藍光。
  col=mix(col,vec3(.008,.068,.155),core*.86);
  // 夾在冰層中的火山灰。立面上略斜地貫穿，冰頂隨流向彎成弧線。
  float ash=abs(fract((uv.y+.09*uv.x+7.*shear.r)*.088)-.5);
  float extent=texture(tN,vec2(uv.x*.0061,uv.y*.004+.7)).r;
  float dust=(1.-smoothstep(.01,.06+.04*drape.r,ash))*smoothstep(.45,.62,extent)*(1.-cap)*.62;
  float wave=sin((uv.y-.0022*sq(mod(uv.x+90.,300.)-150.)+14.*shear.g)*.082);
  float ogive=cap*smoothstep(.35,.95,wave)*smoothstep(8.,40.,uv.y);
  col=mix(col,vec3(.17,.175,.18),dust*.5+ogive*.27*(.55+chips.b));
  // 中磧，兩股冰流匯合處拖出的石屑帶，越往上游越寬。
  float seam=abs(uv.x-287.-.12*uv.y-9.*sin(uv.y*.021));
  float seam2=abs(uv.x-934.+.16*uv.y+8.*sin(uv.y*.017));
  float debris=1.-smoothstep(.55,1.15,min(seam/(4.+.034*max(uv.y,0.)),seam2/(3.+.03*max(uv.y,0.)))+1.1*(chips.r-.5));
  debris*=smoothstep(-13.,3.,uv.y+9.*(crumbs.g-.5));
  col=mix(col,vec3(.092,.084,.08)*(.45+1.1*crumbs.r),debris*.86);
  // 冰頂的融水沿低處匯成藍色小河，從唇緣落下，貼著冰面散成幾股白線。
  float lot=floor(uv.x/118.),pick=fract(sin(lot*47.3+2.1)*4375.5),flood=fract(sin(lot*91.7+.6)*2375.3);
  float aside=uv.x-(lot+.2+.6*pick)*118.;
  float ditch=abs(aside-5.5*sin(uv.y*.06+lot)-2.1*sin(uv.y*.19+lot*2.)),spill=abs(aside-.55*sin(uv.y*.37+lot*3.)-.5*(chips.r-.5));
  float brook=(1.-smoothstep(.45,1.15+.0011*dist,ditch))*step(.3,flood)*smoothstep(-1.,3.,uv.y)*(1.-smoothstep(34.,58.,uv.y));
  col=mix(col,vec3(.055,.3,.46)*(.8+.5*crumbs.g),brook*.8);
  float breadth=mix(2.3,.85,smoothstep(-32.,0.,uv.y))*(.7+.6*flood);
  // 水流磨掉表面的白色冰殼，兩側露出濕亮的深藍冰。
  float soaked=(1.-smoothstep(breadth,breadth*3.2+1.5,spill+2.*(chips.g-.5)))*step(.3,flood)*(1.-smoothstep(-1.,3.,uv.y));
  col=mix(col,vec3(.03,.17,.3)*(.7+.5*drape.b),soaked*.72);
  float veil=(1.-smoothstep(breadth*.4,breadth+.0012*dist,spill))*step(.3,flood)*(1.-smoothstep(-1.,2.5,uv.y));
  float strand=texture(tN,vec2(uv.x*.47,uv.y*.031+uTime*.19)).r*.6+.4*texture(tN,vec2(uv.x*1.3,uv.y*.083+uTime*.37)).g;
  float water=veil*(.45+.55*smoothstep(.38,.58,strand));
  water=max(water,(1.-smoothstep(.6,2.6,vW.y+1.5*(strand-.5)))*(1.-smoothstep(breadth,breadth*2.+1.,spill))*step(.3,flood)*.9);
  col=mix(col,vec3(.82,.88,.92),water*.92);
  // 水線的融蝕槽較暗，槽口上方掛著細密的藍冰。
  float notch=1.-smoothstep(.15,1.6,vW.y+.9*chips.r);
  col*=mix(vec3(1.),vec3(.3,.5,.62),notch*.72);
  vec3 pane=normalize(cross(dFdx(vW),dFdy(vW)));
  if(dot(pane,n)<0.)pane=-pane;
  n=normalize(mix(n,pane,.34)+(chips-.5)*.3+(joint-.5)*.34+(drape-.5)*.5+(crumbs-.5)*.32*nearK*(.4+crust));
  float rough=mix(.42,.8,crust);
  float sh=farShade(vW)*csm(vW+n*.035,n,dist);
  // 光線穿進致密的冰再散出，背陽的斷面仍帶藍，不會變成灰色。
  float thin=(1.-core)*(1.-debris)*(1.-.6*crust);
  vec3 emit=dense*uSunCol*(.004+.018*fresh+.014*smoothstep(-8.,0.,uv.y)*(1.-cap))*thin*mix(.35,1.,farShade(vW));
  Surf surface=Surf(col,n,rough,0.,.82*(1.-.6*core)*mix(.72,1.,cap),col*vec3(.03,.08,.13)*thin,emit,sh);
  oC=vec4(aerial(light(surface,vW),vW),1.);
}`;

const floeVertex=`
in vec3 tint;
uniform float uBreeze;
out vec3 vColor,vW,vN,vP;
out float vSeed,vTop;
void main(){
  mat3 m=mat3(instanceMatrix);
  vec4 w=instanceMatrix*vec4(position,1.);
  // 上下起伏以公尺計，不放大長寬或偏離水面輪廓。
  vec2 origin=instanceMatrix[3].xz;
  float swell=sin(dot(origin,vec2(.09,.072))+uTime*.87);
  w.y+=uBreeze*min(.082,length(m[1])*.087)*swell;
  vSeed=fract(sin(dot(origin,vec2(12.9898,78.233)))*43758.5453);
  vP=position*vec3(length(m[0]),length(m[1]),length(m[2]))+vSeed*vec3(19.,7.,13.);
  vTop=position.y;
  vN=normalize(m*(normal/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]))));
  vColor=instanceColor;
  vW=w.xyz;
  gl_Position=projectionMatrix*viewMatrix*w;
}`;
const floe=`
in vec3 vColor,vW,vN,vP;
in float vSeed,vTop;
void main(){
  float dist=length(uCam-vW);
  vec3 n=normalize(vN);
  if(!gl_FrontFacing)n=-n;
  vec3 slope=n;
  vec2 face=vec2(vP.x+.59*vP.z,vP.y);
  vec3 broad=texture(tN,vP.xz*.057+vP.y*.03).rgb;
  vec3 strata=texture(tN,vec2(face.x*.018,face.y*.21)+broad.rg*.06).rgb;
  // 冰屑與凹坑依冰面朝向取樣，陡面上才不會被拉成平行斜紋。
  vec2 flank=abs(n.x)>abs(n.z)?vP.zy:vP.xy;
  float lid=smoothstep(.4,.74,abs(n.y));
  vec3 pits=mix(texture(tN,flank*.53+.37).rgb,texture(tN,vP.xz*.49).rgb,lid);
  // 日曬蝕出的碟形淺凹，讓大面不再是一整片同樣的亮度。
  vec3 cups=mix(texture(tN,flank*.19+.71).rgb,texture(tN,vP.xz*.17).rgb,lid);
  float up=smoothstep(.3,.82,n.y+.3*(broad.g-.5));
  // 翻身不久的冰塊透明而深藍，久浮的冰面積著粗白冰屑，少數夾帶石屑。
  float glass=smoothstep(.68,.9,vSeed);
  float grit=smoothstep(.2,.08,vSeed);
  vec3 dense=mix(vec3(.16,.47,.63),vec3(.045,.235,.41),glass);
  vec3 rind=vColor*(.38+.4*pits.g+.22*broad.r);
  // 平坦冰面積著淺藍的融水窪，邊緣是一圈粗冰。
  float basin=texture(tN,vP.xz*.105+vSeed).r+.12*(pits.b-.5);
  float puddle=smoothstep(.545,.6,basin)*smoothstep(.72,.93,n.y)*(1.-smoothstep(90.,220.,dist));
  rind=mix(rind,vec3(.15,.46,.58)*(.75+.4*pits.r),puddle*.7);
  float crust=clamp(up*.85+.36*(pits.r-.45)+.4*(broad.b-.5),0.,1.)*(1.-.72*glass);
  float height=smoothstep(.0,.75,vTop);
  // 水線附近是壓實的深藍冰，越往上風化越久，霜殼沿棱線往下蔓延。
  float rime=height*smoothstep(.36,.66,.55*broad.g+.3*cups.r+.32*height)*(1.-.6*glass);
  vec3 col=mix(dense*(.5+.55*strata.r)*mix(.78,1.08,height)+.06*height,rind,clamp(crust+.1*height+.5*rime,0.,1.));
  float band=1.-smoothstep(.02,.1,abs(fract(face.y*.7+strata.r*1.6+vSeed*5.)-.5));
  col=mix(col,vec3(.6,.77,.85),band*.32*(1.-crust));
  // 內部受力留下的裂面，斜穿整塊冰。近處才看得見髮絲般的分岔。
  float cleft=abs(texture(tN,vec2(face.x*.083+vSeed,face.y*.061)).g-.5);
  float vein=1.-smoothstep(.006,.045,cleft+.03*(pits.r-.5));
  col=mix(col,vec3(.055,.27,.41),vein*.6*(1.-.45*crust)*(1.-smoothstep(70.,190.,dist)));
  float dirt=grit*smoothstep(.45,.7,pits.b*.55+strata.b*.5);
  col=mix(col,vec3(.12,.112,.105)*(.5+pits.r),dirt*.72);
  // 水面以上十幾公分的浪蝕帶濕亮偏藍，下緣映著湖色。
  float wash=1.-smoothstep(.04,.34,vW.y+.16*(pits.g-.5));
  col=mix(col,vec3(.05,.27,.34),wash*.62);
  col*=.86+.3*smoothstep(.3,.65,cups.g);
  n=normalize(n+(pits-.5)*mix(.24,.62,crust)+(strata-.5)*.28+(cups-.5)*vec3(.7,.2,.7));
  float rough=mix(.24,.78,crust)-.12*wash;
  float sun=farShade(vW);
  vec3 emit=vec3(.05,.27,.36)*uSunCol*sun*(1.-dirt)*(.022*(1.-crust)+.03*wash+.03*glass*(1.-up));
  float sh=sun*csm(vW+slope*.035,slope,dist);
  Surf surface=Surf(col,n,max(.16,rough),0.,.92,col*vec3(.07,.18,.23)*(1.-crust),emit,sh);
  oC=vec4(aerial(light(surface,vW),vW),1.);
}`;

export const sheetMaterial=()=>worldMat({vs:sheetVertex,fs:sheet,defines:{ICE_SHEET:1},side:DoubleSide});
// STRANDED 是擱淺在岸上的碎冰，uBreeze 固定為零，不跟著湖水起伏。
export const floeMaterial=(kind='ICE')=>worldMat({vs:floeVertex,fs:floe,defines:{[kind]:1},
  uniforms:{uBreeze:{value:kind==='ICE'?1:0}},side:DoubleSide});
