import assert from 'node:assert/strict';
import test from 'node:test';
import { buildings, city } from './world.js';
const { AMENITIES, amenityOf, edgeOf } = await import('../src/amenities.js'), { solidsToGeometry } = await import('../src/locals-view.js');

test('every roof amenity is real numbers, stands on the roof by the edge, and has its words', () => { for (const k of AMENITIES) { assert.ok(k.name.length < 29 && k.line.length < 90 && !/[—–]/.test(k.name + k.line), k.id); const l = k.make(); for (const s of l) assert.ok(Array.isArray(s) && s.slice(1).every((v) => v === undefined || Number.isFinite(v)) && Math.abs(s[1]) < 3.6 && s[3] < 1.5 && s[3] > -3, `${k.id} ${s}`); assert.ok(solidsToGeometry(l).attributes.position.count < 18000, k.id); } assert.equal(new Set(AMENITIES.map((k) => k.id)).size, AMENITIES.length); });
test('it stands at a wall that faces out toward the street', () => {
  const square = { id: 1, pts: [[0, 0], [20, 0], [20, 12], [0, 12]] }, e = edgeOf(square, (x, z) => Math.abs(z - 30)); assert.deepEqual([e.x, e.z], [10, 12]); assert.ok(Math.abs(e.h) < 1e-9); const back = edgeOf({ ...square, pts: [...square.pts].reverse() }, (x, z) => Math.abs(z - 30)); assert.ok(Math.abs(back.h) < 1e-9); assert.equal(edgeOf({ pts: [[0, 0], [3, 0], [3, 3], [0, 3]] }), null);
  const some = buildings.filter((b) => b.x1 - b.x0 > 9).slice(0, 400), got = new Set(some.map((b) => amenityOf(b).id)); assert.equal(got.size, AMENITIES.length); for (const b of some) { const w = edgeOf(b, (x, z) => city.street(x, z)?.d ?? 99); if (w) assert.ok(!city.houses.at || Number.isFinite(w.h)); }
});
