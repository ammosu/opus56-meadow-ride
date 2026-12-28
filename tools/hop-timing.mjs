import assert from 'node:assert/strict';
import {Input} from '../src/game/input.js';
import {Input as IslandInput} from '../src/island/game/input.js';
import {BikePhysics,DT} from '../src/bike/physics.js';
import {BikePhysics as IslandBike} from '../src/island/bike/physics.js';
import {Route} from '../src/scenic/route.js';

Object.assign(globalThis,{addEventListener(){},innerHeight:844,innerWidth:390,
  getComputedStyle:()=>({getPropertyValue:()=>''})});
const plane=new Route('coast');
plane.height=()=>0;
plane.water=()=>-Infinity;
plane.coverAt=(x,z,o={})=>Object.assign(o,{grass:0,flower:0,pathDist:0,moist:0,loose:0});
for(const [Controls,Bike] of [[Input,BikePhysics],[IslandInput,IslandBike]]){
  const heights=[];
  for(const hz of [30,60,90,120,144]){
    const el=new EventTarget(),bike=new Bike(plane),input=new Controls(el,bike);
    const touch=(type,y)=>el.dispatchEvent(Object.assign(new Event('touch'+type,{cancelable:true}),
      {changedTouches:[{clientX:280,clientY:y,identifier:1}]}));
    let elapsed=0;
    const step=()=>{
      const o=input.read(1/hz);
      elapsed+=1/hz;
      while(elapsed+1e-9>=DT){bike.step(o);elapsed-=DT}
    };
    for(let i=0;i<hz;i++)step();
    const base=bike.y;
    touch('start',660);touch('move',550);
    step();
    assert(bike.hopHold>0);
    touch('cancel',550);
    for(let i=0;i<hz/2;i++)step();
    assert(!bike.ev.some(e=>e.type==='hop'));
    touch('start',660);touch('move',550);touch('end',550);
    let height=0;
    for(let i=0;i<hz;i++){
      step();
      height=Math.max(height,bike.y-base);
    }
    assert.equal(bike.ev.filter(e=>e.type==='hop').length,1);
    assert(height>.35&&height<1.1);
    heights.push(height);
    input.k.add('Space');
    step();input.letGo();step();
    assert.equal(bike.ev.filter(e=>e.type==='hop').length,1);
  }
  console.log(Controls===Input?'主線與風景線':'第二章',heights.map(x=>x.toFixed(3)));
  assert(Math.max(...heights)-Math.min(...heights)<.025);
}
