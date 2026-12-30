import * as T from 'three';
import {smooth} from '../core/noise.js';
import {valley} from './valley.js';
import {iceSheet,calvingFront} from './ice-sheet.js';
import {driftIce} from './floes.js';
import {moraine} from './moraine.js';
import {shoreProfile} from './lake.js';
import {GlacierDetail} from './glacier-detail.js';
import {meltSites} from './glacier-layout.js';
import {deckMaterial,moraineMaterial} from './glacier-materials.js';
import {sheetMaterial,floeMaterial} from './glacier-ice.js';
import {peakMaterial} from './glacier-peaks.js';
import {lookout} from './glacier-lookout.js';
import {gulls} from './glacier-gulls.js';
import {hillside,talus} from './glacier-talus.js';
import {meltwater} from './glacier-melt.js';
import {plantTundra} from './glacier-tundra.js';
import {strandedIce} from './glacier-strand.js';

const point=(s,y,u)=>new T.Vector3(-s,y,-u);

// 每公尺記下冰舌前緣、冰壁高度及浮冰接觸水面的輪廓，湖面只須讀一張局部圖。
function lakeProfile(land,wall){
  const width=1600,height=380,texels=new Uint8Array(width*height*4);
  for(let x=0;x<width;x++){
    const edge=Math.round((wall[x].edge+60)*.65);
    const h=Math.round(wall[x].height*3);
    for(let y=0;y<height;y++){
      const i=(y*width+x)*4;
      texels[i]=edge;
      texels[i+1]=h;
    }
  }
  driftIce(land,wall,texels);
  const tex=new T.DataTexture(texels,width,height);
  tex.magFilter=tex.minFilter=T.LinearFilter;
  tex.needsUpdate=true;
  return tex;
}

// 橫切冰舌，從水底沿冰壁攀升，再往雪線退去。窄深的凹槽同時切入立面與頂面。
export function icefield(land,strip,quality){
  // 觸控裝置使用低畫質分級，路旁小物與岩石材質跟著減量。
  const light=quality?.grass<.4;
  land.melt=meltSites(land.route);
  land.mats.MORAINE=moraineMaterial(land.melt,{light});
  land.mats.BOULDER=moraineMaterial(land.melt,{kind:'BOULDER',stone:true,light});
  land.mats.ICE_SHEET=sheetMaterial();
  land.mats.ICE=floeMaterial();
  land.mats.VALLEY=peakMaterial();
  land.mats.LAKE_DECK=deckMaterial();
  land.glacier=new GlacierDetail(land,light);
  const lake=[-55,0,12,20,35,62,145,300,600,1400,3000];
  land.add(strip(-850,2400,6,lake.length,(s,i)=>{
    const u=lake[i];
    return [point(s,0,u+land.route.bend(s)),new T.Color(1-smooth(14,56,u),0,0)];
  }),'WATER');
  valley(land,strip);
  const ice=iceSheet(strip);
  land.add(ice,'ICE_SHEET');
  const wall=calvingFront(ice);
  land.mats.WATER.uniforms.tIce.value=lakeProfile(land,wall);
  gulls(land,wall);
  land.mats.WATER.uniforms.tShore.value=shoreProfile(land.route);
}

// 一跨一個實例，兩端埋進柱心。沿 X 軸伸長，保留約 3.5 cm 垂度。
export function lakeCable(){
  const g=new T.CylinderGeometry(.5,.5,1,6,4,true).rotateZ(-Math.PI/2);
  const {position:p,normal:n}=g.attributes;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i);
    p.setY(i,p.getY(i)-1.1*(1-4*x*x));
    n.setX(i,-8.8*x*.032/4*n.getY(i));
  }
  return g;
}

export function shore(land,a,b,strip){
  const r=land.route;
  moraine(land,a,b);
  talus(land,a,b);
  hillside(land,a,b);
  meltwater(land,a,b);
  plantTundra(land,a,b);
  strandedIce(land,a,b);
  // 雙索護欄讓近岸浮冰從欄柱間露出來。
  const post=(s,h)=>land.at(s,r.width+.37,h);
  for(let s=a;s<b;s+=4){
    const yaw=-Math.atan((r.bend(s+2)-r.bend(s-2))/4);
    const timber=[0x645444,0x52483d,0x595145,0x665748,0x594d3c][Math.abs(s/4)%5];
    land.place('plank','LAKE_POST',post(s,.295),.144,1.29,.144,timber,yaw);
    for(const h of [.36,.73]){
      const start=post(s,h),end=post(s+4,h),axis=start.clone().sub(end);
      const length=axis.length();
      const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(1,0,0),axis.normalize());
      land.place('lakeCable','IRON',start.lerp(end,.5),length,.032,.032,0x5b5f60,q);
    }
  }
  if(a!==r.length)return;
  platform(land,strip);
  lookoutBoard(land);
  lookout(land);
}

// 以道路切線的垂向排板，長邊隨末彎連續收邊。兩頭下折，遮住下面的道路剖面。
function platform(land,strip){
  const r=land.route,lane=[],width=2.67,length=10.8;
  const section=[[-width,-.22],[-width,.013],[.019-width,.029],[0,.029],
    [width-.019,.029],[width,.013],[width,-.22]];
  const deck=strip(-1,37,1,section.length,(row,i)=>{
    const m=Math.max(0,Math.min(length,row*.3));
    const [u,h]=section[i],s=r.length+m;
    const grade=r.bend(s+.5)-r.bend(s-.5);
    const station=s-u*grade/(1+grade*grade);
    lane.push(m,u,width);
    return [land.at(station,u,row<0||row>36?-.24:h),new T.Color(0x886948)];
  });
  deck.setAttribute('lane',new T.Float32BufferAttribute(lane,3));
  land.add(deck,'LAKE_DECK');
}

const photoWidth=3.68,photoHeight=photoWidth*1371/2532;
// 以最後一段道路的方向校準相框、原照與點按平面。原照保持原始寬高比。
function boardYaw(route){
  const s=route.length;
  return -Math.atan((route.bend(s+6)-route.bend(s))/6);
}
function boardPoint(route,x,y,z){
  const s=route.length+6,a=boardYaw(route);
  const dx=x*Math.cos(a)+z*Math.sin(a),dz=z*Math.cos(a)-x*Math.sin(a);
  return point(s-dx,route.level(s)+y,route.bend(s)-dz);
}
function boardCenter(route){
  return boardPoint(route,.14,1.72,0);
}
function lookoutBoard(land){
  const r=land.route,yaw=boardYaw(r);
  const part=(x,y,z,d,h,w,color,material='TIMBER',shape='box')=>
    land.place(shape,material,boardPoint(r,x,y,z),d,h,w,color,yaw);
  for(const side of [-1,1]){
    const z=side*1.46;
    part(-.15,1.28,z,.19,2.94,.19,0x574437,'TIMBER','plank');
    part(-.15,.14,z,.224,.32,.224,0x434646,'IRON','plank');
    part(-.15,.047,z,.33,.06,.33,0x555351,'IRON','plank');
    part(.06,1.72,side*2.005,.21,2.20,.126,0x694c34);
    for(const h of [.72,2.72])part(.17,h,side*2.005,.018,.038,.038,0xc4b798,'IRON');
  }
  part(.01,1.72,0,.16,2.26,4.04,0x382f26);
  part(.106,1.72,0,.045,2.15,3.93,0xf9edce,'ROCK');
  part(.067,.58,0,.226,.11,4.14,0x674b35);
  part(.06,2.86,0,.226,.108,4.14,0x64452f);
  part(.06,2.923,0,.31,.038,4.23,0x464747,'IRON');
}

// 僅進入觀景台前載入原照。使用同一張紋理的來源供抵達後細看。
export function mountPhoto(land,texture){
  texture.colorSpace=T.SRGBColorSpace;
  texture.anisotropy=4;
  const photo=new T.Mesh(new T.PlaneGeometry(photoWidth,photoHeight),
    new T.MeshBasicMaterial({map:texture}));
  photo.rotation.y=Math.PI/2+boardYaw(land.route);
  photo.position.copy(boardCenter(land.route));
  land.scene.add(photo);
  return photo;
}

// 抵達後平視看板，再移動取景窗，讓直式的相片上下等寬。
export function frameBoard(camera,route,top,bottom,chase){
  const target=boardCenter(route);
  const width=innerWidth,height=innerHeight;
  if(!chase){
    // 照片外還有約 22% 的白邊、木框和頂蓋，短螢幕也為它們留出空間。
    const room=Math.max(46,(bottom-top-9)/1.23);
    const size=Math.min(.26,.377*camera.aspect,room/height);
    const center=Math.max((top+4)/height+size*.62,
      Math.min(width<height?.228:.264,(bottom-5)/height-size*.61));
    camera.rotation.set(0,Math.PI/2+boardYaw(route),0);
    camera.updateMatrixWorld();
    const distance=-target.clone().applyMatrix4(camera.matrixWorldInverse).z;
    const tangent=photoHeight/(2*distance*size);
    camera.fov=2*Math.atan(tangent)*180/Math.PI;
    camera.updateProjectionMatrix();
    const p=target.project(camera);
    camera.setViewOffset(width,height,p.x*width/2,((1-p.y)*.5-center)*height,width,height);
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
