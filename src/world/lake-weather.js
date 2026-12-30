import * as THREE from 'three';
import { smooth } from '../core/noise.js';
import { worldMat } from '../render/glsl.js';

// xy 是落腳處，z 是水波年齡，w 是強度。六個波源輪替，不佔用單車水花。
export function lakeUniforms(){
  return {
    uSteps: {value:Array.from({length:6},()=>new THREE.Vector4(0,0,10,0))},
    uShaft: {value:new THREE.Vector4()},
    uShaftAlpha: {value:.105}
  };
}
export const stepWaves = /* glsl */`
  if(FLOW==0 && distance(p,uLk.xy)<180.){
    for(int i=0;i<6;i++){
      vec4 foot=uSteps[i];
      if(foot.z>=6.)continue;
      vec2 delta=p-foot.xy;
      float radius=length(delta),front=radius-3.-foot.z*9.;
      if(abs(front)>9.)continue;
      float phase=front+(.5-nz(p/13.).r)*.82;
      float amp=foot.w*(1.-smoothstep(1.,6.,foot.z))*smoothstep(0.,.23,foot.z);
      float crest=amp*exp(-.066*(phase+1.3)*(phase+1.3));
      w+=delta/max(radius,.1)*(.13*crest*cos(phase*2.15));
      wf=max(wf,crest*.74*(1.-smoothstep(.2,1.,abs(phase))));
    }
  }
`;

// 斜射光柱在巨像後方淡入，水面和巨像共用同一條照亮的範圍。
export function lightShaft(uniforms){
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(165,142),worldMat({
    transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms,
    vs:`out vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fs:`in vec2 vUv;uniform vec4 uShaft;uniform float uShaftAlpha;void main(){
      float y=vUv.y, x=vUv.x-.5+.39*(y-.17);
      float striae=.68+.18*sin(74.*x)+.10*sin(159.*x+.8)+.04*sin(295.*x);
      float edge=(1.-smoothstep(.015,.235,abs(x)))*smoothstep(0.,.15,y)*(1.-smoothstep(.18,.52,y));
      oC=vec4(vec3(1.,.76,.43),uShaftAlpha*uShaft.w*edge*striae);
    }`
  }));
  mesh.rotation.y=.746;
  mesh.renderOrder=951;
  return mesh;
}

export function lakeWeather(w,dt,g){
  const {uSteps,uShaft}=w.uniforms;
  const scene=g?.story?.sc, guide=g?.story?.lakeGuide;
  const t=scene?.kind==='rain' && scene.res.n===2 ? scene.t-3.27 :
    guide?.seen && g.story.dl.n===2 ? guide.elapsed : -1;
  const quiet=g?.cam?.reduced;
  const light=t<0 ? 0 : smooth(0,.95,t)*(1-smooth(3.3,5,t));
  const shift=quiet?0:24*(smooth(0,4,t)-.5);
  const h=w.hill;
  uShaft.value.set(h.x+shift*.735,h.z-shift*.678,w.lake.level,light);
  w.shaft.visible=light>0;
  // 東坡離湖約兩公里。遠景把斜光向上延伸，底緣仍貼著水面；收據近景沿用原尺寸。
  if (light>0) {
    const far=!scene && !quiet ? smooth(900,1800,Math.hypot(g.phys.x-h.x,g.phys.z-h.z)) : 0;
    const height=1+2.2*far;
    w.uniforms.uShaftAlpha.value=.105+.135*far;
    w.shaft.scale.set(1+1.1*far,height,1);
    w.shaft.position.set(uShaft.value.x-26,w.lake.level+71*height-1,uShaft.value.y-28);
  }
  for(const wave of uSteps.value)wave.z+=dt;
  for(const e of h.ev){
    if(e.type!=='step')continue;
    uSteps.value[w.nextWave].set(e.x,e.z,0,quiet ? .4 : 1);
    w.nextWave=(w.nextWave+1)%uSteps.value.length;
  }
}
