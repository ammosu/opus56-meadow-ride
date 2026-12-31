// 同一套車手模型、三種鏡頭。cityspace 驗證路面淨空，這裡逐點查鏡頭到人之間的視線。
import * as THREE from 'three';
import assert from 'node:assert/strict';
import { nodeTerrain } from './node-terrain.mjs';
import { SkyWorld } from '../src/world/skyway.js';
import { ROAD } from '../src/world/city.js';
import { BikePhysics } from '../src/bike/physics.js';
import { Rig } from '../src/bike/model.js';
import { Journey } from '../src/game/journey.js';
import { CameraRig } from '../src/game/camera.js';
import { roomView } from '../src/game/city-camera.js';
import { LIFT_SECONDS } from '../src/game/city-ride.js';
import { smooth } from '../src/core/noise.js';
const W = new SkyWorld(nodeTerrain()), c = W.city, p = new BikePhysics(W), j = new Journey(W,p);
const rig = new Rig(), cam = new THREE.PerspectiveCamera(58, 16/9, .08, 20000), cr = new CameraRig(cam, W);
const input = { mx: 0, my: 0, lookX: 0, lookY: 0, wheel: 0 };
const A = new THREE.Vector3(), B = new THREE.Vector3();
W.story = true; j.city.enter(4); cr.room = j.city;
let failures = 0, bells = 0, turned = 0;
for (const mode of ['chase','first','orbit']) {
  cr.mode = mode; let n = 0, gap = Infinity, height = 0, wrong = 0, low = Infinity, wall = 0, worst, cut = 0;
  for (let i = 0; i < 18; i++) for (let s = 2; s < c.len + 18; s += 1.75) {
    const l = (i % 3 - 1) * 2.6;
    const a = c.at(Math.min(s, c.len), l), y = c.rise * smooth(c.len, c.len + 16, s);
    c.dy = y; c.s = a.s;
    const yaw = a.yaw + (i > 8 && i < 12 ? 3.1 : i>=15?1.67:0);
    p.reset(a.x, a.z, yaw, 5);
    if(i>=12){
      j.city.ring();j.city.bell=3.62; bells++;
      assert.equal(j.city.sourceY,y);
      assert.equal(j.city.source,a.s);
      if (j.city.across) turned++;
      assert.equal(j.city.across,i>=15);
    }else j.city.bell=0;
    cr.snap(); cr.roll = 0; cr.fov = cam.aspect < 1 ? 74 : 58;
    cr.ox = i < 3 || i >= 12 ? 0 : Math.sin(s * .55 + i) * (mode === 'chase' ? 1.72 : 3.14);
    cr.oy = i < 3 || i >= 12 ? .1 : .45 + Math.cos(s * .32 + i) * .78;
    cr.dist = i < 3 || i >= 12 ? 4.5 : i < 6 ? 2.2 : 14; cam.aspect = i % 2 ? 390/844 : 16/9;
    cr.sideT = cr.sideK = 0;
    rig.update(p, 1/60); roomView(cr, j.city, p);
    cr.update(1/60,p,rig,input);
    const chest = A.set(p.x,p.y + .475,p.z);
    const z = B.copy(chest).project(cam);
    if (mode !== 'first' && (Math.abs(z.x) > 1 || Math.abs(z.y) > 1 || z.z > 1)) {
      wrong++; if (wrong === 1) console.log('人出框', mode, i, s, z);
    }
    for (let u = 0; u <= 10; u++) {
      B.lerpVectors(chest, cam.position, u / 10);
      const q = c.near(B.x, B.z), d = ROAD - Math.abs(q.lat), h = B.y - q.y;
      if (d < gap) { gap = d; worst = [i, s, u]; }
      if (h < .92 || h > 4.95 || d < .04 || !Number.isFinite(h+d)) wall++;
      height = Math.max(height,h); low = Math.min(low,h); cut++;
    }
    n++;
  }
  console.log(mode, n, '個鏡位，', cut, '個視線取樣，最近的欄杆', gap.toFixed(3), 'm', worst, '高度', low.toFixed(2), '～',height.toFixed(2), 'm，越界',wall,'人出框', wrong);
  failures += wall + wrong; assert(n > 5000 && cut > 0);
}
console.log('按鈴',bells,'轉正提示',turned);
assert(turned>0&&bells===turned*2);
assert.equal(failures, 0);

// 追蹤整段快速升降。量鏡頭相對於車台的位置，避免把上樓速度當成鏡頭震動。
for (const mode of ['chase','first','orbit']) {
  const r=new CameraRig(cam,W);
  r.mode=mode; r.room=j.city; r.snap();
  j.city.load({s:c.len-.8,received:true,lift:.001});
  let previous, worst=0;
  for(let frame=0;frame<60*LIFT_SECONDS;frame++) {
    roomView(r,j.city,p);
    rig.update(p,1/60);
    r.update(1/60,p,rig,input);
    const height=cam.position.y-c.bottom-c.dy;
    assert(height>.45 && Number.isFinite(height));
    if(frame) worst=Math.max(worst,Math.abs(height-previous));
    previous=height;
    j.city.update(1/60,[]);
  }
  console.log(mode,'升降時鏡頭相對車台最大單格高度差',worst.toFixed(3));
  assert(worst<.12 && j.city.exited);
}

// 低角度拉到最遠，從升降台切到島面時不能瞬移或落入草叢。
for(const [mode,i,lat] of [['chase',8,2.6],['orbit',6,-2.6]]){
  const r=new CameraRig(cam,W);
  r.mode=mode;r.room=j.city;r.snap();
  cam.aspect=16/9;
  j.city.load({s:c.len,received:true,lat,lift:11.9});
  const previous=new THREE.Vector3();
  let maxStep=0,travel=0;
  for(let frame=0;frame<65;frame++){
    if(frame===1){
      W.zone=j.st='isle';
      c.dy=j.city.lift=0;
    }
    r.idle=0;r.dist=14;
    r.ox=Math.sin(987.25*.55+i)*(mode==='chase'?1.72:3.14);
    r.oy=.45+Math.cos(987.25*.32+i)*.78;
    rig.update(p,1/60);
    if(!frame)roomView(r,j.city,p);
    r.update(1/60,p,rig,input);
    if(frame){
      const step=previous.distanceTo(cam.position);
      maxStep=Math.max(maxStep,step);travel+=step;
      assert(cam.position.y-W.height(cam.position.x,cam.position.z)>1.6);
    }
    previous.copy(cam.position);
  }
  console.log(mode,'出井後最大單格移動',maxStep.toFixed(3),'m，總移動',travel.toFixed(2),'m');
  assert(maxStep<.6&&travel>8);
  W.zone=j.st='city';
}

// 從最後的彎道騎進懸台。cityview 用實際三角形查遮蔽，這裡另量跟車取景的時間。
const { SUMMIT,DOCK }=await import('../src/world/layout.js');
const target=({x,z})=>new THREE.Vector3(x,W.t.height(x,z)+1.5,z);
const peak=target(SUMMIT),dock=target(DOCK);
j.city.bell=c.dy=0;
for (const aspect of [16/9,390/844]) {
  let low=1e6,both=1e6,peakFrames=0,n=0,rides=0;
  cam.aspect=aspect;
  for(const v of [4.5,6.3,9.4]) for(const l of [-.7,0,.7]) {
    const r=new CameraRig(cam,W);r.mode='chase';r.room=j.city;r.snap();
    let a=0,b=0;
    for(let s=c.deck-26;s<c.desk-2;s+=v/60) {
      c.s=s;
      const x=c.at(s,l);
      p.reset(x.x,x.z,x.yaw,v);
      roomView(r,j.city,p);r.update(1/60,p,rig,input);
      const inFrame=P=>{B.copy(P).project(cam);return Math.abs(B.x)<.975 && Math.abs(B.y)<.96 && B.z<1;};
      if (inFrame(peak)) {a++;if(inFrame(dock))b++;}
      n++;
    }
    rides++;low=Math.min(low,a);both=Math.min(both,b);peakFrames+=a;
  }
  console.log(aspect<1?'直式':'橫式',rides,'趟',n,'格，山頂入鏡',peakFrames,'最短',(low/60).toFixed(2),'秒，山頂與谷底同框最短',(both/60).toFixed(2),'秒');
  assert(n>0&&rides>0&&low>=60&&both>=30);
}
