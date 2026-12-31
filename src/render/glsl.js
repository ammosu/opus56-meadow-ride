// 共用 GLSL：地形取樣、天空、空氣、陰影、材質光照。所有材質都吃同一組 uniform（U）。
import * as THREE from 'three';
import { SIZE, N, CELL, FAR_SIZE, FAR_N, FAR_CELL } from '../world/layout.js';
import { DET_SIZE, DET_N } from '../world/terrain-data.js';
import { DIP, BAND, AMP, WID } from '../world/crags.js';
export const MAX_ISL = 9;
const v3 = (x = 0, y = 0, z = 0) => ({ value: new THREE.Vector3(x, y, z) }), f = v => ({ value: v });
export const U = {
  uTime: f(0), uCam: v3(), uSunDir: v3(0, 1, 0), uSunCol: v3(), uTrueSun: v3(0, 1, 0), uMoonDir: v3(0, -1, 0), uNight: f(0), uAmbK: f(1), uAmbT: v3(1, 1, 1), uTwK: f(0), uFarK: f(0), uExposure: f(1),
  uSouth: { value: new THREE.Vector4() },
  tH: f(null), tF: f(null), tC: f(null), tW: f(null), tN: f(null), tN2: f(null), tSlope: f(null), tSky: f(null), tTrans: f(null), tAmb: f(null), tIH: f(null), tIC: f(null), tTr: f(null), uTr: { value: new THREE.Vector4(0, 0, 0, 0) }, uDt: { value: new THREE.Vector4(0, 0, -1, -1) }, uIh: { value: new THREE.Vector4(0, 0, 512, 0) }, // 島面補丁：中心 xz、半寬、開關
  uHaze: f(3e-5), uMist: f(0), uMistH: f(40), uFogTint: v3(1, 1, 1),
  tShadow: f(null), uShM: { value: [0, 1, 2, 3].map(() => new THREE.Matrix4()) }, uShR: { value: new THREE.Vector4(8, 32, 120, 420) }, uShOn: f(1),
  uIslP: { value: Array.from({ length: MAX_ISL }, () => new THREE.Vector4()) }, uIslR: { value: Array.from({ length: MAX_ISL }, () => new THREE.Vector4(1, 1, 1, 0)) },
  tIslS: f(null), uClearR2: f(0), uIslX: v3(1, 0, 0), uIslY: v3(0, 1, 0), uIslS: { value: Array.from({ length: MAX_ISL }, () => new THREE.Vector4(0, 0, 0, 1)) },
  uLeafLight: { value: new THREE.Vector2() }, // 斜光強度、早晚透色
  uCloudShadow: v3(1, 0, 0), // 斜射投影倍率與大小兩層雲的半影取樣層級
  uCloud: { value: new THREE.Vector4(.42, 0, 0, 1900) }, // 覆蓋率、位移 x z、雲底高
  uRideWind: { value:new THREE.Vector4() }, uFootstep: { value:new THREE.Vector4() },
  uWind: { value: new THREE.Vector4(.8, .6, 1, 0) },      // 方向 xz、強度、相位
  tWn: f(null), uWn: { value: new THREE.Vector4(0, 0, 0, 0) }, uTk: f(1), uLu: f(0), uDew: f(0), uRn: f(0), uBell: { value: new THREE.Vector4(0, 0, 0, 0) }, uBw: f(1), uDm: f(0),
  tTramp: f(null), uTramp: { value: new THREE.Vector4(0, 0, 1 / 96, 0) },
  uGrazed: {value:Array.from({length:3},()=>new THREE.Vector3(0,0,0))},
  uCoreGlow: v3(), uWet: f(0), uPulse: { value: new THREE.Vector4(0, 0, 0, 0) },
};
// 以相機為中心，到最近一座島的投影方柱之前不可能有島影。
// 每軸的距離都是保守下界。多留 1 m，不受光向量和著色器浮點誤差影響。
const shadeOffset = new THREE.Vector3();
export function updateShadeRange() {
  const p = U.uCam.value, d = shadeOffset;
  let reach = 8192;
  for (let i = 0; i < MAX_ISL; i++) {
    d.copy(p).sub(U.uIslP.value[i]); d.y -= U.uIslR.value[i].w;
    const width = 1 / U.uIslS.value[i].w;
    const dx = Math.abs(d.dot(U.uIslX.value)) - width;
    const dy = Math.abs(d.dot(U.uIslY.value)) - width;
    reach = Math.min(reach, Math.max(dx, dy, d.dot(U.uSunDir.value)));
    if (reach <= 1) { reach = 1; break; }
  }
  U.uClearR2.value = (reach - 1) ** 2;
}
export const COMMON = /* glsl */`
precision highp float; precision highp sampler2D; precision highp sampler2DShadow;
#define PI 3.14159265
uniform vec3 uAmbT,uCloudShadow;uniform float uTwK;uniform float uTime,uNight,uAmbK,uFarK,uHaze,uMist,uMistH,uShOn,uWet; uniform vec3 uCam,uSunDir,uSunCol,uTrueSun,uMoonDir,uFogTint,uCoreGlow;
uniform sampler2D tH,tF,tC,tW,tN,tN2,tSlope,tSky,tAmb,tTramp,tIslS,tIH,tIC,tTr,tWn;uniform vec4 uIh,uTr,uDt,uWn,uBell,uSouth;uniform float uTk,uLu,uDew,uRn,uBw,uDm; uniform sampler2DShadow tShadow;
uniform mat4 uShM[4]; uniform vec4 uShR,uCloud,uWind,uRideWind,uFootstep,uTramp,uPulse; uniform vec4 uIslP[${MAX_ISL}],uIslR[${MAX_ISL}],uIslS[${MAX_ISL}]; uniform vec3 uIslX,uIslY; uniform float uClearR2;uniform vec2 uLeafLight;
float sat(float x){return clamp(x,0.,1.);} vec3 sat3(vec3 x){return clamp(x,0.,1.);}
float sq(float x){return x*x;}
uint pcg(uint v){uint s=v*747796405u+2891336453u;uint w=((s>>((s>>28u)+4u))^s)*277803737u;return (w>>22u)^w;}
float h1(uint s){return float(pcg(s))*(1./4294967296.);}
vec4 h4(uvec2 p){uint a=pcg(p.x+pcg(p.y));uint b=pcg(a),c=pcg(b),d=pcg(c);return vec4(a,b,c,d)*(1./4294967296.);}
vec4 h4i(ivec2 p){return h4(uvec2(p+ivec2(1<<20)));}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
vec4 bspl(sampler2D t,vec2 uv,float n){vec2 p=uv*n-.5,i=floor(p),f=p-i,f2=f*f,f3=f2*f;
 vec2 w0=(1.-3.*f+3.*f2-f3)/6.,w1=(4.-6.*f2+3.*f3)/6.,w3=f3/6.,w2=1.-w0-w1-w3,g0=w0+w1,g1=w2+w3;
 vec2 a=(i-.5+w1/g0)/n,b=(i+1.5+w3/g1)/n; // 四次雙線性
 return g0.y*(g0.x*textureLod(t,a,0.)+g1.x*textureLod(t,vec2(b.x,a.y),0.))+g1.y*(g0.x*textureLod(t,vec2(a.x,b.y),0.)+g1.x*textureLod(t,b,0.));}
bool southPort(vec2 p,float rim){vec2 q=abs(p-uSouth.xy)-uSouth.zw;return uIh.w>.5 && max(q.x,q.y)<rim;}
/* 登島後，島的範圍內改用島面的高度、坡度、覆蓋 */bool isleP(vec2 p,out vec4 t){
 t=vec4(0.);
#ifdef NOPATCH
 return false;
#endif
 if(uIh.w<.5)return false;vec2 v=(p-uIh.xy)/uIh.z*.5+.5;if(min(v.x,v.y)<.01||max(v.x,v.y)>.99)return false;t=bspl(tIH,v,512.);return t.a<.985;}
float macroH(vec2 p){
 vec4 it;float h=0.;
 if(isleP(p,it))h=it.r;
 else if(max(abs(p.x),abs(p.y))<${SIZE / 2 - 8}.)h=bspl(tH,p/${SIZE}.+.5,${N}.).r;
 else h=bspl(tF,p/${FAR_SIZE}.+.5,${FAR_N}.).r;
 return h;
}
float detH(vec2 p){return textureLod(tF,(fract(p/${DET_SIZE}.)*${DET_N}.+1.)/${FAR_N}.,0.).g;}
/* 陡坡的地層階梯：與 crags.js 同一條式子，遮罩與相位放在 tSlope 的 ba。遠處收掉（遠處交給 groundN 的法線） */
float cragX(float L,float g,float o){return smoothstep(.30,.62,fract(L*.56984)*.70+(g-.5)*2.4+o);}
float cragE(vec2 p,float h){vec2 q=abs(p);if(max(q.x,q.y)>${SIZE / 2 - 8}.)return 0.;vec2 k=textureLod(tSlope,p/${SIZE}.+.5,0.).ba;k.x*=1.-smoothstep(45.,120.,distance(p,uCam.xz));if(k.x<.02||(uIh.w>.5&&h>600.))return 0.;float f=(h+dot(p,vec2(${DIP.x},${DIP.z}))+(k.y-.5)*3.)/${BAND},L=floor(f),fr=f-L,r=.34+.28*fract(L*.754877);return (smoothstep(r,r+${WID},fr)-fr)*${(AMP * BAND).toFixed(4)}*k.x*cragX(L,k.y,.14);}
float groundH(vec2 p){float h=macroH(p);return h+cragE(p,h)+detH(p);}
vec3 groundN(vec2 p){vec4 it;if(isleP(p,it))return normalize(vec3(-it.g,1.,-it.b));vec2 q=abs(p);vec2 s;if(max(q.x,q.y)<${SIZE / 2 - 8}.){vec4 k=textureLod(tSlope,p/${SIZE}.+.5,0.);s=k.rg;float D0=distance(p,uCam.xz);k.z*=1.-.75*smoothstep(150.,420.,D0);/* 遠看時岩階沿著山斷成一段一段，不然整片坡像百葉窗 */float fb=smoothstep(28.,110.,D0);if(k.z>.02){vec2 D=vec2(${DIP.x},${DIP.z});float f=(macroH(p)+dot(p,D)+(k.w-.5)*3.)/${BAND},L=floor(f),fr=f-L,r=.34+.28*fract(L*.754877),t=(fr-r)/${WID},d=t>0.&&t<1.?6.*t*(1.-t)/${WID}:0.;if(fb>0.)k.z*=mix(1.,smoothstep(.47,.63,textureLod(tN,p/47.+vec2(L*.37,L*.61),0.).r*.65+textureLod(tN,p/13.+L*.23,0.).g*.35),fb);s+=(d-1.)*(s+D)*${AMP}*k.z*cragX(L,k.w,.14-.42*smoothstep(80.,300.,D0));}}else{float e=60.;s=vec2(macroH(p+vec2(e,0))-macroH(p-vec2(e,0)),macroH(p+vec2(0,e))-macroH(p-vec2(0,e)))/(2.*e);}return normalize(vec3(-s.x,1.,-s.y));}
bool inDt(vec2 p){return p.x>uDt.x&&p.y>uDt.y&&p.x<uDt.z&&p.y<uDt.w;}
/* 騎出來的路：0–1，和 worn.js 的 at() 同一條式子；遠處取粗的一層再補回亮度，細線才不會不見 */
float wornK(vec2 p){if(uWn.z<=0.)return 0.;vec2 u=(p-uWn.xy)*uWn.zw;if(min(u.x,u.y)<.001||max(u.x,u.y)>.999)return 0.;float l=clamp(log2(max(distance(p,uCam.xz),1.)/170.),0.,4.);return 1.-exp(-.5*textureLod(tWn,u,l).r*7.97*exp2(l*.85));}
/* 壓過的草翻出淺色的葉背：騎一次就看得出一道淡痕 */
vec3 wornTint(vec3 c,float w){if(w<.03)return c;return mix(c,dot(c,vec3(.35,.5,.15))*vec3(1.62,1.52,.92)+vec3(.030,.028,.010),.80*smoothstep(.04,.42,w));}
float gWk;/* cover() 順手記下的車轍深淺，同一點不必再讀一次貼圖 */
vec4 cover(vec2 p){
 gWk=0.;
 vec4 it,c=vec4(0.);
 if(isleP(p,it)){
   c=textureLod(tIC,(p-uIh.xy)/uIh.z*.5+.5,0.);
 }else{
 vec2 q=abs(p);c=textureLod(tC,p/${SIZE}.+.5,0.);
 /* 草徑：細貼圖。踩低的帶子、兩側略高的草邊；越遠略為加寬，才不會細到一像素以下而斷掉 */
 vec2 tu=(p-uTr.xy)*uTr.zw;if(min(tu.x,tu.y)>.001&&max(tu.x,tu.y)<.999){vec4 t=textureLod(tTr,tu,0.);if(min(t.r,t.b)<.985){vec4 c0=c;float fd=distance(p,uCam.xz),far=min(1.3,fd*.0032)+4.2*smoothstep(380.,1800.,fd)/* 從島上回望整座山，兩公尺寬的路不到一像素 */,nz0=textureLod(tN,p/3.7,0.).g-.5;if(t.r<.985){float k=max(1.,t.g*3.985)*(.60+.86*textureLod(tN,p/27.+.4,0.).b),d=max(0.,t.r*7.97-far),e=d-k*.95+nz0*.7;c.r=min(c.r,d/(k*1.25)/12.);c.b=max(c.b,min(.42,c.b*1.35+.03)*smoothstep(.7,1.5,e)*(1.-smoothstep(2.4,5.,e)));c.b=mix(c.b,.05,1.-smoothstep(-.15,.70,e));}if(t.b<.985&&!inDt(p)){float u=max(0.,t.b*7.97-far*.6);c.r=min(c.r,(.28+u*.85)/12.);c.b=mix(c.b,.15,.8*(1.-smoothstep(.5,2.1,u+nz0)));}c=mix(c0,c,uTk);}}
 float wk=gWk=wornK(p);if(wk>.02){float w=sat(wk*(1.+(textureLod(tN,p/1.9,0.).g-.5)*.7));c.b=mix(c.b,.09,.9*smoothstep(.0,.50,w));c.r=min(c.r,mix(.30,.012,smoothstep(.15,.85,w)));}
 float e=smoothstep(1900.,2040.,max(q.x,q.y));c=mix(c,vec4(1.,.5,.6,.05),e);
 }
 return c;
}
// 離水邊的距離（公尺，負值在水裡，最多 12）
// 同次讀回碎石與濕草。tW.a 與地形資料的 wet 同源，輪跡減濕量沿用 coverAt 的係數。
vec3 groundZone(vec2 p){
 vec4 it;if(isleP(p,it))return vec3(12.,0.,0.);
 vec4 q=textureLod(tW,p/4096.+.5,0.);
 float w=q.r*16.-4.;
 if(inDt(p)){vec2 tu=(p-uTr.xy)*uTr.zw;if(min(tu.x,tu.y)>.001&&max(tu.x,tu.y)<.999)w=min(w,textureLod(tTr,tu,0.).b*10.2-2.);}
 return vec3(w,q.ba);
}
float shoreD(vec2 p){return groundZone(p).x;}
float wetGrass(float z,float w){return z*(1.-.65*w);}
float yellowF(vec2 p){return textureLod(tW,p/4096.+.5,0.).g;}/* 黃花的範圍 */
// 結局的光波：三圈往外擴散，草尖先亮
/* 河床卵石一層：一顆顆圓石疊在 b 上，石縫留給底下那層；k 是疏密 */vec3 cobble(vec3 b,vec2 p,float s,float k){vec2 c=p/s;ivec2 i=ivec2(floor(c));float a=9.;vec4 hh=vec4(0);vec2 ev=vec2(0);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){ivec2 q=i+ivec2(x,y);vec4 h=h4i(q);if(h.x>k)continue;vec2 e=vec2(q)+.1+.8*vec2(h.y,fract(h.x*7.3))-c,e0=e;float t=h.z*6.28,cs=cos(t),sn=sin(t),R=.26+.34*fract(h.w*5.7)*fract(h.z*9.1);e=vec2(e.x*cs+e.y*sn,(e.y*cs-e.x*sn)*(1.15+.55*h.w));/* 削掉幾邊，才是有稜角的石子，不是一枚枚銅板 */float r=max(length(e),max(1.30*dot(e,vec2(.80,.60)),max(1.22*dot(e,vec2(-.94,.34)),1.38*dot(e,vec2(.20,-.98)))))/R;if(r<a){a=r;hh=h;ev=-e0/R;}}if(a>1.7)return b;float gn=textureLod(tN,p/.13,0.).g;a+=(gn-.5)*.30;float m=smoothstep(1.,.84,a);vec3 g=mix(vec3(.15,.145,.125),vec3(.33,.30,.25),hh.w);g=mix(g,vec3(.27,.19,.12),step(.82,fract(hh.z*3.7))*.6);/* 受光面亮、背光面暗，影子只落在背光那側；下半截埋在土裡、沾著土 */float hy=sqrt(max(0.,1.-a*a*.92)),sy=max(uSunDir.y,.22);vec3 n=normalize(vec3(ev.x,.30+hy*1.1,ev.y));float li=clamp(dot(n,uSunDir)/sy,0.,1.9);g=mix(g,b*1.35,.30+.40*smoothstep(.45,1.,a));g*=(.34+.58*li)*(.70+.60*gn);float sd=.5+.5*dot(normalize(ev+1e-4),-normalize(uSunDir.xz+1e-4));return mix(b*(1.-(.12+.55*sd*sd)*smoothstep(1.55,.9,a)),g,m);}
/* 鈴聲：草與露水自己亮起來。緩坡是露水的淡綠，陡坡偏金，濕地偏藍，碎石地幾乎不亮、只剩幾點；騎過的線最亮 */
vec3 bell(vec2 p){float d=distance(p,uBell.xy),b=(uBell.z-d)/uBw;if(b<0.)return vec3(0);vec4 w=textureLod(tW,p/${SIZE}.+.5,0.);float sl=1.-groundN(p).y,st=smoothstep(.035,.17,sl),wk=wornK(p),pd=cover(p).r*12.;/* 推薦草徑與捷徑平常很淡，鈴聲讓它們自己亮出來 */vec2 tu=(p-uTr.xy)*uTr.zw;if(min(tu.x,tu.y)>.001&&max(tu.x,tu.y)<.999){vec4 t=textureLod(tTr,tu,0.);pd=min(pd,(inDt(p)?t.r:min(t.r,t.b))*7.97);}float ln=max(wk,1.-smoothstep(.6,2.2,pd));vec4 n=textureLod(tN,p/1.3,0.),m=textureLod(tN,p/.31,0.);vec3 c=mix(vec3(.62,1.,.58),vec3(1.,.66,.20),st);c=mix(c,vec3(.22,.55,1.),smoothstep(.15,.6,w.a));float dew=smoothstep(.60,.78,m.g*.6+n.b*.4),g=(.34+2.4*dew*dew)*mix(1.,.14,smoothstep(.15,.6,w.b))+ln*(.25+1.6*dew);vec4 it;if(isleP(p,it))g*=.45;c=mix(c,vec3(1.,.98,.86),ln*.6);if(uBw>1.5){/* 島上的回鈴：隔著整片谷地，只看得到一陣一陣的草亮過去 */float q=textureLod(tN,p/310.,0.).g*.55+textureLod(tN,p/67.,0.).b*.45;g=.60*(.50+1.15*smoothstep(.34,.70,q))*smoothstep(0.,2.4,b);c=mix(c,vec3(.86,.93,.74),.72);}return c*g*(.62*exp(-b*.025)+2.4*exp(-b*b*.06))*uBell.w;}
vec3 pulse0(vec2 p){if(uPulse.w<=0.)return vec3(0);float d=distance(p,uPulse.xy),s=0.;for(int i=0;i<3;i++){float r=uPulse.z-float(i)*130.;if(r<0.)continue;float x=(d-r)/(3.+r*.035);s+=exp(-x*x)*(1.-.25*float(i))+.055*(1.-smoothstep(-1.,0.,x))*exp(min(x,0.)*.06);}return vec3(.50,.66,1.)*s*uPulse.w;}
/* 鈴聲掃過石頭：露水沿著稜線亮起來，看得出哪裡有石頭、多大 */
vec3 bellRock(vec3 w,vec3 n,vec3 alb){if(uBell.w<=0.)return vec3(0);float d=distance(w.xz,uBell.xy),b=(uBell.z-d)/uBw;if(b<0.)return vec3(0);float rim=pow(1.-abs(dot(n,normalize(uCam-w))),2.2),dw=smoothstep(.56,.80,textureLod(tN,w.xz/.13+w.y*.9,0.).g*.55+textureLod(tN,w.zy/.31,0.).b*.45),lit=.35+.65*smoothstep(.0,.5,uSunDir.y);return vec3(1.,.93,.80)*(alb*(.07+.75*dw*sat(n.y+.30))+.11*rim)*(.60*exp(-b*.022)+1.1*exp(-b*b*.06))*uBell.w*lit;}
vec3 pulse(vec2 p){return pulse0(p)+(uBell.w>0.?bell(p):vec3(0));}
// gF：每像素涵蓋幾個 1 m 雜訊 texel 的 log2，只有地表片段著色器會設定；頂點端維持最細
float gF=-99.;vec4 nzS(vec2 p,float S){return textureLod(tN,p,max(0.,gF-log2(S)));}
vec4 nz(vec2 p){return texture(tN,p);} vec4 nzL(vec2 p,float l){return textureLod(tN,p,l);}
// ---- 天空 LUT：x 方位（相對太陽 -pi..pi），y 仰角（地平線附近較密）----
vec2 skyUV(vec3 d){float az=atan(d.x,-d.z),el=asin(clamp(d.y,-1.,1.));float v=.5+.5*sign(el)*sqrt(abs(el)/(PI*.5));return vec2(az/(2.*PI)+.5,v);}
vec3 skyAt(vec3 d){vec3 c=textureLod(tSky,skyUV(d),0.).rgb;/* 下雨時整片天是灰的，天邊也不會是藍的 */return uDm>0.?mix(c,dot(c,vec3(.25,.50,.25))*vec3(.86,.93,1.),uDm*.88)*(1.-.22*uDm):c;}
// ---- 風：陣風是在草面上推進的低頻波 ----
float gust(vec2 p){vec2 d=uWind.xy,n=vec2(-d.y,d.x);vec2 q=p-d*uTime*8.5;q+=(nzS(p/260.+.2,260.).rg-.5)*46.;vec2 w=vec2(dot(q,d),dot(q,n));float a=nzS(w/vec2(165.,430.),165.).r,b=nzS(w/vec2(74.,190.)+.37,74.).g,c=nzS((p-d*uTime*4.5)/23.,23.).r;float e=sat(smoothstep(.40,.66,a*.60+b*.40)*.92+(c-.5)*.30);if(uPulse.w>0.){float x=(distance(p,uPulse.xy)-uPulse.z)/(2.5+uPulse.z*.03);e=max(e,min(1.,uPulse.w*3.)*exp(-x*x));}return e;}
// ---- 太陽遮蔽 ----
/* 島投在地上與雲上的影子：每座島從太陽方向看過去的真實剪影（含承環、門框、桁架），已依落地距離糊出半影；見 islands.js shadow() */
float islandShade(vec3 p){
 vec3 delta=p-uCam;
 if(dot(delta,delta)<uClearR2)return 1.;
 float s=1.,ik=mix(.16,.85,smoothstep(.16,.50,uSunDir.y));/* 太陽低時幾公里厚的空氣把影子洗淡，黃昏的草原才留得住金光；正午也留一成多的散射光 */for(int i=0;i<${MAX_ISL};i++){if(i==8&&uIh.w>.5&&p.y>uIslP[8].y)continue;vec3 o=p-uIslP[i].xyz;o.y-=uIslR[i].w;vec4 r=uIslS[i];float t=dot(o,uSunDir)*r.w;if(t>0.)continue;vec2 q=vec2(dot(o,uIslX),dot(o,uIslY))*r.w;if(max(abs(q.x),abs(q.y))>.995)continue;s*=1.-textureLod(tIslS,r.xy+(q*.5+.5)*r.z*vec2(1.,4./3.),0.).r*smoothstep(0.,-.35,t)*ik;}return s;}
float cloudField(vec2 wp,vec2 lod){vec2 q=wp+uCloud.yz;float a=textureLod(tN2,q/13000.,lod.x).r*.62+textureLod(tN2,q/7100.+.21,lod.y).g*.38;float c=smoothstep(1.-uCloud.x-.04,1.-uCloud.x+.16,a);return c*mix(mix(.10,1.,sat((uCloud.x-.95)*4.6)),1.,smoothstep(3600.,8500.,distance(wp,uIslP[0].xz)));}
float cloudCov(vec2 wp){return cloudField(wp,vec2(0.));}
float cloudShade(vec3 p){
 float t=(uCloud.w-p.y)*uCloudShadow.x;
 vec2 q=p.xz+uSunDir.xz*t;
 // 和雲體用同一個場。雲邊有大片半影，薄雲留住一點細微的明暗。
 float c=cloudField(q,uCloudShadow.yz);
 return 1.-(.15*smoothstep(.005,.24,c)+.42*smoothstep(.11,.72,c));
}
float shTap(vec2 uv,float z){return textureLod(tShadow,vec3(uv,z),0.);}
float csm(vec3 p,vec3 n,float dist){if(uShOn<.5)return 1.;int c=dist<uShR.x?0:dist<uShR.y?1:dist<uShR.z?2:dist<uShR.w?3:4;if(c>3)return 1.;
 float tx=(c==0?uShR.x:c==1?uShR.y:c==2?uShR.z:uShR.w)*2.4/2048.;vec4 q=uShM[c]*vec4(p+n*tx*1.6+uSunDir*tx,1.);vec2 uv=q.xy*.5+.5;if(any(lessThan(uv,vec2(.004)))||any(greaterThan(uv,vec2(.996))))return 1.;
 #ifdef REVZ
 float z=q.z;if(z<=0.)return 1.;
 #else
 float z=q.z*.5+.5;if(z>=1.)return 1.;
 #endif
 uv=(uv+vec2(c&1,c>>1))*.5;vec2 e=vec2(1./4096.);float s=0.;s+=shTap(uv+e*vec2(-.5,-1.5),z);s+=shTap(uv+e*vec2(1.5,-.5),z);s+=shTap(uv+e*vec2(-1.5,.5),z);s+=shTap(uv+e*vec2(.5,1.5),z);s*=.25;
 return mix(s,1.,c==3?smoothstep(uShR.w*.8,uShR.w,dist):0.);}
float farShade(vec3 p){return mix(min(islandShade(p),cloudShade(p)),1.,uFarK);}/* 太陽貼近地平線後光來自整片餘暉，雲影要淡掉 */
// ---- 環境光：六方向 ambient cube ----
vec3 ambient(vec3 n){vec3 q=n*n;return uAmbK*uAmbT*(q.x*texelFetch(tAmb,ivec2(n.x>0.?0:1,0),0).rgb+q.y*texelFetch(tAmb,ivec2(n.y>0.?2:3,0),0).rgb+q.z*texelFetch(tAmb,ivec2(n.z>0.?4:5,0),0).rgb);}
// ---- 空氣：瑞利 + 霾 + 谷地薄霧。無限遠時收斂到天空 LUT 的顏色 ----
vec3 aerial(vec3 col,vec3 wp){vec3 v=wp-uCam;float d=length(v);vec3 r=v/d;
 float H=1400.,y0=max(uCam.y,0.),k=r.y*d/H;float hz=uHaze*exp(-y0/H)*d*(abs(k)>1e-3?(1.-exp(-k))/k:1.);
 float HR=8000.,kr=r.y*d/HR;float ra=d*exp(-y0/HR)*(abs(kr)>1e-3?(1.-exp(-kr))/kr:1.);
 vec3 tau=ra*vec3(5.8e-6,13.5e-6,30e-6)+hz;vec3 T=exp(-tau);
 vec3 hd=normalize(vec3(r.x,max(r.y,.015)*1.,r.z));vec3 sky=skyAt(hd)*uFogTint;/* 日落後低處的空氣在地球的影子裡，只剩頭頂的藍紫天光；照抄地平線的橘色，山腳會像岩漿 */if(uTwK>0.){vec3 cool=texelFetch(tAmb,ivec2(2,0),0).rgb*vec3(.86,.84,1.22);sky=mix(sky,cool+sky*.10,uTwK*.96*exp(-d/80000.));}
 col=col*T+sky*(1.-T);
 // 霧頂最高在 uMistH+12，超出 14 個衰減長度後連最密的晨霧也看不出來。
 if(uMist>0. && min(uCam.y,wp.y)<uMistH+195.){
   // 從上方看就在視線穿過霧頂的地方取樣，別把遠處的地表雜訊擠成橫線。
   const float hm=13.;
   float te=(uMistH+9.-uCam.y)/min(r.y,-1e-4),ll=clamp(log2(d/300.),0.,3.5);
   float entry=r.y<0.&&te>0.?min(te,d):d;
   vec2 mp=uCam.xz+r.xz*entry;
   vec2 flow=uWind.xy*uTime*1.53;
   float bank=nzL((mp-flow)/1460.,2.9+ll).r;
   float trail=nzL((mp-flow*.76)/604.-.18,2.4+ll).g;
   float ridge=.64*bank+.36*trail;
   float top=uMistH+(ridge-.5)*24.;
   float a=exp(-clamp((uCam.y-top)/hm,-6.,30.));
   float b=exp(-clamp((wp.y-top)/hm,-6.,30.));
   float dh=(wp.y-uCam.y)/hm;
   float o=abs(dh)<.01?a:(a-b)/dh;
   float n=smoothstep(.24,.76,ridge);
   float od=uMist*o*d*(.27+.59*n)*mix(.55,1.,smoothstep(-14.,26.,uCam.y-uMistH));
   // 讓相隔一公里的兩片霧仍有濃淡差。抬頭時慢慢接回天空色。
   float upK=smoothstep(-.026,.053,r.y);
   float m=(od/(1.+od))*(.55+.40*n)*(1.-.47*upK);
   float mu=max(dot(r,uSunDir),0.);
   float cs=mix(.56,1.,smoothstep(.30,1.,cloudShade(vec3(mp.x,uMistH,mp.y))));
   vec3 mc=texelFetch(tAmb,ivec2(2,0),0).rgb*(1.+.26*(uAmbK-1.))*(.60+.20*m)
      +mix(uSunCol,vec3(dot(uSunCol,vec3(.3,.6,.1))),.42)*cs*(.039+.055*m+.06*mu*mu+.28*pow(mu,10.));
   col=mix(col,mix(mc,sky,upK*.92),m);
 }
 return col;}
vec3 envSpec(vec3 r,float rough){vec3 s=skyAt(normalize(vec3(r.x,max(r.y,.02),r.z)));vec3 g=texelFetch(tAmb,ivec2(3,0),0).rgb;vec3 e=mix(g*.7,s,smoothstep(-.12-.4*rough,.1+.4*rough,r.y));return mix(e,ambient(r),sat(rough*1.3-.25));}
// 掠射高光可以比白色亮上百倍，MSAA 平均後仍是全白，輪廓就成了一串亮點；先壓到 2.6 以內
vec3 glint(vec3 c){float m=max(c.r,max(c.g,c.b));return m>1.5?c*(1.5+(m-1.5)/(1.+(m-1.5)*.9))/m:c;}
// 逆光時布料細毛與邊緣透出的一圈亮邊；fs 是太陽有沒有照到
/* 太陽曬亮的草地往上反射的光：石頭背光面不會是一塊黑 */vec3 bounce(vec3 a,vec3 n,float sh){return a*uSunCol*max(uSunDir.y,.04)*vec3(.105,.108,.068)*(1.-.55*n.y)*sh;}
vec3 backRim(vec3 a,vec3 n,vec3 v,float fs){float e=pow(1.-sat(dot(n,v)),2.4);return (a*.9+.006)*uSunCol*fs*e*smoothstep(-.50,.15,dot(n,uSunDir))*sq(sat(dot(-v,uSunDir)));}
/* 逆光輪廓專用的陰影：往外偏 7 公分取樣，否則輪廓那一圈剛好被自己擋住，永遠不亮 */
float rimShade(vec3 p,vec3 n,vec3 v,float d){return dot(-v,uSunDir)>.05?farShade(p)*csm(p+n*.07,n,d):0.;}
struct Surf{vec3 alb;vec3 n;float rough;float metal;float ao;vec3 trans;vec3 emi;float shade;};
vec3 light(Surf s,vec3 wp){vec3 v=normalize(uCam-wp),l=uSunDir,h=normalize(l+v);float nl=dot(s.n,l),nv=max(dot(s.n,v),.02),nh=sat(dot(s.n,h)),vh=sat(dot(v,h));
 vec3 f0=mix(vec3(.04),s.alb,s.metal),dif=s.alb*(1.-s.metal);float a=max(s.rough*s.rough,.003),a2=a*a,d=a2/(PI*sq(nh*nh*(a2-1.)+1.));float k=a*.5+.0;float g=1./((max(nl,0.)*(1.-k)+k)*(nv*(1.-k)+k)*4.);vec3 F=f0+(1.-f0)*pow(1.-vh,5.);
 float ln=max(nl,0.);vec3 dir=(dif/PI+min(d*g,60.)*F)*ln;
 dir+=s.trans/PI*(sat(-nl)*.75+.25*pow(sat(dot(-v,l)),4.));
 vec3 c=dir*uSunCol*s.shade;
 vec3 r=reflect(-v,s.n);vec4 rr=s.rough*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);float a4=min(rr.x*rr.x,exp2(-9.28*nv))*rr.x+rr.y;vec2 ab=vec2(-1.04,1.04)*a4+rr.zw;
 c+=(dif+s.trans*.5)*ambient(s.n)*s.ao+envSpec(r,s.rough)*(f0*ab.x+ab.y)*s.ao*mix(1.,.6+.4*s.shade,.7);
 c+=uCoreGlow*dif*.0; return c+s.emi;}
// 草叢場：0 叢間、1 叢頂。葉片高度、葉色與遠處地表共用（l<0 自動選 mip）
// 草叢座標：先用大尺度雜訊把座標推歪，8 公尺的貼圖才不會在遠處排成格子
vec2 warpQ(vec2 p){return p*mat2(.86,.51,-.51,.86)+(nzS(p/310.+.3,310.).rg-.5)*88.+(nzS(p/97.+.6,97.).gb-.5)*17.;}
float tuftK(vec2 p,float l){vec2 q=warpQ(p);float a,b,c;if(l<0.){a=mix(nz(q/8.3).r,.5,smoothstep(7.2,9.2,gF));b=mix(nz(q/2.7+.31).g,.5,smoothstep(5.2,7.2,gF));c=nz(q/21.+.7).r;}else{a=nzL(q/8.3,l).r;b=nzL(q/2.7+.31,l).g;c=nzL(q/21.+.7,l).r;}return smoothstep(.34,.66,a*.42+b*.33+c*.25);}
// ---- 草色：地表著色器與草葉共用，遠近才接得起來 ----
// 品種：x 藍綠薹草、y 紅褐抽穗草、z 嫩綠新草（公尺級色塊，邊緣用小尺度雜訊打散）
// 燈心草：深色直挺的草墩，一格約 1.9 m，成片長在濕一點的地方；草、地表共用
float rush(vec2 p,vec4 cv){float z=smoothstep(.46,.56,nzS(p/113.+.45,113.).g*.62+nzS(p/27.+.15,27.).r*.38+(cv.g-.5)*.10)*smoothstep(.09,.16,cv.b)*(1.-smoothstep(.10,.35,cv.a))*smoothstep(.10,.22,cv.r);return z<=0.?0.:z*smoothstep(.56,.72,nzS(p*mat2(.93,.37,-.37,.93)/52.,52.).b);}
// 草墩的顏色：濕地是深藍綠的燈心草，乾坡是乾黃的叢生禾草；w = 乾黃的程度
vec4 rushCol(vec2 p,vec4 cv){float b=smoothstep(.45,.55,nzS(p/231.+.35,231.).b*.7+nzS(p/19.+.4,19.).b*.3+(.5-cv.g)*.12);return vec4(mix(vec3(.026,.058,.036),vec3(.245,.205,.098),b),b);}
// 叢面明暗：草叢朝太陽的一側亮、背後暗（草沒有進陰影貼圖，靠這個讀出一墩一墩的起伏）。太陽越低越明顯
float relief(vec2 a,float r8,float r21){float l=length(uSunDir.xz);vec2 m=uSunDir.xz/max(l,.05)*mat2(.86,.51,-.51,.86);float d=(nzS((a+m*.75)/8.3,8.3).r-r8)*3.1+(nzS((a+m*2.)/21.+.7,21.).r-r21)*4.4;return clamp(1.-d*smoothstep(.1,.75,l)*1.2,.46,1.34);}
float relief(vec2 p){vec2 a=warpQ(p);return relief(a,nzS(a/8.3,8.3).r,nzS(a/21.+.7,21.).r);}
vec3 species(vec2 p){vec4 a=nzS(p/53.+.21,53.),b=nzS(p/12.7+.6,12.7);float e=b.r*.34;return vec3(smoothstep(.50,.60,a.r*.66+e),smoothstep(.51,.62,a.g*.66+b.g*.34),smoothstep(.53,.62,nzS(p/29.+.8,29.).g*.66+e));}
// 花的遠色：rgb 是顏色，a 是濃度
vec4 bloomC(vec2 p,float a){float yw=smoothstep(.15,.8,yellowF(p));vec3 c=mix(vec3(.62,.50,.30),mix(vec3(.55,.20,.32),vec3(.34,.26,.60),nzL(p/61.,0.).g),smoothstep(.40,.62,nzL(p/143.,0.).r));return vec4(mix(c,vec3(.74,.60,.10),yw),max(smoothstep(.22,.90,a),yw*(.25+.65*smoothstep(.36,.62,nzL(p/19.,0.).g*.6+nzL(p/7.1+.3,0.).b*.4)))*(.30+.46*smoothstep(.42,.72,nzL(p/6.3,0.).r)));}
/* 露岩的範圍：地表與草共用，草才會長到岩石邊、岩石才不會糊成一片；遠山維持柔和的過渡 */
float rockK(vec2 p,float slope,float dist){float m=nzL(p/37.,0.).r-.5,b=nzL(p/9.3+.43,0.).g-.5,a=nzL(p/3.1,0.).r-.5;return mix(smoothstep(.0,.045,slope-.248+m*.14+b*.17+a*.08),smoothstep(.20,.34,slope+m*.12+a*.05),smoothstep(500.,1300.,dist));}
/* 草徑上露土的比例：只在踩得最勤的中線，斷斷續續 */
float bareK0(vec2 p,float pd,float l){
 float result=0.;
 bool onTrail=false;
 vec4 a=textureLod(tN,p/3.1,l),m=textureLod(tN,p/37.,0.),q=textureLod(tN,p/11.+.6,0.);
 /* 下山草徑：不是一塊塊斑，是一條被踩出來的細線，左右游走、時寬時窄，有時繞著草叢分成兩股再併回來 */
 vec2 tu=(p-uTr.xy)*uTr.zw;if(uTr.z>0.&&min(tu.x,tu.y)>.001&&max(tu.x,tu.y)<.999){vec4 t=textureLod(tTr,tu,0.);if(t.r<.5){float kk=max(1.,t.g*3.985),sd=(t.a*255.-128.)/30.,ds=distance(p,uCam.xz);vec4 u=textureLod(tN,p/23.+.17,0.);float sp=smoothstep(.50,.62,u.b)*(.30+.45*u.a)*kk*.75,ax=abs(sd-(u.r-.5)*1.5*kk)-sp,w=(.13+.34*smoothstep(.34,.66,q.r))*kk*.9*mix(1.,.72,smoothstep(.1,.3,sp)),w2=w+ds*.0012,e=(ax<0.?-ax*smoothstep(w*1.1,w*1.9,sp)/* 兩股太近就併成一條，不留環 */:ax)+(a.g-.5)*.16+(textureLod(tN,p/.73,l).r-.5)*.14;onTrail=true;result=(1.-smoothstep(w2*.45,w2*1.1+.05,e))*mix(1.,w/w2,.7)*smoothstep(.27,.41,q.g*.62+a.b*.38);}}
 if(!onTrail){
   float ed=(m.r-.5)*1.1+(a.g-.5)*1.3;
   result=(1.-smoothstep(.10,.62,pd+ed*.6))*smoothstep(.43,.56,q.g*.55+a.b*.45);
 }
 return result;
}
float bareK(vec2 p,float pd,float l){if(pd>1.6)return 0.;float b=bareK0(p,pd,l)*uTk*uTk,w=wornK(p);if(w>.5)b=max(b,smoothstep(.70,.92,w+(textureLod(tN,p/3.1,l).g-.5)*.34)*.9);return b;}
vec3 grassCol(vec2 p,vec4 cv,out float dry){vec4 a=nzS(p/420.,420.),b=nzS(p/83.+.13,83.),c=nzS(p/17.+.7,17.);
 dry=sat(.19+(a.r-.5)*2.3+(b.g-.5)*1.3+(c.r-.5)*.45-(cv.g-.45)*1.05-1.5*uLu*smoothstep(430.,640.,p.y));/* uLu：天上國付的雨，山坡變綠或變黃 */
 vec3 lush=vec3(.060,.104,.022),mid=vec3(.112,.138,.036),str=vec3(.232,.198,.086);
 vec3 g=mix(lush,mid,smoothstep(.0,.5,dry));g=mix(g,str,smoothstep(.42,1.,dry)*.85);vec3 sp=species(p);g=mix(g,vec3(.128,.172,.040),sp.z*.55*(1.-dry));g=mix(g,vec3(.058,.112,.046),sp.x*.55);g=mix(g,vec3(.200,.132,.080),sp.y*.40);/* 被踩低的草徑：一整條偏黃、偏淡，遠看才認得出路往哪裡去 */{float t=1.-smoothstep(.050,.125,cv.r+(c.r-.5)*.035);g=mix(g,mix(g*vec3(1.75,1.45,1.55),vec3(.375,.322,.168),.80),t*.92);}{/* 天上國付的雨：付得少，整片坡枯成稻草色；付得多，綠得發亮 */float k=smoothstep(430.,640.,p.y)*uLu,y=sat(-k*3.)*(.62+.38*smoothstep(.30,.62,b.a*.5+c.b*.5)),w=sat(k*2.2);g=mix(g,mix(vec3(.265,.182,.070),vec3(.400,.300,.135),c.r),y*.88);g=mix(g,vec3(.050,.128,.022)*(.80+.55*c.r),w*.55);g*=mix(vec3(1.),vec3(.50,1.01,1.70),uDew*smoothstep(500.,850.,p.y)*(.75+.25*smoothstep(.28,.67,b.a)));}return g*(.86+.28*b.r)*(1.-.22*uRn);}
`;
export const FULL_VS = `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
let REVZ = false; export const setRevZ = v => { REVZ = v; };
export const revZ = () => REVZ;
// 世界材質：自動帶共用 uniform
export function worldMat({ vs, fs, uniforms = {}, defines = {}, ...o }) {
  return new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { ...U, ...uniforms }, defines: { ...(REVZ ? { REVZ: 1 } : {}), ...defines },
    vertexShader: COMMON + vs, fragmentShader: COMMON + 'layout(location=0) out vec4 oC;\n' + fs, ...o });
}
// 全螢幕 pass
const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); tri.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2));
const mesh = new THREE.Mesh(tri); mesh.frustumCulled = false; const sc = new THREE.Scene(); sc.add(mesh);
export function fsMat(fs, uniforms = {}, o = {}) { return new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms, vertexShader: 'out vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'precision highp float;precision highp sampler2D;precision highp sampler3D;in vec2 vUv;layout(location=0) out vec4 oC;\n' + fs, depthTest: false, depthWrite: false, ...o }); }
export function pass(r, mat, target, layer = 0) { mesh.material = mat; r.setRenderTarget(target, layer); r.render(sc, cam); }
export const rt = (w, h, o = {}) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, generateMipmaps: false, ...o });
