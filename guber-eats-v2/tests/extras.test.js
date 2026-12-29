/* The billboards and what is in the bag. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { BOARDS } from '../src/billboard-words.js';
import { BILLBOARDS, clear, legsOf } from '../src/billboards.js';
import { bigFor } from '../src/haul.js';
import { OrderBook } from '../src/orders.js';
import { itemsFor } from '../src/order-words.js';
import { mulberry32 } from '../src/util.js';
import { city, graph, map, overDrop } from './world.js';

test('every billboard stands on open ground, off the road, the freeway and the river', () => {
  assert.ok(BILLBOARDS.length >= 5); for (const b of BILLBOARDS) { assert.ok(clear(b.x, b.z, b.h, city, overDrop), `${b.x}, ${b.z}`); assert.equal(legsOf(b).length, 4); assert.ok(graph.locate(b.x, b.z, null, true).gap < 160, 'somebody can drive past'); }
  const s = graph.edges[0].st.at(5); assert.equal(clear(s.x, s.z, 0, city, overDrop), false, 'the check does say no');
});
test('every order is for one silly thing, and bands ask for band things', () => {
  const O = new OrderBook({ food: map.food, graph, city, rng: mulberry32(4), run: { wage: 1, tips: 1, era: { decade: 2010 } } }), car = { x: -343, z: -2300, h: 0 }, from = O.places.find((p) => Math.hypot(p.x - car.x, p.z - car.z) < 400), seen = new Set();
  for (let i = 0; i < 80; i += 1) { const o = O.makeOrder(from, car); assert.ok([...itemsFor(2010, !!o.venue), ...bigFor(2010, !!o.venue).map((b) => b.item)].includes(o.item), o.item); seen.add(o.item); } assert.ok(seen.size > 10);
});
test('every other billboard has its own two sides, short enough to read from a van', () => {
  const says = BILLBOARDS.filter((b) => b.says !== undefined).map((b) => b.says); assert.equal(new Set(says).size, says.length); assert.equal(BOARDS.length, says.length * 2);
  for (const [bg, ink, pop, ...lines] of BOARDS) { assert.notEqual(bg, ink); assert.notEqual(bg, pop); assert.equal(lines.length, 3); assert.ok(lines[0].length <= 24 && lines[1].length <= 26 && lines[2].length <= 46 && !/—/.test(lines.join('')), lines[0]); }
});
