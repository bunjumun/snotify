import assert from 'node:assert/strict';
import test from 'node:test';
import { BATS, bat, BOX, DRONES, drone, FLIES, firefly, goosePlace, leader } from '../src/dusk-life.js';

const flies = (t, x, z) => Array.from({ length: FLIES }, (_, i) => firefly(i, t, x, z));
test('fireflies stay near the camera, low, and mostly dark, with some lit at any moment', () => {
  for (const [t, x, z] of [[0, 0, 0], [31, -900, -6000], [7000, 1500, 900]]) { const all = flies(t, x, z); for (const f of all) { assert.ok(Math.abs(f.x - x) < BOX / 2 + 1 && Math.abs(f.z - z) < BOX / 2 + 1); assert.ok(f.y > 0.2 && f.y < 3.5); assert.ok(f.glow >= 0 && f.glow <= 1); } const lit = all.filter((f) => f.glow > 0).length; assert.ok(lit > 30 && lit < 110, `${lit} lit`); }
});
test('a firefly does not move with the car', () => { const a = firefly(3, 5, 0, 0), b = firefly(3, 5, 2, 1); if (Math.abs(a.x) < 30 && Math.abs(a.z) < 30) assert.deepEqual([a.x, a.z], [b.x, b.z]); });
test('geese fly in a V behind their leader and both flocks cross the town', () => {
  assert.equal(Math.abs(goosePlace(0).side), 0); for (let i = 1; i < 13; i += 2) { assert.equal(goosePlace(i).side, -goosePlace(i + 1).side); assert.equal(goosePlace(i).back, goosePlace(i + 1).back); } const a = leader(0, 0, 0), b = leader(0, 10, 0); assert.ok(Math.abs(Math.hypot(b.x - a.x, b.z - a.z) - 130) < 1); assert.ok(a.y > 60);
});
test('bats keep over head height and drones over the roofs', () => { for (let t = 0; t < 60; t += 0.7) { for (let i = 0; i < BATS; i++) { const p = bat(i, t, 40, 40); assert.ok(p.y > 5 && p.y < 17); assert.ok(Math.hypot(p.x - 40, p.z - 40) < 100); } for (let i = 0; i < DRONES; i++) assert.ok(drone(i, t, 0, 0).y > 30); } });
