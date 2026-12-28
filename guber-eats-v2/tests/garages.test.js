import assert from 'node:assert/strict';
import test from 'node:test';
import { buildings, city } from './world.js';
const { FITS, GARAGE_KINDS, garageDoor, kindOf } = await import('../src/garages.js'), { solidsToGeometry } = await import('../src/locals-view.js');

test('every door is real numbers, stands on the ground and is not too many faces', () => { for (const k of GARAGE_KINDS) for (const w of [2.4, 3, 4.8]) { const l = k.make(w, 2.2, 0.4); for (const s of l) assert.ok(Array.isArray(s) && s.slice(1).every((v) => v === undefined || Number.isFinite(v)), `${k.id} ${s}`); const g = solidsToGeometry(l); assert.ok(g.attributes.position.count < 14000, k.id); g.computeBoundingBox(); assert.ok(g.boundingBox.min.y > -0.12, k.id); } assert.equal(new Set(GARAGE_KINDS.map((k) => k.id)).size, GARAGE_KINDS.length); assert.ok(GARAGE_KINDS.filter((k) => k.open).every((k) => k.name && k.said.length < 90 && !/[—–]/.test(k.said))); });
test('doors face an alley, open ones keep off the road, and each decade has plenty of both', () => {
  const alley = (x, z) => { const s = city.street(x, z); return s?.street.cls === 3 ? s.d : Infinity; }, clear = (x, z, near) => !city.pointInBuilding(x, z, 1, 0.1) && (near || !city.onStreet(x, z, 0.1)), all = buildings.map((b) => garageDoor(b, alley, clear)).filter(Boolean); assert.ok(all.length > 1500, `${all.length}`); console.log(all.length, "garages,", all.filter((g) => g.room).length, "with room");
  for (const g of all) { assert.ok(alley(g.x + Math.sin(g.h) * 1.5, g.z + Math.cos(g.h) * 1.5) < FITS.street + 0.1); assert.ok(!city.pointInBuilding(g.x + Math.sin(g.h) * 0.6, g.z + Math.cos(g.h) * 0.6, 1, 0)); if (g.room) assert.ok(!city.onStreet(g.x + Math.sin(g.h) * 1.4, g.z + Math.cos(g.h) * 1.4, 0)); }
  for (const d of [1990, 2000, 2010, 2020]) { const open = all.filter((g) => kindOf(g, d).open).length; assert.ok(open > 100, `${d}: ${open} of ${all.length}`); assert.ok(new Set(all.map((g) => kindOf(g, d).id)).size > 18); }
});
test('arms belong to whoever they are on', async () => { const { person, reaching } = await import('../src/local-shapes.js'), here = reaching(person(0, 0, 0, 1), 1, null), there = reaching(person(2, 0.5, -3, 1), 1, null); here.forEach((s, i) => [2, 0.5, -3].forEach((d, k) => assert.ok(Math.abs(there[i][k + 1] - s[k + 1] - d) < 1e-9, `${i}`))); });
