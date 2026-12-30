import {waterMaterial} from './materials.js';
import {rework} from './river-ground.js';
import {quayLamp,wheel} from './skyline.js';
import {vesselGLSL} from './river-boats.js';

// 夕照河面。近處看見帶泥的水色，貼近水平線才逐漸映滿天光。
// 橋梁與樓房剪影仍由 reflections.js 計算，波紋同時推動倒影和金色光路。
export function riverWater(route){
  const m=waterMaterial(route);
  m.fragmentShader=rework(m.fragmentShader,'void main(){','oC=vec4(aerial',`
  // 與 Route.bend 相同的岸線，讓水際沿著步道轉彎。
  float shoreline(vec2 p){
    float s=-p.x;
    return -p.y-(8.*cos(s/44.)+3.*cos(s/24.)+2.6*sin(s/22.));
  }
  ${vesselGLSL(route)}
  void main(){
    vec2 p=vW.xz;
    float d=length(vW-uCam);
    vec3 eye=normalize(uCam-vW);
    // 三層波互相斜交。遠方的小波小於一個像素，改以平均坡度計算。
    vec3 swell=texture(tN,p*vec2(.019,.041)+uTime*vec2(.003,.008)).rgb-.5;
    vec3 wave=texture(tN,mat2(.94,.34,-.34,.94)*p*vec2(.071,.19)-uTime*vec2(.011,.023)).rgb-.5;
    vec3 fine=texture(tN,mat2(.87,-.5,.5,.87)*p*vec2(.31,.63)+uTime*vec2(.037,.061)).rgb-.5;
    float close=1.-smoothstep(10.,58.,d);
    float gust=smoothstep(-.2,.24,swell.b+.4*wave.b);
    vec2 tilt=swell.rg*.11+wave.gb*(.09+.12*gust)+fine.rg*(.06+.17*close)*(.5+.5*gust);
    // 偶有小魚探頭，漣漪在三秒內擴到兩公尺多便散去。每格水面每十一秒最多一次。
    if(d<75.){
      vec2 cell=floor(p/13.);
      float seed=fract(sin(dot(cell,vec2(12.9898,78.233)))*43758.5453);
      float clock=uTime/11.+seed*7.,round_=floor(clock),age=fract(clock)*11.;
      float draw=fract(seed*91.7+round_*.618034);
      if(age<3.4&&draw<.36){
        vec2 spot=(cell+.34+.32*vec2(fract(draw*17.3),fract(draw*41.9)))*13.;
        vec2 away=p-spot;
        float gone=length(away),front=gone-.2-.72*age;
        float ringlet=sin(front*10.)*exp(-front*front*7.)*exp(-age*.75)*(1.-smoothstep(2.6,3.4,age));
        tilt+=away/max(.05,gone)*ringlet*.42*(1.-smoothstep(45.,75.,d));
      }
    }
    vec3 n=normalize(vec3(tilt.x,1.,tilt.y));
    vec3 r=reflect(-eye,n);
    r.y=max(.012,abs(r.y));
    float fresnel=.025+.975*pow(1.-clamp(dot(eye,n),0.,1.),5.);
    vec3 sky=skyAt(normalize(r));
    // 高處的雲只以柔和的粉橘色塊出現在水面，不複製清楚的雲形。
    float cloud=smoothstep(-.02,.17,texture(tN,r.xz/(r.y+.24)*.061+.07*wave.rg).g-.5);
    sky=mix(sky,sky*vec3(1.32,1.02,.94)+uSunCol*vec3(.020,.011,.010),cloud*.62);
    float shore=shoreline(p);
    float shallow=1.-smoothstep(5.,14.+5.*swell.r,shore);
    vec3 body=mix(vec3(.017,.034,.031),vec3(.061,.052,.027),shallow)*uSunCol*.34;
    body*=1.+wave.r*.7+fine.b*.8*close;
    // 近岸水淺，低頭看得見河床的卵石與泥沙，隨水面折射微微晃動。
    float bed=shallow*(1.-smoothstep(6.,24.,d))*(1.-smoothstep(9.,15.,shore));
    if(bed>.01){
      vec2 q=p*mat2(.8,.6,-.6,.8)+tilt*1.1;
      vec3 silt=texture(tN,q*.17).rgb;
      vec3 stones=vec3(.036,.029,.017)*(.6+1.1*silt.g);
      for(int i=0;i<2;i++){
        vec2 g=q*(i==0?2.1:4.7)+float(i)*3.7,cell=mod(floor(g),289.),f=fract(g)-.5;
        float id=fract(sin(dot(cell,vec2(12.9898,78.233)))*43758.5453);
        f-=.22*vec2(fract(id*13.1)-.5,fract(id*47.3)-.5);
        float a=id*6.283,size=.2+.2*fract(id*5.7);
        vec2 o=vec2(cos(a)*f.x-sin(a)*f.y,(sin(a)*f.x+cos(a)*f.y)*1.45);
        float pebble=1.-smoothstep(size*.72,size,length(o));
        pebble*=step(.36,fract(id*9.1));
        // 朝日落的一側稍亮，底緣留一道陰影。
        vec3 tone_=mix(vec3(.060,.052,.037),vec3(.108,.099,.080),fract(id*3.3))*(1.-.9*f.x);
        stones=mix(stones,tone_,pebble*.85);
      }
      body=mix(body,stones*uSunCol*.52,bed*.82);
    }
    vec3 col=mix(body,sky*vec3(.83,.76,.74),clamp(fresnel*(.92+wave.g*.5),0.,.86));

    vec2 dir=normalize(-eye.xz+tilt*.31);
    float slope=max(.001,eye.y/max(.02,length(eye.xz))+(wave.g+.5*fine.g)*.055);
    float edge;
    float mask=riverSilhouette(vW,dir,slope,edge);
    mask=max(mask,vesselMask(p,dir,slope,3.*wave.g+2.*fine.r));
    vec3 shade=body*.42+sky*vec3(.075,.095,.125);
    col=mix(col,shade,mask*clamp(.79-.55*(wave.g+fine.g*close),.35,.94));
    // 對岸堤頂的路燈與低樓窗光。越靠近騎士，波面把光點拉得越長、越碎。
    if(dir.y<-.08){
      float t=(p.y+${quayLamp.z}.)/-dir.y,x=p.x+dir.x*t,h=t*slope;
      float id=floor(x/${quayLamp.gap}.),rnd=fract(id*.618034+.137);
      float off=x-(id+.24+.52*rnd)*${quayLamp.gap}.;
      float width=.62+t*.0052;
      float beam=exp(-off*off/(width*width))*smoothstep(1.5,5.,h)*(1.-smoothstep(9.,29.,h));
      float broken=smoothstep(-.11,.15,wave.r+.8*fine.g+.35*swell.g);
      vec3 lamp=mix(vec3(1.,.55,.21),vec3(.93,.77,.52),step(.72,rnd));
      col+=lamp*beam*broken*step(${quayLamp.skip},fract(rnd*7.31))*.42*(1.-.5*close);
      // 摩天輪燈環的倒影，被波紋拉散成幾段暖光。
      float reach=(p.y+${wheel.z}.)/-dir.y;
      vec2 ring=vec2((p.x+dir.x*reach+${wheel.s}.)/${Math.cos(wheel.turn).toFixed(3)},reach*slope-${wheel.y}.);
      float band=abs(length(ring)-${wheel.r}.);
      col+=vec3(1.,.62,.34)*(1.-smoothstep(1.,4.6,band))*broken*.17*(1.-close);
    }
    // 由太陽與視線的半角坡度決定光路，近窄遠寬，再由每道小波切成碎金。
    vec3 half_=normalize(eye+uTrueSun);
    vec2 need=half_.xz/max(.05,half_.y);
    float path=exp(-dot(need,need)/.034);
    vec2 miss=need-tilt*1.18;
    float spark=exp(-dot(miss,miss)/mix(.0021,.0068,smoothstep(18.,190.,d)));
    float open=1.-.88*mask;
    vec3 gold=mix(vec3(1.,.55,.2),vec3(1.,.8,.5),spark*spark);
    // 光路底色先把冷色天光染成琥珀，再疊上碎金。
    col=mix(col,col*vec3(1.22,.88,.62),path*open*.75);
    col+=uSunCol*gold*open*(spark*1.36+path*(.2+.33*smoothstep(.0,.2,wave.g+.6*fine.g)));

    if(edge<3.){
      float phase=edge*13.+wave.b*3.+fine.r*4.-uTime*2.;
      float lap=smoothstep(.52,1.,cos(phase))*(1.-smoothstep(0.,2.1,edge));
      col*=.68+.32*smoothstep(.04,.68,edge);
      col+=vec3(.051,.045,.035)*lap*(.65+fine.r);
    }
    // 水際兩道緩慢的細浪，草根旁略暗。
    float beach=shore-5.4-.7*swell.g;
    if(beach<3.2){
      float roll=cos(beach*4.6+wave.b*5.+fine.r*2.4-uTime*1.15);
      col+=sky*.16*smoothstep(.71,1.,roll)*(1.-smoothstep(.2,3.2,beach))*(.55+fine.g);
      col*=.72+.28*smoothstep(-.6,.9,beach);
    }
      `);
  return m;
}
