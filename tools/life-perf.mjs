import assert from 'node:assert/strict';
import {Group} from 'three';
import {Life} from '../src/world/life.js';
import {nodeTerrain} from './node-terrain.mjs';

const terrain=nodeTerrain();
const life=new Life(terrain,{landShadows:new Group()});
const player={x:0,z:0,yaw:0,speed:0};
const camera={position:player};
let time=0;
console.log(terrain.world.trees.length,'trees',life.sheep.length,'sheep',life.homes.length,'pastures');
const height=terrain.height.bind(terrain);
let reads=0;
terrain.height=(x,z)=>{reads++;return height(x,z)};
for(const i of [4,173,473,627]){
  const [x,z]=terrain.world.trail[i];
  const samples=[];
  for(let pass=0;pass<7;pass++){
    reads=0;
    const begin=performance.now();
    for(let j=0;j<600;j++){
      player.x=x+Math.sin(time)*4;player.z=z;
      player.speed=j<120?6:0;
      time+=1/60;
      life.update(time,1/60,player,camera,0);
    }
    if(pass)samples.push((performance.now()-begin)/600);
    for(const s of life.sheep)assert(Number.isFinite(s.x+s.z+s.yaw+s.v+s.hd+s.ph));
  }
  samples.sort((a,b)=>a-b);
  console.log(i,'median ms/update',((samples[2]+samples[3])/2).toFixed(3),'last height reads/tick',(reads/600).toFixed(1));
}
