import assert from 'node:assert/strict';
import test from 'node:test';
import { porchThings } from '../src/porch-things.js';
import { mulberry32 } from '../src/util.js';

const SKIN = { PAINT: 26, METAL: 23, STONE: 24, COPPER: 25 };
test('porch things stay on the porch, whatever its width', () => {
  let some = 0, most = 0; for (let i = 0; i < 600; i += 1) { const w = 2 + (i % 12), all = porchThings(w, 1.9, mulberry32(i), SKIN); some += all.length ? 1 : 0; most = Math.max(most, all.length);
    for (const k of all) { assert.ok(Object.values(k).every(Number.isFinite)); assert.ok(k.u - k.w / 2 > -0.01 && k.u + k.w / 2 < w + 0.01, `${k.u} ${k.w} of ${w}`); assert.ok(k.y >= 0.5 && k.y + k.h < 2.95); assert.ok(k.o > 0 && k.o < 2.6); } }
  assert.ok(some > 300); assert.ok(most <= 30, `${most}`);
});
test('the same porch always has the same things', () => { assert.deepEqual(porchThings(8, 1.9, mulberry32(5), SKIN), porchThings(8, 1.9, mulberry32(5), SKIN)); });
