// 重力流只負責畫水膜。aL 是主流到中線的水平距離，以及坡面橫向距離投影到水平面的比例。
import { ZCUT } from '../world/parts.js';

export const flowVS = /* glsl */ `
in vec2 aU,aL;
in vec3 aN,aT;
out vec2 vU,vL;
out vec3 vW,vN,vT;
void main(){
  vU=aU; vL=aL;
  vN=aN; vT=aT; vW=position;
  gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
}`;

export const flowFS = /* glsl */ `
in vec2 vU,vL;
in vec3 vW,vN,vT;
uniform float uRev,uLen,uExposure,uStill,uTide;
uniform vec4 uBk,uPull;
uniform sampler2D tZb;
void main(){
  ${ZCUT}
  float s=vU.x,v=vU.y,e=abs(v),hd=uRev*uLen*1.04;
  if(s>hd)discard;
  float d=distance(vW,uCam),T=uTime,lat=v*3.9;
  float nearK=1.-smoothstep(10.,62.,d),far=smoothstep(60.,420.,d);
  float fr=exp(-(hd-s)/9.)*step(uRev,.999);
  vec3 V=normalize(uCam-vW),R=normalize(cross(vT,vN)),N=normalize(vN);
  float under=step(dot(V,N),0.);
  float moveK=(1.-.77*uStill)*(.68+.32*(1.-smoothstep(uLen-66.,uLen-8.,s)));
  float backlit=smoothstep(.19,.88,dot(-V,uSunDir))*(1.-uNight);

  // 粗、細兩層水紋都往前，遠處只留寬的。波面本身不影響車輪。
  vec4 a=nz(vec2(lat*.42,s-T*13.)/10.),b=nz(vec2(lat+.3*sin(s*.3),s-T*17.)/3.2);
  vec2 gd=((a.rg-.5)*.27+(b.gb-.5)*.16*nearK)*moveK;
  float ds=s-uBk.x,dl=lat-uBk.y;
  float nb=exp(-(ds*ds/90.+dl*dl/9.))*uBk.w;
  float bh=max(0.,-ds-.5),wx=abs(dl)-(.05+bh*.13);
  float ride=uBk.w*sat(uBk.z/5.);
  float crown=.82+moveK*(.17*cos(bh*8.-T*14.)+.50*(b.g-.5));
  wx+=(a.g-.5)*.23*min(bh,2.)*moveK;
  float wk=crown*exp(-wx*wx/(.007+.0042*bh)-bh/4.2)*(1.-smoothstep(-.75,-.40,ds))*ride;
  float tr=exp(-dl*dl/(.009+.01*bh)-bh/6.)*(1.-smoothstep(.40,.62,ds))*ride;
  gd+=moveK*vec2(sign(dl)*wk*.73,.28*sin(bh*6.-T*16.)*tr*step(ds,-.5));
  float cur=sign(v)*max(0.,e-.96)*3.2;
  vec3 n=normalize(N-R*(gd.x+cur)-vT*gd.y);
  if(under>.5)n=-n;
  float nv=sat(dot(n,V)),F=.03+.97*pow(1.-nv,5.);
  vec3 rf=envSpec(reflect(-V,n),.16);

  // 按水平橫距找出實際推力帶。亮部寬緩，兩肩的厚水隔開背後白雲。
  float ln=lat*vL.y-vL.x,r=abs(ln);
  float n1=nz(vec2(v*.35+.2,(s-T*16.)/46.)).r;
  float n2=nz(vec2(ln*.32+.3,(s-T*21.)/16.)).g;
  float st=smoothstep(.46,.79,n1*.58+n2*.42);
  float swath=1.-smoothstep(.47,1.46,r);
  float core=exp(-ln*ln/.64);
  float flow=mix(.46,st,moveK);
  float ripples=(b.r-.5)*nearK*moveK;
  float pl=.5+.5*cos((s-T*16.+r*1.12)*.51);
  float mainS=swath*(.202+.24*flow+.31*ripples)+core*(.184+.22*pl*moveK);
  float tide=.5+.5*cos(s*.15-uTide*2.1);
  mainS+=.54*core*tide*tide*tide*nearK;
  float shoulder=exp(-sq((r-1.54)*1.52))*(1.-far)*step(e,1.01);

  float w=max(.018,fwidth(v)*.93);
  float ea=e-1.012-(.009*sin(s*.20-T*2.2)+.018*nearK*(a.r-.5))*moveK;
  float ed=exp(-sq(ea/w))*min(1.,.029/w+.25)*(.99-.22*nearK*(1.-flow));
  float lip=smoothstep(.84,1.02,e)*(1.-smoothstep(1.05,1.31,e));
  float wave=lip*(.47+.63*flow+.35*ripples)*(1.-far);
  float sh=1.;
  if(d<45.&&uBk.w>0.&&abs(ds)<9.)sh=mix(1.,csm(vW,N,d),step(under,.5));
  float dw=abs(ds)-.55;
  float ao=(.85*exp(-(dw*dw/.030+dl*dl/.0045))+.50*exp(-(ds*ds/.80+dl*dl/.050)))*uBk.w;
  float dk=sat(max((1.-sh)*.80*exp(-ds*ds/40.),ao))*step(e,1.);
  vec3 am=ambient(vec3(0,1,0));
  vec3 glow=vec3(.45,.78,.90)*mix(.97,1.18,uNight)/uExposure;
  vec3 L=mix((am*.8+uSunCol*.10)*vec3(.28,.54,.69),rf,sat(F*.83+.09));
  float hl=exp(-ea*ea/(w*w*14.+.0006))*(.25+.75*far);
  vec3 deep=vec3(.055,.188,.206)/uExposure;
  float bed=max(max(.85*hl,.54*lip+.32*backlit*lip),.48*far*step(e,1.));
  L=mix(L,deep,max(bed,shoulder*(.71+.24*backlit)));
  L+=glow*(mainS*1.03+flow*.09+ed*.54+wave*.32+fr*1.75+tr*.18+wk*.67+.073*nb);

  // 避免零碎的白點與主流搶亮度。
  float hh=sat(dot(n,normalize(V+uSunDir)));
  float sp=(pow(hh,79.)*.095+pow(hh,21.)*.036)*(.61+.39*flow)*(1.-under)*sh;
  L+=uSunCol*sp*(1.-shoulder*.93);
  // 水膜近環處先收暗，再把釋放的一道寬波送往前方。
  float gate=s-uPull.x;
  float crest=1.56*max(0.,uBk.x-uPull.x+1.85);
  float swell=sat(1.-abs(gate-crest)/4.3)*uPull.z;
  float socket=sat(1.-abs(gate)/2.6)*uPull.z;
  L*=1.-.24*socket*(1.-uPull.w);
  L+=glow*(.15+.35*flow)*swell*swell*(.26+.74*uPull.w)*(1.-.5*uStill);
  L*=1.-.92*dk;
  float al=.16+.69*F+.10*smoothstep(.3,1.,e)*step(e,1.)+.10*flow+.51*mainS
           +.37*shoulder+.17*shoulder*backlit+.54*ed+.44*wave+.43*wk+.26*tr+fr+sp+.72*dk;
  float end=1.-smoothstep(uLen-23.,uLen-2.,s+4.*nz(vec2(lat/5.,.3)).r);
  al*=(1.-smoothstep(1.24,1.36,e))*end;
  al=mix(al,max(al,.42),far*step(e,1.04));
  al=max(al,.62*hl*(1.-smoothstep(uLen-15.,uLen-1.,s)));
  oC=vec4(aerial(L,vW),sat(al)*(1.-.30*smoothstep(600.,2600.,d)));
}`;
