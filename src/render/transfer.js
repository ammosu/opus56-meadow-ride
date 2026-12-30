// 石桌的交割嵌片、接貨的光。只讀這一格桌上物件的高度，不另計時。
import * as THREE from 'three';
import { worldMat } from './glsl.js';
import { reducedMotion } from './motion.js';
import { ZCUT } from '../world/parts.js';

const plate = /* glsl */ `
float edgeAA(float d,float w) { return 1.-smoothstep(-w,w,d); }
float stripAA(float d,float r,float w) {
  return edgeAA(abs(d)-r,w)*min(1.,r/w);
}
void main() {
  Surf s=mk(normalize(vN));
  vec2 p=(vT-.5)*vec2(1.36,.76),q=abs(p);
  float r=length(q), e=min(.68-q.x,.38-q.y);
  float aa=clamp(.64*max(fwidth(p.x),fwidth(p.y)),.00024,.10);
  float lod=1.-smoothstep(.009,.052,aa);
  float n=texture(tN,vec2(p.x*.55,p.y*7.)).g;
  float scuff=texture(tN,vW.xz*.41).r;
  float wear=texture(tN,vW.xz*1.27).g;
  float top=smoothstep(.8,.99,vN.y);
  // 沉入石頭的黑鐵底座，兩片銅夾和鉚釘。外側保留磨掉的鍍層。
  float bevel=stripAA(e-.026,.018,aa);
  float rail=stripAA(q.x-.523,.036,aa)*edgeAA(q.y-.337,aa);
  float bolt=distance(q,vec2(.523,.281));
  float head=stripAA(bolt,.022,aa)*top;
  float slot=stripAA(q.x-.523,.003,aa)*head;
  float rim=stripAA(r-.292,.033,aa)*top;
  float gap=stripAA(r-.24,.009,aa)+stripAA(r-.334,.006,aa)+stripAA(e-.061,.005,aa);
  float metal=clamp(rail+rim+bevel,0.,1.)*top;
  vec3 iron=mix(vec3(.035,.048,.057),vec3(.12,.155,.162),.65*scuff+.35*n);
  vec3 brass=mix(vec3(.22,.091,.041),vec3(.55,.35,.18),.73*scuff+.27*n);
  brass=mix(brass,vec3(.097,.135,.11),.64*lod*smoothstep(.54,.83,wear*.71+scuff*.29));
  s.alb=mix(iron,brass,metal)*mix(.64,1.,top);
  s.alb=mix(s.alb,vec3(.29,.3,.278),head);
  s.alb*=1.-.84*sat(gap*top+slot);
  s.rough=mix(.56,.43,metal)+.085*(n-.5)+.12*(wear-.5);
  s.metal=.39+metal*.39;
  // 用同一片網格上的凹凸導出環口與夾片的迎光邊。
  float bump=.005*bevel+.005*rail+.004*rim-.004*gap+.0028*head-.002*slot+.00012*n;
  vec3 x=dFdx(vW),y=dFdy(vW),a=cross(y,s.n),b=cross(s.n,x);
  float det=dot(x,a);
  vec3 slope=dFdx(bump)*a+dFdy(bump)*b;
  s.n=normalize(s.n-sign(det)*slope*(lod*top/max(1.e-8,abs(det))));
  // 裂成四瓣的瓷環，接到貨才亮。回禮靠近時亮面縮回桌心。
  float nearK=1.-smoothstep(.04,1.6,min(uLift.x,uLift.y));
  float arm=smoothstep(.024,.053+aa,min(q.x,q.y));
  float socket=stripAA(r-.292,.016,aa)*arm;
  float glass=stripAA(r-.292,.010,aa)*arm;
  float lock=stripAA(q.x-.415,.023,aa)*stripAA(q.y-.123,.060,aa);
  s.alb=mix(s.alb,vec3(.018,.036,.046),sat(socket+lock)*top);
  vec3 hue=mix(vec3(.37,.83,1.),vec3(1.32,.54,.14),uDrop);
  float plateLight=uPk*(.34+.66*nearK);
  float reach=.16+.13*nearK;
  float halo=exp(-sq((r-reach)*7.))*.16;
  s.emi=hue*top*plateLight*(glass*1.65+lock*.52+halo)/uExposure;
  // 黑影隨真正的貨或回禮離桌而散開。
  float h=min(uLift.x,uLift.y);
  float foot=1.-smoothstep(.0,.46,h);
  float shadow=exp(-sq(r/(uLift.z+.25*h)))*foot*top;
  s.ao*=1.-.66*shadow;
  s.shade*=1.-.89*shadow;
  s.emi*=1.-.86*shadow;
  oC=vec4(aerial(light(s,vW),vW),1.);
}`;

const columnVS = /* glsl */ `
uniform vec3 uA;
out vec2 vQ;
out vec3 vW;
void main() {
  float h=sq(position.y*.5+.5)*150.;
  vec3 c=uA+vec3(0.,h,0.);
  vec3 axis=cross(vec3(0.,1.,0.),c-uCam);
  vec3 side=dot(axis,axis)<1.e-7?vec3(1.,0.,0.):normalize(axis);
  vQ=vec2(position.x,h);
  vW=c+side*position.x*(.95+h*.022);
  gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);
}`;

const columnFS = /* glsl */ `
uniform float uDrop,uFlow;
uniform vec4 uLift;
void main() {
  ${ZCUT}
  float h=vQ.y,x=abs(vQ.x),phase=uFlow*uLift.w;
  float open=smoothstep(.06,2.36,h);
  float radial=x/(.74+.26*open);
  float shell=exp(-sq((radial-.40)*7.5));
  float body=exp(-sq(radial*1.86))*(1.-smoothstep(.64,1.,x));
  float grain=texture(tN,vec2(vQ.x*.31+.16,h*.015-phase*.123)).g;
  float load=float(uLift.x<40.)*exp(-sq((h-uLift.x-.09)/(.32+uLift.x*.075)));
  float gift=float(uLift.y<40.)*exp(-sq((h-uLift.y-.05)/(.24+uLift.y*.07)));
  float catchK=max(load,gift);
  // 光只在交接時收緊，跟著實物上行。降回來時先照桌板再收光。
  float wake=mix(.27+.73*smoothstep(-3.5,-.24,h-uLift.x),
                 .52+.48*smoothstep(-2.6,.0,h-uLift.y),uDrop);
  float land=mix(1.,.46+.54*smoothstep(.02,.85,uLift.y),uDrop);
  float band=1.+.105*uLift.w*cos(h*2.1-phase*4.1+1.8*grain);
  float k=(body*(.50+.31*grain)+.22*shell)*wake*land;
  k+=(.27*body+.66*shell)*catchK*(.58+.42*uLift.w);
  float fade=smoothstep(.0,.125,h)*(1.-smoothstep(8.,150.,h))/(1.+h*.035);
  vec3 tint=mix(vec3(.54,.84,1.04),vec3(1.32,.62,.20),uDrop);
  oC=vec4(tint*k*fade*band*uK*mix(.47,.242,uNight)/uExposure,1.);
}`;

export function buildTransfer(o,origin,mk,vs,lit) {
  const uPad={value:.12},uRay={value:0},uDrop={value:0},uFlow={value:0};
  const uLift={value:new THREE.Vector4(50,50,.21,1)};
  const panel=new THREE.Mesh(new THREE.BoxGeometry(1.36,.014,.76),worldMat({
    uniforms:{uPk:uPad,uDrop,uLift},vs,
    fs:'in vec3 vW,vN;in vec2 vT;uniform float uPk,uExposure,uDrop;uniform vec4 uLift;'+lit+plate,
  }));
  panel.position.y=.643;
  o.add(panel);
  const ray=mk(columnVS,columnFS,{uA:{value:origin},uDrop,uFlow,uLift,uK:uRay});
  function syncLift(f,gifts) {
    const box=f?.o?.visible?f.o:null;
    const gift=f?gifts.find(m=>m.visible):null;
    const up=box?Math.max(0,box.position.y-.68):50;
    const down=gift?Math.max(0,gift.position.y-.668):50;
    const radius=down<up ? .152 : f?.k==='bell' ? .119 : f?.k==='glass' ? .247 : .202;
    uLift.value.set(up,down,radius,reducedMotion()?0:1);
  }
  return {uPad,uRay,uDrop,uFlow,ray,panel,syncLift};
}
