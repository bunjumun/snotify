/* The words: order notes and the radio. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { AREAS } from '../src/config.js';
import { ERAS } from '../src/eras.js';
import { Dealer, itemsFor, notesFor } from '../src/order-words.js';
import { NEWS, Radio, linesFor } from '../src/radio.js';

const spot = (name) => { for (let z = -7900; z < 1800; z += 40) for (let x = -2000; x < 1800; x += 40) if (AREAS.find((a) => a.test(x, z)).name === name) return [x, z]; return null; };
const names = [...new Set(AREAS.map((a) => a.name))], decades = ERAS.map((e) => e.decade);
test('every part of town has radio lines and its own order notes, in every decade', () => {
  for (const n of names) for (const d of decades) { assert.equal(linesFor(n, d).length, 3, `${n} ${d}`); assert.ok(notesFor(...spot(n), d).length > notesFor(0, 0, d).length - 6, n); assert.ok(notesFor(...spot(n), d).length >= 22, n); }
  assert.deepEqual(Object.keys(NEWS).filter((n) => !names.includes(n)), []);
});
test('no line is said twice, none is too long to read and none has a dash or the family name in it', () => {
  const all = [...Object.values(NEWS).flatMap((n) => Object.values(n).flat()), ...new Set(names.flatMap((n) => decades.flatMap((d) => notesFor(...spot(n), d)))), ...new Set(decades.flatMap((d) => [...itemsFor(d), ...itemsFor(d, true)]))];
  assert.equal(new Set(all).size, all.length); for (const t of all) { assert.ok(t.length < 125, `${t.length} ${t}`); assert.ok(!/—|–|wexner/i.test(t), t); }
});
test('the dealer goes through a whole list before it repeats', () => { const d = new Dealer(Math.random), list = ['a', 'b', 'c', 'd', 'e'], got = list.map(() => d.deal(list)); assert.equal(new Set(got).size, 5); assert.ok(list.includes(d.deal(list))); });
test('the radio waits until you are really inside, then says one thing and rests', () => {
  const r = new Radio(Math.random), [x, z] = spot('Linden'), [a, b] = spot('Franklinton'); r.quiet = 0; assert.equal(r.update(1, x, z, 1990), null); const first = r.update(3, x, z, 1990); assert.equal(first.area, 'Linden'); assert.ok(linesFor('Linden', 1990).includes(first.line));
  assert.equal(r.update(30, x, z, 1990), null, 'once a visit'); assert.equal(r.update(5, a, b, 1990), null, 'too soon after the last one'); assert.equal(r.update(20, a, b, 1990).area, 'Franklinton');
});
