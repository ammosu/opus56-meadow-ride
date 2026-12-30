// 試送時把主線原車和行程整組留著。回去接著跑同一格，不重建主線存檔，不拿重生點代替位置。
import { BikePhysics } from '../../bike/physics.js';
import { Worn } from '../../world/worn.js';
import { CameraRig } from '../camera.js';
import { Journey } from '../journey.js';

function remember(obj,fields) {
  const keep = {};
  for (const name of fields) keep[name] = obj[name];
  return () => Object.assign(obj,keep);
}

function swapTracks(g,w) {
  const s = g.story;
  s.worn = g.data.worn = w;
  s.tex.image.data = s.src.image.data = w.a;
  w.full = true;
}

function rememberLine(el) {
  const {className} = el, content = el.cloneNode(true);
  return () => {
    el.className = className;
    el.replaceChildren(...content.childNodes);
  };
}

export function park(g) {
  const s = g.story, u = g.ui, W = g.W3, worn = s.worn, menu = u.menuOn;
  const {camera,rig} = g, pos = camera.position.clone(), facing = camera.quaternion.clone();
  const up = camera.up.clone(), fov = camera.fov;
  const bike = rig.root.position.clone(), yaw = rig.root.quaternion.clone(), head = rig.head.quaternion.clone();
  const words = u.lastWords && [0,u.who.textContent,u.lastWords,u.from.textContent];
  const route = g.data.route;
  // 暫停那格已經存過。直接收起選單，不能再觸發主線的週期存檔。
  if (menu) g.extras.menu(false);
  if (s.fly?.o) { s.fly.o.removeFromParent(); s.fly.o = null; }
  const restore = [
    remember(g,['state','phys','pv','jn','cam','wx','hour','hourSel','hourT','rate','time','acc','svT','trip0',
      'fade','upT','blend','look','lastW','lastB','offT','hideUI','ear','bkw','bkr','bkl','stats','restK','dotT']),
    remember(rig,['st','thumb','time','fp','fw','groundLocal']),
    remember(rig.root,['visible']),
    remember(W,['zone','open','ramp','gobOn','s','flowK']),
    remember(W.city,['s','dy','door']),
    remember(g.islands,['aim']),
    remember(s,['dl','B','cool','bellT','answer','wt','rt','old','lines','standT','lu','wx','fly','upT']),
    remember(g.sound,['rain']),remember(s.world.uR,['value']),
    remember(u,['hq','seen','hT','turnTip','roadTip','tutorial','promptText','toastText','toastDevice','subtitle','tT','lT','sv']),
    remember(g.extras.guide,['s','stop']),
    remember(u.info,['damage','hurt','hold','idle','elapsed','risk','cause','stage','trip','hits','lastTime','msg','time']),
    remember(u.info.surface,['wait','hold','cooldown','ahead','pending','text','vx','vz']),
    rememberLine(u.info.notice),rememberLine(u.info.clock),
    rememberLine(u.hint),rememberLine(u.toast),rememberLine(u.ln)
  ];
  // 試送進出都會清空湖景。保留主線那一格，回來時不再驚起鳥群或重播旁白。
  const lake = s.lakeGuide;
  restore.push(remember(lake,['seen','spoke','pendingLine','elapsed','stable','offset','pitch','herd']));
  if (lake.flock) restore.push(remember(lake.flock,['visible']));
  for (const sheep of lake.herd || []) {
    if (sheep.lake) restore.push(remember(sheep,['lake']));
  }
  g.state = 'ride';
  g.trip0 = g.look = g.blend = null;
  // 外插用的 pv 以物理物件為原型。讓試送用自己的，暫停時才有原本那格的姿勢。
  g.pv = null;
  g.wx = {...g.wx};
  g.stats = {};
  rig.st = {...rig.st};
  rig.thumb = {...rig.thumb};
  g.phys = new BikePhysics(W);
  g.jn = new Journey(W,g.phys,(k,a)=>g.onJourney(k,a));
  g.cam = new CameraRig(g.camera,W);
  g.hourSel = 'auto';
  u.hq = [];
  s.wx = { ...s.wx, rain:0, dim:0 };
  swapTracks(g,new Worn(g.data.trk));

  return () => {
    s.clean();
    for (const f of restore) f();
    u.root.classList.toggle('with-info',!!(u.info.msg || u.info.time));
    u.subtitle = u.toast.querySelector('small');
    swapTracks(g,worn);
    g.jn.setRoute(route);
    camera.position.copy(pos);
    camera.quaternion.copy(facing);
    camera.up.copy(up);
    camera.fov = fov;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    rig.setFirst(rig.fp,rig.fw);
    rig.update(g.pv || g.phys,0);
    // 車停著時的支腳和收貨窗前轉頭的角度也得留在同一格。
    rig.root.position.copy(bike);
    rig.root.quaternion.copy(yaw);
    rig.head.quaternion.copy(head);
    rig.root.updateMatrixWorld(true);
    s.near();
    s.sync(true);
    // 暫停時不會走遊戲更新。用原本的時間與零步長同步橋面、坡道和島上的地形。
    g.islands.update(g.time,0,g.phys,g.stage);
    g.sky3.update(0,g.jn,camera,g.islands,g.grass);
    s.show();
    if (words) u.speak(words);
    if (menu) {
      g.extras.controls.menu(true);
      u.setMenu(true);
    }
    u.update(0,g);
  };
}
