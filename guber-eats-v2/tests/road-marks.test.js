/* Marks on the road, and the poles and wires over the alleys, on the real map. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { ERAS } from '../src/eras.js';
import { MARKS, marksOf } from '../src/road-marks.js';
import { THINGS, thingAt } from '../src/line-things.js';
import { polesOf, solidsOf } from '../src/overhead.js';
import { city, streets } from './world.js';

const all = streets.flatMap((s) => marksOf(s).map((m) => ({ ...m, s })));
test('every kind of mark turns up, on the road and never on the sidewalk, the same every time', () => {
  assert.equal(new Set(MARKS.map((m) => m.id)).size, 48); for (let i = 0; i < MARKS.length; i += 1) assert.ok(all.filter((m) => m.tile === i).length > 100, MARKS[i].id); assert.deepEqual(marksOf(streets[40]), marksOf(streets[40]));
  assert.ok(all.length > 15000 && all.length < 45000, `${all.length}`); const off = all.filter((m) => !city.onStreet(m.x, m.z, 0)).length; assert.ok(off < all.length * 0.02, `${off} of ${all.length} off the road`);
});
const free = (x, z) => !city.pointInBuilding(x, z, 1, 0.4) && !city.onStreet(x, z, 0.1) && !city.freeway?.at(x, z) && !city.freeway?.ramp(x, z), lines = streets.map((s) => polesOf(s, free)).filter((l) => l.length), poles = lines.flat();
test('poles stand beside the alleys, clear of streets and buildings, with wires no longer than they should be', () => {
  assert.ok(poles.length > 3000, `${poles.length}`); assert.ok(poles.every((p) => free(p.x, p.z))); const spans = poles.filter((p) => p.next).map((p) => Math.hypot(p.next.x - p.x, p.next.z - p.z)); assert.ok(Math.max(...spans) < 80 && spans.length > poles.length * 0.6, `${spans.length}`);
  assert.ok(poles.some((p) => p.shoes) && poles.some((p) => p.crows) && poles.some((p) => p.lights)); assert.ok(!poles.some((p) => Math.abs(p.x) < 200 && Math.abs(p.z) < 300), 'downtown’s are underground'); assert.equal(ERAS.length, 4);
});
test('a wire is one line from pole to pole, whichever way the alley runs', () => {
  for (const h of [0, 0.7, 1.57, 2.6, 3.9, 5.1]) { const q = { x: Math.sin(h) * 36, z: Math.cos(h) * 36, h, next: null }, p = { x: 0, z: 0, h, crows: 0, next: q }, wires = solidsOf(p, 0, 0, 1990).filter((s) => s[0] === 'box' && s[4] < 0.06);
    const ends = wires.map(([, x, y, z, , , l, , rx, ry]) => { const d = [Math.sin(ry), -Math.sin(rx) * Math.cos(ry), Math.cos(rx) * Math.cos(ry)]; return [-1, 1].map((s) => [x + s * d[0] * l / 2, y + s * d[1] * l / 2, z + s * d[2] * l / 2]); }), gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    assert.equal(wires.length, 15); for (let i = 0; i < 15; i += 1) if (i % 5) assert.ok(gap(ends[i][0], ends[i - 1][1]) < 0.01, `heading ${h}, part ${i}`); }
});
test('every thing caught on a wire turns up in its own decades, hangs near the wire and clears a truck', () => {
  const on = (t) => [0, 6.7 - 4.32 * t * (1 - t), t * 36];
  for (const decade of [1990, 2000, 2010, 2020]) { const seen = new Set(poles.map((p) => thingAt(p.x, p.z, decade)?.id)); for (const t of THINGS) assert.equal(seen.has(t.id), (t.from ?? 0) <= decade + 9 && (t.to ?? 9999) >= decade, `${t.id} ${decade}`); assert.ok(seen.has(undefined)); }
  for (const t of THINGS) for (const s of t.make(on, 0)) { assert.ok(['box', 'cyl', 'ball'].includes(s[0]) && s.slice(1).every(Number.isFinite) && s[2] > 3.6, `${t.id} ${s}`); }
});
