// 地形網格：以鏡頭為中心的 geometry clipmap，頂點著色器取同一份高度圖
import * as THREE from 'three';
import { U, worldMat, fsMat, pass, rt } from '../render/glsl.js';
import { SIZE, N, CELL, FAR_N } from './layout.js';
import { DET_N } from './terrain-data.js';
const K = 128, LV = 11, C0 = .25;
const tex = (a, n, type, fmt, filt = THREE.LinearFilter, wrap = THREE.ClampToEdgeWrapping, mip = false) => { const t = new THREE.DataTexture(a, n, n, fmt, type); t.minFilter = mip ? THREE.LinearMipmapLinearFilter : filt; t.magFilter = filt; t.wrapS = t.wrapT = wrap; t.generateMipmaps = mip; t.needsUpdate = true; return t; };
// R 保留遠景邊緣鉗制，G 以一圈循環邊界保留微地形跨接縫的雙線性取樣。
export function packHeights(far,detail){
  if(DET_N+2>FAR_N)throw new RangeError('微地形超出遠景貼圖範圍');
  const rg=new Float32Array(FAR_N*FAR_N*2);
  for(let i=0;i<far.length;i++)rg[i*2]=far[i];
  for(let y=0;y<DET_N+2;y++)for(let x=0;x<DET_N+2;x++){
    const v=(y+DET_N-1)%DET_N,u=(x+DET_N-1)%DET_N;
    rg[(y*FAR_N+x)*2+1]=detail[v*DET_N+u];
  }
  return rg;
}
export class Terrain {
  constructor(r, data) {
    U.tH.value = tex(data.h, N, THREE.FloatType, THREE.RedFormat);
    U.tF.value = tex(packHeights(data.f,data.detail), FAR_N, THREE.FloatType, THREE.RGFormat);
    U.tC.value = tex(data.cover, data.coverN, THREE.UnsignedByteType, THREE.RGBAFormat, THREE.LinearFilter, THREE.ClampToEdgeWrapping);
    { const n = data.shore.length, q = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { q[i * 4] = data.shore[i]; q[i * 4 + 1] = data.yellow[i]; q[i * 4 + 2] = data.loose[i]; q[i * 4 + 3] = data.wet[i]; } U.tW.value = tex(q, data.coverN, THREE.UnsignedByteType, THREE.RGBAFormat); } if (data.trk) { data.onRoute = () => { U.tTr.value.needsUpdate = true; }; const T = data.trk, t = new THREE.DataTexture(T.a, T.w, T.h, THREE.RGBAFormat, THREE.UnsignedByteType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; U.tTr.value = t; U.uTr.value.set(T.x0, T.z0, 1 / (T.w * T.S), 1 / (T.h * T.S)); U.uDt.value.set(...T.db); } const sl = this.slope = rt(N, N, { format: THREE.RGBAFormat, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: 8 }); const T2 = data.st, ts = T2 ? new THREE.DataTexture(T2.a, T2.w, T2.h, THREE.RGFormat, THREE.UnsignedByteType) : null; if (ts) { ts.unpackAlignment = 1; ts.needsUpdate = true; } pass(r, fsMat(`uniform highp sampler2D tH;uniform sampler2D tS;uniform ivec4 uS;float t(ivec2 p){return texelFetch(tH,clamp(p,ivec2(0),ivec2(${N - 1})),0).r;}
      void main(){ivec2 p=ivec2(gl_FragCoord.xy);vec2 s=vec2(0);for(int j=-1;j<2;j++){float w=j==0?4./6.:1./6.;s.x+=w*(t(p+ivec2(1,j))-t(p+ivec2(-1,j)));s.y+=w*(t(p+ivec2(j,1))-t(p+ivec2(j,-1)));}ivec2 q=p-uS.xy;vec2 k=uS.z>0&&all(greaterThanEqual(q,ivec2(0)))&&all(lessThan(q,uS.zw))?texelFetch(tS,q,0).rg:vec2(0.,.5);oC=vec4(s/${2 * CELL}.,k);}`, { tH: U.tH, tS: { value: ts }, uS: { value: T2 ? new THREE.Vector4(T2.i0, T2.j0, T2.w, T2.h) : new THREE.Vector4() } }), sl); ts?.dispose(); U.tSlope.value = sl.texture;
    this.group = new THREE.Group(); const V = K + 1, pos = new Float32Array(V * V * 3); for (let j = 0; j < V; j++) for (let i = 0; i < V; i++) { pos[(j * V + i) * 3] = i; pos[(j * V + i) * 3 + 2] = j; } const pa = new THREE.BufferAttribute(pos, 3);
    const idx = (hx, hz) => { const a = []; for (let j = 0; j < K; j++) for (let i = 0; i < K; i++) { if (hx !== null && i >= hx && i < hx + K / 2 && j >= hz && j < hz + K / 2) continue; const p = j * V + i; if ((i + j) & 1) a.push(p, p + V, p + 1, p + 1, p + V, p + V + 1); else a.push(p, p + V, p + V + 1, p, p + V + 1, p + 1); } return a; };
    const geo = ix => { const g = new THREE.BufferGeometry(); g.setAttribute('position', pa); g.setIndex(ix); return g; }; this.full = geo(idx(null)); this.rings = [0, 1, 2, 3].map(k => geo(idx(K / 4 + (k & 1), K / 4 + (k >> 1)))); this.levels = [];
    const vs = /* glsl */`uniform vec3 uLv;out vec3 vW;out float vDist;void main(){vec2 g=position.xz,p=uLv.xy+g*uLv.z;vec2 c=abs(g-${K / 2}.)/${K / 2}.;float m=smoothstep(.72,.94,max(c.x,c.y));vec2 od=fract(g*.5)*2.;vec2 q=p-od*uLv.z*m;float d=distance(q,uCam.xz);float h=macroH(q);h+=cragE(q,h)+detH(q)*(1.-smoothstep(20.,60.,d));vW=vec3(q.x,h,q.y);vDist=d;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`;
    const fs = /* glsl */`in vec3 vW;in float vDist;
    /* 枯草屑：每格一根，方向、長度、彎度、顏色各自亂數；壓在下面的邊上有一道暗影 */
    vec3 litter(vec3 c,vec2 p,float S,int sd){vec2 g=p/S,i0=floor(g);float aw=max(fwidth(p.x),fwidth(p.y)),top=-1.;vec3 o=c;float dk=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){ivec2 q=ivec2(i0)+ivec2(x,y);vec4 h=h4i(q+ivec2(sd*517,sd*131));if(h.w<.10||h.w<top)continue;vec2 d=(g-vec2(q)-.15-.7*h.xy)*S;float a=h.z*6.2832,u=dot(d,vec2(cos(a),sin(a))),k=fract(h.w*17.3),v=dot(d,vec2(-sin(a),cos(a)))+(k-.5)*u*u*14.;float L=S*(.35+.50*fract(h.w*7.7)),w=(.0012+.0030*k*k)*(1.-.6*abs(u)/L);float m=(1.-smoothstep(w-aw*.5,w+aw*.5,abs(v)))*step(abs(u),L);dk=max(dk,(1.-smoothstep(w,w+.004,abs(v+.002)))*step(abs(u),L)*.55);if(m>.01){vec3 s=mix(vec3(.115,.082,.042),vec3(.34,.27,.145),pow(fract(h.w*31.),1.6));s=mix(s,mix(vec3(.10,.115,.040),vec3(.085,.135,.030),fract(h.w*53.)),step(.56,k)*.8);o=mix(c,s*(.75+.5*abs(u)/L),m);top=h.w;}}return top>0.?o:c*(1.-dk);}
    /* 遠坡的草叢顆粒：草是直立的，掠射看過去一叢仍是一叢，不會像地面花紋那樣壓扁。所以沿視線方向拉長 6 倍取樣，
       投影後剛好是幾像素大的顆粒；八個固定方位、兩個倍頻之間混合，花紋釘在地上不會游動。la、lb：一像素的橫向與縱深寬度 */
    float sward(vec2 p,float la,float lb){vec2 v=p-uCam.xz;float th=atan(v.y,v.x)*8./PI,i0=floor(th),f=th-i0,o=log2(max(la*13.,8.)),o0=floor(o),of=o-o0,s=0.;for(int k=0;k<2;k++)for(int j=0;j<2;j++){float A=(i0+float(k))*PI/8.,S=exp2(o0+float(j));vec2 e=vec2(cos(A),sin(A)),q=vec2(dot(p,e)/(S*6.),dot(p,vec2(-e.y,e.x))/S)+e.yx*3.7;s+=(k==0?1.-f:f)*(j==0?1.-of:of)*(textureLod(tN,q,max(0.,log2(512.*max(la*1.1/S,lb*.30/(S*6.))))).r-.5);}return s;}
    /* 岩層的塊體：厚薄不一的層、直向節理把每層切成塊；凸出的層上緣受光長草、下緣投影到下一層。回傳 (明暗倍率, 橫向法線, 縱向法線, 台階長草) */
    /* 邊界的扭曲只取低頻：緩坡上高頻雜訊會讓層線自己圈成一個個小環 */vec4 ledge(vec2 s,float w){float lw=log2(512.*w);float y=(s.y+(nzL(s/41.,max(4.,lw-5.4)).r-.5)*2.2+(nzL(vec2(s.x/9.,s.y/5.),max(5.2,lw-2.3)).g-.5)*.80+s.x*.10)/2.1,L=floor(y),f=y-L;float n=floor(1.+h1(pcg(uint(int(L)+9000)))*2.99),fn=f*n,sb=floor(fn);f=fn-sb;float th=2.1/n;uint id=uint(int(L)*4+36000)+uint(sb);bool lst=sb>=n-1.;uint up=lst?uint(int(L)*4+36004):id+1u;
      float P0=h1(pcg(id)),P1=h1(pcg(up)),bw=mix(.9,3.1,h1(id+771u))*mix(1.,.62,n*.33);float x=s.x/bw+P0*37.+/* 節理是直的裂面：左右錯動只跟著橫向走，上下幾乎不變，不然會畫成蛇行的線 */(nzL(vec2(s.x/2.3,s.y/13.),max(4.8,lw-1.2)).b-.5)*.8+(nzL(vec2(s.x/11.,s.y/47.),max(5.2,lw-4.)).a-.5)*2.4,c=floor(x),g=x-c;float R=h1(pcg(uint(int(c)+5000)*7919u+id)),R2=h1(pcg(uint(int(c)+5000)*104729u+id));
      float yy=(1.-f)*th+(nzL(s/.9,max(4.3,lw+.15)).r-.5)*.30,tp=1.-smoothstep(.0,.13+w,yy),sh=1.-smoothstep(.0,.42+w,yy),d=P1-P0+(R-.5)*1.1,ex=min(g,1.-g)*bw+(nzL(s/.7,max(4.,lw+.5)).g-.5)*.12,jv=nzL(s/1.9+.4,max(4.,lw-.9)).a,jt=(1.-smoothstep(.0,.018+.085*smoothstep(.42,.66,jv)+w,ex))*smoothstep(.30,.75,R2)*smoothstep(.30,.56,jv)*min(1.,.07/w);
      return vec4((.80+.36*R)*(1.-.58*sh*smoothstep(-.05,.45,d))*(1.-.66*jt)*(1.+.35*tp*smoothstep(.05,.4,-d)),(R2-.5)*1.1,(R-.5)*.5+1.5*tp*smoothstep(.0,.35,-d)-1.1*sh*smoothstep(.0,.4,d),tp*smoothstep(.1,.45,-d));}
    void main(){float wz=0.;vec2 p=vW.xz;
#ifdef NOPATCH
     {vec2 v=(p-uIh.xy)/uIh.z*.5+.5;if(uIh.w<.5||min(v.x,v.y)<.01||max(v.x,v.y)>.99||textureLod(tIH,v,0.).a>1.)discard;}
#else
     if(vW.y>640.&&southPort(p,.126))discard;
     if(uIh.w>.5&&max(abs(p.x-uIh.x),abs(p.y-uIh.y))<uIh.z+80.){vec4 it;float lm=isleP(p,it)?mix(9.,1.,smoothstep(.945,.965,it.a)):9.;if(abs(vW.y-macroH(p))>lm)discard;}
#endif
     float pa,pb;{float a=length(dFdx(p)),b=length(dFdy(p));pa=min(a,b);pb=max(a,b);gF=log2(512.*max(min(a,b)*2.,max(a,b)*.3)+1e-6);}vec4 cv=cover(p);float wkp=gWk;vec3 N0=groundN(p);float dist=distance(vW,uCam);float dry;vec3 g=grassCol(p,cv,dry);
     /* 遠看的草原：幾十公尺的草色斑塊到處一樣大、一樣強，從山上看像迷彩布。遠處改由大尺度主導：高處與陡坡乾黃、低處濕綠，有的草場平整、有的才斑駁 */
     float mk=1.,vf=smoothstep(.925,.98,N0.y);/* 只管平緩的谷地；山坡的顆粒要留著，回望時才讀得出山有多大 */{float fr=smoothstep(520.,1300.,dist)*vf;if(fr>0.){vec4 b0=nzL(p/420.,0.),b1=nzL(p/1450.+.37,0.),b2=nzL(p/690.+.71,0.);float hl=cv.g-.45,d2=sat(.20+(b0.r-.5)*2.2+(b1.g-.5)*2.6+(b2.a-.5)*1.1-hl*1.5+(1.-N0.y)*1.6);vec3 gb=mix(vec3(.056,.100,.024),vec3(.108,.138,.036),smoothstep(.0,.5,d2));gb=mix(gb,vec3(.205,.182,.078),smoothstep(.45,1.,d2)*.80);gb*=.86+.30*b2.r;float rg=smoothstep(.44,.62,b1.b*.45+b2.g*.55);mk=mix(1.,mix(.30,1.,rg),fr);g=mix(g,gb,fr*mix(.92,.40,rg)*smoothstep(.05,.14,cv.r));}}
     vec4 a=nz(p/3.1),b=nz(p/.83+.3),m=nz(p/37.);
     float pathD=cv.r*12.;float ed=(m.r-.5)*1.4+(a.g-.5)*.9;float path=bareK(p,pathD,max(0.,gF-2.))*.94;
     vec3 soil=mix(vec3(.105,.074,.046),vec3(.185,.140,.092),a.r)*(.72+.5*b.g);if(path>.01&&dist<30.){/* 土是一粒一粒的，不是抹平的泥 */vec4 g1=nz(p/.37),g2=nz(p*mat2(.8,.6,-.6,.8)/.093);float cr=smoothstep(.34,.70,g1.b*.50+g2.g*.50);soil*=mix(mix(.74,1.22,cr)*(.74+.52*g1.r),1.,smoothstep(9.,26.,dist));vec3 q=cobble(soil,p,.045,.10+.22*a.g*a.g);q=cobble(q,p+5.3,.11,.09);soil=mix(q,soil,smoothstep(14.,30.,dist));}
     float far=smoothstep(14.,70.,dist);
     // 遠處的草坡：草葉平均色＋成叢明暗＋迎光草尖
     float tk=tuftK(p,-1.),c3=nz(p/.6).a;float tuft=(c3-.5)*.8*(1.-smoothstep(40.,160.,dist));
     {float ru=rush(p,cv);if(ru>0.)g=mix(g,rushCol(p,cv).rgb,ru*.80);}g=wornTint(g,wkp);g*=1.+.75*sat(wkp*1.6)*smoothstep(500.,1500.,dist);/* 從島上回望：自己騎出來的線要比坡面亮 */float gu=mix(gust(p),.42,.75*smoothstep(600.,1500.,dist)),nv0=sat(dot(N0,normalize(uCam-vW)));g=mix(g,dot(g,vec3(.35,.5,.15))*vec3(1.16,1.18,.86),gu*.30*far);vec3 gr=g*1.16*(mix(.95,mix(.60,1.30,tk),mix(1.,.30,smoothstep(220.,900.,dist)))+tuft)*(1.+.66*(gu-.42)*far)*(1.+.45*pow(1.-nv0,4.)*far);/* 從高處往下看，草叢顆粒本來就看不到側面，要比平視時淡 */float sw=dist>380.?sward(p,pa,pb)*smoothstep(380.,900.,dist)*mk*mix(1.,.42,smoothstep(.10,.34,nv0)*smoothstep(500.,1000.,dist)*vf):0.;gr=mix(gr,vec3(.31,.255,.135)*(.78+.44*tk),(1.-smoothstep(.055,.13,cv.r))*mix(smoothstep(25.,180.,dist)*.66,.94,smoothstep(320.,1300.,dist)));/* 草徑遠看是一條淡色的線 */gr*=max(.4,1.+mix(2.9,1.9,smoothstep(2500.,7000.,dist))*sw);float slope=1.-N0.y;float rock=rockK(p,slope,dist);{/* 島緣：草皮厚厚地垂過邊，不是一圈灰白的石帶 */vec4 it;if(isleP(p,it)){float rm=smoothstep(.950,.975,it.a),an=atan(p.y-uIh.y,p.x-uIh.x)*400.,s1=nz(vec2(an/9.,vW.y/21.)).r,s2=nz(vec2(an/2.3,vW.y/8.)).g;rock*=1.-rm*smoothstep(.70,.45,s1);gr*=mix(1.,.30+.75*s1*s1+.55*s2,rm);}}
     float cover0=mix(.30,.96,far)*(.55+.45*smoothstep(.1,.5,cv.b));float lt=nz(p*mat2(.8,.6,-.6,.8)/vec2(.42,.13)).r*.4+nz(p*mat2(.5,-.866,.866,.5)/vec2(.36,.11)+.4).a*.35+nz(p*mat2(.3,.954,-.954,.3)/vec2(.21,.034)).r*.25;float tall=smoothstep(.10,.45,cv.b);if(far<.99){/* 近處：草短或草疏時，地表看得一清二楚。上面那組一輪只有 3～40 公分，會重複成布紋，所以換成一輪 1～2.6 公尺、走向彎來彎去的草絲 */vec2 w=(vec2(nz(p/2.9).r,nz(p/3.7+.3).g)-.5)*1.1+(vec2(nz(p/.9).g,nz(p/.8+.6).r)-.5)*.16,q=p+w;float l2=nz(q*mat2(.8,.6,-.6,.8)/vec2(2.6,.74)).a*.42+nz(q*mat2(.5,-.866,.866,.5)/vec2(2.1,.62)+.4).a*.33+nz(q*mat2(.3,.954,-.954,.3)/vec2(1.3,.36)).b*.25;l2=.5+(l2-.5)*1.7+(nz(p/1.3+w*.3).b-.5)*.20+(nz(p/3.1).r-.5)*.24;lt=mix(l2,lt,far);}
     float nr=1.-smoothstep(1.5,7.,dist);vec3 th=mix(vec3(.040,.036,.018),vec3(.175,.140,.070),smoothstep(.36,.66,lt));
     if(nr>0.){vec3 lit=mix(vec3(.034,.027,.016),vec3(.062,.047,.028),b.g)*(.55+.8*nz(p/.31).a);lit=litter(lit,p,.050,1);lit=litter(lit,p*mat2(.8,.6,-.6,.8),.105,2);lit=litter(lit,p*mat2(.34,-.94,.94,.34)+.03,.078,3);lit=litter(lit,p*mat2(-.5,.866,-.866,-.5),.062,4);/* 高草底下整片壓暗後，只剩一塊深色地板：讓亮的草屑更亮、暗的縫更暗，平均不變 */float ll=dot(lit,vec3(.3,.6,.1));lit*=mix(1.,clamp(.45+ll*11.,.55,3.4),tall);th=mix(th,lit*1.25*mix(vec3(.80,1.22,.62),vec3(.92,1.08,.85),tall),nr);}th=mix(th,g*mix(.28,1.45,smoothstep(.36,.64,lt)),.72*(1.-tall)*(1.-.62*nr));th*=mix(1.,.55,tall);/* 貼近時看得到真的草葉與草屑，不必再混平均草色，那會把草屑的明暗沖平 */cover0*=1.-.85*nr*tall*(1.-path);vec3 alb=mix(mix(th,soil*.62,path),gr,cover0);alb=mix(alb,soil,path*mix(1.,.65,far));
     float fl=cv.a;if(fl>.2){vec4 fc=bloomC(p,fl);alb=mix(alb,fc.rgb*.62,fc.a*far);}
     /* 岩面：陡坡從上往下投影會拉成斑馬紋，改從側面兩個方向取樣；層理橫著走，裂縫與苔往下 */vec3 rk=vec3(.2);vec3 rn=vec3(0);if(rock>.01){float wx=smoothstep(.35,.65,abs(N0.x)/(abs(N0.x)+abs(N0.z)+1e-4));vec2 s1=vec2(p.y,vW.y*1.25),s2=vec2(p.x+3.7,vW.y*1.25);vec4 ra=mix(nz(s2/4.1),nz(s1/4.1),wx),rb=mix(nz(s2/1.05),nz(s1/1.05),wx),rc=mix(nz(s2/17.),nz(s1/17.),wx);{/* 一公里外一格像素就有半公尺，四公尺一輪的貼圖會排成格子；改用大尺度的同一套紋理接手 */float ff=smoothstep(220.,700.,dist);if(ff>0.){ra=mix(ra,mix(nz(s2/67.+.3),nz(s1/67.+.3),wx),ff);rb=mix(rb,mix(nz(s2/29.+.7),nz(s1/29.+.7),wx),ff);rc=mix(rc,mix(nz(s2/211.),nz(s1/211.),wx),ff);}}float wy=(rc.b-.5)*9.+(ra.r-.5)*1.6;float bed=mix(nz(vec2(s2.x/19.,(s2.y+wy)/5.3)).g,nz(vec2(s1.x/19.,(s1.y+wy)/5.3)).g,wx)*.55+rb.a*.45,ck=1.-smoothstep(.0,.055,abs(ra.g-.5+(rb.b-.5)*.22));rk=mix(vec3(.115,.108,.098),vec3(.285,.268,.235),sat(ra.r*.55+rc.g*.55+(bed-.5)*1.1-.05))*(.55+.9*rb.r)*(1.-.55*ck*smoothstep(180.,520.,dist));/* 近看的裂縫交給層理的節理；雜訊等高線的裂紋會圈成蜂巢，像乾掉的泥 */rk=mix(rk,vec3(.105,.112,.055)*(.7+.7*rb.g),smoothstep(.50,.66,rc.r*.6+ra.b*.4)*.75);vec2 q=vec2(ra.a-.5+(rb.a-.5)*.7,bed-.5+(rb.g-.5)*.6);rn=vec3(mix(q.x,0.,wx),q.y*.8,mix(0.,q.x,wx))*1.1;
      float lf=1.-smoothstep(180.,520.,dist);if(lf>.01){float w=max(.02,dist*.0011);vec4 l=wx<.5?ledge(vec2(p.x,vW.y),w):ledge(vec2(p.y,vW.y),w);float lo=smoothstep(.30,.62,rc.b*.6+ra.g*.4+.12);/* 近看再碎一層：大層裡面是一片片二三十公分的薄層與小塊 */float l2=1.-smoothstep(28.,75.,dist);if(l2>.01){vec2 sm=vec2((wx<.5?p.x:p.y)*1.7,vW.y*3.3)+vec2(17.3,5.1);vec4 k=ledge(sm,w*3.3);float br=mix(.38,1.,smoothstep(.40,.60,rc.g*.7+ra.b*.3))*l2;k.x=mix(k.x,.92,.30);l.x*=mix(1.,k.x*1.08,br);l.x=mix(l.x,l.x*l.x*1.06,.45*l2);l.yz+=k.yz*vec2(.62,.70)*br;l.w=max(l.w,k.w*.35*br);rk=mix(rk,mix(vec3(.135,.127,.116),vec3(.212,.196,.170),smoothstep(.35,.65,rc.g))*(.72+.56*ra.r),.62*l2);/* 石頭表面的粗粒與小坑：靠顏色，不靠法線，逆光時才不會像抹平的黏土 */float g0=mix(nz(s2/.47),nz(s1/.47),wx).g*.52+mix(nz(s2/.13+.3),nz(s1/.13+.3),wx).b*.48;rk*=mix(1.,mix(.60,1.34,smoothstep(.34,.66,g0))*(.80+.40*smoothstep(.3,.7,rb.b)),l2*mix(.18,.78,smoothstep(.40,.60,rc.r*.45+ra.a*.55)));}l=mix(vec4(1.,0.,0.,0.),l,lf*mix(.86,1.,lo));rk=mix(rk,vec3(dot(rk,vec3(.3,.6,.1)))*vec3(1.05,1.,.92),.35*lf);rk*=mix(vec3(1.),vec3(1.16,1.02,.84),.6*lf)*l.x*1.12;rn+=(wx<.5?vec3(l.y,l.z,0.):vec3(0.,l.z,l.y))*.85;rk=mix(rk,g*.9*(.6+.8*rb.g),l.w*smoothstep(.35,.6,ra.b+.12)*.85);}}alb=mix(alb,rk,rock);
     vec3 zone=groundZone(p);float wd=zone.x+(a.g-.5)*1.6+(b.r-.5)*.6;float bank=1.-smoothstep(-.5,1.5,wd);vec2 pr=p*mat2(.6,.8,-.8,.6);float pz=nz(p/5.3).g,p1=smoothstep(.56,.74,nz(p/4.1).b)*smoothstep(.46,.56,pz),p2=smoothstep(.52,.72,nz(pr/1.5).b)*smoothstep(.40,.54,nz(p/2.9+.4).r),p3=smoothstep(.50,.72,nz(p/.62).b)*.55;vec3 peb=mix(mix(vec3(.13,.112,.085),vec3(.25,.218,.170),a.r),mix(vec3(.15,.15,.145),vec3(.37,.345,.31),nz(pr/2.2).a),max(p1,max(p2*.9,p3)))*(.72+.5*b.g);alb=mix(alb,peb,bank*.92);{float nb=bank*smoothstep(30.,10.,dist);if(nb>.01){float sp=smoothstep(.36,.62,nz(p/3.3).g*.6+nz(p/9.).b*.4),lo=smoothstep(1.4,-.2,wd);vec3 q=cobble(alb,p,.060,.18+.50*sp*lo);q=cobble(q,p+3.1,.125,.10+.52*sp*lo);q=cobble(q,p+7.7,.27,.04+.22*sp);alb=mix(alb,q,nb);}}float wetK=1.-smoothstep(-.2,.9,wd);alb*=mix(1.,.55,wetK);
     float d2=length(p);float mt=smoothstep(3000.,6000.,d2);float forest=smoothstep(.48,.62,nz(p/2300.).r*.7+nz(p/610.).g*.3)*smoothstep(1700.,2600.,d2);alb=mix(alb,vec3(.028,.046,.018)*(.7+.8*nz(p/190.).g),forest*.85);
     float snow=smoothstep(820.,1150.,vW.y+ (nz(p/1500.).r-.5)*500.-slope*600.);alb=mix(alb,mix(vec3(.20,.19,.18),alb,.4),smoothstep(420.,760.,vW.y)*smoothstep(2100.,3000.,d2));alb=mix(alb,vec3(.75),snow);
     vec3 n=N0;float bump=(1.-smoothstep(50.,260.,dist));vec2 e=vec2(.35,0.)*(1.+dist*.02);float s0=nz(p/5.).r;vec2 dn=vec2(nz((p+e.xy)/5.).r-s0,nz((p+e.yx)/5.).r-s0);n=normalize(n-vec3(dn.x,0.,dn.y)*2.1*bump*(1.-path*.4)*mix(.14,1.,smoothstep(.06,.17,cv.r))/* 路面沒有草蓋著，低太陽下假起伏會變成一塊塊黑斑 */*(1.-.65*bank)*(1.-.9*rock)+rn*rock*(1.-smoothstep(150.,600.,dist)));{/* 坡面照得到太陽，假起伏就不該讓它整塊沒光：低太陽下短草之間會變成一攤攤黑漬 *//* 岩面也一樣：太陽擦過去時，每塊石頭不是全亮就是全黑，會拼成木瓦 */float n0=dot(N0,uSunDir),nl=dot(n,uSunDir);n=normalize(n+uSunDir*(mix(max(nl,.62*n0),n0+(nl-n0)*mix(.26,1.,smoothstep(.05,.30,n0)),rock)-nl));}
     {/* 碎石：灰白的小石子散在土上；濕草：發暗、帶水光 */vec2 lw=zone.yz;if(uIh.w>.5&&vW.y>600.)lw=vec2(0);float ls=smoothstep(.30,.72,lw.x+(a.g-.5)*.9+(b.r-.5)*.4+(m.r-.5)*.3)*(1.-rock);if(ls>.01){vec3 gb=mix(vec3(.17,.150,.120),vec3(.33,.305,.262),b.r*.7+a.b*.3);if(dist<40.){vec3 q=cobble(gb*.62,p,.055,.62);q=cobble(q,p+3.7,.13,.34);q=cobble(q,p+9.1,.26,.10);gb=mix(q*1.25,gb,smoothstep(16.,40.,dist));}/* 遠看不能是一塊灰色鋪面：石子之間都是土與草屑 */gb=mix(gb,mix(soil*1.15,gr,.30+.35*a.b)*(.80+.45*b.b),.72*smoothstep(18.,75.,dist));alb=mix(alb,gb,ls*.92);}wz=smoothstep(.12,.82,wetGrass(lw.y,wkp)+(b.g-.5)*.25)*(1.-rock);alb*=1.-.34*wz;}
     vec3 L=uSunDir,V=normalize(uCam-vW);float gt=(1.-path)*(1.-rock)*(1.-bank);
     Surf s;s.alb=alb;s.n=normalize(mix(n,vec3(0,1,0),.25*gt*far));s.rough=mix(.95,mix(.52,.80,smoothstep(5.,40.,distance(vW,uCam))),wetK);/* 遠處的濕礫石不能像鏡面，逆光會整條死白 */s.rough=mix(s.rough,.47,wz*(1.-smoothstep(25.,87.,dist)));s.alb*=1.-uRn*mix(.12,.42,rock);s.rough=mix(s.rough,.38,uRn*rock*.8);s.metal=0.;s.ao=mix(.55+.35*b.g,1.,far);s.emi=vec3(0);s.trans=g*vec3(1.1,1.25,.5)*gt*far*.8*(.35+.65*pow(sat(dot(-V,L)),2.));
     vec4 trp=vec4(0);if(max(abs(p.x-uTramp.x),abs(p.y-uTramp.y))<44.)trp=texture(tTramp,p*uTramp.z);
     if(trp.w>.01){
       float cut=smoothstep(.85,1.85,trp.w),printK=sat(trp.w)*(1.-far)*(1.-.87*rock)*(1.-wetK);
       vec3 rut=mix(s.alb*.50,soil*(.39+.34*b.g),.62+.38*cut);
       s.alb=mix(s.alb,rut,printK*(.82+.18*cut));
       s.ao*=1.-.22*printK;
     }
     float fsh=farShade(vW);s.ao*=mix(.68,1.,fsh);/* 島與雲的影子裡，頭頂的天光也被擋掉一部分 */s.shade=fsh*csm(vW,N0,dist)*(far*gt>.01?mix(1.,relief(p),far*gt*smoothstep(.10,.30,cv.b)):1.);{/* 高草底下的地面曬不太到太陽。畫質低時草疏，露出來的地會一塊亮一塊暗，所以壓得更暗、更接近草色 */float th0=uTramp.w,dk=(1.-.7*trp.z*(1.-.8*th0))*tall*(1.-path)*(1.-bank)*(1.-far);s.alb=mix(s.alb,g*mix(.22,1.25,smoothstep(.40,.62,lt)),.66*th0*dk);/* 帶著草絲的紋理，不然是一塊綠氈 */s.ao*=mix(1.,mix(.60,.95,th0),dk);s.shade*=mix(1.,mix(.50,.30,th0),dk);/* 低畫質的草只長到 420 公尺，再過去只剩地表，要壓暗一點才接得上 */s.alb*=1.-.36*smoothstep(.7,1.,th0)*smoothstep(290.,430.,dist)*(1.-.7*smoothstep(900.,2600.,dist));}
     // 低窪和車轍積水，裸地的水膜比草根亮。沿地表原有凹凸，陡坡只著濕色。
     if(wz+uRn>.01 && dist<48.){
       float wet=max(wz,.51*sqrt(uRn)*(1.-rock))*(1.-smoothstep(22.,48.,dist));
       float low=a.b*.41+b.g*.24+m.b*.28+.09*path+.17*sat(trp.w)-.08*tall+.18*(lt-.45);
       float film=smoothstep(.43,.67,low);
       film*=wet*(1.-smoothstep(.05,.24,slope))*(1.-bank);
       s.alb*=mix(vec3(1),vec3(.73,.83,.94),wet*(1.-.70*uNight))*(1.-.16*film);
       s.rough=mix(s.rough,.27+.21*lt,film);
       s.n=normalize(mix(s.n,N0,.77*film));
       s.emi+=ambient(vec3(0,1,0))*vec3(.72,.89,1.)*(.016+.080*sq(1.-sat(dot(N0,V))))*film*s.ao;
     }
     // 輪印、砂礫間的積水只在緩坡上反光。水窪邊界跟土石和草根走。
     if(uDew>0. && p.y>510. && dist<42.){
       float damp=uDew*smoothstep(510.,870.,p.y)*(1.-smoothstep(19.,42.,dist))*(1.-smoothstep(.006,.046,slope))*(1.-rock);
       float low=a.b*.64+m.b*.32+b.g*.12-.16*tall+.04*path;
       float film=damp*smoothstep(.49,.67,low);
       s.alb*=1.-.42*film;
       s.rough=mix(s.rough,.19,smoothstep(.49,.96,film)*(.67+.33*lt));
       s.n=normalize(mix(s.n,vec3(0,1,0),.91*film));
     }
     // 觀景台在山的背光側。壓平的草梗帶出暖色，連最細的那條也沿用玩家存下的車轍。
     float lookout=(1.-smoothstep(32.,61.,distance(uCam,vec3(-695.,604.,-154.))))*smoothstep(405.,900.,dist);
     s.alb+=vec3(.256,.172,.065)*smoothstep(.041,.439,wkp)*lookout*(.65+.471*b.g);
     vec3 c=light(s,vW)+bounce(rk,s.n,fsh)*rock*(1.-uRn*.3);
     // 斜陽在濕地的亮點保留土色與輪跡。
     if(wz>.01)c=mix(c,glint(c),wz);
     // 逆光草尖的亮邊（遠坡）
     float amber=uLeafLight.y*.70;
     c+=g*mix(vec3(1.2,1.15,.60),vec3(1.49,1.03,.46),amber)*uSunCol*s.shade*gt*far*pow(sat(dot(-V,L)),5.)*.30*(.5+tuft);
     c+=pulse(p)*(dot(g,vec3(.33))*.4+g*.9);oC=vec4(aerial(c,vW),1.);}`;
    for (let l = 0; l < LV; l++) { const mt = worldMat({ vs, fs, uniforms: { uLv: { value: new THREE.Vector3() } } }); const m = new THREE.Mesh(l ? this.rings[0] : this.full, mt); m.frustumCulled = false; m.renderOrder = 100 + l; this.levels.push(m); this.group.add(m); }
    /* 登島時島的範圍改畫島面，正下方的谷地另外鋪一張，從島緣往下看才不會是空的 */this.under = new THREE.Mesh(this.full, worldMat({ vs, fs, defines: { NOPATCH: 1 }, uniforms: { uLv: { value: new THREE.Vector3(U.uIh.value.x - 512, U.uIh.value.y - 512, 8) } } })); this.under.frustumCulled = false; this.under.renderOrder = 112; this.under.visible = false; this.group.add(this.under);
  }
  update(cam, rim = false) { const ih = U.uIh.value; this.under.visible = !rim && ih.w > .5; this.under.material.uniforms.uLv.value.set(ih.x - 512, ih.y - 512, 8); let px = 0, pz = 0; for (let l = 0; l < LV; l++) { const c = C0 * 2 ** l, m = this.levels[l], cx = Math.floor(cam.x / (2 * c)) * 2 * c, cz = Math.floor(cam.z / (2 * c)) * 2 * c; m.visible = !rim || l <= 4; m.material.uniforms.uLv.value.set(cx - K / 2 * c, cz - K / 2 * c, c); if (l) m.geometry = this.rings[(px - cx >= c ? 1 : 0) + (pz - cz >= c ? 2 : 0)]; px = cx; pz = cz; } }
}
