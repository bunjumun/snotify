/* The merch table: no box, no sales, and never more buyers than people. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { ERAS } from '../src/eras.js';
import { NONE, TABLE, merch } from '../src/merch.js';
import { mulberry32 } from '../src/util.js';
test('every decade has its table, and no dashes', () => { for (const e of ERAS) assert.ok(TABLE[e.decade]?.length >= 3, e.id); for (const t of [...Object.values(TABLE).flat().map((i) => i.line), ...NONE]) assert.ok(!/[—–]/.test(t), t); });
test('no box, nobody, or a strange decade: nothing for sale', () => { assert.equal(merch(1990, 30, 1, false), null); assert.equal(merch(1990, 0, 1, true), null); assert.equal(merch(1990, NaN, 1, true), null); assert.equal(merch(1840, 30, 1, true), null); });
test('some buy, never more than came, and it stays small money', () => { const rng = mulberry32(4); for (const d of Object.keys(TABLE)) for (const crowd of [1, 3, 12, 40]) for (let i = 0; i < 200; i += 1) { const m = merch(+d, crowd, 1, true, rng); assert.ok(m.n >= 0 && m.n <= crowd); assert.ok(Number.isFinite(m.money) && m.money <= crowd * 45); assert.ok(m.title && m.line); assert.ok(!/\b1 \w+s$/.test(m.title), m.title); } });
test('an empty table happens too, and says so', () => { const rng = mulberry32(8), all = Array.from({ length: 300 }, () => merch(2010, 3, 1, true, rng)); assert.ok(all.some((m) => !m.n && NONE.includes(m.line)) && all.some((m) => m.n)); });
