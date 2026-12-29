import * as T from 'three';
import {rng,smooth} from '../core/noise.js';
import {floorY} from './ground.js';

const point=(s,y,u)=>new T.Vector3(-s,y,-u);
const {sin,cos}=Math;
const front=s=>190+48*sin(s/123)+21*sin(s/44)+7*cos(s/16)-168*smooth(925,1230,s);
const wallHeight=s=>50+14*sin(s/67)+9*cos(s/29)+5*sin(s*.26);

// 每公尺記下冰舌前緣、冰壁高度及浮冰接觸水面的輪廓，湖面只須讀一張局部圖。
function lakeProfile(floes){
  const width=1600,height=380,texels=new Uint8Array(width*height*4);
  for(let x=0;x<width;x++){
    const s=x-128;
    const edge=Math.max(0,Math.min(255,Math.round((front(s)+60)*.65)));
    const h=Math.round(wallHeight(s)*3);
    for(let y=0;y<height;y++){
      const i=(y*width+x)*4;
      texels[i]=edge;
      texels[i+1]=h;
    }
  }
  for(const [s,u,r] of floes){
    const cx=s+128,cy=u+60,radius=r*1.18+1;
    for(let x=Math.max(0,Math.floor(cx-radius));x<Math.min(width,cx+radius);x++){
      for(let y=Math.max(0,Math.floor(cy-radius));y<Math.min(height,cy+radius);y++){
        const i=(y*width+x)*4+2;
        const shade=1-smooth(.4,1,Math.hypot(x-cx,y-cy)/radius);
        texels[i]=Math.max(texels[i],Math.round(shade*255));
      }
    }
  }
  const tex=new T.DataTexture(texels,width,height);
  tex.magFilter=tex.minFilter=T.LinearFilter;
  tex.needsUpdate=true;
  return tex;
}

// 橫切冰舌，從水底沿冰壁攀升，再往雪線退去。窄深的凹槽同時切入立面與頂面。
export function icefield(land,strip){
  const R=rng(698);
  const lake=[-55,0,12,20,35,62,145,300,600,1400,3000];
  land.add(strip(-850,2400,6,lake.length,(s,i)=>{
    const u=lake[i];
    return [point(s,0,u+land.route.bend(s)),new T.Color(1-smooth(14,56,u),0,0)];
  }),'WATER');
  for(const [base,scale] of [[975,1],[1210,1.55]]){
    const seam=[];
    land.add(strip(0,Math.PI*2,.012,25,(angle,j)=>{
      if(angle>6.28)return seam[j];
      const k=j/24,r=base*scale*(.69+k*.87);
      const a=angle+.023*sin(9*angle+k*3);
      const fold=sin(7*a)+.5*sin(23*a)+.21*cos(61*a)+.1*sin(123*a);
      const h=scale*(-33+(230+88*fold+37*R())*Math.pow(sin(k*Math.PI),.8));
      const stone=new T.Color(0x433e41).lerp(new T.Color(0x998777),R()*.44);
      if(h>scale*(217+40*R()))stone.lerp(new T.Color(0xeaf5ff),.83);
      const vertex=[point(560+r*cos(a),h,110+r*sin(a)),stone];
      if(!angle)seam[j]=vertex;
      return vertex;
    }),'CLIFF');
  }
  const ice=strip(-280,1720,2,48,(s,j)=>{
    const t=Math.min(1,j/9), d=Math.max(0,j-9);
    const depth=d*3+.27*d*d;
    const lateral=s+2.7*sin(t*4+s*.11)+depth*.16+sin(d*.59+s*.08)*2;
    const slit=Math.pow(Math.max(0,sin(s*.24+sin(s*.065)*3+.13*d+1.1*sin(t*3+s*.05))),9);
    const flank=smooth(-260,40,s)*smooth(1700,1350,s);
    const h=(wallHeight(s)+R()*7)*flank;
    const y=-9+t*(h+10)+depth*.23+R()*t*5-slit*t*(4+18*smooth(6,10,j));
    const u=front(s)+depth+R()*6+sin(s*.38)*3+slit*11+6*t;
    // 冰舌上緣保留雪脊亮部，溝底與背光的次級皺褶帶入較深的青藍色。
    const hollow=.5+.5*sin(.18*s+.45*d+1.6*sin(.07*s-.32*d));
    const c=new T.Color(0x5694b4).lerp(new T.Color(0xdceafa),smooth(0,10,j)*.87+R()*.12);
    c.lerp(new T.Color(0x548cad),smooth(6,11,j)*(.16+.54*hollow*hollow));
    c.lerp(new T.Color(0x205982),slit*.83);
    return [point(lateral,y,u),c];
  });
  land.add(ice,'ICE');
  const floes=[];
  for(let i=0;i<1300;i++){
    const s=R()*1480-120,near=land.route.bend(s)+22;
    const u=near+(front(s)-near)*Math.sqrt(R());
    if(u<near)continue;
    const r=.4+Math.pow(R(),5)*Math.min(17,(u-near)*.32);
    floes.push([s,u,r]);
    land.place('skerry','ICE',point(s,-.06*r,u),1.5*r,r*(.24+.63*R()),r,
      R()<.5?0x9fcddc:0xd7ecf8,R()*6);
  }
  land.mats.WATER.uniforms.tIce.value=lakeProfile(floes);
}

export function shore(land,a,b){
  const {rand:R,route:r}=land;
  for(let i=0;i<220;i++){
    const s=a+R()*(b-a),sign=R()<.58?-1:1;
    const d=R()**2*18,size=(.12+d*(.22+R()*.55))*(sign>0?.46:1);
    const u=sign*(r.width+.38+d);
    const p=land.at(s,u);
    p.y=floorY(r,p.x,p.z)-size*.14;
    land.place('skerry','MORAINE',p,size*1.32,size*(.45+R()),size,
      R()<.53?0x4a4643:0x897967,R()*6);
  }
  // 雙索護欄讓近岸浮冰從欄柱間露出來。
  const post=(s,h)=>land.at(s,r.width+.37,h);
  for(let s=a;s<b;s+=4){
    land.beam(post(s,-.35),post(s,.89),.14,0x514739,'plank','TIMBER');
    land.beam(post(s,.85),post(s,.94),.15,0xf2c487,'plank','IRON');
    for(const h of [.36,.73])land.beam(post(s,h),post(s+4,h),.032,0x525451,'pole','IRON');
  }
  if(a!==r.length)return;
  const s=a+6,y=r.level(s)+1.72;
  for(let i=0;i<36;i++){
    const m=a+.15+i*.3;
    land.place('box','TIMBER',land.at(m,0,-.07),.293,.22,5.52,i%3?0x937455:0x876548);
  }
  for(const u of [-1.45,1.45]){
    land.beam(land.at(s,u,-.15),land.at(s,u,3.12),.18,0x483529,'plank','TIMBER');
  }
  land.place('box','TIMBER',point(s,y,r.bend(s)),.19,2.35,4.12,0x6c4935);
  land.place('box','ROCK',point(s-.1,y,r.bend(s)),.04,2.13,3.9,0xf9edce);
}

const photoWidth=3.68,photoHeight=photoWidth*1371/2532;
function boardCenter(route){
  const s=route.length+6;
  return point(s-.14,route.level(s)+1.72,route.bend(s));
}

// 僅進入觀景台前載入原照。使用同一張紋理的來源供抵達後細看。
export function mountPhoto(land,texture){
  texture.colorSpace=T.SRGBColorSpace;
  const photo=new T.Mesh(new T.PlaneGeometry(photoWidth,photoHeight),
    new T.MeshBasicMaterial({map:texture}));
  photo.rotation.y=Math.PI/2;
  photo.position.copy(boardCenter(land.route));
  land.scene.add(photo);
  return photo;
}

// 抵達後從車手肩後看向看板，依選單上方剩餘的空間取景。
export function frameBoard(camera,route,top,bottom,chase){
  const target=boardCenter(route);
  const width=innerWidth,height=innerHeight;
  if(!chase){
    // 直向車把視角僅在頂部控制鍵遮住相片時抬頭。
    if(width>=height)return;
    camera.updateMatrixWorld();
    const upper=side=>target.clone().add(new T.Vector3(0,photoHeight/2,side*photoWidth/2)).project(camera).y;
    const edge=Math.max(upper(-1),upper(1)),limit=1-2*(top+6)/height;
    if(edge>limit){
      const tan=Math.tan(camera.fov*Math.PI/360);
      camera.rotateX(Math.atan(edge*tan)-Math.atan(limit*tan));
      camera.updateMatrixWorld();
    }
    return;
  }
  const wide=width>=1000&&height>=600;
  const space=Math.max(48,bottom-top-22);
  const narrow=width<=425;
  const size=wide ? .19 : Math.min(narrow ? .20 : .245,.38*camera.aspect,space/height);
  const center=wide ? .36 : Math.min(narrow ? .245 : .32,(top+bottom)/2/height);
  const side=narrow&&height<720 ? 4.4 : wide ? 2.92 : 2.56;
  camera.position.copy(target).add(new T.Vector3(10.46,1.4,side));
  camera.lookAt(target);
  const tangent=photoHeight/(2*camera.position.distanceTo(target)*size);
  camera.fov=2*Math.atan(tangent)*180/Math.PI;
  camera.rotateX(-Math.atan((1-2*center)*tangent));
  if(wide)camera.rotateY(.12);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
}

// 只接受從照片上開始、在照片上結束的短點按。命中區隨實際鏡位移動。
export function bindBoard(canvas,camera,photo,enabled,open){
  const ray=new T.Raycaster(),pointer=new T.Vector2();
  let start;
  function hit(e){
    if(!enabled())return false;
    const r=canvas.getBoundingClientRect();
    pointer.set((e.clientX-r.left)*2/r.width-1,1-(e.clientY-r.top)*2/r.height);
    ray.setFromCamera(pointer,camera);
    return ray.intersectObject(photo,false).length>0;
  }
  function clear(){
    start=null;
    canvas.style.cursor='';
  }
  canvas.addEventListener('pointerdown',e=>{
    start=e.isPrimary&&e.button===0&&hit(e)?{id:e.pointerId,x:e.clientX,y:e.clientY}:null;
  });
  canvas.addEventListener('pointermove',e=>{
    if(start&&Math.hypot(e.clientX-start.x,e.clientY-start.y)>9)start=null;
    if(e.pointerType==='mouse'&&enabled())canvas.style.cursor=hit(e)?'zoom-in':'';
  });
  canvas.addEventListener('pointerup',e=>{
    const tap=start?.id===e.pointerId&&Math.hypot(e.clientX-start.x,e.clientY-start.y)<=9;
    clear();
    if(tap&&hit(e))open();
  });
  for(const event of ['pointercancel','pointerleave'])canvas.addEventListener(event,clear);
  return clear;
}
