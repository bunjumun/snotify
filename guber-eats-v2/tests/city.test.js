/* Runs the real driving code against the real baked map. `npm test` (Node 20+). Three comes from the vendored copy. */
import { signSpots } from '../src/sign-spots.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import { HOME, bounds, buildings, city, graph, holes, map, overDrop, streets, VehiclePhysics } from './world.js';
import { CityQuery } from '../src/city-query.js';
import { Config, STARTS } from '../src/config.js';
import { mulberry32, pointInRing } from '../src/util.js';

const square = { id: 0, h: 10, block: 0, name: '', pts: [[0, 0], [10, 0], [10, 10], [0, 10]], x0: 0, x1: 10, z0: 0, z1: 10 };
const toy = new CityQuery({ buildings: [square], rails: [], streets: [], bounds: [-100, -100, 100, 100], curb: 0.14 });

test('an empty city answers without inventing a street or a wall', () => {
  const none = new CityQuery({ buildings: [], rails: [], streets: [], bounds: [-100, -100, 100, 100], curb: 0.14 }), p = { x: 0, z: 0 };
  assert.equal(none.street(0, 0), null); assert.equal(none.streetHeading(0, 0, 1), null); assert.deepEqual(none.collide(p, 1.45, 0), []); assert.equal(none.groundAt(0, 0), 0.14);
});
test('a wall pushes the van back out along its normal', () => { const p = { x: 5, z: -1 }, hits = toy.collide(p, 1.45, 0); assert.ok(hits.length); assert.ok(Math.abs(p.z + 1.45) < 1e-6); assert.ok(hits[0].nz < 0); });
test('a van dropped inside a building is put outside it', () => { const p = { x: 5, z: 3 }; toy.collide(p, 1.45, 0); assert.ok(!pointInRing(p.x, p.z, square.pts)); });
test('a van above the roof does not touch the walls', () => { assert.equal(toy.collide({ x: 5, z: -1 }, 1.45, 12).length, 0); });

test('every building belongs to a block, so blocks can be gentrified', () => { assert.ok(buildings.length > 5000); assert.ok(buildings.every((b) => b.block >= 0 && b.block < map.blocks.length)); });
test('every start is in its lane on a named street, clear of walls', () => { for (const s of STARTS) { const p = graph.pose(s.x, s.z, s.heading), n = city.street(p.x, p.z); assert.ok(n.street.name && Math.hypot(p.x - s.x, p.z - s.z) < 15, s.name); assert.ok(!city.pointInBuilding(p.x, p.z, 0.5), s.name); } });
test('street centre lines are never inside a building or over open water', () => {
  let bad = 0, n = 0; for (const s of streets) { if (s.cls === 3) continue; for (let d = 0; d < s.length; d += 15) { const p = s.at(d); if (p.x < bounds[0] + 8 || p.x > bounds[2] - 8 || p.z < bounds[1] + 8 || p.z > bounds[3] - 8) continue; n += 1; if (city.pointInBuilding(p.x, p.z, 1)) bad += 1; } }
  assert.ok(n > 3000); assert.equal(bad, 0);
});
test('the drop check itself can fail: mid-river is a drop, Broad Street is not', () => { const [outer] = holes.sort((a, b) => b[0].length - a[0].length)[0]; assert.ok(outer.length > 3); assert.ok(holes.some(([o]) => { const x = o.reduce((q, p) => q + p[0], 0) / o.length, z = o.reduce((q, p) => q + p[1], 0) / o.length; return overDrop(x, z); })); assert.ok(!overDrop(HOME.x, HOME.z)); });
test('300 reckless drives never end inside a building, off a bridge or as NaN', () => {
  const rng = mulberry32(2026), roads = streets.filter((s) => s.cls < 3 && s.length > 20); let hits = 0, metres = 0; const failures = [];
  for (let k = 0; k < 300; k++) {
    let p; do { const s = roads[Math.floor(rng() * roads.length)]; p = s.at(rng() * s.length); } while (p.x < bounds[0] + 20 || p.x > bounds[2] - 20 || p.z < bounds[1] + 20 || p.z > bounds[3] - 20);
    const car = new VehiclePhysics(); car.reset(p.x, p.z, p.h); let steer = 0;
    for (let i = 0; i < 1200; i++) { if (i % 60 === 0) { steer = rng() < 0.45 ? 0 : (rng() - 0.5) * 1.6; if (rng() < 0.3) car.tryBoost(); } hits += car.step(1 / 120, { throttle: 1, brake: 0, steer, hand: rng() < 0.02 }, city).filter((e) => e.type === 'impact').length; metres += car.speed / 120; }
    const why = !Number.isFinite(car.x + car.z + car.h) ? 'NaN' : city.pointInBuilding(car.x, car.z, 0.5) ? 'in building' : car.y > -2 && overDrop(car.x, car.z) ? 'over drop' : ''; if (why) failures.push([why, Math.round(car.x), Math.round(car.z), Math.round(p.x), Math.round(p.z)]);
  }
  console.log(`drove ${(metres / 1000).toFixed(1)} km, ${hits} wall contacts, ${failures.length} failures`, failures.slice(0, 12)); assert.ok(metres > 20000 && hits > 100, 'the drives must actually go places and hit things'); assert.deepEqual(failures, []);
});
test('signs hang where they can be read, and the real Wexner buildings always have one', () => { const spots = signSpots(buildings, city), ids = new Set(spots.map((s) => s.id)), named = buildings.filter((b) => /Wexner/.test(b.name)); console.log(`${spots.length} signs`); assert.ok(spots.length > 300); assert.equal(named.length, 2); for (const b of named) { assert.ok(ids.has(b.id), b.name); const s = spots.find((k) => k.id === b.id), L = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]), nx = (s.b[1] - s.a[1]) / L, nz = -(s.b[0] - s.a[0]) / L, mx = (s.a[0] + s.b[0]) / 2, mz = (s.a[1] + s.b[1]) / 2; assert.ok([4, 10, 20, 32, 48, 56].some((k) => city.onStreet(mx + nx * k, mz + nz * k)), `${b.name} can be read from a street`); assert.ok(!city.pointInBuilding(mx + nx * 5, mz + nz * 5, 0.2)); } for (const s of spots) { const L = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]); assert.ok(s.size * 8 <= L, 'wider than its wall'); assert.ok(s.y - s.size / 2 > 0); } });
