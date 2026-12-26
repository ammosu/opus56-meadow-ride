// 第一章錄影用。每個鏡頭由遊戲的一個進度點開始，暖機後每格跑 4 次物理更新。
// 只在這個分頁控制鏡頭、篩選 HUD 和記錄音效事件。
import { U } from '../src/render/glsl.js';
import { runView } from '../src/game/views.js';
import { PAD } from '../src/game/delivery.js';
import { opening, leaving } from '../src/game/words.js';

const dt = 1 / 60;
const neutral = { pedal: 0, brake: 0, rear: 0, steer: 0, sprint: false, hop: false, pitch: 0 };
const mix = (a,b,u) => a+(b-a)*u;
const ease = (a,b,x) => { const u=Math.max(0,Math.min(1,(x-a)/(b-a))); return u*u*(3-2*u); };
const auto = (style='normal') => () => g.jn.auto(style);
const rel = ([right,up,back], yaw=g.pv.yaw) => {
  const p=g.pv, c=Math.cos(yaw), s=Math.sin(yaw);
  return [p.x+c*right-s*back, p.y-.79+up, p.z+s*right+c*back];
};
function aim(pos, target, fov) {
  const c=g.camera;
  if (g.W3.zone==='ground') pos[1]=Math.max(pos[1],g.data.height(pos[0],pos[2])+.57);
  c.position.set(...pos); c.up.set(0,1,0); c.lookAt(...target);
  c.fov=fov; c.updateProjectionMatrix(); c.updateMatrixWorld();
}
function at(name,opts) { runView(g,name,{ui:1,...opts}); }
function slope(route, fraction, n) { at('rA1',{rt:[route,fraction],n}); }
function skyway(i) {
  slope('A',0,4); g.story.dl.go(); g.ui.slip(null);
  const j=g.jn, w=g.W3, a=w.way[i], b=w.way[i+3];
  w.open=w.ramp=j.ch=1; j.st='cross'; w.zone='way'; w.s=i; g.hour=15.6;
  g.phys.reset(a[0],a[2],Math.atan2(b[0]-a[0],a[2]-b[2]),12);
  g.cam.snap();
}
function drive(v) {
  const p=g.phys; p.vx=Math.sin(p.yaw)*v; p.vz=-Math.cos(p.yaw)*v;
}
function meadow(t) {
  const k=ease(-1.2,5.5,t), p=g.pv;
  const y=Math.atan2(-610-p.x,p.z+330);
  const r=mix(4.75,7.8,k), angle=y+shot.rev*mix(.52,.22,k);
  const pos=rel([0,mix(1.81,2.53,k),r],angle);
  const b=y+shot.rev*mix(.23,.10,k);
  aim(pos,[pos[0]+Math.sin(b)*r,p.y+mix(.79,1.14,k),pos[2]-Math.cos(b)*r],mix(44,48,k));
}
const line=(q,text=q[2])=>[q[0],q[1],text,q[3]];
// 切點為全片的絕對秒數，最終只四捨五入一次。字幕直接走原版 UI.speak。
const shots = [
  {id:'ridge', end:4.15, desc:'載著種子騎下草坡，遠方是浮游城', warm:.7,
    set(){ slope('D',.32,0); g.hour=10; }, input:auto(), cam:meadow,rev:-1 },
  {id:'home', end:9.75, desc:'地上國山頂村。從送貨員的家往下看，廊下老闆交代保密',warm:.6,
    set(){at('cVillage',{intro:.4});}, where:true,
    cam(t){
      const u=ease(-.45,5.46,t),v=g.story.village.root;
      const world=(x,y,z)=>v.localToWorld(g.camera.position.clone().set(x,y,z)).toArray();
      aim(world(mix(5.4,3.72,u)+1.8*Math.sin(u*Math.PI),mix(7.5,1.94,u),mix(-11,2.81,u)),
          world(mix(-5.4,-2.76,u),1.31,mix(-1.75,.55,u)),mix(47,40,u));
      g.ui.where.style.opacity=1-ease(2.19,2.66,t);
    },text:t=>t>=2.8?line(opening[1],'不要講客人是誰。'):null },
  {id:'strap', end:12.53, desc:'拉緊袋子的綁帶，阿桂嬸追問', warm:.55,
    set(){ at('cBind',{intro:9.65}); }, text:()=>line(leaving[0][0]) },
  {id:'rider', end:15.33, desc:'山村外的地上人，連他自己也沒見過客人', warm:.43,
    set(){ at('cRider',{intro:13.82}); }, text:()=>line(opening[2]) },
  {id:'turn', end:18.12, desc:'種子上路，壓彎穿過髮夾彎',warm:1.18,
    set(){ slope('A',.201); }, input:auto('pro'),bell:.33,
    cam(t){
      // 固定山谷方向，讓車實際轉向而非跟著把手旋轉。
      const u=ease(-.65,3.2,t),p=g.pv;
      aim(rel([0,7.15-3*u,6.44-2.32*u],-.32),[p.x,p.y-.53,p.z],49);
    } },
  {id:'fall', end:20.90, desc:'載玻璃燈罩衝得太快，翻了一跤',warm:3.3,
    set(){ slope('A',.32,1); g.hour=10; }, input:auto('flat'),
    cam(t){
      const u=ease(.34,2.75,t), v=ease(1.27,1.85,t);
      const p=g.pv, q=p.crash&&p.rag?p.rag.P:[p.x,p.y,p.z];
      const x=mix(p.x,q[0],.63*v),y=mix(p.y,q[1],.54*v),z=mix(p.z,q[2],.63*v);
      aim([x+4.38-.86*u,y+1.58+1.76*u,z+2.89-2*u],[x,y+.11-v*.12,z-.32],44);
    } },
  {id:'rain', end:23.00, desc:'載泥土穿過東坡陣雨，切過草徑',warm:1.2,
    set(){ slope('E',.422); }, input:auto('cut'),
    cam(t){ aim(rel([1.98,2.05,3.21]),rel([-.3,.83,-.67]),49); } },
  {id:'gold', end:25.10, desc:'第四趟，斜陽下的車鈴與草徑',warm:.85,
    set(){ slope('D',.46); g.hour=18.95; }, input:auto('normal') },
  {id:'lift', end:27.88, desc:'退到白線外，谷底石桌的光接走車鈴',warm:.45,
    set(){
      at('cClue',{clue:3,at:2});
      const d=g.story.dl, p=g.phys; g.hour=18.85; d.st='leave'; d.wait=0; g.story.fly.t=0;
      p.reset(PAD.stop.x,PAD.stop.z+8.68,Math.PI,3.2); g.cam.snap();
      const a=g.story.world.table.position; this.base=[a.x,a.y,a.z];
    }, input:()=>({pedal:.42}),
    cam(t){ const [x,y,z]=this.base,k=ease(-.7,3.6,t), h=g.story.fly?.o?.position.y||.68;
      const d=this.dist||1.58;
      aim([x-d*(.67+.24*k),y+1.18+k*.66,z+d*(1+.36*k)],[x,y+.24+h*.90,z],36+5*k); } },
  {id:'window', end:30.68, desc:'提早交貨，抬頭看見亮窗裡揮手的人影',warm:.43,
    set(){ at('cClue',{at:2.48}); }, input:t=>({hop:t>-.39}),
    cam(t){ const c=g.camera; c.fov*=mix(1,.409,ease(-.1,3.18,t));c.updateProjectionMatrix(); } },
  {id:'receipt', end:33.97, desc:'第四趟的夜雨與早到收據，遠方傳來回鈴',warm:.5, paper:true,
    set(){ at('cFourth',{advance:56,at:1.43}); },
    cam(t){
      const c=g.camera;
      c.rotateY((this.pan||.357)-.042*ease(-1,4,t));
      c.rotateX(-.102);c.updateMatrixWorld();
    } },
  {id:'order', end:38.58, desc:'第五趟的單子與空箱',warm:.5, paper:true,
    set(){ slope('A',0,4); g.story.show(); },
    input:t=>t>4.1?{pedal:1}:{brake:1},
    text:t=>t<2.48?line(leaving[4][2],'請送一個人上來。'):line(leaving[4][3]),
    cam(t){ const u=ease(-.3,4.9,t);
      aim(rel([mix(2.35,.5,u),mix(1.38,1.88,u),mix(2.17,3.7,u)]),rel([-.46,1.05,mix(.05,-.78,u)]),mix(45,54,u)); } },
  {id:'sky', end:43.20, desc:'載著空箱騎上光路，穿過導流環',warm:1,
    set(){ skyway(1102); },input:auto('pro'),
    cam(){
      // 遊戲穿環會立即拉廣五度，拍片把變焦分攤到接下來的幾格。
      const c=g.camera;
      this.lens=mix(this.lens??c.fov,c.fov,.139); c.fov=this.lens;
      c.updateProjectionMatrix();
    } },
  {id:'gate', end:47.82, desc:'島上井邊的雙扇門打開，騎過門檻',warm:.65,
    set(){ at('cShut',{city:-20.4,door:0}); drive(6.2); },
    input:t=>({...g.jn.auto('normal'),sprint:t>.47}) },
  {id:'well', end:52.32, desc:'穿過井壁住家，繞著核心按鈴下坡',warm:.87,
    set(){ at('cHeart',{city:131}); drive(6); },input:auto('pro'),bell:.74 },
  {id:'garden', end:55.32, desc:'騎進花開的溫室，從天窗下通過',warm:.75,
    set(){ at('cBloom',{city:726}); drive(6.7); },input:auto('pro') },
  {id:'meet', end:59.82, desc:'隔著玻璃第一次看到客人，手握住箱子便切走',warm:.55,
    set(){ at('cSlide',{meet:1.58}); } },
  {id:'title', end:62.68, desc:'草原騎行：順風行　第一章／瀏覽器就能玩',warm:.7, title:true,
    set(){ slope('D',.325,0); g.hour=18.28; },input:auto(),
    cam(t){const p=g.pv,y=Math.atan2(-610-p.x,p.z+330);
      const pos=rel([0,1.36+t*.15,9.15+t*.76],y+.43);
      aim(pos,rel([-2.43,3.13,-4.1],y),55); } },
];
export const timeline=shots.map(({id,desc,end},i)=>({id,desc,start:Math.round((shots[i-1]?.end||0)*60),end:Math.round(end*60)}));
let g,shot,idx,log,listen,ev,lastDoor;
const sample=(p,keys)=>Object.fromEntries(keys.split(' ').map(k=>[k,p[k]]));
const city=r=>r?{meet:r.meet,lift:r.lift,path:{s:r.path.s,dy:r.path.dy}}:null;
function recorder(){
  return {ctx:{},on:true,music:false,sleep(){},prep(){},start(){},
    event(e){ if(listen) ev.push({...e,city:city(e.city)}); },
    update(dt,p,v){
      if(!listen) return;
      log.push({ev,p:sample(p,'speed ground surf grass bush cad crank skid wash loose wetK flow'),rain:this.rain||0,
        v:{...v,mute:false,t:undefined,city:city(v.city),sheep:v.sheep?{...v.sheep}:null}});
    }};
}
export async function init(){
  g=window.__game.game; g.manual=true; g.sound=recorder(); await g.city.preload();
  const css=document.createElement('style');
  css.textContent=`
  #ui > *:not(.speech,.slip,.where,.line), #ui .slip em, #boot{display:none!important}
  #ui .speech{font-size:2.14vw;left:0;right:0;bottom:4.7%;padding:8vh 5vw 6vh}
  #ui .speech p{line-height:1.6}
  #ui .slip{transform-origin:left center;transform:translateY(-50%) rotate(-1.4deg) scale(${innerWidth/1120});left:7%;top:48%}
  #ui .where b{font-size:2.85vw} #ui .where small{font-size:1.46vw}
  #ui .line.chapter{font-size:3.75vw;letter-spacing:.14em}
  #ui .line.chapter small{display:block;font-size:2.06vw;letter-spacing:.25em;margin-top:1.14em}
  #ui.endcard{background:linear-gradient(#0a182739,#09162477 52%,#0b162937)}
  `;
  document.head.append(css);
  const gl=g.P.r.getContext();
  return [gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),g.P.W,g.P.H];
}
export function begin(id,variant) {
  const slot=timeline.find(x=>x.id===id);
  shot={...shots.find(s=>s.id===id),duration:(slot.end-slot.start)/60}; listen=false;
  if(variant) {
    if(id==='receipt')shot.pan=+variant;
    else if(id==='lift')shot.dist=+variant;
    else if(id==='sky')shot.set=()=>skyway(+variant);
    else if(id==='gate')shot.set=()=>{at('cShut',{city:-21,door:0});drive(+variant);};
    else {const [route,val,hour,rev]=variant.split('_');shot.set=()=>{slope(route,+val,id==='ridge'||id==='title'?0:undefined);if(hour)g.hour=+hour;}; shot.rev=+rev||1;}
  }
  const u=g.ui;
  g.rig.root.visible=true; g.rig.setFirst(false); g.cam.mode='chase';
  g.story.cool=g.sound.rain=g.fx.flare=g.upT=g.finT=g.finGo2=g.finaleAt=g.acc=g.dotT=0;
  U.uPulse.value.w=U.uBell.value.w=0;
  g.pul=g.finSide=g.finGo=g.blend=g.look=g.lastW=g.ear=null;
  g.jn.log.length=0; g.fade=1; g.islands.finale=0; g.cam.shake=0;
  u.root.classList.toggle('endcard',!!shot.title); u.slip(null); u.speak();
  shot.set();
  g.hideUI=false; g.fade=1; g.upT=0; g.dotT=0;
  if(shot.title){
    u.line('草原騎行：順風行　第一章',10,true);
    const sm=document.createElement('small');sm.textContent='瀏覽器就能玩';u.ln.append(sm);
  }
  idx=-Math.round(shot.warm*60); lastDoor=g.W3.city.door;
  while(idx<0) frame(idx>=-38);
  for(let i=0;i<12;i++) g.draw(0);
  log=[]; listen=true;
  return slot.end-slot.start;
}
export function frame(draw=true){
  const t=idx++/60,u=g.ui; ev=[];
  if(shot.bell!==undefined&&idx-1===Math.round(shot.bell*60)) g.story.ring();
  g.simInput={...neutral,...shot.input?.(t)};
  g.update(dt); shot.cam?.(t);
  // 北門本身只有動畫，門片開始動時取用遊戲的錨座開門聲。
  if(shot.id==='gate' && !lastDoor && g.W3.city.door>0) g.sound.event({type:'gate'});
  if(shot.id==='gate' && lastDoor<1 && g.W3.city.door===1) g.sound.event({type:'jolt',k:.37});
  lastDoor=g.W3.city.door;
  const q=shot.text?.(t);u.speak(q);
  const atText=shot.id==='home'?t-2.8:t;
  u.caption.style.opacity=q?Math.min(ease(-.02,.13,atText),ease(shot.duration,shot.duration-.13,t)):0;
  if(shot.id==='order')u.paper.style.opacity=1-ease(3.88,4.10,t);
  else u.paper.style.opacity=1;
  u.paper.style.display=shot.paper?'':'none'; u.where.style.display=shot.where?'':'none';
  u.ln.style.display=shot.title?'':'none';
  if(shot.title) u.ln.style.opacity=ease(-.06,.24,t);
  if(draw)g.draw(dt);
  const p=g.phys, r=g.jn.city;
  if(listen) {
    const row=log.at(-1);
    if(q&&+u.caption.style.opacity>0)row.subtitle=[...q.slice(1),+u.caption.style.opacity];
    row.shot=shot.id;
  }
  return {v:Math.round(p.speed*3.6),lean:+p.lean.toFixed(2),crash:!!p.crash,zone:g.W3.zone,
    s:+(r.meet||r.path.s||g.story.dl.wait||g.jn.i).toFixed(2),door:+lastDoor.toFixed(2),ev:ev.map(e=>e.type)};
}
export function finish(){ listen=false; return log; }
