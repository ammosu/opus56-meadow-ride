// 同一列水簾和它下面的霧，取相同的出水口、風偏和相位。種子取自渠寬，不隨島漂移。
export const downwind = /* glsl */ `
uniform float uQuiet;
float spraySeed(float w){return fract(w*.1361);}
vec2 drift(float t,float seed){
  float phase=seed*6.283185;
  vec2 sway=vec2(sin(uTime*.17+t*4.+phase),cos(uTime*.13+t*3.+phase));
  return t*t*(uWind.xy*t*230.+sway*(1.-uQuiet)*33.);
}`;

export const curtainVS = /* glsl */ `
${downwind}
out vec2 vU,vM;
out vec3 vW;
out float vS,vSun;
void main(){
  vec3 p=position, source=modelMatrix[3].xyz;
  float t=-p.y, h=length(modelMatrix[1].xyz), w=length(modelMatrix[0].xyz);
  vec3 axis=modelMatrix[0].xyz/w, outside=normalize(modelMatrix[2].xyz);
  vec3 view=normalize(cross(vec3(0,1,0),uCam-source)+.00001);
  vS=spraySeed(w/1.7);
  vU=vec2(p.x*2.,t);
  // 落下時加速，越到底下紋理越長。幾何高度和出水位置維持原來的值。
  float travel=(sqrt(t+.05)-.223607)*1.2483;
  float width=(1.05+pow(t,1.15)*5.2)*mix(.55,1.,abs(dot(view,axis)));
  vM=vec2(p.x*w*width,travel*h);
  vW=source+view*p.x*w*width+vec3(0,p.y*h,0)+outside*(6.+w*.36);
  vW.xz+=drift(t,vS);
  vSun=smoothstep(-.48,.58,dot(outside,uSunDir));
  gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);
}`;

export const sprayVS = /* glsl */ `
${downwind}
out vec2 vU;
out vec3 vW;
out float vS;
void main(){
  vec3 c=modelMatrix[3].xyz;
  float sx=length(modelMatrix[0].xyz),sy=length(modelMatrix[1].xyz);
  vS=spraySeed((sx-60.)/6.);
  c.xz+=drift(.74,vS);
  vec3 sd=normalize(cross(vec3(0,1,0),uCam-c)+.00001), f=normalize(uCam-c),up=cross(f,sd);
  vU=position.xy;
  vW=c+sd*position.x*sx+up*position.y*sy+f*sx*.26;
  gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);
}`;
