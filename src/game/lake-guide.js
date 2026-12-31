import { tr } from '../locale.js';
import * as THREE from 'three';
import { clamp, smooth, damp } from '../core/noise.js';
import { hearLake } from '../world/herds.js';
import { birdGeometry } from '../world/flight.js';

// 東坡第一段湖景被浮游城遮住，等出彎後，讓鳥群掠過雨後的長直線。
// 鏡頭偏移只加在當幀的跟車取景上，不回寫車把、追尾彈簧或玩家轉頭角度。
export class LakeGuide {
  constructor(g) {
    this.g=g;
    this.target=new THREE.Vector3();
    this.reset();
  }
  reset(){
    this.seen=this.spoke=this.pendingLine=false;
    this.elapsed=this.stable=this.offset=this.pitch=0;
    if(this.flock)this.flock.visible=false;
    if(this.herd){for(const s of this.herd)s.lake=null;this.herd=null;}
  }
  visible(camera){
    const {data,watcher}=this.g, h=watcher.hill;
    if(!h || !watcher.group.visible)return false;
    const pos=camera.position, v=this.target.set(h.x,data.lake.level+22,h.z);
    const y=v.y;
    v.project(camera);
    if(Math.abs(v.x)>.82 || Math.abs(v.y)>.70 || v.z<0 || v.z>1)return false;
    // 近處坡頂取樣較密，避免只看到前面的草坡就說出台詞。
    for(let i=1;i<64;i++){
      const k=(i/64)**2;
      if(data.height(pos.x+(h.x-pos.x)*k,pos.z+(h.z-pos.z)*k)>pos.y+(y-pos.y)*k)return false;
    }
    // 近處樹冠常高過地形，尤其是剛穿出樹林的路口。
    const dx=h.x-pos.x,dz=h.z-pos.z,dist=Math.hypot(dx,dz);
    let blocked=false;
    const check=o=>{
      if(o.kind!=='tree')return;
      const x=o.x-pos.x,z=o.z-pos.z,k=(x*dx+z*dz)/(dist*dist);
      if(k>0 && Math.abs(x*dz-z*dx)<dist*2.8 &&
        data.height(o.x,o.z)+o.h>pos.y+(y-pos.y)*k)blocked=true;
    };
    for(let d=5;d<105 && !blocked;d+=10)data.obstacles(pos.x+dx*d/dist,pos.z+dz*d/dist,7,check);
    return !blocked;
  }
  ride(c,dt){
    const g=this.g,p=g.phys,rig=g.cam,j=g.jn;
    const free=rig.mode==='chase' && !rig.reduced && !g.blend && !p.crash;
    const handsOff=rig.idle>.8 && Math.abs(rig.ox)<.06 && Math.abs(rig.oy-.1)<.05;
    const safe=!p.crash && p.ground>.8 && p.vf>2 && p.speed<17 && Math.abs(p.steerIn)<.19 &&
      Math.abs(p.yawV)<.24 && Math.abs(p.vl)<1 && p.skid<.25 && p.wash<.12;
    const stretch=j.i>=577 && j.i<603;
    if(!free)this.offset=this.pitch=0;
    if(this.seen && this.elapsed>=6 && !this.offset && !this.pitch)return;
    const clear=stretch && (!this.seen || this.elapsed<3.8) && this.visible(c);
    if(!this.seen){
      this.stable=clear && safe ? this.stable+dt : 0;
      if(this.stable>.45){
        this.seen=true;
        this.herd=g.life.sheep;
        hearLake(this.herd,p,g.watcher.hill,g.time);
        g.sound.event({type:'watcherSteps',near:false});
        g.watcher.stepsIn=67;
        if(!rig.reduced)this.takeOff(c);
      }
    }
    if(this.seen){
      this.elapsed+=dt;
      this.fly(this.elapsed);
      if(!this.spoke && this.elapsed>=.85 && clear && safe){
        this.spoke=true;
        this.pendingLine=true;
      }
      // 濕草提醒會遮住旁白。等路況清空再開始計時，錯過湖景就不補說。
      if(this.pendingLine && (!clear || !safe))this.pendingLine=false;
      if(this.pendingLine && !g.ui.info?.msg && !g.ui.info?.time && !g.ui.promptText){
        this.pendingLine=false;
        g.ui.say(tr("怪了，山會走，城倒不會。"),3.6,'');
      }
    }
    if(!free)return;
    const active=this.seen && clear && safe && handsOff;
    const weight=active?smooth(0,1.4,this.elapsed)*(1-smooth(2.4,3.8,this.elapsed)):0;
    const rate=active?3.4:handsOff?6:12;
    this.offset=damp(this.offset,weight*clamp(-this.target.x*.22,-.087,.087),rate,dt);
    this.pitch=damp(this.pitch,weight*clamp(this.target.y*.10,-.018,.036),rate,dt);
    if(!weight && Math.abs(this.offset)+Math.abs(this.pitch)<.0001)this.offset=this.pitch=0;
    if(this.offset || this.pitch){
      c.rotateY(this.offset);c.rotateX(this.pitch);c.updateMatrixWorld();
    }
  }
  takeOff(c){
    const g=this.g;
    if(!this.flock){
      const geo=birdGeometry();
      geo.instanceCount=7;
      for(const name of ['iA','iB'])geo.setAttribute(name,new THREE.InstancedBufferAttribute(new Float32Array(28),4));
      this.flock=new THREE.Mesh(geo,g.fx.bird.material);
      this.flock.frustumCulled=false;
      g.scene.add(this.flock);
    }
    const h=g.watcher.hill;
    this.bearing=Math.atan2(h.x-c.position.x,c.position.z-h.z);
    this.origin=c.position.clone();
    this.sign=this.target.x<0?-1:1;
    this.flock.visible=true;
  }
  fly(t){
    const mesh=this.flock;
    if(!mesh?.visible)return;
    if(t>=6 || this.g.cam.reduced){mesh.visible=false;return}
    const {iA,iB}=mesh.geometry.attributes, a=this.bearing, s=Math.sin(a), c=Math.cos(a);
    // 每隻鳥的位置是世界座標，縮放只套用在展翼的幾何上。
    mesh.scale.setScalar(3*(1-smooth(4.8,6,t)));
    for(let i=0;i<7;i++){
      const u=t-i*.09, l=this.sign*(u*9-19-i%3*2), d=72+u*7+i*2;
      const x=this.origin.x+s*d+c*l,z=this.origin.z-c*d+s*l;
      const y=this.origin.y-3+i*.75+u*7+1.4*Math.sin(u+i);
      const wing=smooth(0,.45,u)*(1-smooth(4.8,6,t));
      iA.setXYZW(i,x,y,z,-a-this.sign*.91);
      iB.setXYZW(i,19*t+i,1-smooth(2,4,u)*.8,.28,wing);
    }
    iA.needsUpdate=iB.needsUpdate=true;
  }
  // 交貨後雨停，利用原有第三晚的遠景補看湖心，保留結算與跳過時間。
  evening(c){
    const {watcher,data}=this.g, {x,z}=watcher.hill, y=data.lake.level;
    const tall=c.aspect<1;
    c.position.set(x+125,y+36,z+135);
    c.up.set(0,1,0);
    c.lookAt(x,y+19,z);
    c.fov=tall?52:31;
    if(tall)c.rotateX(.055);
    else c.rotateY(Math.atan(Math.min(2,c.aspect)*.085));
    c.updateProjectionMatrix();c.updateMatrixWorld();
  }
}
