// 原本的八段線圈，依騎乘方向充能。引道與跳板共用從第一支燈桿往前量的距離。
import { DOCK } from '../world/layout.js';
import { RAMP } from '../world/skyway.js';

export const rampPanels=14;
const pitch=(RAMP.z0-RAMP.z1)/rampPanels;
export const coilLight = /* glsl */ `
uniform float uStill;
void coil(inout Surf s,float d) {
  float e=vE,lv=uCh*8.,motion=1.-uStill;
  vec3 blue=vec3(.41,.78,.99),brass=vec3(1.23,.55,.14);
  if(e>49.5 && e<70.) {
    bool ramp=e>59.5;
    float index=(e-60.)*2.;
    float meters=ramp ? 26.-vL.z : (e-50.)*3.1;
    float pulse=.5+.5*cos(2.*PI*(uTime*.85-meters/14.6));
    float wave=mix(.38,sq(sq(pulse)),motion);
    float K=smoothstep(.0,.55,uOn);
    if(ramp){
      float across=abs(vL.x);
      float along=-vL.z/${pitch.toFixed(7)}-index-.5;
      float aa=clamp(fwidth(along)*.59,.006,.22);
      float arc=abs(along-.11+.43*sq(across));
      float stepK=mod(index,2.);
      float inlay=(1.-smoothstep(.079-aa,.079+aa,arc))*(1.-smoothstep(.53,.63,across));
      float trim=1.-smoothstep(.013,.036,abs(across-.733));
      float bolt=distance(vec2(across,abs(along)),vec2(.729,.274));
      vec3 plate=mix(vec3(.145,.172,.18),vec3(.34,.34,.30),stepK);
      s.alb=mix(plate,mix(vec3(.03,.08,.093),vec3(.45,.235,.093),trim),max(trim,inlay));
      s.alb*=.88+.20*nz(vL.xz*.94).g;
      s.alb*=1.-.77*(1.-smoothstep(.026,.052,bolt));
      s.rough=.47; s.metal=.42;
      s.emi=blue*K*inlay*(.16+.42*stepK+1.72*wave)/uExposure;
    }else{
      s.alb=vec3(.057,.07,.079);
      s.rough=.27;
      s.emi=mix(blue,vec3(.94,.96,.83),wave)*K*(.56+1.95*wave)/uExposure;
    }
  } else if(e>.5 && (e<8.5 || e>10.5 && e<18.5 || e>29.5 && e<49.5)) {
    float g=e<8.5?e:mod(e,10.);
    float charge=smoothstep(g-1.,g,lv);
    float next=smoothstep(.0,.065,lv)*step(g-1.,lv)*(1.-smoothstep(g-.24,g,lv))*(1.-uOn);
    float arc=e>39.5?1.:0.;
    float glow=charge*(1.41+.28*arc)+next*(.66+.11*motion*sin(uTime*3.1));
    // 銅槽裡正在充電的那一段偏暖，接滿後才和前一段同色。
    s.alb=vec3(.055,.061,.064);s.rough=.34;
    vec3 color=mix(blue,brass,next);
    float flux=1.+motion*arc*(.14*sin(uTime*8.+e*7.)+.07*sin(uTime*13.+vW.y*4.));
    s.emi=color*glow*flux/uExposure;
  }else if(e>8.5 && e<9.5){
    s.alb=vec3(.05,.065,.075);s.rough=.29;
    s.emi=blue*(1.96*uOn)/uExposure;
  }else if(uCh>.001 && d<125.){
    float r=length(vW.xz-vec2(${DOCK.x.toFixed(1)},${DOCK.z.toFixed(1)}));
    float h=vW.y-uY;
    float wide=1.-smoothstep(20.,27.,r);
    float power=1.-smoothstep(1.+13.*uCh,7.+13.*uCh,h);
    float tower=1.-smoothstep(3.2,8.4,r);
    float pool=exp(-sq((h-7.3)*.31));
    float bounceK=(.23*tower+.16*pool+.043)*wide*power*(1.-smoothstep(76.,125.,d));
    s.emi+=blue*uCh*bounceK*(s.alb+.034)/uExposure;
  }
}`;
