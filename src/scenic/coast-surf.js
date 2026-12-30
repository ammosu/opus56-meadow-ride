import {BufferGeometry,Float32BufferAttribute,InstancedMesh,Matrix4,DoubleSide} from 'three';
import {worldMat} from '../render/glsl.js';
import {reducedMotion} from '../render/motion.js';
import {rng} from '../core/noise.js';

// 湧浪拍上礁石外側時短暫揚起的水花。半透明且不寫深度，在礁石與海面之後繪製。
function spray(){
  return worldMat({side:DoubleSide,transparent:true,depthWrite:false,uniforms:{uSurge:{value:1}},vs:`
    uniform float uSurge;
    out vec2 vUv;out vec3 vW;flat out vec2 vLife;out float vAcross;
    void main(){
      vec3 base=instanceMatrix[3].xyz;
      vec2 size=vec2(length(instanceMatrix[0]),length(instanceMatrix[1]));
      float seed=fract(sin(dot(base.xz,vec2(12.9898,78.233)))*43758.5453);
      // 相鄰礁石依湧浪方向先後起浪，每塊再有自己的間隔。
      float k=fract(uTime/(5.2+3.4*seed)+seed*5.+dot(base.xz,vec2(.008,-.021)));
      float t=k/.36,rise=t<1.?1.-pow(1.-min(1.,t*2.1),2.)-.55*smoothstep(.45,1.,t):0.;
      rise*=uSurge;
      vec3 side=normalize(cross(vec3(0.,1.,0.),uCam-base));
      vec3 p=base+side*position.x*size.x*(.7+.5*t)+vec3(0.,position.y*size.y*rise,0.);
      vUv=position.xy;vLife=vec2(t,seed);vW=p;
      // 水花面朝向鏡頭，鏤空要用自身的橫向公尺數。固定世界方向在某些角度會拉成橫線。
      vAcross=position.x*size.x*(.7+.5*t)+seed*41.;
      gl_Position=rise<=.01?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(p,1.);
    }`,fs:`
    in vec2 vUv;in vec3 vW;flat in vec2 vLife;in float vAcross;
    void main(){
      float t=vLife.x;
      vec2 q=vec2(vUv.x*.31+vLife.y,vUv.y*.23-t*.11);
      float broad=texture(tN,q).r,fine=texture(tN,q*1.15+.3).a;
      float arch=1.-abs(vUv.x*2.)*(.72+.5*broad);
      float body=arch*1.75-vUv.y*(.62+.85*broad)-.3*vUv.y*vUv.y;
      float drops=texture(tN,q*2.3+vec2(0.,t*.2)).g;
      // 邊緣依水珠大小碎開。鏤空取自水花自身的座標，停格時不會露出螢幕網點。
      float veil=smoothstep(.1,.9,body+.8*(fine-.5)+.6*(drops-.5)-.55*smoothstep(.3,1.,t));
      // 取樣密度配合二、三十公尺外的像素大小，再細會被縮圖層平均成實心白塊。
      vec2 bead=vec2(vAcross,vW.y*.8)*.083-vec2(0.,t*.05);
      float gaps=.5*textureLod(tN,bead,0.).a+.5*textureLod(tN,bead*2.3+.4,0.).g;
      // 十來公尺內另加圓形水珠，碎片邊緣不再是雜訊等值線的尖角。遠處水珠小於像素就交還原式。
      vec2 cell=vec2(vAcross,vW.y-t*.5)*8.5;
      vec2 id=floor(cell),jit=fract(sin(vec2(dot(id,vec2(127.1,311.7)),dot(id,vec2(269.5,183.3))))*43758.5);
      float drop=length(fract(cell)-.3-.4*jit)/(.2+.3*jit.x);
      float close=1.-smoothstep(.16,.36,length(fwidth(cell)));
      // 中遠距離的鏤空改取較低頻的一層，碎點不小於兩個像素。
      float px=length(fwidth(vec2(vAcross,vW.y)));
      float soft=textureLod(tN,bead*.62+.2,0.).a;
      float hole=smoothstep(.34,.66,mix(gaps,soft,smoothstep(.018,.05,px)));
      hole=mix(hole,mix(hole,clamp(drop*.62,0.,1.),smoothstep(.75,.35,veil)),close);
      // 水沫的濃淡連續過渡，外圍留一層薄霧。硬切的輪廓在中遠距離會碎成方塊。
      float mist=.3*smoothstep(.02,.75,body)*(1.-smoothstep(.55,1.,t))*(.5+broad);
      float cover=max(mist,.94*smoothstep(-.14,.24,veil-hole));
      cover*=smoothstep(0.,.05,vUv.y+.03)*(1.-smoothstep(.8,1.,abs(vUv.x*2.)));
      if(cover<.012)discard;
      // 水量厚的下半部透出海色，往上散成亮白的細沫，不會整片同一個白。
      float thick=smoothstep(.15,1.1,body)*(1.-.75*vUv.y);
      vec3 tint=mix(vec3(.16,.19,.205),vec3(.072,.148,.172),thick*smoothstep(.62,.36,drops));
      vec3 col=uSunCol*tint*(.5+.26*vUv.y+.5*fine+.34*drops);
      oC=vec4(aerial(col,vW),cover);
    }`});
}

export function coastSurf(land){
  const reefs=land.mats.WATER.uniforms.tCape.value.userData.reefs,R=rng(4451);
  const g=new BufferGeometry();
  g.setAttribute('position',new Float32BufferAttribute([-.5,0,0,.5,0,0,-.5,1,0,.5,1,0],3));
  g.setIndex([0,1,2,2,1,3]);
  const mat=spray(),groups=new Map();
  for(const {x,z,radius} of reefs){
    if(radius<1.1)continue;
    const key=Math.floor(-x/80)*80,count=radius>4?4:radius>2.2?2:1;
    if(!groups.has(key))groups.set(key,[]);
    // 向外海的半圈先受浪，兩側的水花從路上看得到，背岸的一側保持平靜。
    for(let i=0;i<count;i++){
      const a=Math.PI*((i+.5)/count*1.16-.08+(R()-.5)*.2),reach=radius*(.88+R()*.2);
      const wide=Math.min(5.2,radius*(.8+R()*.6)+.5),tall=.9+Math.min(2.6,radius*.45)*(.6+R()*.7);
      groups.get(key).push(new Matrix4().makeScale(wide,tall,1)
        .setPosition(x+Math.cos(a)*reach,-.08,z-Math.sin(a)*reach*.8));
    }
  }
  for(const [start,list] of groups){
    const chunk=land.chunks.find(c=>c.start===start);
    if(!chunk)continue;
    const mesh=new InstancedMesh(g,mat,list.length);
    list.forEach((m,i)=>mesh.setMatrixAt(i,m));
    // 三公尺高的水花在三百公尺外只剩一兩個像素。
    mesh.userData.reach=300;
    mesh.computeBoundingSphere();
    mesh.onBeforeRender=()=>{mat.uniforms.uSurge.value=reducedMotion()?0:1};
    land.scene.add(mesh);
    chunk.objects.push(mesh);
  }
}
