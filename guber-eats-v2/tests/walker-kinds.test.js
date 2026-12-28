import assert from 'node:assert/strict';
import test from 'node:test';
import { KINDS, kindOf } from '../src/walker-kinds.js';

test('every kind turns up in its own decades and never outside them, and some people just walk', () => {
  for (const decade of [1990, 2000, 2010, 2020]) { const seen = Array.from({ length: 100 }, (_, i) => kindOf(i, decade)), ids = new Set(seen.map((k) => k?.id)); for (const k of KINDS) assert.equal(ids.has(k.id), (k.from ?? 0) <= decade + 9 && (k.to ?? 9999) >= decade, `${k.id} ${decade}`); assert.ok(seen.filter((k) => !k).length >= 25, `${decade}`); }
});
