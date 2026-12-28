import test from 'node:test';
import assert from 'node:assert/strict';
import './world.js';
import { LOAD, STICKERS, carried, lifeOf } from '../src/van-load.js';

const run = (index, done, finished = false) => ({ index, done, finished });
test('the load only ever grows, also from one decade to the next', () => { let last = -1; for (let i = 0; i < 4; i++) for (let d = 0; d <= 6; d++) { const n = lifeOf(run(i, d), 6, 0); assert.ok(n >= last); last = n; } assert.ok(lifeOf(run(3, 0, true), 6, 0) >= last); assert.ok(lifeOf(run(0, 0), 6, 400) > 40); });
test('a new van is empty and a full life carries everything', () => { assert.deepEqual(carried(0), { load: [], stickers: [] }); const all = carried(99); assert.equal(all.load.length, LOAD.length); assert.equal(all.stickers.length, STICKERS.length); assert.ok(STICKERS.length <= 12); assert.ok(LOAD.every((l, i) => !i || l.need > LOAD[i - 1].need)); });
test('nothing on the roof hangs over the side', () => { for (const l of LOAD) for (const s of l.make()) assert.ok(Math.abs(s[1]) < 1, l.name); });
