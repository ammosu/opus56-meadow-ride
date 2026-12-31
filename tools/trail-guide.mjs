import assert from 'node:assert/strict';
import {nodeTerrain} from './node-terrain.mjs';
import {trailSigns} from '../src/game/trail-guide.js';
import {PAD,TRIPS} from '../src/game/delivery.js';
const {routes}=nodeTerrain();
for(const [n,trip] of TRIPS.entries()){
  const T=routes[trip.route],pad=n<4,signs=trailSigns(T,pad);
  const [x,z]=pad?[PAD.stop.x,PAD.stop.z]:T.at(-1);
  assert(Math.hypot(x-signs.at(-1).x,z-signs.at(-1).z)<=5);
  if(pad)assert(signs.slice(-4).every(s=>s.slow));
  assert(signs.some(s=>s.slow)&&signs.some(s=>!s.slow));
  for(const [i,a] of signs.entries()){
    assert(Math.abs(Math.hypot(a.dx,a.dz)-1)<1e-7);
    if(i>0)assert(Math.hypot(a.x-signs[i-1].x,a.z-signs[i-1].z)<=5.001);
  }
  console.log(n+1,trip.route,signs.length,'個箭頭，終點與間距通過');
}
