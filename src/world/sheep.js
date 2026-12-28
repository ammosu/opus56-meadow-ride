// 羊看到騎士時先用頸部追視。偏角再大才以小步換方向，避免四蹄原地滑動。
import {clamp,damp,smooth} from '../core/noise.js';

// 一個完整步態週期的行進距離，單位是成羊模型的公尺。
export function strideLength(pace){
  return Math.min(2.62,Math.min(.73,pace*1.34)+.54*smooth(.6,2.25,pace)+.94*smooth(2.3,7.5,pace)+.064*Math.max(0,pace-5));
}

// 以靜止姿勢的四個蹄位取樣，移動或改變朝向才需要重算。
export function hoofHeights(s,terrain){
  const a=Math.sin(s.yaw)*s.sc,b=Math.cos(s.yaw)*s.sc;
  const ground=(x,z)=>terrain.height(s.x+x*b+z*a,s.z-x*a+z*b)-s.y;
  s.frontL=ground(-.112,-.27);s.frontR=ground(.112,-.27);
  s.backL=ground(-.112,.29);s.backR=ground(.112,.29);
  s.front=(s.frontL+s.frontR)*.5;s.back=(s.backL+s.backR)*.5;
}

export function glance(s,dx,dz,d,dt){
  let turn=0,aim=0;
  if(s.st==='look'&&d<42){
    const diff=Math.atan2(dx,dz)-s.yaw;
    const angle=Math.atan2(Math.sin(diff),Math.cos(diff));
    const excess=Math.max(0,Math.abs(angle)-.65);
    turn=Math.sign(angle)*Math.min(1.32,excess*1.65);
    s.yaw+=turn*dt;
    aim=clamp(angle-turn*dt,-.78,.78);
  }
  s.look=damp(s.look||0,aim,5.4,dt);
  s.pivot=damp(s.pivot||0,Math.abs(turn)*.48,7,dt);
}

export const sheepVertex=/* glsl */`
  in vec4 iSlope,iA,iB,iHead;
  in vec3 color;
  in float aP;
  out vec3 vW,vN,vC,vL,vM;
  out float vK;
  mat2 rotateSheep(float a){
    float c=cos(a),s=sin(a);
    return mat2(c,-s,s,c);
  }
  void main(){
    vec3 p=position,n=normal;
    vL=position;vM=normal;
    float phase=iHead.y,trot=iHead.z,run=iHead.w;
    float grazing=smoothstep(.45,.94,iB.y);
    float breath=sin(uTime*(2.3+.55*fract(phase))+phase*37.);
    if(aP>4.5){
      if(aP==6.){
        float side=sign(p.x);
        float pulse=fract(uTime*.31+phase+side*.17);
        float ear=.48*sin(pulse*44.)*(1.-smoothstep(.0,.14,pulse));
        vec2 root=vec2(side*.065,.926);
        mat2 flick=rotateSheep(side*ear);
        p.xy=root+flick*(p.xy-root);n.xy=flick*n.xy;
      }else if(aP==7.){
        float blink=abs(fract(uTime*.23+phase)-.5);
        p.y=.882+(p.y-.882)*smoothstep(.006,.028,blink);
      }else if(aP==8.){
        float chew=uTime*8.7+phase*31.;
        float bite=.26+.74*grazing;
        p.y-=.011*(.5+.5*sin(chew))*bite;
        p.x+=.007*cos(chew)*bite;
      }
      vec3 pivot=vec3(0.,.78,-.32);
      float weight=aP>4.8?1.:.30+.64*smoothstep(.27,.56,-p.z);
      vec3 q=p-pivot;
      mat2 lower=rotateSheep(iB.y*1.02*weight);
      q.yz=lower*q.yz;n.yz=lower*n.yz;
      float forage=grazing*(.14*sin(uTime*.86+phase*11.)+.07*breath);
      mat2 glance=rotateSheep((iHead.x+forage)*weight);
      q.xz=glance*q.xz;n.xz=glance*n.xz;
      p=pivot+q+vec3(0.,-.135,-.02)*iB.y*weight;
    }else if(aP>.5){
      // 慢走四拍，快步時對角同步。奔跑時前後腿分組，後腳先推地。
      float hind=step(2.5,aP),right=mod(aP-1.,2.);
      float cycle=fract(iB.x/6.2831853+mix(.50,.13,run)*right+mix(.25,.50,trot)*hind);
      float support=.63-.18*trot-.18*run;
      float swing=clamp((cycle-support)/(1.-support),0.,1.);
      float lift=sin(3.14159265*swing);
      float stepSize=min(1.,iB.z*1.4);
      float low=1.-smoothstep(.032,.55,p.y);
      // 落蹄時抵消個體的位移，抬腿時才往前收。兩端速度連續。
      p.z+=low*iB.z*(cycle-.5*support-smoothstep(0.,1.,swing));
      p.y+=low*stepSize*(.061+.033*trot+.07*run)*lift;
    }else if(aP<-.5){
      float twitch=fract(uTime*.22+phase*.63);
      float wag=sin(twitch*61.)*(1.-smoothstep(.0,.22,twitch));
      mat2 tail=rotateSheep(wag*.6);
      vec2 root=vec2(0.,.777);
      p.xy=root+tail*(p.xy-root);n.xy=tail*n.xy;
    }else{
      p.x*=1.+.017*breath;
      p.y+=.006*breath;
    }
    float bob=.024*min(1.,iB.z)*abs(sin(iB.x))+.068*run*max(0.,cos((iB.x-2.01)*2.));
    p.y+=bob*smoothstep(.06,.56,p.y);
    // 低處依各腿自己的蹄位修正，上半身只沿前後坡度傾斜。
    float foot=aP>.5&&aP<4.5?1.-smoothstep(.05,.56,p.y):0.;
    float side=mix(.5,step(0.,position.x),foot);
    // 跟著蹄端的前後位移外插坡面，踏下時才不會在斜坡上浮起。
    float fore=p.z+foot*((aP<2.5?-.27:.29)-position.z);
    vec2 height=mix(iSlope.xz,iSlope.yw,side);
    p*=iB.w;
    mat2 yaw=rotateSheep(iA.w);
    p.xz=yaw*p.xz;n.xz=yaw*n.xz;
    vW=iA.xyz+p;
    vW.y+=mix(height.x,height.y,clamp((fore+.27)/.56,-.4-.62*foot,1.4+.62*foot));
    // 羊毛有暖白、淡褐與灰白。蹄、瞳孔和鼻端保留原色。
    float coat=fract(phase*7.31);
    vec3 tint=mix(vec3(.66,.52,.40),vec3(1.04,1.,.95),smoothstep(.0,.54,coat));
    tint=mix(tint,vec3(.76,.79,.84),smoothstep(.81,1.,coat));
    vN=n;vC=color*(color.g>.30&&aP<6.?tint:vec3(1.));vK=aP;
    gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);
  }`;
