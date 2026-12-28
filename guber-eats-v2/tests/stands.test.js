import assert from 'node:assert/strict';
import test from 'node:test';
import { city } from './world.js';
const { STAND_BY, STAND_KINDS } = await import('../src/stand-kinds.js'), { STAND_LIST } = await import('../src/stand-list.js'), { RiversideView } = await import('../src/riverside-view.js'), { solidsToGeometry } = await import('../src/locals-view.js');

test('every truck, sale and store is real numbers, above the ground, with a line', () => { for (const k of STAND_KINDS) { assert.ok(k.said.length < 90 && !/[—–]/.test(k.said), k.id); for (const s of k.make()) assert.ok(s.slice(1).every((v) => v === undefined || Number.isFinite(v)) && s[2] > 0, `${k.id} ${s}`); assert.ok(solidsToGeometry(k.make()).attributes.position.count < 18000, k.id); } });
test('they stand clear of the road, one at a spot in any decade, and speak for their own decade', () => {
  const v = new RiversideView(() => 0, { list: STAND_LIST, by: STAND_BY }); for (const [id, x, z] of STAND_LIST) assert.ok(STAND_BY[id] && !city.onStreet(x, z, 0.5) && !city.pointInBuilding(x, z, 1, 0.2), `${id} ${x},${z}`);
  for (const d of [1990, 2000, 2010, 2020]) { const here = v.stops.filter((s) => s.people(d).length); assert.ok(here.length > 400, `${d} ${here.length}`); assert.equal(new Set(here.map((s) => `${s.x},${s.z}`)).size, here.length); for (const s of here) assert.deepEqual(v.said(s.x, s.z, d), [s.kind.said]); }
});
