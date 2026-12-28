import * as T from 'three';
import {Pipeline,QUALITY} from '../render/pipeline.js';
import {Clouds} from '../render/clouds.js';
import {U} from '../render/glsl.js';
import {Rig} from '../bike/model.js';
import {Sound} from '../game/audio.js';
import {Ambience} from './ambience.js';
import {Input} from '../game/input.js';
import {firstPad,padInUse} from '../game/extras/controls.js';
import {CameraRig} from '../game/camera.js';
import {Route,routes,bikes} from './route.js';
import {Landscape} from './landscape.js';
import {Tour} from './tour.js';
import {BankEgrets} from './egrets.js';
import {ForestDeer} from './deer.js';
import {RiderShadow} from './rider-shadow.js';
import {frameRide} from './framing.js';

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
const requested=Number(args.get('m'));
let position=Number.isFinite(requested)?Math.max(0,Math.min(route.length-.5,requested)):0;
// 沿用換車時的里程參數。更新這一頁就能接續，不增加上一頁的步數。
let recorded=position;
function remember(m){
  const metre=Math.floor(m);
  const url=new URL(location.href);
  if(metre>0)url.searchParams.set('m',String(metre));
  else url.searchParams.delete('m');
  recorded=metre;
  if(url.href!==location.href){
    try{history.replaceState(history.state,'',url)}catch{/* 網頁離開時瀏覽器可能禁止更新網址 */}
  }
}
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
const resumeURL=k=>'?route='+id+'&bike='+k+'&m='+position.toFixed(2);
options('bikes',bikes,bike,k=>location.replace(resumeURL(k)));
if(matchMedia('(pointer:coarse)').matches)hint.textContent='按住右半邊踩踏，往左滑住衝刺，下滑煞車，上滑跳起。左手左右滑動調整位置，單車會自動過彎。拖曳眼睛環顧，點一下看向前方。';
const instructions=hint.innerHTML;
function showDistance(){
  hint.textContent='已騎 '+Math.floor(position)+' 公尺。可換車續騎，換路線會從頭開始。';
}
if(position>=1)showDistance();
function run(){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(76,1,.045,30000);
  const pipe=new Pipeline(canvas);
  if(route.river)pipe.sky.mesh.material.defines.RIVER_SUNSET=1;
  else pipe.post.push(new Clouds(pipe));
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
  const Wildlife=route.forest?ForestDeer:BankEgrets;
  const wildlife=new Wildlife(scene,pipe.landShadows,route);
  const rig=new Rig(bike), cam=new CameraRig(camera,route);
  scene.add(pipe.sky.mesh,rig.root);
  const shadows=[];
  // 車身始終在相機附近，僅畫入最近兩層陰影圖。
  const localShadows=new T.Group();
  const riderShadow=new RiderShadow(localShadows);
  pipe.shScene.add(localShadows);
  pipe.casters.push({onShadow:level=>{localShadows.visible=level<2}});
  for(const m of rig.meshes)if(m.material.shadowMat&&!m.isInstancedMesh&&m!==rig.body.fp){
    const sh=new T.Mesh(m.geometry,m.material.shadowMat);
    sh.matrixAutoUpdate=false;
    localShadows.add(sh);shadows.push([m,sh]);
  }
  const tour=new Tour(route),p=tour.p;
  const input=new Input(canvas,p),sound=new Sound();
  const ambience=new Ambience(route);
  // 只有從眼睛按鈕開始的手勢會帶動鏡頭。右手可以同時踩踏或煞車。
  const look=el('look');
  let gaze=null;
  function forwardView(){
    cam.ox=0;cam.oy=.1;cam.idle=0;
    input.mx=input.my=0;
    redraw=true;
  }
  look.onpointerdown=e=>{
    if(!active||gaze)return;
    look.setPointerCapture(e.pointerId);
    gaze={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
  };
  look.onpointermove=e=>{
    if(!gaze||e.pointerId!==gaze.id)return;
    const dx=e.clientX-gaze.x,dy=e.clientY-gaze.y;
    if(!gaze.moved&&Math.hypot(dx,dy)<5)return;
    gaze.moved=true;gaze.x=e.clientX;gaze.y=e.clientY;
    input.mx+=dx*4;input.my+=dy*3.6;
  };
  look.onpointerup=look.onpointercancel=look.onlostpointercapture=e=>{
    if(e.pointerId!==gaze?.id)return;
    if(e.type!=='pointerup'||!gaze.moved)forwardView();
    gaze=null;
  };
  look.onclick=e=>{if(e.detail===0)forwardView()};
  const speedText=el('speed'),metreText=el('progress').querySelector('span');
  const effort=el('effort');
  const progress=el('progress').querySelector('progress');
  let shownSpeed=-1,shownMetre=-1;
  if(position>0)tour.reset(position);
  let active=false,stopped=false,t=0,last=0,bell=0;
  cam.mode='first';
  rig.tourDrop=bike==='road'?.09:.065;
  rig.body.fitSleeves=true;
  rig.setFirst(true);
  cam.snap();
  sound.on=false;
  try{sound.on=localStorage.getItem('ride.tour.audio')==='yes'}catch{}
  canvas.addEventListener('click',()=>document.body.classList.remove('clear'));
  canvas.addEventListener('touchstart',()=>document.body.classList.remove('clear'),{passive:true});
  const label=()=>el('sound').textContent=sound.on?'靜音':'開啟聲音';
  label();
  function syncSound(){
    if(sound.on&&active)sound.start();
    sound.pause(!active||!sound.on);
  }
  el('sound').onclick=()=>{
    sound.on=!sound.on;label();syncSound();
    try{localStorage.setItem('ride.tour.audio',sound.on?'yes':'no')}catch{}
  };
  function toggle(on){
    if(stopped)return;
    if(on&&tour.done){
      tour.reset();forwardView();cam.snap();wildlife.reset();
      t=bell=0;
    }
    active=on;redraw=true;
    position=tour.done?0:tour.metres;
    document.body.classList.toggle('play',active);
    panel.hidden=active;document.querySelector('footer').hidden=!active;
    input.letGo();
    gaze=null;
    if(on)document.activeElement.blur();
    syncSound();
    if(!on){
      remember(position);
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
  el('bell').onclick=()=>{if(active)input.pressed.add('KeyF')};
  el('menu').onclick=()=>toggle(false);
  go.onclick=()=>toggle(true);
  // 陰影、天空查表和累積畫面都依賴原本的 WebGL 資源。由玩家決定何時重建，
  // 避免記憶體持續不足時反覆重載，也不需要改動主線存檔。
  function interrupt(error){
    if(stopped)return;
    if(change.open)change.close('cancel');
    toggle(false);
    stopped=true;
    if(error)console.error(error);
    el('camera').disabled=true;
    offerRetry(error?'畫面無法更新':'畫面中斷了');
  }
  canvas.addEventListener('webglcontextlost',()=>interrupt());
  addEventListener('keydown',e=>{
    if(change.open||e.code==='Tab'||(e.code==='Space'&&e.target.closest?.('button')))e.stopPropagation();
  },true);
  let blurred=false,releasePad=false;
  function suspend(){
    if(input.gamepad)releasePad=true;
    if(active)toggle(false);
  }
  addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
  addEventListener('pagehide',suspend);
  addEventListener('blur',()=>{blurred=true;suspend()});
  addEventListener('focus',()=>{blurred=false});
  function pollPad(){
    const pad=firstPad();
    if(input.gamepad&&pad?.index!==input.gamepad.index){
      input.padPrev=[];
      input.axPrev=null;
      releasePad=true;
      if(active&&input.device==='pad'){
        toggle(false);
        hint.textContent='手把已斷線。可用鍵盤或觸控繼續騎，或接回手把後先放開按鈕。';
      }
    }
    if(pad&&(document.hidden||blurred))releasePad=true;
    if(pad&&releasePad&&!document.hidden&&!blurred&&!padInUse(pad))releasePad=false;
    input.gamepad=releasePad?null:pad;
    if(!active)input.waitForJumpRelease=true;
  }
  addEventListener('keydown',e=>{
    if(!stopped&&!active && (e.code==='KeyW'||e.code==='ArrowUp') && !e.repeat){toggle(true);input.k.add(e.code)}
  });
  const wx={cloud:route.river?0:.31,mist:route.forest?.009:route.river?.00014:.00035,haze:route.forest?.00032:.000028};
  const gold=new T.Vector3(1.06,.81,.64);
  function frame(now){
    if(stopped)return;
    try{renderFrame(now)}catch(e){interrupt(e)}
  }
  function renderFrame(now){
    const dt=last?Math.min(.1,(now-last)*.001):.016; last=now;
    if(change.open){releasePad=true;requestAnimationFrame(frame);return}
    pollPad();
    const o=input.read(dt);
    let rang=false;
    if(input.take('Escape'))toggle(!active);
    if(input.take('KeyC'))swap();
    if(input.take('Home')&&active)forwardView();
    if(gaze?.moved)cam.idle=0;
    if(!active&&input.take('PadA'))toggle(true);
    if(input.take('KeyM'))el('sound').click();
    if(input.take('KeyH')&&active)document.body.classList.toggle('clear');
    if(active){
      // 以按下的位置判斷左右手。右手滑過中線仍可衝刺，滑回原位就恢復踩踏。
      for(const finger of input.touch.ids.values()){
        if(finger.left)continue;
        const pull=finger.x0-finger.x;
        finger.sprint=!o.brake&&pull>(finger.sprint?26:54);
        o.sprint||=finger.sprint;
      }
      tour.step(dt,o);t+=dt;
      if(!tour.done&&tour.metres-recorded>=25)remember(tour.metres);
      const action=p.crash?'':o.brake||o.rear?'煞車':o.sprint&&o.pedal?'衝刺':'';
      if(effort.textContent!==action)effort.textContent=action;
      if((input.take('KeyF')||input.take('KeyE')||input.take('PadX'))&&t>=bell){
        rang=true;bell=t+.52;rig.ring();if(sound.on)sound.event({type:'bell'},p);
      }
      if(sound.on)for(const e of p.ev)sound.event(e,p);
      p.ev.length=0;
      const speed=Math.round(p.speed*3.6),metre=Math.floor(tour.metres);
      if(speed!==shownSpeed){speedText.textContent=speed;shownSpeed=speed}
      if(metre!==shownMetre){
        metreText.textContent=route.name+'　'+metre+' / '+route.length+' m';
        progress.value=metre/route.length;
        shownMetre=metre;
      }
      if(tour.done)toggle(false);
    }
    input.pressed.clear();
    // 暫停時仍讀手把，只有切鏡頭和調整視窗才重畫。
    if(!active&&!redraw){requestAnimationFrame(frame);return}
    redraw=false;
    if(active)rig.squeeze(o.brake,o.rear,dt);
    rig.update(p,active?dt:.00001);
    cam.update(dt,p,rig,input);
    frameRide(cam,rig,bike,tour);
    if(active&&sound.on)sound.update(dt,p,ambience.update(sound,camera,tour.metres,t));
    riderShadow.update(rig);
    for(const [m,sh] of shadows){
      if(sh.geometry!==m.geometry)sh.geometry=m.geometry;
      sh.matrix.copy(m.matrixWorld);
      sh.visible=m.visible&&m.parent.visible&&!(rig.fp&&rig.body.meshes.includes(m));
      sh.matrixWorldNeedsUpdate=true;
    }
    land.update(tour.metres,camera);
    wildlife.update(tour.metres,t,p.speed,rang);
    U.uTime.value=t; U.uCloud.value.y=t*6.5;U.uCloud.value.z=t*4.2;
    pipe.sky.update(route.hour,wx,t);
    U.uAmbK.value *= route.forest?2.15:route.river?1.18:1.94;
    if(route.river)U.uSunCol.value.multiply(gold);
    // 和主線一樣，讓時間性抗鋸齒依車架位移對準上一幀的把手和騎士。
    pipe.render(scene,camera,{focus:rig.root.position,rig:rig.root.matrixWorld,knees:rig.J.kn,fade:1});
    if(go.disabled){go.disabled=false;go.textContent=position>0?'繼續騎行':'出發'}
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
function offerRetry(reason){
  panel.hidden=false;document.body.classList.remove('play','clear');
  document.querySelector('footer').hidden=true;
  go.disabled=false;
  go.textContent=position>=1?'重新載入，從這裡繼續':'重新載入路線';
  hint.textContent=reason+'。'+(position>=1?'已騎 '+Math.floor(position)+' 公尺。':'')+'若一直無法載入，請確認瀏覽器已啟用 WebGL 2。';
  go.onclick=()=>location.replace(resumeURL(bike));
  go.focus();
}
try{run()}catch(e){console.error(e);offerRetry('無法載入路線')}
