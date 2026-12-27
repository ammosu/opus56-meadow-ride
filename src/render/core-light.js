// 井裡的直接光從球心往外照。球、套筒、配重環和井壁都取同一個吊軸位置。
export const coreLight = /* glsl */ `
uniform vec3 uHeart;
uniform float uRotor;

void wellLight(inout Surf s,vec3 n){
  vec3 ray=uHeart-vW;
  float d2=dot(ray,ray), radius=length(ray.xz);
  float h=uY-vW.y;
  if(h>.5&&radius<34.){
    float rim=1.-smoothstep(25.,34.,radius);
    s.ao*=mix(1.,exp(-h/30.),rim);
    vec3 dir=ray*inversesqrt(max(1.,d2));
    float face=sat(.135+.865*dot(n,dir));
    float beam=125./(52.+d2);
    float shine=sq(sq(max(0.,dot(reflect(-dir,n),normalize(uCam-vW)))));
    vec3 metal=mix(vec3(.03),s.alb,.44*s.metal);
    // 井底仍留少量散光，領圈的背光比正面暗。
    vec3 base=s.alb*(.067+.28*smoothstep(41.,72.,h));
    float collar=1.-.82*(1.-smoothstep(2.3,5.,radius))*smoothstep(5.,7.,abs(ray.y));
    vec3 incident=(s.alb*(.12+2.53*face)+metal*shine*(.64+1.2*s.metal))*beam*collar;
    s.emi+=(base+incident)*vec3(.23,.66,.93)*rim*uOn*mix(1.23/uExposure,.63,uNight);
  }
  if(vE<.5)return;
  float power=uOn/uExposure;
  if(vE<9.1||vE>9.4){
    float relay=exp(-sq(ray.y/7.8));
    float pulse=.043*sin(uRotor*1.6+vW.y*.32);
    s.alb=vec3(.05,.065,.075);s.rough=.25;
    s.emi=mix(vec3(.34,.72,1.),vec3(.50,1.,.92),relay)*power*(1.35+relay*.44+pulse);
    return;
  }

  // 六根束帶在玻璃上落影，玻璃下方的流紋隨視線略有折射。
  vec3 v=normalize(uCam-vW);
  float eye=sat(dot(n,v)), rim=1.-eye;
  float t=uRotor*.034;
  vec3 p=vL-(v-n*eye)*1.86;
  vec2 f=p.xy*.126+p.zz*vec2(.057,.125);
  vec4 m=nz(f+vec2(0.,t)),b=nz(f*2.1+.25*m.xy-vec2(t,0.));
  float pearl=.47*m.g+.29*m.r+.24*b.b;
  float arc=abs(fract((atan(vL.z,vL.x)+.26)*(3./PI)+.5)-.5)*radius;
  float rib=exp(-sq(arc/.58))*(1.-smoothstep(4.2,5.27,abs(vL.y)));
  float collar=smoothstep(3.46,5.45,abs(vL.y));
  float weight=(1.-.64*rib)*(1.-.68*collar);
  vec3 inner=mix(vec3(.023,.16,.21),vec3(.33,.82,.85),smoothstep(.29,.68,pearl));
  inner+=vec3(.36,.68,.76)*smoothstep(.62,.8,pearl);
  float gleam=smoothstep(.86,.99,dot(reflect(-v,n),vec3(.36,.76,-.54)));
  s.alb=vec3(.023,.075,.088);s.rough=.24;
  s.emi=(inner*(.13+eye*eye*1.46)+vec3(.17,.62,.91)*(.28*sq(rim)+.23*gleam))*power*weight;
}
`;
