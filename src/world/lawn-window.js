// 小草地這一扇窗只看得到毛玻璃裡的光影。用窗面公尺算人影與拐杖，離窗越遠越糊。
export const lawnWindow = (w,h) => /* glsl */`
  float ink(float d,float b) {return 1.-smoothstep(-b*.65,b,d);}
  float seg(vec2 p,vec2 a,vec2 b,float r) {
    vec2 d=b-a;
    return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.))-r;
  }
  float oval(vec2 p,vec2 s){return (length(p/s)-1.)*min(s.x,s.y);}
  float neighbor(vec2 p,float height,float blur,float turn,float wave) {
    float k=2.76/height;
    p*=k;
    float a=p.y;
    p.x+=turn*smoothstep(.05,2.36,a);
    float hip=.13+.024*smoothstep(.71,1.19,a);
    float waist=mix(hip,.108,smoothstep(1.31,1.68,a));
    float coat=mix(waist,.174,smoothstep(1.68,2.135,a));
    coat=mix(coat,.088,smoothstep(2.213,2.315,a));
    float d=max(abs(p.x)-coat,max(.68-a,a-2.29));
    d=min(d,seg(p,vec2(-.015,2.22),vec2(-.008,2.5),.059));
    d=min(d,oval(p-vec2(-.017,2.565),vec2(.116,.184)));
    d=min(d,seg(p,vec2(-.077,.93),vec2(-.131,.025),.045));
    d=min(d,seg(p,vec2(.072,.97),vec2(.097,.026),.055));
    vec2 elbow=vec2(.283,1.79+.21*wave),palm=vec2(.216+.168*wave,1.316+.997*wave);
    d=min(d,seg(p,vec2(.105,2.17),elbow,.059));
    d=min(d,seg(p,elbow,palm,.041));
    d=min(d,oval(p-palm,vec2(.061,.09)));
    d=min(d,seg(p,vec2(-.123,2.167),vec2(-.256,1.854),.058));
    d=min(d,seg(p,vec2(-.256,1.855),vec2(-.441,2.063),.045));
    d=min(d,oval(p-vec2(-.443,2.071),vec2(.073,.085)));
    // 鞣皮包頭，手是握著杖的
    d=min(d,seg(p,vec2(-.443,2.19),vec2(-.389,.025),.026));
    d=min(d,seg(p,vec2(-.509,2.189),vec2(-.389,2.188),.038));
    return ink(d,blur*k);
  }
  void main(){
    Surf s=mk(normalize(vN));s.alb=vec3(.057,.083,.087);s.rough=.29;
    vec2 p=vec2((vT.x-.5)*${w.toFixed(2)},vT.y*${h.toFixed(2)});
    vec4 mist=nz(p*vec2(2.8,.61));
    p+=(mist.gb-.5)*vec2(.023,.011);
    float t=uTime*.46,reply=sin(3.14159*sat(uReturn*4.));
    float f=.389*neighbor(p-vec2(-3.827,0.),2.512,.167,sin(t)*.058,0.);
    f=max(f,.407*neighbor(p-vec2(-.36,0.),2.673,.145,.05*sin(t*.7+2.),0.));
    f=max(f,.376*neighbor(p-vec2(4.279,0.),2.587,.151,.046*sin(t*.8+4.),0.));
    f=max(f,.865*neighbor(p-vec2(-2.376,0.),2.795,.059,.029*sin(t),.945+.037*sin(1.35*t)+reply*.085));
    f=max(f,.814*neighbor(p-vec2(1.134,0.),1.527,.047,.06*sin(t*1.7)-.126*reply,.09));
    // 旁邊這位肩較寬，伸出一隻手，橘色被厚玻璃吃掉一些。
    vec2 q=p-vec2(2.114,0.);
    q.x+=(.045+.023*sin(t*.91+.94))*smoothstep(.7,1.6,q.y);
    float y=q.y,w=mix(.156,.182,smoothstep(.80,1.05,y));
    w=mix(w,.238,smoothstep(1.02,1.34,y))*sqrt(sat((1.568-y)/.157));
    float bd=max(max(abs(q.x)-w,.754-y),y-1.56);
    float lg=min(seg(q,vec2(-.087,.827),vec2(-.146,.02),.078),seg(q,vec2(.079,.819),vec2(.114,.022),.082));
    float hd=min(oval(q-vec2(-.022,1.672),vec2(.116,.142)),seg(q,vec2(-.021,1.48),vec2(-.015,1.62),.077));
    vec2 hand=vec2(-.812,1.14+.041*sin(t));
    float am=min(seg(q,vec2(-.178,1.371),vec2(-.362,1.145),.076),
      min(seg(q,vec2(-.361,1.145),hand,.054),seg(q,vec2(.184,1.392),vec2(.287,.911),.075)));
    float co=ink(min(bd,am),.074);
    float fk=ink(min(lg,min(hd,length(q-hand)-.058)),.076);
    f=max(f,.94*max(fk,co));
    // 櫃子、窗邊掛布與三盞燈，背光留在人影的肩上
    float edge=smoothstep(.0,.27,p.y)*(1.-smoothstep(3.02,3.29,p.y));
    vec3 g=vec3(1.,.77,.474)*(.28+.72*smoothstep(.02,1.99,p.y))*(.9+.09*mist.x);
    g*=.78+.256*edge+.115*exp(-sq((p.x-.85)/2.34));
    for(int k=0;k<3;k++){
      vec2 l=p-vec2(-3.164+2.771*float(k),2.541-.09*float(k));
      g+=vec3(1.,.722,.427)*(.812*exp(-dot(l,l)*10.89)+.513*exp(-dot(l,l)*1.21));
      g*=1.-.194*ink(abs(l.x)-.018,.044)*smoothstep(.083,.23,l.y);
    }
    float cloth=smoothstep(3.49,4.72,abs(p.x)+.24*sin(p.y*2.4));
    g*=1.-cloth*(.248+.082*sin(p.x*20.+p.y));
    float ledge=ink(abs(p.y-1.218)-.053,.078)*smoothstep(2.34,3.28,abs(p.x));
    g*=1.-.305*ledge-.336*ink(abs(p.x+4.491)-.133,.109);
    g*=.633+.367*edge;
    g*=1.-.926*f;
    float yoke=smoothstep(1.301,1.433,y)+smoothstep(.1,.036,abs(q.x))*step(1.13,y);
    g=mix(g,vec3(.77,.225,.049)*(.911-.289*yoke+.118*mist.r),co*.91);
    vec2 streak=vec2(p.x*11.,p.y*.8);float wet=smoothstep(.618,.867,nz(streak).b);
    g+=vec3(.071,.105,.141)*(.376+.68*wet+.328*mist.a);
    // 天黑時曝光提高十餘倍，窗內仍保留霧面和窗後人影。
    s.emi=g*mix(vec3(.538),vec3(.77,.68,.52),uNight)/uEx;
    oC=vec4(aerial(light(s,vW),vW),1.);
  }
`;
