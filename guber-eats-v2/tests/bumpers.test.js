import assert from 'node:assert/strict';
import test from 'node:test';
import { DECADES, PLATES, stickersOf, wears } from '../src/bumpers.js';

test('every sheet has thirty-two tiles, and nothing on it is too long, repeated or uncrossed', () => {
  assert.deepEqual(DECADES, [1990, 2000, 2010, 2020]); for (const d of DECADES) { const all = [...PLATES, ...stickersOf(d)]; assert.equal(all.length, 32); assert.equal(new Set(all).size, 32); for (const t of all) { assert.ok(t.split('/').length <= 2 && t.split('/').every((l) => l.length <= 22), t); assert.ok(!/michigan|—/i.test(t), t); } }
});
test('every parked car has one plate, some have stickers, and it is always the same car', () => {
  const cars = Array.from({ length: 400 }, (_, i) => ({ x: i * 6.3, z: i * 2.1 })), all = cars.map(wears); assert.deepEqual(all, cars.map(wears)); assert.ok(all.every((w) => w[0].tile < PLATES.length && w.slice(1).every((s) => s.tile >= PLATES.length && s.tile < 32)));
  const some = all.filter((w) => w.length > 1).length; assert.ok(some > 120 && some < 240, `${some}`); assert.ok(new Set(all.flat().map((s) => s.tile)).size === 32);
});
