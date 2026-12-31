// 島裡沒有一整片天光。依天井、窗、廊燈與路面的相對位置算照度，不放大量點光源。
import * as THREE from 'three';
import { U, worldMat } from '../render/glsl.js';
export function cityMat(u, glass = false) {
  return worldMat({
    uniforms: { ...u, uExposure: U.uExposure }, side: THREE.DoubleSide,
    transparent: glass, depthWrite: !glass,
    vs: /* glsl */`in vec3 aCol,aWalk;in float aE;
      out vec3 vW,vN,vC;out vec4 vP;flat out float vE;
      void main(){vec4 w=modelMatrix*vec4(position,1.);
        vW=w.xyz;vN=mat3(modelMatrix)*normal;vC=aCol;vP=vec4(aWalk,aWalk.y);vE=aE;
        if(aE==39.){
          float t=uTime*5.816+position.x*.361-aWalk.y*6.155;
          w.x+=aWalk.y*.184*sin(t);
          w.y+=aWalk.y*(.053*sin(t*.743)+.03*cos(t+aWalk.z));
          vW=w.xyz;
        }
        // 推門的燈照在實際位置。w 保留門扇原來的橫座標，磨痕和銅圈隨門一起退。
        if(aWalk.x<9.)vP.y+=dot(modelMatrix[3].xz,vec2(-.425075,-.905158));
        gl_Position=projectionMatrix*viewMatrix*w;}`,
    fs: /* glsl */`in vec3 vW,vN,vC;in vec4 vP;flat in float vE;
      uniform float uExposure,uStill;uniform vec3 uHeart;uniform vec4 uRooms,uGuide,uLoad,uWheel,uShades[8];uniform vec3 uLightwell[4];uniform vec4 uHoist;uniform sampler2D tInk;
      float ridge(float x,float w){return (1.-smoothstep(w,w+fwidth(x)+.001,abs(x)))*sat(w*2./max(.001,fwidth(x)));}
      float rod(vec2 p,vec2 a,vec2 b,float r) {
        vec2 v=b-a; return length(p-a-v*sat(dot(p-a,v)/dot(v,v)))-r;
      }
      // 毛玻璃後的剪影。住戶從屋內走到窗邊，停下來看車。輪廓越靠近紗窗越清楚。
      float observer(vec2 p,float m) {
        float stepIn=smoothstep(-26.,-6.,uGuide.w-m), shoulder=sin(m*19.43);
        p.x+=(1.-stepIn)*.89+.181*shoulder+.028*sin(uTime*.7+m);
        p.y-=.052*sin(uTime*.82+m)+.15*shoulder;
        float neck=1.97+shoulder*.132;
        float listen=smoothstep(-8.,.73,uGuide.w-m);
        float f=length((p-vec2(.089-.132*listen,neck+.196))*vec2(1.28,1.))-.197;
        f=min(f,rod(p,vec2(-.133,neck-.264),vec2(.122,neck-.251),.097));
        f=min(f,length((p-vec2(-.032,1.168))*vec2(1.,.582))-.201);
        f=min(f,rod(p,vec2(.016,neck),vec2(0.,1.38),.108));
        f=min(f,rod(p,vec2(0.,neck-.225),vec2(-.044,.996),.163));
        f=min(f,rod(p,vec2(.055,neck-.277),vec2(.235,1.362),.063));
        f=min(f,rod(p,vec2(.22,1.38),vec2(.437,1.504),.052));
        f=min(f,rod(p,vec2(.446,1.605),vec2(.61,.054),.027));
        f=min(f,rod(p,vec2(-.155,neck-.302),vec2(-.25,1.042),.059));
        f=min(f,rod(p,vec2(-.134,1.02),vec2(-.233,.093),.065));
        f=min(f,rod(p,vec2(.056,1.035),vec2(.121,.057),.062));
        return (.46+.38*stepIn)*(1.-smoothstep(-.054,.041+.091*(1.-stepIn)+fwidth(p.x),f));
      }
      // 住家玻璃後面還有窗紗、吊燈與桌邊的雜物。只透出貼近窗的輪廓。
      vec3 shadeRoom(vec2 p,float m,vec3 paper) {
        vec4 r=h4i(ivec2(int(m*3.),41));
        if(r.b>.48)p.x=-p.x;
        float x=p.x-(.941+.885*r.r);
        float h=p.y-(2.427+.551*r.g);
        float shelf=1.-smoothstep(.008,.116,abs(p.y-.926)-.035);
        float q=abs(mod(p.x,.381)-.191);
        float jars=max(p.y-1.177-r.g*.14,q-.119);
        jars=max(jars,.94-p.y);
        float stuff=max(shelf,1.-smoothstep(-.026,.128,jars));
        float low=step(.376,r.g)*smoothstep(.59,.96,-p.x)*stuff;
        float chain=1.-smoothstep(.012,.077,abs(x));
        float lamp=max(abs(h)-.094,abs(x)-.221+.83*h);
        float shade=(1.-smoothstep(-.021,.068,lamp))+.63*chain*smoothstep(.0,.18,h);
        float bulb=exp(-sq(x*1.711)-sq(1.784*(h+.136)));
        float slat=1.-smoothstep(.013,.083,abs(fract(.1+r.r-3.1*p.y)-.5));
        float open=step(.22,r.a);
        float cover=smoothstep(1.108,2.627,abs(p.x));
        float hem=1.-.344*smoothstep(2.493,3.957,p.y);
        float glow=.35+.65*exp(-sq((p.x-r.b+.5)/2.12)-sq((p.y-1.942)/1.637));
        paper*=hem*glow*(1.-.23*cover-.44*low-.19*slat*cover-.48*open*shade);
        paper+=open*bulb*vec3(1.,.633,.305)*(.382+.26*r.r);
        return paper;
      }
      float ripple(float s,float t) {
        float x=s-uGuide.x;
        return smoothstep(0.,.133,t)*(1.-smoothstep(4.32,5.,t))*smoothstep(-2.,0.,x)*smoothstep(-.55,.22,t*17.-x)*exp(-.38*max(0.,t-x/17.));
      }
      void main(){
        if(vE==24. && uLoad.y<.5) discard;
        if (vE==15.) { oC=vec4(.009,.012,.015,vC.r); return; }
        vec3 V=normalize(uCam-vW),N=normalize(vN); if(dot(N,V)<0.)N=-N;
        float s=vP.x,L=vP.y,h=vP.z,d=distance(vW,uCam);
        float well=1.-smoothstep(uRooms.x-13.,uRooms.x+4.,s);
        float garden=smoothstep(uRooms.y-4.,uRooms.y+10.,s)*(1.-smoothstep(uRooms.z,uRooms.z+10.,s));
        float deck=smoothstep(uRooms.w-25.,uRooms.w+4.,s)*(1.-smoothstep(uRooms.w+45.,uRooms.w+57.,s));
        float hall=max(0.,1.-well-garden-deck);
        float lamp=exp(-sq((mod(s+4.5,9.)-4.5)/2.42));
        bool freight=s>=uRooms.x-9. && s<uRooms.y;
        vec4 source=uShades[int(clamp(floor((s-uRooms.x+9.)*8./(uRooms.y-uRooms.x+9.)),0.,7.))];
        vec3 toGlass=vP.xyz-source.xyz;
        if(freight){
          // 燈罩破損時中央透出的散光、牆面、地面反光一起熄掉。
          lamp=source.w*exp(-sq(toGlass.x/3.86)-sq(toGlass.y/5.14))*(1.-smoothstep(3.1,4.74,h));
        }
        vec3 amber=vec3(1.,.565,.246),blue=vec3(.46,.75,1.);
        float edge=abs(L),corner=mix(.43,1.,smoothstep(.02,.46,h+max(0.,3.24-edge)));
        float occ=corner*(1.-.45*exp(-sq((edge-3.14)/.29)-sq(h/.32)));
        float lit=sat(N.y*.42+.60);
        float upWell=exp(-abs(vW.y-665.)*.096);
        float bay=exp(-sq((mod(s+3.,8.)-4.)/2.43));
        float atWindow=smoothstep(-1.2,4.5,L);
        vec3 lightK=well*(blue*((.20+.52*lit)*(1.-.52*atWindow)+.51*upWell+.21*exp(-sq((L+3.2)/2.47)))+
            amber*(.12+.95*bay)*atWindow*(.31+.87*lit+.24*upWell))
          +hall*(vec3(.12,.145,.155)*(.52+.4*lit)+amber*(.17+.75*lamp)*(.27+.85*lit))
          +garden*(vec3(.86,1.,.77)*(.36+.86*lit)+vec3(.11,.16,.067))
          +deck*(vec3(.76,.86,.95)*(.42+.85*sat(-N.y))+.46*amber*(.30+lamp));
        vec2 uv=abs(N.y)>.64?vP.xy:abs(N.x)>.64?vW.zy:vW.xy;
        bool leaf=s>7.59&&s<8.24&&abs(vP.w)<3.32&&h>.01&&h<7.79;
        if(leaf)uv=vP.wz;
        vec4 m=nz(uv/3.1),w=nz(uv/.62),a=nz(uv/.094);
        vec3 al=vC*(.79+.27*m.r+.096*w.g+.066*a.a);
        float k=floor(vE+.001),metal=float(k==2.),floorK=float(k==1.||k==38.);
        float aperture=999.;
        if (garden>.001 && h<64.) {
          for(int i=0;i<4;i++)aperture=min(aperture,length(vW.xz-uLightwell[i].xy)-uLightwell[i].z);
          if(k==20. && aperture<-.047) discard;
          float gap=exp(-max(aperture,-1.)*.118);
          float frame=abs(mod(s+4.49,8.772)-4.386);
          float beam=mix(.602,1.,smoothstep(.13,1.167,frame));
          float daylight=.35+.42*gap+.43*exp(-sq((h-10.)/3.7));
          lightK*=mix(1.,daylight*(.735+.39*beam),garden);
          lightK+=garden*gap*lit*vec3(1.34,1.13,.65)*beam;
          float wet=exp(-sq((edge-3.4)/1.78))*(.18+.46*m.a);
          al*=1.-garden*wet;
        }
        vec2 cell=mix(vec2(2.6,1.3),vec2(1.8,1.06),floorK);
        vec2 q=(fract(uv/cell+.5)-.5)*cell;
        float cut=max(ridge(q.x,.007),ridge(q.y,.007));
        if(k==0.||floorK>.5||k==20.){
          vec4 H=h4(uvec2(ivec2(floor(uv/cell+.5))+ivec2(4000)));
          al*=1.08-.21*H.y;
          al*=1.-.62*cut-.18*smoothstep(.57,.83,nz(uv/vec2(.38,4.6)).g)*(1.-abs(N.y));
          al+=.034*max(ridge(q.x-.015,.01),ridge(q.y-.015,.01));
          if(k==1.){
            float blade=1.-smoothstep(.2,5.,s+(m.g-.5)*5.+(w.b-.5)*1.6-abs(L)*1.73);
            al=mix(al,vec3(.132,.148,.046)*(.47+.71*w.a+.31*a.g),blade);
          }
        }
        if(k==1. && s>17.){
          float repair=step(.852,h4(uvec2(ivec2(floor(uv/cell+.5))+ivec2(4000))).b);
          float worn=m.g*.43+.26*w.b+.31*a.g;
          al*=1.-repair*(.191+.26*smoothstep(.5,.74,worn));
          al*=.92+.12*worn+.13*smoothstep(.36,.64,nz(uv*vec2(.042,1.12)).g);
          float drip=well*smoothstep(.45,.66,worn)*smoothstep(1.12,2.82,-L);
          al*=1.-.54*drip;
          lightK+=drip*blue*(.27+.63*max(0.,-L-2.));
          // 彎道內側的遮蔭與跨梁影，越靠上層越窄。
          float bracket=abs(mod(s-35.8+4.502,9.006)-4.503);
          lightK*=1.-well*(.105+.19*upWell)*exp(-sq((bracket-L*.18)/.71));
        }
        if(well>.01&&s>22.){
          vec3 toCore=uHeart-vW;
          float attenuation=94./(71.+dot(toCore,toCore));
          float bounce=.25+.75*sat(dot(N,normalize(toCore)));
          lightK+=vec3(.33,.85,.96)*well*bounce*attenuation*(1.4+smoothstep(.4,3.1,-L));
        }
        if(freight){
          float angle=atan(toGlass.x,toGlass.y);
          float frame=mod(s-uRooms.x+9.,(uRooms.y-uRooms.x+9.)/8.);
          float slat=min(abs(frame-.6),abs(frame-8.895));
          lightK+=vec3(1.,.616,.265)*lamp*(.14+.906*lit)*(.865+.134*sin(angle*11.));
          lightK+=blue*(.182+.20*lit)*exp(-sq((h-.47)/1.16)-sq((edge-3.2)/.942));
          lightK*=1.-.45*exp(-sq(slat/.614))*smoothstep(2.3,5.1,edge);
          lightK+=vec3(.12,.256,.226)*exp(-abs(s-uRooms.y)*.126);
          if(k==1.){
            float tire=abs(abs(L)-1.032);
            al*=1.-.16*exp(-sq(tire/.18))*smoothstep(.36,.65,m.a);
            lightK*=.80+.22*smoothstep(.05,.21,abs(h-.05)+slat*.24);
          }
          occ*=1.-.39*exp(-sq((edge-5.41)/.43)-sq((h-.19)/.53));
          occ*=1.-.34*exp(-sq((edge-4.74)/.94)-sq((h-.05)/.214));
          if(k==31.&&source.w<.5) discard;
        }
        if(s>=uRooms.z && s<uRooms.w-10.){
          float bay=mod(s-uRooms.z-3.,10.)-5.;
          float side=smoothstep(.38,4.77,edge), pool=exp(-sq(bay/2.543));
          float chime=exp(-sq((s-uRooms.z-18.)/3.226)-sq((L-4.34)/2.46));
          lightK+=mix(vec3(.246,.477,.53),vec3(1.,.673,.343),.56+.43*sin(s*.23))*side*(.14+.86*pool)*(.387+.617*lit);
          lightK+=vec3(.18,.305,.394)*exp(-abs(s-uRooms.w+11.)*.056);
          lightK+=chime*vec3(.853,.593,.282)*exp(-sq((h-1.904)/1.278));
          occ*=1.-.564*exp(-sq((edge-4.32)/.837)-sq(h/.653));
          occ*=1.-.371*exp(-sq((abs(bay)-4.78)/.72))*side;
          occ*=1.-.361*exp(-sq((edge-4.159)/.51)-sq((h-.71)/.518));
          if(k==1.){
            // 溫室出口還留著兩道逐漸變乾的輪跡。往南走，日光先落在彎道外側。
            float wet=exp(-abs(s-uRooms.z)*.055)*smoothstep(.17,.7,w.a);
            float tires=exp(-sq((edge-.659+.185*sin(s*.38))/.133));
            al*=1.-wet*(.256*tires+.12+.28*side);
            float inlay=smoothstep(2.404,2.419,edge)*smoothstep(2.716,2.672,edge);
            al=mix(al,vec3(.072,.156,.14)*(.74+.49*m.r),inlay*.86);
            float arch=smoothstep(1.54,3.46,abs(bay-.42*L));
            lightK*=1.-.17*arch;
            lightK+=vec3(.442,.643,.865)*smoothstep(uRooms.w-36.,uRooms.w-12.,s)*smoothstep(1.85,-2.46,L);
          }
        }
        bool hoist=s>uHoist.x-8.69;
        if(hoist){
          float y=vW.y-uHoist.z, top=uHoist.y-vW.y;
          float pitch=(uHoist.y-uHoist.z)/6.;
          float bay=mod(y,pitch),door=exp(-sq((bay-3.71)/1.76));
          float slot=exp(-sq((bay-6.37)/1.132));
          float centre=smoothstep(4.7,1.573,edge);
          float front=exp(-sq((s-uHoist.x-5.55)/5.138));
          float shine=exp(-.104*max(0.,top));
          vec3 light=vec3(.143,.215,.274)*(.81+.403*lit);
          light+=vec3(.52,.781,.955)*shine*(.59+.91*lit);
          light+=amber*(.178+.881*door)*(.414+.725*centre)*(.36+.942*front);
          light+=blue*(.043+.674*slot)*(.336+.757*sat(-N.y));
          float cable=abs(mod(s-uHoist.x+2.303,4.513)-2.256);
          occ*=1.-.471*exp(-sq(cable/.639))*smoothstep(4.54,5.112,edge);
          occ*=1.-.432*exp(-sq((bay-.55)/.58))*smoothstep(uHoist.x+4.,uHoist.x+5.87,s);
          lightK=mix(lightK,light,smoothstep(uHoist.x-8.69,uHoist.x-7.62,s));
          if(k==38.){
            vec2 p=vec2(s-uHoist.x,L);
            float grip=ridge(mod(p.x+.127*p.y*sign(p.y),.127)-.064,.013);
            al*=.78+.23*grip+.13*w.r;
            float stain=exp(-sq((edge-1.19)/.158));
            al*=1.-.294*stain*smoothstep(.124,.644,m.a);
            occ*=.62+.38*smoothstep(.08,.486,abs(edge-3.25));
            lightK+=vec3(.10,.155,.179)*(.82+.568*lit);
          }
        }
        if(k==33.) {
          float slot=smoothstep(.04,.089,mod(h,.091));
          al*=.12+.84*slot;
        }
        if(k==27.){
          float drop=texture(tInk,vC.xy).a*(.8+.2*w.b);
          vec3 ink=vec3(.053,.075,.061),oak=vec3(.207,.089,.035),paper=vec3(.85,.702,.435);
          al=mix(mix(paper,ink,drop),mix(oak,paper,drop),vC.b)*(.85+.21*w.r);
        }
        if(k==8.) al*=.82+.29*a.a+.13*ridge(mod(h,.022)-.011,.003);
        if(k==10.) al*=.64+.65*nz(uv*vec2(.86,22.)).r;
        if(k==6.) lightK+=vec3(.24,.33,.062)*(.57+lit);
        if(k==9.||k==24.) al*=.42+.8*w.a+.28*a.a;
        if(s<uRooms.x-12. && L>3.181) {
          // 最上層露台吃到天光，往下轉就只有井心和檐下小燈。
          float ceiling=smoothstep(3.29,5.29,h);
          float dim=smoothstep(3.377,4.74,L);
          lightK*=1.-ceiling*dim*.378;
          occ*=1.-.27*exp(-sq((L-4.569)/.532)-sq((h-.55)/.476));
          float wash=exp(-sq((h-2.157)/1.527)-sq((L-3.94)/1.34));
          lightK+=wash*amber*(.153+.52*bay)*(.71+.33*lit);
          if(k==8.) {
            // 衣物的布邊與零星褪色的經紗。
            float band=1.-smoothstep(.021,.059,abs(mod(h-.705,.72)-.36));
            float stitch=ridge(mod(h-.79,.72)-.36,.006);
            float check=ridge(mod(s,.096)-.048,.006);
            float salt=.035*w.g+.033*m.g;
            al*=.84+.203*sat(w.b+.08)-.21*band+.087*stitch+.09*check;
            al+=salt*al*check;
          }
        }
        if(s<uRooms.x&&L>3.2){
          occ*=1.-.51*exp(-abs(h-.39)*2.31)*smoothstep(3.42,4.92,L);
          occ*=1.-.38*exp(-abs(L-4.85)*4.11)*lit;
        }
        if(deck>.01){
          float alcove=smoothstep(3.15,5.68,L);
          float wash=exp(-sq((h-2.631)/1.528))*alcove;
          lightK+=deck*(.29*wash*amber+.106*blue*sat(-N.y));
          occ*=1.-deck*(.47*alcove*exp(-abs(h-.045)*2.029)+.236*exp(-sq((L-6.119)/.431)));
          float truss=abs(mod(s-uRooms.w+12.476,5.632)-2.816);
          occ*=1.-deck*.236*exp(-sq(truss/.73))*smoothstep(5.,7.,h);
        }
        // 燈從車前往前一扇扇亮。進升降井後看按鈴當下的高度，沿著軌道向上傳。
        float dt=uGuide.y, ahead=s;
        if(hoist)ahead+=max(0.,vW.y-uHoist.z-uHoist.w-1.3)*.85;
        float bell=ripple(ahead,dt);
        lightK+=amber*bell*(.32+lamp*.68);
        vec3 C=al*occ*lightK;
        float fres=pow(1.-sat(dot(V,N)),3.);
        C+=mix(vec3(.030),al,.57*metal)*lightK*(.09+fres*(.32+metal));
        // 橋樓在太陽底下。和島面的草、車手共用自然光及日光陰影。
        bool outsideRoof=garden>.2&&h>22.&&uGuide.w<0.;
        float opening=hoist?smoothstep(uHoist.y-5.22,uHoist.y+.04,vW.y):0.;
        if(s<32.||outsideRoof||opening>0.){
          float shade=farShade(vW)*csm(vW+N*.012,N,d)*smoothstep(.0,.1,dot(N,uSunDir));
          float entrance=exp(-sq((s-8.)/3.1)), margin=length(vec2(L,max(0.,h-4.38)));
          float threshold=exp(-sq((margin-3.5)/.58)), ao=occ*(1.-entrance*(.12+.30*threshold));
          Surf gate;gate.n=N;gate.alb=al;gate.rough=.76-.35*metal;
          gate.metal=metal*.43;gate.ao=ao;gate.trans=k==6.?al*.67:vec3(0.);gate.shade=shade;
          gate.emi=vec3(0.);
          vec3 day=glint(light(gate,vW)+backRim(al,N,V,shade))*uExposure;
          vec3 spill=amber*al*(.105+.65*threshold+.16*uGuide.z)*entrance;
          if(s<14.&&edge<4.){
            float gap=uGuide.z*3.35, trim=edge-gap-.08, rail=s-7.86;
            if(h<.15&&N.y>.55){
              // 先是兩扇門壓住石面的窄影，再從縫裡透出井光，金屬邊只在旁邊留一小塊暖光。
              float shut=smoothstep(-.18,.16,trim+.08);
              float pool=exp(-sq(rail/1.98));
              day*=1.-shut*(.48*exp(-sq(rail/.39))+.26*pool);
              spill+=blue*al*.51*pool*(1.-shut)*smoothstep(.0,.62,gap);
              spill+=amber*(.18+al)*exp(-sq(trim/(.21+.16*abs(rail)))-sq(rail/1.24))*
                (.27+.51*fres)*(.77+.46*w.g)*(1.-.74*uGuide.z);
            }else if(leaf){
              float joint=exp(-sq(trim/.36)), ring=length(vec2(vP.w,h-3.21));
              day*=1.-.38*exp(-sq((ring-1.40)/.25))*smoothstep(7.70,7.77,s)-.33*threshold;
              spill+=amber*al*(.93*joint+.43*exp(-sq((ring-1.59)/.29)))*(1.-.55*uGuide.z);
            }
          }
          C=outsideRoof?day:hoist?mix(C,day,opening):mix(day+spill,C,smoothstep(14.,32.,s));
          if(k==11.&&h>4.42&&margin>3.54) discard;
        }
        if(k==3.||k==4.||k==5.) C=vC*((k==3.?2.45:k==4.?.78:.47)+2.6*bell);
        if(leaf&&k==3.)C*=vec3(.81,.65,.48)*(.54+.42*smoothstep(.0,.76,h))*(1.-.68*uGuide.z);
        if(k==40.) {
          vec3 F=reflect(-V,N);
          float grout=exp(-sq((h-3.96)/1.44))+.282*exp(-sq((h-1.65)/.63));
          float bulb=exp(-sq((mod(s-uRooms.w-49.37+2.2445,4.489)-2.2445)/1.767));
          float water=nz(uv*vec2(.823,.073)).a;
          C+=al*((.41+.913*bulb)*grout*vec3(1.,.853,.663)+.159+.167*bell);
          C+=vec3(.728,.861,.797)*(.147*fres+.094*smoothstep(.52,.87,F.y)*water);
          C*=.813+.29*water;
        }
        if(k==37.){
          float bay=fract(vE)*2048.;
          float u=s-bay;
          float shade=.84+.14*sin(u*39.2)+.17*nz(vec2(u*4.36,h*.28)).r+.052*a.b;
          float hem=.11*ridge(h-1.46,.027)+.057*ridge(h-1.577,.014);
          float paper=smoothstep(1.08,3.45,h)*(.457+.18*cos(bay*5.941))+.237;
          float dim=1.-.244*smoothstep(1.73,2.73,abs(u));
          C=vC*dim*(shade+hem)*(paper+1.344*ripple(bay,dt));
          if(sin(bay*2.43)>.53)C*=1.-.83*observer(vec2(1.08*u,h-.618),bay);
          C+=vec3(.316,.452,.512)*(.106+.27*fres)*(.51+.34*m.r);
        }
        if(k==36.) {
          vec3 F=reflect(-V,N);
          float glint=smoothstep(.56,.81,sin(F.y*8.7+F.z*.53));
          C=al*(.51+glint*1.15+1.52*max(F.y,0.))+.26*amber*fres;
          C+=vec3(2.5,1.98,1.13)*pow(sat(dot(F,vec3(.58,.65,-.49))),14.);
        }
        if(k==31.)C=vC*(.14+1.676*source.w)*(1.04-.56*fres);
        if(k==32.){
          float x=-toGlass.z;
          float a=.138*source.w*exp(-1.34*x)*smoothstep(0.,.155,x)*smoothstep(3.2,1.88,x);
          a*=smoothstep(.042,.64,abs(dot(V,N)))*(.78+.27*m.x);
          oC=vec4(vec3(1.26,.771,.37)/uExposure,a);return;
        }
        if(k==35.) {
          float work=.05+.29*smoothstep(.24,.8,fract(sin(floor(s/3.)*58.)*851.));
          C=mix(C,vC,work+.05*a.a)+vC*1.67*bell;
        }
        if(k==13.||k==14.){
          float m0=fract(vE)*2048.;
          vec2 P=vec2((s-m0)*1.276,h-.28-.077*(s-m0));
          float shade=.76+.1*sin(P.x*8.2+m0)+.086*nz(P*vec2(3.6,.43)).r+.05*w.a;
          shade*=.65+.35*smoothstep(.63,2.8,P.y);
          float walk=ripple(m0,dt);
          vec3 room=shade*(vC*(.39+.92*lamp)+mix(amber,vC,.37)*walk*1.65);
          if(well>.02){
            room=shadeRoom(P,m0,room);
            if(k==14.)room*=1.-.97*observer(P,m0);
          }else if(deck>.36) {
            room=shadeRoom(vec2((s-m0)*.84,(h-1.045)*1.18),m0,room);
          }else if(k==14.)room*=1.-observer(P,m0);
          vec3 F=reflect(-V,N);
          float reflection=.023+.21*fres+.058*smoothstep(-.5,.91,sin(F.y*14.+m.g+F.x*2.));
          C=room+blue*reflection*(.8+.28*a.r);
        }
        if(k==12.) {
          // 騎反時眼前也是亮的，扶手的亮帶往同一個出口跑。
          float x=s-uGuide.x;
          float back=smoothstep(-24.,-12.,x)*smoothstep(0.,.29,dt)*(1.-smoothstep(3.12,4.88,dt));
          float trail=mix(back*.84,bell,smoothstep(-1.,1.,x));
          float beat=pow(.5+.5*cos(4.5*(dt-x/7.37)),3.);
          float arrow=1.-smoothstep(.075,.178,h);
          // 扶手燈槽常亮，按鈴時仍由原本的琥珀色光波指路。
          if(h>.9) C=mix(C,vec3(.32,.83,.79),.68*(1.-smoothstep(14.,53.,d)));
          C=mix(C,amber*(.713+1.66*arrow+beat*4.34),trail*.94);
        }
        if(k==21.){
          bool top=uCam.y>vW.y-.4;
          vec3 G=mix(vec3(.086,.228,.216),vec3(.68,.83,.94),sat(dot(N,V)+.25*m.r));
          if(top) {
            vec3 R=reflect(-V,N);
            float o=csm(vW+.06*N,N,d)*farShade(vW);
            vec3 sky=envSpec(R,.124)+.67*o*uSunCol*pow(sat(dot(R,uSunDir)),168.);
            G=glint(C*vec3(.28,.48,.47)/uExposure+sky*(.25+.67*fres))*uExposure;
          }
          oC=vec4(G/uExposure,top?1.:.13+.23*fres+.064*w.a);return;
        }
        if(k==22.){
          float r=abs(mod(s+1.14,2.192)-1.096);
          float rows=.36*ridge(mod(h,1.84)-.92,.019);
          C=(vec3(.27,.493,.417)+.39*al)*(.64+.46*m.r+.16*a.r+.27*w.b-rows);
          C*=.69+.39*smoothstep(6.,11.,h);
          C*=.81+.24*smoothstep(.24,.84,nz(uv*vec2(4.5,.28)).a);
          C*=.54+.46*smoothstep(.0,.062,r);
        }
        if(k==23.){
          float rip=nz(vW.xz*vec2(2.84,1.73)+vec2(.014,.138)*uTime).g;
          C=mix(C+vec3(.032,.108,.069),vec3(.84,1.,.86),fres*(.28+.38*rip));
        }
        if(k==25. || k==26.) {
          // 夾層玻璃。低角度能看見兩側天光、上方接縫和自己的車影。
          vec3 R=reflect(-V,N);
          vec2 top=vP.xy+vec2(-R.x,-R.z)*(7.44/max(.1,R.y));
          float rib=abs(mod(top.x-uRooms.w+12.476,5.633)-2.816);
          float hinge=smoothstep(2.46,3.28,abs(top.y));
          float glow=smoothstep(2.,12.,-top.y)*(1.-.77*smoothstep(5.,6.6,top.y));
          float wax=m.g*.43+.24*a.a+.33*w.b;
          float strip=smoothstep(.748,.91,nz(uv*vec2(.188,31.)).a)*.37;
          vec3 G=mix(vec3(.086,.177,.179),vec3(.696,.85,.984),.22+.64*glow+.19*wax);
          G*=.47+.53*smoothstep(.23,.47,rib);
          float alpha=.038+.12*hinge+.245*fres+.034*wax+.127*strip;
          if(k==25.){
            vec2 b=vW.xz-uWheel.xy;
            vec2 q=vec2(dot(b,uWheel.zw),dot(b,vec2(uWheel.w,-uWheel.z)));
            float shade=exp(-sq(q.x*.86)-sq(q.y*1.54))*.55+
                        .79*exp(-sq((abs(q.x)-.575)/.26)-sq(q.y/.08));
            float wear=.2*smoothstep(1.69,2.88,edge)*(1.-smoothstep(2.939,3.11,edge));
            alpha=(alpha+wear)*mix(.96,.38,smoothstep(2.52,3.39,edge));
            G=mix(G,vec3(.032,.069,.057),sat(shade*3.+wear*1.37));
            alpha+=shade*.72;
          } else alpha=.039+.18*fres+.058*strip;
          oC=vec4(G/uExposure,sat(alpha));return;
        }
        if(abs(s-uRooms.z-18.)<2.343 && L>4.61 && L<5.397){
          C*=.294+.244*fres;
        }
        if(deck>.45 && L>3.49){
          float bay=smoothstep(5.385,3.33,abs(s-uRooms.w-30.));
          float dark=smoothstep(3.741,4.32,L)*bay;
          // 避免迎窗的臉像正面打燈。亮處只留衣料與頭巾的邊。
          C*=1.-dark*(.728-.153*smoothstep(.31,1.,N.y));
          C+=vec3(.89,.625,.287)*dark*(.035+.173*fres)*max(0.,dot(N,vec3(-.388,.754,-.52))+.236);
          C+=al*bay*.177*exp(-sq((L-3.7)/.42)-sq((h-3.684)/1.35));
          // 小窗旁的光只落在伸出來的手和木軌。活動件要用世界座標。
          float height=vW.y-uHoist.z;
          float pass=bay*exp(-sq((height-1.565)/.447)-sq((L-4.672)/.83)-sq((s-uRooms.w-30.2)/.763));
          C+=pass*(al*vec3(.76,.584,.353)+fres*.088*amber);
        }
        if(k==30.) {
          vec2 st=vec2(s-uRooms.w-30.,h);
          float screen=.78+.24*nz(st*vec2(.33,2.29)).a+.104*w.b;
          float paper=.106*ridge(mod(h,.256)-.128,.002);
          float round=length(st-vec2(1.089,2.451));
          C=al*screen*(.84+paper)*(.395+.605*smoothstep(.56,2.52,h));
          C*=vec3(1.,.894,.735)*(.64+.652*(1.-smoothstep(.736,2.56,round)));
        }
        if(k==29.) {
          // 櫃檯的玻璃常被人從內側擦。水聚在擦痕邊，反光跟著眼睛走。
          float u=s-uRooms.w-30.;
          vec2 P=vec2(u,h-2.06);
          float arch=length((P-vec2(.36,-1.14))*vec2(1.,.874))+.041*m.r;
          float wipe=(1.-smoothstep(.38,.74,abs(arch-1.31)+.141*m.g))*(1.-smoothstep(1.15,1.84,abs(u)));
          float bands=nz(vec2(arch*9.37,u*.143)).g;
          float rim=exp(-sq((arch+.062*bands-1.864)*28.));
          float side=smoothstep(.435,1.415,abs(u));
          vec2 fine=P*vec2(24.,18.);
          vec4 H=h4i(ivec2(floor(fine)));
          vec2 st=fract(fine)-.226-.553*H.xy;
          st*=vec2(1.,.982)/(.46+.73*H.g);
          float r=length(st);
          float bead=step(.761,H.a)*(.36*(1.-smoothstep(.017,.083,length(st-vec2(.025,.054))))-.086*ridge(r-.113,.015));
          bead*=.28+.72*side;
          float flow=nz(P*vec2(1.17,.169)).g;
          float fineLine=nz(P*vec2(9.1,.179)+.021*m.g).r;
          float water=smoothstep(.55,.777,flow*.447+fineLine*.553);
          water*=smoothstep(.36,.64,nz(P*vec2(.381,.211)).r)*(.53+side-.42*wipe);
          float bottom=1.-smoothstep(1.16,1.872,h);
          vec3 F=reflect(-V,N);
          float horizon=.138*abs(sin(2.68*F.x))+.068*nz(vec2(F.x*4.59,.11)).r;
          float sky=smoothstep(-.19,.111,F.y+horizon);
          float frame=1.-smoothstep(.006,.034,abs(fract(F.x*2.38+.43)-.5));
          float light=smoothstep(.59,.778,nz(vec2(F.x*2.93,F.y*6.9)).r);
          vec3 mist=mix(vec3(.167,.254,.229),vec3(.54,.687,.792)+.21*light,sky);
          // 門框上緣的暖光，白天從騎士這側照進來。
          float transom=exp(-sq((F.y+.069*F.x-.336)*42.))+.54*exp(-sq((F.y+.069*F.x-.303)*92.));
          mist+=transom*vec3(.886,.594,.30);
          float coat=.183+.118*water+.088*m.g+.046*w.r+.032*rim+.017*a.a;
          float face=smoothstep(2.07,2.39,h)*(1.-smoothstep(.24,1.223,abs(u)));
          float film=coat+bottom*.146+side*.092-wipe*(.112+.098*bands)+.161*face;
          mist*=.90+.044*a.a-.49*frame-.127*face;
          oC=vec4(mist/uExposure,sat(film+bead+.23*fres));return;
        }
        if(k==28.){
          float wipe=smoothstep(.06,.51,w.r*.47+.31*m.r+.22*a.a);
          float curtain=.065+.087*sin(s*107.)+.054*sin(h*163.);
          vec3 F=reflect(-V,N);
          float roll=.47+.34*smoothstep(-.24,.78,sin(F.y*13.42+F.x*2.31+.42*m.r));
          vec3 film=vec3(.56,.75,.68)*roll;
          float wet=smoothstep(.53,.8,nz(uv*vec2(16.,.93)).r);
          float face=s>uRooms.z? .25*smoothstep(1.936,2.845,h):0.;
          oC=vec4(film/uExposure,.137+face+.13*wipe+.29*fres+.157*wet+.26*curtain);return;
        }
        if(k==7.) {oC=vec4(mix(C,vec3(.49,.71,.77),.4)/uExposure,.10+.4*fres);return;}
        if(k==1.&&garden>.0){
          // 低處的薄水，留出較乾的輪跡。倒影用反射方向和四口天窗的位置算。
          float water=smoothstep(.35,.658,m.b*.45+w.a*.106+nz(uv/vec2(7.,1.42)).g*.386+edge*.061);
          water*=.59+.41*smoothstep(.12,.29,abs(edge-.75));
          vec3 R=reflect(-V,normalize(N+vec3((a.r-.5)*.026,0.,(w.r-.5)*.028)));
          vec2 xz=vW.xz+R.xz*(12.4/max(.03,R.y));
          float best=500.;
          for(int i=0;i<4;i++)best=min(best,distance(xz,uLightwell[i].xy)-7.64);
          float bulb=1.-smoothstep(-2.49,2.1,best);
          float rail=(1.-smoothstep(.34,.54,abs(dot(R.xz,N.xz)+R.y-.52)))*smoothstep(1.1,2.4,edge);
          vec3 mirror=mix(vec3(.21,.346,.221),vec3(1.32,1.54,1.057),bulb);
          float scatter=1.-smoothstep(.1,.8,abs(sin(s*.73+4.12*R.y)))-.23;
          C=mix(C,C*(1.-.39*water)+mirror*(.08+.61*fres)*water*(.68+.32*w.g)+water*rail*scatter*.094,garden);
          // 雨點打在磚縫旁的小圈。只在近處畫，大雨也不會鋪滿亮點。
          vec2 drop=uv*1.4,ij=floor(drop);
          vec4 t=h4(uvec2(ivec2(ij)+ivec2(6000,100)));
          float turn=fract(uTime*(1.08+t.r*.75)+t.a);
          float cir=length(fract(drop)-.24-.52*t.gb)-.182*turn;
          C+=vec3(.13,.15,.125)*water*garden*ridge(cir,.0056)*(1.-turn)*step(.38,t.a)*(1.-smoothstep(4.,13.,d))*(1.-uStill);
          float sides=smoothstep(1.7,2.62,edge);
          float stain=smoothstep(.41,.7,nz(uv*vec2(.41,1.81)).g*.32+m.g*.45+.22*w.a);
          C*=1.-sides*garden*(.12+.49*stain);
          C*=.92+.21*smoothstep(.23,.79,nz(uv/vec2(2.1,5.2)+uTime*.013).a);
        }
        if(floorK>.5){
          vec2 b=vW.xz-uWheel.xy;
          vec2 t=vec2(dot(b,uWheel.zw),dot(b,vec2(uWheel.w,-uWheel.z)));
          C*=1.-.58*exp(-t.x*t.x*.82-t.y*t.y*3.3);
          C*=1.-.76*exp(-sq((abs(t.x)-.575)/.21)-sq(t.y/.084));
        }
        C=mix(C,vec3(.26,.395,.46),well*.38*(1.-exp(-d*.014)));
        oC=vec4(C/uExposure,1.);
      }`
  });
}
