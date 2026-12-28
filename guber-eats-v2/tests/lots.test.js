import test from 'node:test';
import assert from 'node:assert/strict';
import { city, overDrop } from './world.js';
import { LOTS } from '../src/lot-list.js';
import { DEEP, STALL, carsOf, pack, rowsOf, stallAt, unpack } from '../src/lots.js';

const rows = Object.values(LOTS).flatMap(unpack);
test('a plain lot gets rows that stay inside it, and a sliver gets none', () => {
  const ring = [[0, 0], [60, 0], [60, 40], [0, 40]], made = rowsOf([ring], () => true); assert.ok(made.length >= 4);
  for (const r of made) for (let i = 0; i < r.n; i++) { const p = stallAt(r, i); assert.ok(p.x > 0 && p.x < 60 && p.z > 0 && p.z < 40); }
  assert.equal(rowsOf([[[0, 0], [60, 0], [60, 3], [0, 3]]], () => true).length, 0); assert.equal(rowsOf([ring], () => false).length, 0);
});
test('stalls in one lot never overlap', () => { const all = rowsOf([[[0, 0], [60, 10], [50, 60], [-10, 50]]], () => true).flatMap((r) => Array.from({ length: r.n }, (_, i) => stallAt(r, i))); all.forEach((a, i) => all.slice(i + 1).forEach((b) => assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > STALL - 0.01))); assert.ok(DEEP > 4.8); });
test('rows survive being packed', () => { const r = [{ x: -1200.25, z: 800.5, h: -1.2345, n: 14, side: -1 }]; assert.deepEqual(unpack(pack(r)), r); });
test('there are cars on the lots, none in a wall, a street or a hole', () => { const cars = rows.flatMap(carsOf); assert.ok(cars.length > 5000); for (const c of cars) assert.ok(!city.pointInBuilding(c.x, c.z, 1, 1.2) && !city.onStreet(c.x, c.z, 1) && !overDrop(c.x, c.z), `${c.x},${c.z}`); });
