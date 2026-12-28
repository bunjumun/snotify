import assert from 'node:assert/strict';
import test from 'node:test';
import { POLE_ERAS, sheetsOn, stickersOn, wornBy } from '../src/pole-words.js';

test('sixteen stickers and sixteen sheets a decade, none twice, none with a dash', () => { assert.deepEqual(POLE_ERAS, [1990, 2000, 2010, 2020]); for (const d of POLE_ERAS) for (const list of [stickersOn(d), sheetsOn(d)]) { assert.equal(list.length, 16); assert.equal(new Set(list).size, 16); assert.ok(list.every((t) => t.split('/').length <= 3 && !/\u2014/.test(t))); } });
test('a post always wears the same things, quiet streets wear less', () => { const at = Array.from({ length: 400 }, (_, i) => [i * 13.7, i * -7.1]), n = (area) => at.reduce((s, [x, z]) => s + wornBy(x, z, area).length, 0); assert.deepEqual(wornBy(10, 20), wornBy(10, 20)); assert.ok(n('Short North') > n('Clintonville') * 1.8); assert.ok(at.some(([x, z]) => !wornBy(x, z).length)); for (const [x, z] of at) for (const s of wornBy(x, z)) assert.ok(s.tile < 16 && s.y > 0.6 && s.y < 2.9); });
