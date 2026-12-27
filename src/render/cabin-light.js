// 遠景的艙室。窗小於一個像素時，保留該段的平均發光面積，避免轉頭時挑中某一扇特亮的窗。
export const cabinLight=/* glsl */ `
uniform float uBayEx,uQuiet;
float pane(float center,float halfSpan,float pixel){
  float w=max(.012,pixel);
  vec2 u=fract(center)+vec2(-.5,.5)*w;
  vec2 area=floor(u)*(2.*halfSpan)+clamp(fract(u)+halfSpan-.5,0.,2.*halfSpan);
  return sat((area.y-area.x)/w);
}
float darkGain(){
  return 1./max(1.,uBayEx*.44);
}
void cabins(inout Surf s,vec2 q,vec4 plate,float hull){
  vec2 g=q/vec2(7.,6.), fw=fwidth(g);
  float blur=smoothstep(.29,1.36,max(fw.x,fw.y));
  vec4 seed=h4(uvec2(ivec2(floor(g))+9000));
  float floorLight=pane((g.y+.5)/9.,1./9.,fw.y/9.)*step(.62,plate.z)*hull;
  float room=pane(g.x,.22,fw.x)*pane(g.y,.18,fw.y);
  float lit=mix(step(.38,seed.x)*(.81+.38*seed.y),.62,blur);
  // 水平窗簷也接到室內的光。在遠處，幾扇窗和牆的反光才會合成一排。
  float sill=1.-smoothstep(.083,.243,abs(fract((g.y+.5)/9.)-.5));
  float row=sill*step(.62,plate.z)*hull;
  float win=floorLight*(room*lit+.081*blur)+row*(.031+.047*plate.x);
  float ni=.25+.75*(1.-smoothstep(-.05,.25,uTrueSun.y));
  vec3 lamp=mix(vec3(1.,.38,.09),vec3(1.,.69,.30),plate.x);
  s.emi=lamp*win*(.25+uSt.x*1.6)*mix(ni*ni*.61,ni*1.96,uNight);
  float strip=pane(q.y/216.,.0096,fw.y/36.)*hull*step(.5,plate.w);
  s.emi+=vec3(.54,.83,1.)*strip*uSt.y*(.094+.54*ni*ni);
  s.emi*=darkGain();
}
void hangar(inout Surf s,vec2 q){
  vec2 g=q/vec2(17.,11.),fw=fwidth(g);
  float blur=smoothstep(.3,1.2,max(fw.x,fw.y));
  vec4 seed=h4(uvec2(ivec2(floor(g))+900));
  float level=mix(step(.35,seed.x)*(.62+.74*seed.y),.65,blur);
  float window=pane(g.x,.17,fw.x)*pane(g.y,.12,fw.y);
  vec2 edge=abs(fract(g)-.5);
  float spill=(1.-smoothstep(.10,.5,edge.x))*(1.-smoothstep(.06,.5,edge.y));
  float lamp=level*(window+.112*mix(spill,.34,blur))+.047*blur;
  float rib=1.-pane(g.x*.5,.46,fw.x*.5);
  float night=.3+.7*(1.-smoothstep(-.05,.25,uTrueSun.y));
  s.alb=vec3(.035,.036,.04)*(1.+rib);
  s.emi=(vec3(1.,.54,.16)*lamp*1.36+vec3(.9,.54,.20)*.028)*
      night*(.5+uSt.x)*darkGain();
  s.rough=.6;
}
void armature(inout Surf s,float d){
  float phase=(vL.y*.023+vL.x*.004+vL.z*.009)+3.*uSeed;
  float current=.70+.16*sin(uTime*.42+phase)*(1.-uQuiet);
  float slot=1.-pane(vK.y/14.,.071,fwidth(vK.y)/14.);
  float ni=mix(1.,.68,uNight)+1.27*uSt.w;
  s.alb=vec3(.02);
  s.emi=vec3(.49,.81,1.)*slot*(.23+2.16*uSt.z)*current*ni*darkGain();
  float nearK=1.-smoothstep(160.,700.,d);
  if(nearK>0.){
    vec2 q=vK.yz;
    float sl=1.-pane(q.x/.55,.16,fwidth(q.x)/.55);
    s.emi*=mix(1.,(.035+.075*sl)*(.7+.6*nz(q/5.).g),nearK);
    s.alb=mix(s.alb,vec3(.10),nearK);
  }
}
`;
