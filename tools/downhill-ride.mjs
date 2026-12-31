// node tools/downhill-ride.mjs [careful|pro|normal|cut]
import assert from 'node:assert/strict';
import { nodeTerrain } from './node-terrain.mjs';
import { SkyWorld } from '../src/world/skyway.js';
import { BikePhysics, DT } from '../src/bike/physics.js';
import { Journey } from '../src/game/journey.js';
import { Delivery } from '../src/game/delivery.js';
import { makeHand } from './hand.mjs';

const t = nodeTerrain(), style = process.argv[2] || 'pro';
for (const [n, more] of [[0,0],[1,0],[2,0],[2,1],[3,0],[3,1],[4,0]]) {
  if (process.argv[3] && n+1 !== +process.argv[3]) continue;
  const world = new SkyWorld(t), p = new BikePhysics(world);
  const j = new Journey(world, p, () => {}), d = new Delivery(j);
  world.story = true;
  d.n = n;
  d.setup();
  t.tk = t.tkOn;
  d.setMore(more);
  j.pad = n < 4;
  j.start();
  if (style === 'cut') j.useCuts();
  const hand = style === 'normal' && makeHand(j, p, {key:1});
  d.go();
  const arrived = () => n === 4 ? j.st === 'dock' : !!d.res;
  for (let frame = 0; frame < 780 * 60 && !arrived(); frame++) {
    const input = hand && hand.next(style) || j.auto(style === 'cut' ? 'pro' : style);
    input.sprint = false;
    for (let i = 0; i < 4; i++) {
      j.pre();
      p.step(input);
    }
    j.update(4 * DT, p.ev);
    d.update(4 * DT, p.ev);
    if (process.argv.includes('--trace') && frame%1200===0)
      console.log(Math.round(d.t),j.st,j.i,...[p.x,p.z,p.speed,p.vf,p.slope,p.yaw,input.pedal,input.steer,p.push,p.grip].map(x=>x.toFixed(2)));
    p.ev.length = 0;
  }
  console.log(d.good.name, d.good.m + (d.good.xm || 0) * more, d.t.toFixed(1), (100*d.dmg).toFixed(2), j.falls,
    Object.fromEntries([...new Set(d.hits.map(h => h[1]))].map(k => [k,d.hits.filter(h => h[1] === k).length])));
  assert.equal(d.more, more);
  assert(arrived(), '未抵達');
  assert(Number.isFinite(d.dmg));
}
