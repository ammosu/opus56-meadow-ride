import {nodeTerrain} from './node-terrain.mjs';
import {Life} from '../src/world/life.js';
import {Group} from 'three';
import assert from 'node:assert/strict';

const terrain=nodeTerrain(),track=terrain.world.trail;
for(const speed of [3,10,18]){
  const life=new Life(terrain,{landShadows:new Group()});
  let time=0,nearest=Infinity,peak=0;
  const looking=new Set(),running=new Set(),following=new Set();
  const player={x:0,z:0,speed,yaw:0},cam={position:player};
  let left=0;
  const dt=1/30;
  for(let i=0;i<track.length-1;i++){
    const [x,z]=track[i], [a,b]=track[i+1], d=Math.hypot(a-x,b-z);
    player.yaw=Math.atan2(a-x,z-b);
    for(;left<d;left+=speed*dt){
      player.x=x+(a-x)*left/d;player.z=z+(b-z)*left/d;
      life.update(time+=dt,dt,player,cam,0);
      for(const s of life.sheep){
        if(!s.home.visible)continue;
        nearest=Math.min(nearest,Math.hypot(s.x-player.x,s.z-player.z));
        if(s.st==='look')looking.add(s);
        if(s.st==='run')running.add(s);
        if(s.st==='follow')following.add(s);
        assert(Number.isFinite(s.y+s.front+s.back));
      }
      peak=Math.max(peak,life.drawnSheep);
    }
    left-=d;
  }
  console.log(speed,'m/s 最近',nearest.toFixed(2),'m 觀望',looking.size,'避讓',running.size,'跟隨',following.size,'最多送出',peak);
  assert(nearest>.75 && peak<life.sheep.length && running.size && following.size);
  player.x=player.z=8000;
  life.update(time+dt,dt,player,cam,0);
  assert.equal(life.drawnSheep,0);
}
