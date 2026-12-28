import assert from 'node:assert/strict';
import test from 'node:test';
import { city, HOME } from './world.js';
import { Critters, SPECIES } from '../src/critters.js';
import { mulberry32 } from '../src/util.js';

const still = (x, z) => ({ x, z, h: 0, vx: 0, vz: 0 });
test('animals settle on open ground around the van, never in a building or on the road', () => {
  const C = new Critters(city, mulberry32(3)); for (let i = 0; i < 200; i++) C.update(0.5, still(HOME.x, HOME.z), still(HOME.x, HOME.z)); assert.ok(C.flocks.length >= 6, `${C.flocks.length}`); assert.ok(C.flocks.every((f) => f.list.every((c) => !city.onStreet(c.x, c.z) && !city.pointInBuilding(c.x, c.z, 0)))); for (const k of SPECIES) assert.ok(C.flocks.filter((f) => f.kind === k).length <= k.flocks);
});
test('they all get away from a van at full speed', () => {
  const C = new Critters(city, mulberry32(5)); for (let i = 0; i < 200; i++) C.update(0.5, still(HOME.x, HOME.z), still(HOME.x, HOME.z)); let met = 0;
  for (const f of [...C.flocks]) { if (!C.flocks.includes(f)) continue; const car = { x: f.x - 40, z: f.z, h: Math.PI / 2, vx: 30, vz: 0 }; let news = 0; for (let t = 0; t < 2; t += 1 / 60) { news += C.update(1 / 60, car, still(HOME.x, HOME.z)).length; car.x += 0.5; if (f.kind.fly) for (const c of f.list) assert.ok(Math.hypot(c.x - car.x, c.z - car.z) > 1 || c.y > 0.9, `${f.kind.id} ${c.y}`); } met += news; } assert.ok(met >= 2 && met <= SPECIES.length);
});
