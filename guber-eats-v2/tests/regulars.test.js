import assert from 'node:assert/strict';
import test from 'node:test';
import { city } from './world.js';
const { DECADES, MEET, REGULARS, Regulars } = await import('../src/regulars.js'), { REGULAR_LIST } = await import('../src/regular-list.js'), { solidsToGeometry } = await import('../src/locals-view.js'), { areaOf } = await import('../src/order-words.js');

test('everybody stands on the ground at every age and says something new each decade', () => { const said = new Set(); for (const r of REGULARS) { assert.equal(r.seen.length, 4); r.seen.forEach(([, line], n) => { assert.ok(line.length > 9 && line.length < 110 && !/[—–]/.test(line), line); assert.ok(!said.has(line)); said.add(line); const g = solidsToGeometry(r.make(n)); g.computeBoundingBox(); const { min, max } = g.boundingBox; assert.ok(min.y > -0.12 && min.y < 0.1 && max.y < 3, `${r.id} ${n} ${min.y} ${max.y}`); assert.ok(g.attributes.position.count < 18000, r.id); }); } });
test('they are on a sidewalk by a street, in the neighborhood their line is about', () => { assert.equal(REGULAR_LIST.length, REGULARS.length * 4); for (const [p, x, z, , d] of REGULAR_LIST) { const n = DECADES.indexOf(d), s = city.street(x, z); assert.equal(areaOf(x, z), REGULARS[p].seen[n][0]); assert.ok(!city.onStreet(x, z, 0.5) && !city.pointInBuilding(x, z, 1, 0.2)); assert.ok(s.d - s.street.width / 2 < MEET.near - 2); } });
test('you meet by stopping, once a run, and all four decades together say so once', () => {
  let kept = []; const rows = DECADES.map((d) => [0, 0, 0, 0, d]), car = { x: 3, z: 0, speed: 0 }, one = (met) => new Regulars(rows, met, (l) => { kept = l; });
  let r = one([]); assert.equal(r.update(1, { ...car, speed: 9 }, 1990), null); assert.equal(r.update(1, car, 1990).whole, false); assert.equal(r.update(1, car, 1990), null); assert.equal(r.update(1, car, 2000).whole, false); assert.equal(kept.length, 2);
  r = one(kept); assert.equal(r.update(1, car, 2010).whole, false); assert.equal(r.update(1, car, 2020).whole, true); r = one(kept); assert.equal(r.update(1, car, 2020).whole, false);
});
