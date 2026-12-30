import * as T from 'three';
import {material} from './materials.js';
import {rework} from './river-ground.js';
import {crossings} from './bridges.js';

// 鋪面標字與磨耗。筆畫以線段自行描繪，存成距離場，近看邊緣仍然平順。
const size=128;
const slow=[
  // 豎心旁
  [[.13,.95],[.13,.05]],[[.04,.72],[.07,.56]],[[.19,.78],[.23,.66]],
  // 右上「日」
  [[.40,.95],[.40,.72]],[[.40,.95],[.82,.95]],[[.82,.95],[.82,.72]],[[.40,.835],[.82,.835]],[[.40,.72],[.82,.72]],
  // 中間橫置的「目」
  [[.33,.63],[.33,.44]],[[.33,.63],[.91,.63]],[[.91,.63],[.91,.44]],[[.33,.44],[.91,.44]],
  [[.525,.63],[.525,.44]],[[.715,.63],[.715,.44]],
  // 「又」
  [[.36,.345],[.82,.345]],[[.82,.345],[.70,.2]],[[.70,.2],[.54,.105]],[[.54,.105],[.33,.045]],
  [[.44,.27],[.56,.165]],[[.56,.165],[.74,.09]],[[.74,.09],[.94,.045]]
];
const arrow=[[[.5,.04],[.5,.62]],[[.5,.95],[.27,.6]],[[.5,.95],[.73,.6]],[[.27,.6],[.73,.6]],
  [[.5,.86],[.4,.64]],[[.5,.86],[.6,.64]],[[.5,.8],[.5,.6]]];

export function paintAtlas(){
  const data=new Uint8Array(size*2*size*4);
  for(const [cell,strokes] of [slow,arrow].entries()){
    const half=cell?.052:.033;
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      const px=(x+.5)/size,py=(y+.5)/size;
      let d=1;
      for(const [[ax,ay],[bx,by]] of strokes){
        const vx=bx-ax,vy=by-ay,t=Math.max(0,Math.min(1,((px-ax)*vx+(py-ay)*vy)/(vx*vx+vy*vy)));
        d=Math.min(d,Math.hypot(px-ax-vx*t,py-ay-vy*t));
      }
      const k=(y*size*2+cell*size+x)*4;
      data[k]=Math.max(0,Math.min(255,Math.round(128+(half-d)*1500)));
      data[k+3]=255;
    }
  }
  const tex=new T.DataTexture(data,size*2,size);
  tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearFilter;
  tex.needsUpdate=true;
  return tex;
}

// 「慢」字與減速線放在橋前和主要彎道之前，箭頭緊接在自行車標誌之後。
export const slowAt=[...crossings.map(s=>s-34),118,470,846];
export const arrowAt=[13,314,693,929];

const list=a=>a.map(s=>s.toFixed(1)).join(',');
export function roadMaterial(){
  const m=material('RIVER_ROAD');
  m.uniforms.tPaint={value:paintAtlas()};
  let fs=rework(m.fragmentShader,'void main(){','float dist=',`
  uniform sampler2D tPaint;
  // 標字沿車行方向拉長，兩個方向各自從下往上讀。
  float glyph(vec2 lane,float station,float cell,float tall,vec2 aa){
    vec2 q=vec2((abs(lane.y)-1.17)/.94+.5,(lane.x-station)*sign(lane.y)/tall+.5);
    if(min(q.x,q.y)<.01||max(q.x,q.y)>.99)return 0.;
    float v=textureLod(tPaint,vec2((q.x+cell)*.5,q.y),0.).r;
    float soft=clamp(max(aa.y/.94,aa.x/tall)*3.1,.045,.5);
    return smoothstep(.5-soft,.5+soft,v);
  }
  float laneText(vec2 lane,vec2 aa){
    const float slow[${slowAt.length}]=float[${slowAt.length}](${list(slowAt)});
    const float arrows[${arrowAt.length}]=float[${arrowAt.length}](${list(arrowAt)});
    float mark=0.;
    for(int i=0;i<${slowAt.length};i++){
      float x=lane.x-slow[i];
      if(abs(x)>9.)continue;
      mark=max(mark,glyph(lane,slow[i],0.,2.7,aa));
      // 前後各四道短橫線，由疏到密，留出輪胎走的縫隙。
      float k=abs(x)-3.;
      if(k>0.){
        float step_=1.05,id=floor(k/step_),bar=abs(k-(id+.5)*step_);
        float across=smoothstep(.36,.36+aa.y+.01,abs(lane.y))*(1.-smoothstep(1.98,1.98+aa.y+.01,abs(lane.y)));
        if(id<4.)mark=max(mark,across*(1.-smoothstep(.065-aa.x*.5,.065+aa.x,bar)));
      }
    }
    for(int i=0;i<${arrowAt.length};i++)if(abs(lane.x-arrows[i])<3.)mark=max(mark,glyph(lane,arrows[i],1.,2.9,aa));
    return mark;
  }
void main(){
  `);
  fs=rework(fs,'paint=max(paint,.79*cyclePaint(vLane.xy,aa));','#endif',
    'paint=max(paint,.79*max(cyclePaint(vLane.xy,aa),laneText(vLane.xy,aa)));\n    ');
  // 鋪面歷年的補塊、灌縫和胎跡。遠處逐漸合回均勻的柏油色。
  fs=rework(fs,'// 低矮混凝土收邊，伸縮縫依照欄杆柱距排列。','float border=',`
      float detail=1.-smoothstep(9.,38.,dist);
      vec3 age=texture(tN,vLane.xy*vec2(.021,.11)).rgb;
      float dry=1.-paint;
      float cell=floor(vLane.x/47.),pick=fract(cell*.618+.27);
      vec2 patch_=vec2(vLane.x-(cell+.25+.5*pick)*47.,vLane.y-(pick>.5?-1.:1.)*(.72+.38*pick));
      patch_+=.018*(speck.rg-.5);
      vec2 extent=vec2(1.3+1.9*pick,.46+.3*fract(pick*5.3));
      float rim=max(abs(patch_.x)-extent.x,abs(patch_.y)-extent.y);
      float fill=(1.-smoothstep(-aa.y,aa.y,rim))*step(.3,pick);
      col*=1.-fill*dry*(.2+.16*grain)*detail;
      float sealed=(1.-smoothstep(.012,.024+aa.y,abs(rim)))*step(.3,pick);
      col*=1.-.5*sealed*dry*detail;
      // 細裂縫順著路向游走，灌過瀝青的部分略帶反光。
      // 擺動只取里程的函數，裂縫不會繞回來圍成圓圈。
      float wander=texture(tN,vec2(vLane.x*.043,.31)).g+.34*texture(tN,vec2(vLane.x*.31,.67)).r;
      float run=vLane.y-.55*sin(vLane.x*.047+cell)-1.3*(wander-.67)-.035*(grain-.5);
      float crack=1.-smoothstep(.006,.015+aa.y,abs(run));
      crack*=smoothstep(.49,.6,age.r)*(1.-smoothstep(5.,19.,dist));
      col*=1.-.55*crack*dry;
      float cut=vLane.x-(cell+.86)*47.+.07*sin(vLane.y*3.)+.11*texture(tN,vec2(vLane.y*.23,.19)).g;
      float joint_=(1.-smoothstep(.012,.028+aa.x,abs(cut)))*(1.-smoothstep(7.,24.,dist));
      col*=1.-.48*joint_*dry;
      // 常走的輪跡磨得較平，邊緣積著淡淡的河砂。
      float track=1.-smoothstep(.12,.62,abs(lateral-1.08-.2*(age.b-.5)));
      col*=1.+dry*.09*track;
      float sand=(1.-smoothstep(.1,.62,edge+.5*(age.b-.5)+.2*(speck.r-.5)))*smoothstep(.45,.64,age.g*.6+speck.b*.4);
      col=mix(col,vec3(.158,.128,.089)*(.4+.8*grain),sand*.38*dry);
      rough=mix(rough,.58,.5*max(track*.4,crack));
      // 低矮混凝土收邊，伸縮縫依照欄杆柱距排列。
      `);
  // 欄杆基座的接地陰影、往路面流的鏽水，以及收邊石背水處的青苔。
  fs=rework(fs,'rough=mix(.77,.9,border);','#endif',`rough=mix(.77,.9,border);
      if(vLane.y>0.&&dist<60.){
        vec2 post=vec2(abs(fract(vLane.x*.4+.5)-.5)*2.5,vLane.y-vLane.z-.3);
        float foot=length(max(abs(post)-vec2(.115,.12),0.));
        col*=1.-.52*border*exp(-foot*15.);
        // 水痕從基座前緣流到白線旁，長短由柱號決定。
        float id=floor(vLane.x*.4+.5),drip=fract(id*.754877+.31);
        float along=-post.y-.1,side=(fract(vLane.x*.4+.5)-.5)*2.5-.05*(drip-.5)-.02*(speck.r-.5);
        float streak=exp(-side*side/(.0011+.004*drip))*smoothstep(.31,.02,along)*step(0.,along)*step(.34,drip);
        col=mix(col,vec3(.115,.063,.031)*(.5+grain),streak*.5*border);
        float moss=border*smoothstep(.2,.43,post.y+.33+.22*(speck.g-.5)+.16*(age.g-.5))*smoothstep(.42,.62,age.r+.3*speck.b);
        col=mix(col,vec3(.062,.083,.031)*(.5+.8*speck.g),moss*.62);
      }
    `);
  m.fragmentShader=fs;
  return m;
}
