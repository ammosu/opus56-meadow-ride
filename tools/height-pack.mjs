import assert from 'node:assert/strict';
import {nodeTerrain} from './node-terrain.mjs';
import {packHeights} from '../src/world/terrain.js';
import {FAR_N} from '../src/world/layout.js';
import {DET_N} from '../src/world/terrain-data.js';
const d=nodeTerrain();
const rg=packHeights(d.f,d.detail);
assert.equal(rg.length,d.f.length*2);
for(let i=0;i<d.f.length;i++)assert.equal(rg[i*2],d.f[i]);
const repeat=i=>((i%DET_N)+DET_N)%DET_N;
for(let y=-1;y<=DET_N;y++)for(let x=-1;x<=DET_N;x++){
  assert.equal(rg[((y+1)*FAR_N+x+1)*2+1],d.detail[repeat(y)*DET_N+repeat(x)]);
}
console.log('Full far height map and wrapped detail including four borders match');
