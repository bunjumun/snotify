import assert from 'node:assert/strict';
import test from 'node:test';
import { city } from './world.js';
const { RULE, TRAILS, Trails } = await import('../src/trails.js'), { TRAIL_LIST } = await import('../src/trail-list.js'), { solidsToGeometry } = await import('../src/locals-view.js'), { areaOf } = await import('../src/order-words.js');

test('every witness stands up straight, says one readable thing, and names where to go next', () => {
  for (const t of Object.values(TRAILS)) { assert.equal(t.stops.length, 6); t.stops.forEach(([area, who, line, make], n) => { assert.ok(line.length < 120 && !/[—–]/.test(line + who), line); const g = solidsToGeometry(make()); g.computeBoundingBox(); assert.ok(g.boundingBox.min.y > -0.05 && g.boundingBox.min.y < 0.1 && g.boundingBox.max.y < 2.8, `${who} ${g.boundingBox.min.y}`); const next = t.stops[n + 1]; if (next) assert.ok(line.includes(next[0].split(/[ -]/)[0]) || (next[0] === 'Brewery District' && /brewery/.test(line)), `${who} should mention ${next[0]}`); else assert.ok(area); }); assert.ok(t.first.includes(t.stops[0][0]) && t.done.includes(`$${t.pay}`)); }
});
test('they stand on sidewalks in the neighborhoods they are said to be in', () => { assert.equal(TRAIL_LIST.length, 24); for (const [n, x, z, , d] of TRAIL_LIST) { assert.equal(areaOf(x, z), TRAILS[d].stops[n][0]); assert.ok(!city.onStreet(x, z, 0.5) && !city.pointInBuilding(x, z, 1, 0.2)); const s = city.street(x, z); assert.ok(s.d - s.street.width / 2 < RULE.near - 2); } });
test('they only talk in order, and the last one ends it', () => {
  const t = new Trails(TRAIL_LIST), car = (n) => { const s = t.all.find((q) => q.decade === 2010 && q.n === n); return { x: s.x + 2, z: s.z, speed: 0 }; }, away = { x: 1e5, z: 0, speed: 0 };
  assert.equal(t.goal(2010), null); assert.equal(t.update(1, away, 2010), null); assert.equal(t.update(RULE.first, away, 2010).type, 'start'); assert.equal(t.goal(2010).n, 0); assert.equal(t.update(1, car(3), 2010).type, 'early'); assert.equal(t.update(1, car(3), 2010), null); t.update(1, away, 2010);
  for (let n = 0; n < 5; n += 1) { assert.equal(t.update(1, { ...car(n), speed: 9 }, 2010), null); assert.equal(t.update(1, car(n), 2010).type, 'clue'); assert.equal(t.update(1, car(n), 2010), null); } assert.equal(t.update(1, car(5), 2010).type, 'end'); assert.equal(t.goal(2010), null); assert.equal(t.update(9, car(5), 2010), null);
});
