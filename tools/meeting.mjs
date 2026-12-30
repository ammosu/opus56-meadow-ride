// 左右靠欄、停正中，鍵盤手也可能沒把車擺直。量玻璃後的人是否在畫面裡、木箱有沒有瞬移。
import * as T from 'three';
import assert from 'node:assert/strict';
import { nodeTerrain } from './node-terrain.mjs';
import { citySky } from './city-sky.mjs';
import { SkyWorld } from '../src/world/skyway.js';
import { CityWorld } from '../src/world/city-world.js';
import { BikePhysics } from '../src/bike/physics.js';
import { Rig } from '../src/bike/model.js';
import { buildCargo } from '../src/world/goods.js';
import { Journey } from '../src/game/journey.js';
import { CameraRig } from '../src/game/camera.js';
import { roomView } from '../src/game/city-camera.js';
import { smooth } from '../src/core/noise.js';
import { MEET, RELEASE } from '../src/game/city-ride.js';
const W=new SkyWorld(nodeTerrain()),c=W.city,p=new BikePhysics(W),j=new Journey(W,p);
const rig=new Rig(),cam=new T.PerspectiveCamera(58,16/9,.08,20000),cr=new CameraRig(cam,W);
const input={mx:0,my:0,lookX:0,lookY:0,wheel:0},cargo=buildCargo(rig);
W.story=true;cr.room=j.city;
const world=new CityWorld({W3:W,scene:new T.Scene(),sky3:citySky(),story:{cargo}});
world.prepare(true);
const box=world.group.getObjectByName('接手的空箱'),person=world.group.getObjectByName('收貨人');
const draw=world.actors.find(a=>a.m===person).draw;
const head=person.getObjectByName('頭'),hand=person.getObjectByName('接箱的手');
const check=new T.Vector3(),shift=new T.Vector3(),tmp=new T.Vector3(),point=new T.Vector3(),prev=new T.Vector3(),q=new T.Quaternion();
let reachError=0,skim=10,edgeCount=0,skid=0,nearTime,grasp=0,gap=10,bump,packGap=10,gate=10,near=10,bad=0,count=0,maxDelta=0,hold=0,latch=0,grip=0,yawChange=0,blink=0;
for(const mode of ['chase','orbit','first']) for(const aspect of [16/9,390/844]){
  let headNear=0,boxNear=0,covered=0,worst,underside=0;
  for(const l of [-2.63,-1.467,0,1.4,2.63]){
    const s=c.desk-.84,at=c.at(s,l);
    j.city.reset();j.city.enter(s,l,at.yaw+.17*l);
    cr.mode=mode;cam.aspect=aspect;cr.oy=.08;cr.ox=mode==='orbit'?.68:0;cr.snap();
    for(let i=0;i<=MEET*60;i++){
      const t=i/60;j.city.meet=t;
      rig.update(p,1/60,1.075*smooth(.8,2.6,t)*smooth(13.5,12.1,t));
      roomView(cr,j.city,p);cr.update(1/60,p,rig,input);draw(t,j.city);
      const m=box.visible?box:cargo.M.box.g;
      m.getWorldPosition(point);
      if(i&&t>=RELEASE){
        maxDelta=Math.max(maxDelta,point.distanceTo(prev));
        if(t===RELEASE) latch=Math.max(latch,point.distanceTo(prev));
      }
      prev.copy(point);
      if(t>=RELEASE&&t<4.6){
        // 安全帽、背包與人。用球到木箱的有向包圍盒距離，先把半徑扣掉。
        const sample=(m,x,a,z,r)=>{
          m.localToWorld(check.set(x,a,z));box.worldToLocal(check);
          shift.set(Math.max(0,Math.abs(check.x)-.198),Math.max(0,Math.abs(check.y-.13)-.13),Math.max(0,Math.abs(check.z)-.217));
          return shift.length()-r;
        };
        const d=sample(rig.head,0,.047,.012,.153);
        const u=sample(rig.pack,0,.061,0,.165),v=sample(rig.root,0,.731,.065,.164);
        if(d<gap){gap=d;bump=[l,t];}
        packGap=Math.min(u,packGap);near=Math.min(v,near);
        const a=c.near(point.x,point.z);
        if(a.lat>2.91&&a.lat<3.5)gate=Math.min(gate,point.y-a.y-1.147);
      }
      if(i)yawChange=Math.max(yawChange,cam.quaternion.angleTo(q));
      q.copy(cam.quaternion);
      if(t>4.32&&t<5.53){
        // 開口沒有蓋子，量拇指和彎曲的指節到四面板條的淨空，不用整塊包圍盒。
        for(const [x,y,z,r] of [[-.031,-.044,-.041,.015],[.017,-.067,-.032,.012],[.009,-.088,.032,.012],[-.01,-.092,0,.012]]) {
          hand.localToWorld(tmp.set(x,y,z));box.worldToLocal(tmp);
          const w=Math.abs(tmp.x),d=Math.abs(tmp.z),up=Math.max(0,tmp.y-.245);
          const gapX=Math.hypot(Math.max(0,Math.abs(w-.185)-.006),up,Math.max(0,d-.214));
          const gapZ=Math.hypot(Math.max(0,Math.abs(d-.21)-.006),up,Math.max(0,w-.19));
          const free=Math.min(gapX,gapZ)-r;
          edgeCount++;
          if(free<skim){skim=free;nearTime=t;}
        }
      }
      if(t>5.51){
        hand.getWorldPosition(tmp);grip=Math.max(grip,Math.abs(tmp.y-point.y-.329));hold++;
        // 手指內側與提帶中心。只跟著手腕移動，指尖卻離開把手也要測得出來。
        hand.localToWorld(tmp.set(-.004,-.072,-.002));
        box.worldToLocal(tmp);
        reachError=Math.max(reachError,Math.hypot(tmp.y-.258,tmp.z-.095));
        skid=Math.max(skid,Math.abs(tmp.x));
        if(t<5.58)grasp++;
      }
      if(t>=4.52&&t<=12.14){
        // 頭頂，箱子的上緣和手，可讀的字幕區上面。
        head.localToWorld(tmp.set(0,.38,0)).project(cam);
        const max=Math.max(Math.abs(tmp.x),Math.abs(tmp.y));
        if(max>headNear){headNear=max;worst=[l,t];}
        if(max>1||tmp.z>1)bad++;
        const toFace=head.localToWorld(tmp.set(0,.168,-.132));
        const aim=rig.head.getWorldPosition(point);
        const dist=new T.Line3(cam.position,toFace).closestPointToPoint(aim,true,new T.Vector3()).distanceTo(aim);
        if(mode!=='first'&&dist<.173)covered++;
        if(t>5.2&&t<10.5){
          box.localToWorld(tmp.set(0,.237,0)).project(cam);
          boxNear=Math.max(boxNear,Math.abs(tmp.x),Math.abs(tmp.y));
          underside=Math.min(underside,tmp.y);
          if(Math.abs(tmp.x)>1||Math.abs(tmp.y)>1||tmp.z>1)blink++;
        }
        count++;
      }
    }
  }
  console.log(mode,aspect.toFixed(2),'頭頂',headNear.toFixed(3),'箱子',boxNear.toFixed(3),'下緣',underside.toFixed(3),'遮擋格',covered,'最偏',worst);
  bad+=covered;
}
console.log('安全帽、背包、軀幹、欄杆距離', [gap,packGap,near,gate].map(k=>+k.toFixed(3)),bump);
console.log(count,'格，遮擋或出框',bad,blink,'木箱最大位移',maxDelta.toFixed(3),'交接',latch.toFixed(4),'握持',hold,'誤差',grip.toFixed(4),'鏡頭每格最大轉角', (yawChange*180/Math.PI).toFixed(2));
console.log('握心與提帶偏差最多',(1000*reachError).toFixed(2),'mm');
console.log('勾起',grasp,'距提帶正中最多',(skid*1000).toFixed(2),'mm，指尖到板條',edgeCount,'處最短',(skim*1000).toFixed(2),'mm @',nearTime.toFixed(2));
assert(grasp>0&&edgeCount>0&&reachError<.008&&skid<.01&&skim>.005);
assert(gap>0&&packGap>0&&near>0&&gate>.01);
assert(count>0&&hold>0&&bad===0&&blink===0&&latch<.014&&maxDelta<.115&&grip<.025);
