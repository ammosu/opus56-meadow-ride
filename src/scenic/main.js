import { tr } from '../locale.js';
import * as T from 'three';
import {Pipeline,QUALITY} from '../render/pipeline.js';
import {Clouds} from '../render/clouds.js';
import {U} from '../render/glsl.js';
import {Rig} from '../bike/model.js';
import {trimCityBell} from './city-bell.js';
import {ScenicSound} from './sound.js';
import {Ambience} from './ambience.js';
import {Input} from '../game/input.js';
import {firstPad,padInUse} from '../game/extras/controls.js';
import {CameraRig} from '../game/camera.js';
import {Route,routes,bikes} from './route.js';
import {Landscape} from './landscape.js';
import {mountPhoto,bindBoard,frameBoard} from './glacier.js';
import {postcard,panPhoto} from './postcard.js';
import {Tour} from './tour.js';
import {BankEgrets} from './egrets.js';
import {ForestDeer} from './deer.js';
import {RiderShadow} from './rider-shadow.js';
import {frameRide} from './framing.js';
import {bindRideTap} from '../ui/ride-tap.js';

const el=id=>document.getElementById(id);
const args=new URLSearchParams(location.search);
const pick=(object,key,fallback)=>Object.hasOwn(object,key)?key:fallback;
const id=pick(routes,args.get('route'),'coast');
const route=new Route(id);
const bike=pick(bikes,args.get('bike'),route.bike);
const panel=document.querySelector('main'), title=document.querySelector('h1'), hint=el('hint');
const canvas=el('view'), go=el('go');
const distance=route.length<1000?route.length+tr(" 公尺"):(route.length/1000).toFixed(2)+' km';
const meta=el('meta');
function showRoute(arrived=false){
  title.textContent=arrived?tr("抵達")+route.finish:route.name;
  meta.textContent=(arrived?route.name:tr("終點　")+route.finish)+'　·　'+distance;
}
showRoute();
// 選線或換車會重載頁面。只帶過鍵盤操作的群組，讀完就移除，不加入存檔。
const focusGroup={'#pick-routes':'routes','#pick-bikes':'bikes'}[location.hash];
if(focusGroup){
  try{history.replaceState(history.state,'',location.href.split('#')[0])}
  catch{/* 受限的歷程 API 不影響選線與騎行。 */}
}
function options(group,list,chosen,select){
  for(const [value,data] of Object.entries(list)){
    const b=document.createElement('button');
    b.textContent=data.name||data;
    b.setAttribute('aria-pressed',String(value===chosen));
    b.onclick=e=>{
      if(value!==chosen)select(value,e.isTrusted&&e.detail===0?'#pick-'+group:'');
    };
    el(group).append(b);
    if(value===chosen&&focusGroup===group)b.focus({preventScroll:true});
  }
}
const requested=Number(args.get('m'));
let returnToBoard=route.glacier&&args.get('view')==='arrival';
let position=Number.isFinite(requested)?Math.max(0,Math.min(route.length-.5,requested)):0;
// 沿用換車時的里程參數。更新這一頁就能接續，不增加上一頁的步數。
let recorded=position;
function remember(m){
  const metre=Math.floor(m);
  const url=new URL(location.href);
  if(returnToBoard){
    url.searchParams.delete('view');
    returnToBoard=false;
  }
  if(metre>0)url.searchParams.set('m',String(metre));
  else url.searchParams.delete('m');
  recorded=metre;
  if(url.href!==location.href){
    try{history.replaceState(history.state,'',url)}catch{/* 網頁離開時瀏覽器可能禁止更新網址 */}
  }
}
const change=el('change');
const help=el('help'),controls=el('controls');
options('routes',routes,id,(k,focus)=>{
  const url='?route='+k+focus;
  if(position<1)return location.replace(url);
  el('destination').textContent=tr("改騎「")+routes[k].name+tr("」？");
  el('loss').textContent=tr("你在")+route.name+tr("已騎了 ")+Math.floor(position)+tr(" 公尺。換路線會放棄這段進度，從新路線的起點出發。");
  change.returnValue='cancel';
  change.onclose=()=>{if(change.returnValue==='switch')location.replace(url)};
  change.showModal();
});
const resumeURL=k=>'?route='+id+'&bike='+k+'&m='+position.toFixed(2);
options('bikes',bikes,bike,(k,focus)=>location.replace(resumeURL(k)+focus));
const instructions={
  key:hint.innerHTML,
  touch:tr("右手按住踩踏，左滑衝刺、下滑煞車、上滑起跳。左手左右滑動調整位置，單車自動過彎。拖曳眼睛環顧，輕點看向前方。"),
  pad:tr("方向鍵選擇，A 確認。RT 踩踏、RB 衝刺、LT 煞車，左搖桿左右移動。X 按鈴，Y 換視角，右搖桿環顧。單車自動過彎。")
};
let device=matchMedia('(pointer:coarse)').matches?'touch':'key';
hint.innerHTML=instructions[device];
// 暫停時可以完整查閱。路線入口仍保留較短的騎行摘要。
const bindings={
  key:[['W / ↑',tr("踩踏")],['Shift',tr("衝刺")],['S / ↓',tr("煞車")],['A D',tr("左右移動")],
    [tr("空白鍵"),tr("放開起跳")],['F',tr("按鈴")],['C',tr("換視角")],[tr("拖曳"),tr("環顧")],
    ['Home',tr("看向前方")],['H',tr("切換介面")],['M',tr("切換聲音")],['Esc',tr("暫停")]],
  pad:[['RT',tr("踩踏")],['RB',tr("衝刺")],['LT',tr("煞車")],[tr("左搖桿"),tr("左右移動")],
    ['A',tr("放開起跳")],['X',tr("按鈴")],['Y',tr("換視角")],[tr("右搖桿"),tr("環顧")],
    [tr("選單鍵"),tr("暫停")],[tr("方向鍵"),tr("選擇")],['A',tr("確認")],['B',tr("取消")]],
  // 三種裝置都排六行，手指按下返回鍵時切換文案也不會推移按鈕。
  touch:[[tr("右側"),tr("按住踩踏，左滑衝刺")],[tr("右側"),tr("下滑煞車，上滑起跳")],
    [tr("左側"),tr("左右滑動調整位置")],[tr("眼睛"),tr("拖曳環顧")],[tr("眼睛"),tr("輕點看向前方")],[tr("車鈴"),tr("輕點按鈴")]]
};
function showControls(kind){
  if(controls.dataset.device===kind)return;
  controls.dataset.device=kind;
  el('control-title').textContent=({key:tr("鍵盤與滑鼠"),touch:tr("觸控"),pad:tr("手把")})[kind]+tr("操作");
  el('control-text').replaceChildren(...bindings[kind].map(([control,action])=>{
    const line=document.createElement('span'),key=document.createElement('kbd');
    key.textContent=control;
    line.append(key,' '+action);
    return line;
  }));
}
function showDistance(){
  help.hidden=go.disabled;
  hint.innerHTML=tr("<span>已騎 ")+Math.floor(position)+tr(" 公尺，還有 ")+Math.ceil(route.length-position)+tr(" 公尺。</span>")+
    tr("<span>換車可續騎，換路線會從起點出發。</span>");
}
if(position>=1)showDistance();
function run(){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(76,1,.045,30000);
  const pipe=new Pipeline(canvas);
  if(route.river)pipe.sky.mesh.material.defines.RIVER_SUNSET=1;
  else pipe.post.push(new Clouds(pipe));
  pipe.q=matchMedia('(pointer:coarse)').matches?QUALITY.low:QUALITY.mid;
  pipe.makeShadow(pipe.q.shadow);
  // 夕陽把欄杆投影拉長，近兩層優先分給車前路面，保留遠橋原本的投影範圍。
  if(route.river)U.uShR.value.set(5.5,15,68,420);
  let redraw=true,showingBoard=false;
  const resize=()=>{
    redraw=true;
    camera.aspect=innerWidth/innerHeight;
    // 觀景台停車後只重畫靜幀。讓相框吃到較高解析度，仍遵守騎行時的像素上限。
    const maxScale=Math.sqrt(1800000/(innerWidth*innerHeight))*pipe.q.scale;
    const scale=Math.min(maxScale,showingBoard?1.35:Math.min(devicePixelRatio,1.4)*pipe.q.scale);
    pipe.setSize(innerWidth*scale,innerHeight*scale);
    camera.updateProjectionMatrix();
  };
  resize(); addEventListener('resize',resize);
  pipe.look.vig=.12;
  const land=new Landscape(scene,pipe,route);
  let photo,viewer,clearBoard;
  const openDialog=()=>change.open?change:controls.open?controls:viewer?.open?viewer:null;
  function loadPhoto(){
    const url=new URL('./glacier.png',import.meta.url).href;
    photo=document.createElement('button');
    photo.id='postcard';
    photo.textContent=tr("正在載入風景照…");
    photo.disabled=true;
    const load=()=>{
      // 重試時保留焦點，避免載入期間再按手把確認就誤觸重騎。
      photo.onclick=null;
      photo.ariaDisabled='true';
      photo.textContent=tr("正在載入風景照…");
      new T.TextureLoader().load(url,texture=>{
        const board=mountPhoto(land,texture);
        redraw=true;
        viewer=postcard(texture.image);
        photo.textContent=tr("查看紀念照");
        photo.disabled=false;
        photo.removeAttribute('aria-disabled');
        photo.onclick=()=>viewer.showModal();
        clearBoard=bindBoard(canvas,camera,board,()=>tour.done&&!active&&!stopped&&!openDialog(),()=>{
          photo.focus({preventScroll:true});
          photo.click();
        });
      },undefined,()=>{
        photo.textContent=tr("重試載入照片");
        photo.disabled=false;
        photo.removeAttribute('aria-disabled');
        photo.onclick=load;
      });
    };
    load();
  }
  const Wildlife=route.forest?ForestDeer:BankEgrets;
  const wildlife=route.glacier?null:new Wildlife(scene,pipe.landShadows,route);
  const rig=new Rig(bike), cam=new CameraRig(camera,route);
  if(bike==='city')trimCityBell(rig);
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
  const input=new Input(canvas,p),sound=new ScenicSound(route,bike);
  help.onclick=()=>{
    showControls(input.device);
    controls.showModal();
  };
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
  const pauseKey=el('menu').querySelector('span');
  function showPauseKey(kind){
    pauseKey.textContent=kind==='touch'?'':kind==='pad'?tr(" · 選單鍵"):' · Esc';
  }
  showPauseKey(device);
  const effort=el('effort');
  const progress=el('progress').querySelector('progress');
  let shownSpeed=-1,shownMetre=-1;
  if(returnToBoard){tour.reset(route.length);tour.done=true}
  else if(position>0)tour.reset(position);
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
  const label=()=>{
    el('sound').textContent=sound.on?tr("靜音"):tr("開啟聲音");
    el('sound').title=el('sound').textContent+'（M）';
  };
  label();
  function syncSound(){
    if(sound.on&&active)sound.start();
    sound.pause(!active||!sound.on);
  }
  el('sound').onclick=()=>{
    sound.on=!sound.on;label();syncSound();
    try{localStorage.setItem('ride.tour.audio',sound.on?'yes':'no')}catch{}
  };
  let padNotice='';
  function toggle(on){
    if(stopped)return;
    clearBoard?.();
    padNotice='';
    if(on&&tour.done){
      tour.reset();forwardView();cam.snap();wildlife?.reset();
      t=bell=0;
    }
    active=on;redraw=true;
    panel.classList.toggle('arrived',tour.done);
    position=tour.done?0:tour.metres;
    document.body.classList.toggle('play',active);
    panel.hidden=active;document.querySelector('footer').hidden=!active;
    input.letGo();
    gaze=null;
    if(on)document.activeElement.blur();
    syncSound();
    if(!on){
      help.hidden=true;
      remember(position);
      document.body.classList.remove('clear');
      showRoute(tour.done);
      if(tour.done){
        hint.textContent='';
        if(photo)hint.append(photo);
        else hint.append(tr("再騎一趟，或挑條新路線吧！"));
      }
      else if(position>=1)showDistance();
      else hint.innerHTML=instructions[device];
      go.textContent=tour.done?tr("再騎一次"):tr("繼續騎行");
      go.focus({preventScroll:true});
    }
  }
  const cameraLabel=()=>{
    const next=cam.mode==='first'?tr("切換至跟隨視角"):tr("切換至第一人稱");
    el('camera').title=next+'（C）';
    el('camera').setAttribute('aria-label',tr("換視角，")+next);
  };
  cameraLabel();
  const swap=()=>{redraw=true;cam.mode=cam.mode==='first'?'chase':'first';cam.snap();cameraLabel()};
  el('camera').onclick=swap;
  el('bell').onclick=()=>{if(active)input.pressed.add('KeyF')};
  el('menu').onclick=()=>toggle(false);
  for(const id of ['menu','camera','sound','bell'])bindRideTap(el(id),()=>active&&!stopped);
  go.onclick=()=>toggle(true);
  // 陰影、天空查表和累積畫面都依賴原本的 WebGL 資源。由玩家決定何時重建，
  // 避免記憶體持續不足時反覆重載，也不需要改動主線存檔。
  function interrupt(error){
    if(stopped)return;
    if(change.open)change.close('cancel');
    if(controls.open)controls.close();
    // 已解碼的照片可以獨立閱讀，保留原尺寸與拖曳位置。
    if(!tour.done||!photo)toggle(false);
    stopped=true;
    if(error)console.error(error);
    el('camera').disabled=true;
    offerRetry(error?tr("畫面無法更新"):tr("畫面中斷了"),tour.done&&photo);
  }
  canvas.addEventListener('webglcontextlost',()=>interrupt());
  addEventListener('keydown',e=>{
    // 對話框的最後一個按鈕再按 Tab 會把焦點送到瀏覽器，導致手把中斷。
    const modal=openDialog();
    if(modal&&e.code==='Tab'&&!e.ctrlKey&&!e.altKey&&!e.metaKey){
      e.preventDefault();
      const buttons=[...modal.querySelectorAll('button:enabled')];
      const i=buttons.indexOf(document.activeElement);
      buttons[(i+(e.shiftKey?-1:1)+buttons.length)%buttons.length]?.focus();
    }
    if(viewer?.open&&e.code.startsWith('Arrow')){
      e.preventDefault();
      input.device='key';
      panPhoto(viewer,72*((e.code==='ArrowRight')-(e.code==='ArrowLeft')),
        72*((e.code==='ArrowDown')-(e.code==='ArrowUp')),'key');
    }
    if(controls.open||e.code==='Tab'||e.code==='Space'||e.key==='Enter')input.device='key';
    if(e.repeat&&e.key==='Enter')e.preventDefault();
    if(openDialog()||e.code==='Tab'||(e.code==='Space'&&e.target.closest?.('button')))e.stopPropagation();
  },true);
  // 換車或換線會重載頁面。等上一次確認放開才接受下一次出發。
  let blurred=false,releasePad=!!firstPad()?.buttons[0]?.pressed;
  if(releasePad)input.device='pad';
  function suspend(){
    if(input.gamepad)releasePad=true;
    if(active)toggle(false);
  }
  addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
  addEventListener('pagehide',suspend);
  addEventListener('blur',()=>{blurred=true;suspend()});
  addEventListener('focus',()=>{blurred=false});
  addEventListener('pointerdown',e=>{input.device=e.pointerType==='touch'?'touch':'key'},true);
  function pollPad(){
    const pad=firstPad();
    if(input.gamepad&&pad?.index!==input.gamepad.index){
      input.padPrev=[];
      input.axPrev=null;
      releasePad=true;
      if(active&&input.device==='pad'){
        toggle(false);
        padNotice='lost';
      }
    }
    if(pad&&(document.hidden||blurred))releasePad=true;
    if(pad&&releasePad&&!document.hidden&&!blurred&&!padInUse(pad))releasePad=false;
    input.gamepad=releasePad?null:pad;
    if(padNotice){
      const notice=input.gamepad?'':pad?'held':'offline';
      if(padNotice!==notice){
        padNotice=notice;
        if(!notice){
          if(position>=1)showDistance();
          else hint.innerHTML=instructions[input.device];
        }else{
          const status=document.createElement('b');
          status.textContent=(pad?tr("手把已接回"):tr("手把已斷線"))+(position>=1?tr("　已騎 ")+Math.floor(position)+tr(" 公尺"):'');
          hint.replaceChildren(status,pad?tr("請放開按鍵，讓搖桿回到中央。"):tr("可用鍵盤或觸控續騎，也能接回手把。"));
        }
      }
    }
    if(!active)input.waitForJumpRelease=true;
  }
  function navigatePad(dialog){
    if(!input.pressed.size)return;
    // 同一幀收到多個按鍵時優先取消，移動焦點也不能順便確認換線。
    if(dialog&&(input.take('PadB')||input.take('Escape'))){
      dialog.close('cancel');
      return;
    }
    // 依實際換行分組，手機兩列路線與橫向終點的並排按鈕都能按方向移動。
    const buttons=dialog?dialog.querySelectorAll('button:enabled'):
      document.querySelectorAll('header a,header button:enabled,main button:enabled');
    const rows=[];
    let top=-Infinity;
    for(const button of buttons){
      const rect=button.getBoundingClientRect();
      if(!rect.height)continue;
      if(rect.top>top+rect.height/2){
        rows.push([]);
        top=rect.top;
      }
      rows.at(-1).push(button);
    }
    if(!rows.length)return;
    const current=document.activeElement;
    const dx=+input.take('PadR')-input.take('PadL');
    const dy=+input.take('PadD')-input.take('PadU');
    let y=rows.findIndex(row=>row.includes(current));
    if(y<0)y=rows.length-1;
    if(dx||dy){
      const col=rows[y].indexOf(current);
      // 尚未選取時，往下直接選路線。從第一列路線往上才到頁首。
      const row=!dialog&&col<0&&dy>0&&rows.length>1?rows[1]:rows[(y+dy+rows.length)%rows.length];
      const i=dy&&row.length===rows[y].length&&col>=0?col:
        dy||col<0?Math.max(0,row.findIndex(b=>b.ariaPressed==='true')):col;
      row[(i+dx+row.length)%row.length].focus();
      return;
    }
    if(input.take('PadA')){
      const target=rows[y].includes(current)?current:dialog?rows[0][0]:go;
      target.click();
    }
  }
  addEventListener('keydown',e=>{
    if(!stopped&&!active && (e.code==='KeyW'||e.code==='ArrowUp') && !e.repeat){toggle(true);input.k.add(e.code)}
  });
  const wx={cloud:route.river?0:.31,mist:route.forest?.009:route.river?.00014:.00035,haze:route.forest?.00032:.000028};
  const gold=new T.Vector3(1.06,.81,.64);
  function frame(now){
    try{renderFrame(now)}catch(e){interrupt(e)}
  }
  function renderFrame(now){
    const dt=last?Math.min(.1,(now-last)*.001):.016; last=now;
    if(!stopped&&route.glacier&&!photo&&tour.metres>=route.length-180)loadPhoto();
    pollPad();
    const o=input.read(dt);
    // 垂直推搖桿不會產生轉向，仍應讓選單立即交給手把。
    if(!active&&(input.pressed.has('PadU')||input.pressed.has('PadD')))input.device='pad';
    const dialog=!active&&openDialog();
    if(dialog){
      if(controls.open)showControls(input.device);
      if(dialog===viewer){
        const moving=input.gamepad&&(input.lookX||input.lookY);
        if(moving)input.device='pad';
        panPhoto(viewer,moving?dt*900*input.lookX:0,moving?dt*900*input.lookY:0,input.device);
      }
      navigatePad(dialog);
      input.pressed.clear();
      // 改變畫布尺寸會清空底圖。對話框開著時也要補畫一次暫停的場景。
      if(!stopped&&redraw)drawScene(dt,o,false);
      requestAnimationFrame(frame);
      return;
    }
    if(stopped){
      // 繪圖中斷後，仍讓手把能操作重試按鈕與照片。
      if(input.device==='pad')navigatePad();
      input.pressed.clear();
      requestAnimationFrame(frame);
      return;
    }
    let rang=false;
    if(input.take('Escape'))toggle(!active);
    if(input.take('KeyC'))swap();
    if(input.take('Home')&&active)forwardView();
    if(gaze?.moved)cam.idle=0;
    if(input.device!==device){
      device=input.device;
      showPauseKey(device);
      document.body.toggleAttribute('data-pad',device==='pad');
      if(!active&&position<1&&!tour.done&&!padNotice&&instructions[device])hint.innerHTML=instructions[device];
    }
    if(!active&&input.device==='pad'){
      navigatePad();
      if(openDialog())releasePad=true;
    }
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
      const action=p.crash?'':o.brake||o.rear?tr("煞車"):o.sprint&&o.pedal?tr("衝刺"):'';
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
    if(active||redraw)drawScene(dt,o,rang);
    requestAnimationFrame(frame);
  }
  function drawScene(dt,o,rang){
    if(route.glacier&&showingBoard!==tour.done){
      showingBoard=tour.done;
      resize();
    }
    redraw=false;
    if(active)rig.squeeze(o.brake,o.rear,dt);
    rig.update(p,active?dt:.00001);
    cam.update(dt,p,rig,input);
    frameRide(cam,rig,bike,tour);
    if(route.glacier&&tour.done){
      frameBoard(camera,route,el('camera').getBoundingClientRect().bottom,
        panel.getBoundingClientRect().top,cam.mode==='chase');
    }
    if(active&&sound.on)sound.update(dt,p,ambience.update(camera,tour.metres,t),o);
    riderShadow.update(rig);
    for(const [m,sh] of shadows){
      if(sh.geometry!==m.geometry)sh.geometry=m.geometry;
      sh.matrix.copy(m.matrixWorld);
      sh.visible=m.visible&&m.parent.visible&&!(rig.fp&&rig.body.meshes.includes(m));
      sh.matrixWorldNeedsUpdate=true;
    }
    land.update(tour.metres,camera);
    wildlife?.update(tour.metres,t,p.speed,rang);
    U.uTime.value=t; U.uCloud.value.y=t*6.5;U.uCloud.value.z=t*4.2;
    pipe.sky.update(route.hour,wx,t);
    U.uAmbK.value *= route.forest?2.15:route.river?1.18:1.94;
    if(route.river)U.uSunCol.value.multiply(gold);
    // 和主線一樣，讓時間性抗鋸齒依車架位移對準上一幀的把手和騎士。
    pipe.render(scene,camera,{focus:rig.root.position,rig:rig.root.matrixWorld,knees:rig.J.kn,fade:1});
    if(go.disabled){
      go.disabled=false;
      go.textContent=position>0?tr("繼續騎行"):tr("出發");
      help.hidden=position<1;
      if(tour.done)toggle(false);
      else if(position>=1&&document.activeElement===document.body&&device==='key'&&
        performance.getEntriesByType('navigation')[0]?.type==='back_forward')go.focus({preventScroll:true});
    }
  }
  requestAnimationFrame(frame);
}
function offerRetry(reason,board){
  canvas.hidden=true;
  help.hidden=true;
  el('camera').hidden=true;
  if(!el('sound').onclick)el('sound').hidden=true;
  panel.hidden=false;document.body.classList.remove('play','clear');
  document.querySelector('footer').hidden=true;
  go.disabled=false;
  if(board){
    panel.classList.add('arrived');
    showRoute(true);
    meta.setAttribute('role','alert');
    meta.textContent=reason+tr("　·　已騎 ")+route.length+tr(" 公尺");
    hint.replaceChildren(board);
    go.textContent=tr("重載觀景台");
    go.setAttribute('aria-describedby','meta');
    go.onclick=()=>location.replace(resumeURL(bike)+'&view=arrival');
    if(!document.querySelector('dialog[open]'))go.focus();
    return;
  }
  go.textContent=position>=1?tr("重新載入，從這裡繼續"):tr("重新載入路線");
  hint.setAttribute('role','alert');
  const status=document.createElement('b');
  status.textContent=reason+(position>=1?tr("　已騎 ")+Math.floor(position)+tr(" 公尺"):'');
  hint.replaceChildren(status,tr("若重試無效，請確認已啟用 WebGL 2。"));
  go.setAttribute('aria-describedby','hint');
  go.onclick=()=>location.replace(resumeURL(bike)+(returnToBoard?'&view=arrival':''));
  go.focus();
}
try{run()}catch(e){console.error(e);offerRetry(tr("無法載入路線"))}
