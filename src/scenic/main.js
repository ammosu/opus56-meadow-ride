import * as T from 'three';
import {Pipeline,QUALITY} from '../render/pipeline.js';
import {Clouds} from '../render/clouds.js';
import {U} from '../render/glsl.js';
import {Rig} from '../bike/model.js';
import {Sound} from '../game/audio.js';
import {Input} from '../game/input.js';
import {CameraRig} from '../game/camera.js';
import {Route,routes,bikes} from './route.js';
import {Landscape} from './landscape.js';
import {Tour} from './tour.js';

const el=id=>document.getElementById(id);
const args=new URLSearchParams(location.search);
const pick=(object,key,fallback)=>Object.hasOwn(object,key)?key:fallback;
const id=pick(routes,args.get('route'),'coast');
const route=new Route(id);
const bike=pick(bikes,args.get('bike'),route.bike);
const panel=document.querySelector('main'), title=document.querySelector('h1'), hint=el('hint');
const canvas=el('view'), go=el('go');
title.textContent=route.name;
el('meta').textContent=route.finish+'　·　'+(route.length/1000).toFixed(2)+' km';
function options(group,list,chosen,select){
  for(const [value,data] of Object.entries(list)){
    const b=document.createElement('button');
    b.textContent=data.name||data;
    b.setAttribute('aria-pressed',String(value===chosen));
    b.onclick=()=>{if(value!==chosen)select(value)};
    el(group).append(b);
  }
}
let position=Math.max(0,Math.min(route.length-.5,Number(args.get('m'))||0));
const change=el('change');
options('routes',routes,id,k=>{
  const url='?route='+k;
  if(position<1)return location.replace(url);
  el('destination').textContent='改騎「'+routes[k].name+'」？';
  el('loss').textContent='你在'+route.name+'已騎了 '+Math.floor(position)+' 公尺。換路線會放棄這段進度，從新路線的起點出發。';
  change.returnValue='cancel';
  change.onclose=()=>{if(change.returnValue==='switch')location.replace(url)};
  change.showModal();
});
options('bikes',bikes,bike,k=>location.replace('?route='+id+'&bike='+k+'&m='+position.toFixed(1)));
if(matchMedia('(pointer:coarse)').matches)hint.textContent='按住右側踩踏，往下滑煞車。左手左右滑動調整位置，單車會自動過彎。';
const instructions=hint.innerHTML;
function showDistance(){
  hint.textContent='已騎 '+Math.floor(position)+' 公尺。換車可原地續騎，換路線會從頭開始。';
}
if(position>=1)showDistance();
function run(){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(76,1,.045,30000);
  const pipe=new Pipeline(canvas), clouds=new Clouds(pipe);
  pipe.post.push(clouds);
  pipe.q=matchMedia('(pointer:coarse)').matches?QUALITY.low:QUALITY.mid;
  pipe.makeShadow(pipe.q.shadow);
  let redraw=true;
  const resize=()=>{
    redraw=true;
    camera.aspect=innerWidth/innerHeight;
    const scale=Math.min(devicePixelRatio,1.4,Math.sqrt(1800000/(innerWidth*innerHeight)))*pipe.q.scale;
    pipe.setSize(innerWidth*scale,innerHeight*scale);
    camera.updateProjectionMatrix();
  };
  resize(); addEventListener('resize',resize);
  pipe.look.vig=.12;
  const land=new Landscape(scene,pipe,route);
  const rig=new Rig(bike), cam=new CameraRig(camera,route);
  scene.add(pipe.sky.mesh,rig.root);
  const shadows=[];
  for(const m of rig.meshes)if(m.material.shadowMat&&!m.isInstancedMesh&&m!==rig.body.fp){
    const sh=new T.Mesh(m.geometry,m.material.shadowMat);
    sh.matrixAutoUpdate=false;
    pipe.shScene.add(sh);shadows.push([m,sh]);
  }
  const input=new Input(canvas),sound=new Sound();
  const tour=new Tour(route),p=tour.p;
  if(position>0)tour.reset(position);
  let active=false,t=0,last=0,bell=0;
  cam.mode='first';
  cam.snap();
  sound.on=false;
  try{sound.on=localStorage.getItem('ride.tour.audio')==='yes'}catch{}
  canvas.addEventListener('click',()=>document.body.classList.remove('clear'));
  const label=()=>el('sound').textContent=sound.on?'靜音':'開啟聲音';
  label();
  function startSound(){if(sound.on){sound.start();sound.pause(!active)}}
  el('sound').onclick=()=>{
    sound.on=!sound.on;label();startSound();
    try{localStorage.setItem('ride.tour.audio',sound.on?'yes':'no')}catch{}
  };
  function toggle(on){
    if(on&&tour.done){tour.reset();cam.snap()}
    active=on;redraw=true;
    position=tour.done?0:tour.metres;
    document.body.classList.toggle('play',active);
    panel.hidden=active;document.querySelector('footer').hidden=!active;
    input.letGo();input.pressed.clear();
    if(on){document.activeElement.blur();startSound()}else sound.pause(true);
    if(!on){
      document.body.classList.remove('clear');
      title.textContent=tour.done?'抵達'+route.finish:route.name;
      if(tour.done)hint.textContent='全程 '+route.length+' 公尺。再騎一趟，或挑條新路線吧！';
      else if(position>=1)showDistance();
      else hint.innerHTML=instructions;
      go.textContent=tour.done?'再騎一次':'繼續騎行';
    }
  }
  const swap=()=>{redraw=true;cam.mode=cam.mode==='first'?'chase':'first';cam.snap()};
  el('camera').onclick=swap;
  el('menu').onclick=()=>toggle(false);
  go.onclick=()=>toggle(true);
  addEventListener('keydown',e=>{
    if(change.open||e.code==='Tab'||(!active&&e.code==='Space'&&e.target.closest?.('button')))e.stopPropagation();
  },true);
  addEventListener('visibilitychange',()=>{if(document.hidden&&active)toggle(false)});
  addEventListener('keydown',e=>{
    if(!active && e.code==='KeyW' && !e.repeat){toggle(true);input.k.add('KeyW')}
  });
  const wx={cloud:route.river?.16:.31,mist:route.forest?.004:.00035,haze:route.forest?.00015:.000028};
  function frame(now){
    try{renderFrame(now)}catch(e){sound.pause(true);showError(e)}
  }
  function renderFrame(now){
    const dt=last?Math.min(.1,(now-last)*.001):.016; last=now;
    if(change.open){requestAnimationFrame(frame);return}
    const o=input.read();
    if(input.take('Escape'))toggle(!active);
    if(input.take('KeyC'))swap();
    if(!active&&input.take('PadA'))toggle(true);
    if(input.take('KeyM'))el('sound').click();
    if(input.take('KeyH')&&active)document.body.classList.toggle('clear');
    if(active){
      tour.step(dt,o);t+=dt;
      if((input.take('KeyF')||input.take('KeyE')||input.take('PadX'))&&t>=bell){
        bell=t+.52;rig.ring();sound.event({type:'bell'},p);
      }
      for(const e of p.ev)sound.event(e,p);
      p.ev.length=0;
      sound.update(dt,p,{gust:.36,night:0,dusk:route.river?1:0,cold:0,finale:0,
        nearWater:route.forest?0:.65,waterPan:.56,sheep:null,rest:0});
      el('speed').textContent=Math.round(p.speed*3.6);
      el('progress').querySelector('span').textContent=route.name+'　'+Math.floor(tour.metres)+' / '+route.length+' m';
      el('progress').querySelector('progress').value=tour.metres/route.length;
      if(tour.done)toggle(false);
    }
    input.pressed.clear();
    // 暫停時仍讀手把，只有切鏡頭和調整視窗才重畫。
    if(!active&&!redraw){requestAnimationFrame(frame);return}
    redraw=false;
    rig.update(p,active?dt:.00001);
    cam.update(dt,p,rig,input);
    if(cam.mode==='first'&&!p.crash){
      // 寬螢幕稍微俯視車頭，窄螢幕則保留兩手的寬度。
      const wide=Math.min(1,Math.max(0,(camera.aspect-.8)/.65));
      camera.rotateX(-.19+.055*wide);
      camera.fov=cam.fov-14*wide+Math.max(0,.86-camera.aspect)*49;
      camera.updateProjectionMatrix();
    }
    for(const [m,sh] of shadows){sh.matrix.copy(m.matrixWorld);sh.visible=m.visible&&m.parent.visible}
    land.update(tour.metres,camera);
    U.uTime.value=t; U.uCloud.value.y=t*6.5;U.uCloud.value.z=t*4.2;
    pipe.sky.update(route.hour,wx,t);
    U.uAmbK.value *= route.forest?2.15:route.river?1.18:1.94;
    if(route.river)U.uSunCol.value.multiply(new T.Vector3(1.06,.81,.64));
    pipe.render(scene,camera,{focus:rig.root.position,fade:1});
    if(go.disabled){go.disabled=false;go.textContent=position>0?'繼續騎行':'出發'}
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
function showError(e){
  console.error(e);
  panel.hidden=false;document.body.classList.remove('play','clear');
  document.querySelector('footer').hidden=true;
  go.disabled=true;go.textContent='無法載入路線';
  hint.textContent='請重新整理頁面，並確認瀏覽器已啟用 WebGL 2。';
}
try{run()}catch(e){showError(e)}
