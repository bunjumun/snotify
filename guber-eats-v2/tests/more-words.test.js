import assert from 'node:assert/strict';
import test from 'node:test';
import { MORE_BY, MORE_GIG, MORE_ITEMS, MORE_NEWS, MORE_NOTES } from '../src/more-words.js';
import { itemsFor } from '../src/order-words.js';
import { NEWS, linesFor } from '../src/radio.js';

test('the extra lines belong to real neighborhoods, fit the screen, and never repeat', () => {
  assert.deepEqual(Object.keys(MORE_NEWS).sort(), Object.keys(NEWS).sort()); for (const a of Object.keys(MORE_NOTES)) assert.ok(NEWS[a], a); assert.deepEqual(Object.keys(MORE_BY), ['1990', '2000', '2010', '2020']);
  const all = [MORE_NEWS, MORE_NOTES, MORE_BY].flatMap((o) => Object.values(o).flat()); assert.equal(new Set(all).size, all.length); for (const t of all) { assert.ok(t.length < 96, t); assert.ok(!/[—"]/.test(t), t); } for (const a of Object.keys(NEWS)) assert.ok(linesFor(a, 2010).length >= 5, a);
});
test('no order is on the list twice, and none is too long for the card', () => {
  for (const d of [1990, 2000, 2010, 2020]) { assert.equal(MORE_ITEMS[d].length, 12); assert.equal(MORE_GIG[d].length, 4); for (const gig of [false, true]) { const all = itemsFor(d, gig); assert.equal(new Set(all).size, all.length, `${d} ${gig}`); for (const t of all) assert.ok(t.length <= 40 && !/[—"]/.test(t), t); } }
});
