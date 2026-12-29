/* The posters outside tonight's venue. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { buildings, city } from './world.js';
import { BILL, billFor, stripFor } from '../src/bill-words.js';
import { LOCALS } from '../src/local-list.js';
import { VENUES, isOpen, wallAt } from '../src/venues.js';
const { SIZE, wallSpace } = await import('../src/bill-view.js');

test('one more band on the bill every decade, newest first', () => { [1990, 2000, 2010, 2020].forEach((d, i) => { const b = billFor(d); assert.equal(b.length, i + 1); assert.equal(b[0], BILL[d].with); }); });
test('the strip knows how many are coming', () => { assert.equal(stripFor(0), 'TICKETS LEFT: ALL'); assert.equal(stripFor(30), 'ALMOST SOLD OUT'); assert.notEqual(stripFor(3), stripFor(10)); });
test('they hang flat on the wall, and most venues have room', () => {
  const solid = (x, z) => !!city.pointInBuilding(x, z, 1.5, 0), spots = VENUES.map((v) => wallAt(buildings, v.x, v.z)).filter(Boolean), hung = spots.map((s) => wallSpace(s, solid)).filter(Boolean); console.log(`posters: ${hung.length} of ${spots.length} venues have wall for them`); assert.ok(hung.length > spots.length * 0.6);
  for (const p of hung) for (const k of [-1, 1]) assert.ok(!solid(p.x + Math.cos(p.h) * k * SIZE.w / 2 + Math.sin(p.h) * 0.35, p.z - Math.sin(p.h) * k * SIZE.w / 2 + Math.cos(p.h) * 0.35)); assert.equal(wallSpace({ x: 0, z: 0, nx: 1, nz: 0 }, () => false), null);
});
test('every rent card shows its whole price, and it goes up every decade', () => { const by = new Map(); for (const [, kind, , , , , from, , , , o] of LOCALS.filter((l) => l[1] === 'forrent')) { const m = o.t.match(/\$(\d{3,4})(\/|$)/); assert.ok(m, `${kind} ${o.t}`); by.set(from, new Set([...(by.get(from) || []), Number(m[1])])); } const [a, b, c, d] = [...by.keys()].sort().map((k) => [...by.get(k)]); assert.deepEqual([a, b, c, d], [[379], [515], [776], [1224]]); });
test('a load-in sign stands near its venue, in years the venue was open', () => { const signs = LOCALS.filter((l) => l[1] === 'loadrules'); assert.equal(signs.length, 16); for (const [id, , , x, z, , from] of signs) assert.ok(VENUES.some((v) => Math.hypot(v.x - x, v.z - z) < 40 && isOpen(v, Math.floor(from / 10) * 10)), id); });
