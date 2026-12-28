import assert from 'node:assert/strict';
import test from 'node:test';
import { city, graph, HOME } from './world.js';
import { mulberry32 } from '../src/util.js';
const { BIKE_CREWS } = await import('../src/bike-crews.js'), { Crews } = await import('../src/crews.js'), { solidsToGeometry } = await import('../src/locals-view.js');

test('every rider is real numbers, on the ground, with words', () => { for (const c of BIKE_CREWS) { assert.ok(c.name.length < 29 && c.line.length < 90 && c.said.length < 90 && !/[—–]/.test(c.name + c.line + c.said), c.id); for (const p of c.people()) { assert.ok(solidsToGeometry(p).attributes.position.count < 15000, c.id); for (const s of p) assert.ok(s.slice(1).every((v) => v === undefined || Number.isFinite(v)) && s[2] > -0.05, `${c.id} ${s}`); } } });
test('they ride faster than people walk, and keep off the road', () => {
  const b = new Crews(graph, (x, z) => !city.onStreet(x, z, 0.3) && !city.pointInBuilding(x, z, 1, 0.4), mulberry32(6), { kinds: BIKE_CREWS, pace: 3.6 }), car = { x: HOME.x, z: HOME.z, vx: 0, vz: 0, speed: 0, grounded: true }; for (let i = 0; i < 4000 && !b.crew; i += 1) b.update(0.05, car, 2010); assert.ok(BIKE_CREWS.includes(b.crew.kind)); const m = b.crew.members[0], from = [m.x, m.z]; for (let i = 0; i < 20; i += 1) b.update(0.05, car, 2010); const d = Math.hypot(m.x - from[0], m.z - from[1]); assert.ok(d > 3 && d < 4.2, `${d}`); for (const p of b.crew.members) assert.ok(!city.onStreet(p.x, p.z, 0));
});
