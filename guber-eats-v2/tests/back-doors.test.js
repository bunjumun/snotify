import assert from 'node:assert/strict';
import test from 'node:test';
import { city } from './world.js';
import { VENUES, isOpen, wallAt } from '../src/venues.js';
const { BACK_KINDS, backWall, behindVenue } = await import('../src/back-doors.js'), { solidsToGeometry } = await import('../src/locals-view.js');

test('every scene is real numbers, on the ground, against the wall, with its words', () => { for (const k of BACK_KINDS) { assert.ok(k.name.length < 32 && k.said.length < 96 && !/[—–]/.test(k.name + k.said), k.id); const l = k.make(); for (const s of l) assert.ok(Array.isArray(s) && s.slice(1).every((v) => v === undefined || Number.isFinite(v)) && s[2] > -0.01 && s[3] > -0.05 && s[3] < 3, `${k.id} ${s}`); assert.ok(solidsToGeometry(l).attributes.position.count < 18000, k.id); } assert.equal(new Set(BACK_KINDS.map((k) => k.id)).size, BACK_KINDS.length); });
test('load in while it is open, leftovers after, nothing before', () => { for (const v of VENUES) for (const d of [1990, 2000, 2010, 2020]) { const k = behindVenue(v, d); if (isOpen(v, d)) assert.equal(k?.when, 'open', v.name); if (d > v.last) assert.equal(k?.when, 'shut', v.name); if (d + 9 < v.first) assert.equal(k, null, v.name); } });
test('most venues have room out back, off the road and away from the front door', () => { const clear = (x, z) => !city.onStreet(x, z, 0.2) && !city.pointInBuilding(x, z, 1, 0.1); const shown = (x, z) => { const s = city.street(x, z); return !!s && s.street.cls !== 3 && s.d < s.street.width / 2 + 7; }; let n = 0; for (const v of VENUES) { const s = wallAt(city.houses.near(v.x, v.z), v.x, v.z); if (!s) continue; const w = backWall(s, clear, shown); if (!w) continue; n += 1; assert.ok(Math.sin(w.h) * s.nx + Math.cos(w.h) * s.nz < 0.51, v.name); assert.ok(clear(w.x + Math.sin(w.h), w.z + Math.cos(w.h)), v.name); } assert.ok(n > 25, `${n} of ${VENUES.length}`); console.log(n, 'back doors of', VENUES.length); });
test('two venues in one building do not share a back door', async () => {
  const { BackDoorView } = await import('../src/back-doors-view.js'), spots = new Map(VENUES.map((v) => [v.id, wallAt(city.houses.near(v.x, v.z), v.x, v.z)]).filter(([, s]) => s)), view = new BackDoorView((x, z) => !city.onStreet(x, z, 0.2) && !city.pointInBuilding(x, z, 1, 0.1), () => 0, () => {}, () => false); view.open(VENUES, spots); view.open(VENUES, spots); assert.ok(view.stops.length > 25);
  view.stops.forEach((a, i) => view.stops.forEach((b, j) => assert.ok(i === j || Math.hypot(a.x - b.x, a.z - b.z) > 4, `${a.it.v.name} and ${b.it.v.name}`)));
});
