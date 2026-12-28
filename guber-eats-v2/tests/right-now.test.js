import assert from 'node:assert/strict';
import test from 'node:test';
import './world.js';
import { NOTES_NOW, notesNow, SHOUTS_NOW, shoutsNow } from '../src/right-now.js';
import { shoutFor } from '../src/shouts.js';
import { Walkers } from '../src/walkers.js';
const { OrderBook } = await import('../src/orders.js');

test('the lines fit and none comes twice', () => { for (const [set, most] of [[SHOUTS_NOW, 60], [NOTES_NOW, 90]]) { const all = Object.values(set).flat(); assert.equal(new Set(all).size, all.length); for (const t of all) assert.ok(t.length < most && !/[—–"]/.test(t), t); } assert.deepEqual(notesNow(['dry']), []); assert.deepEqual(shoutsNow(['snow']), SHOUTS_NOW.snow); });
test('some shouts are about the moment, most are not, and none when nothing is going on', () => { const w = { x: 0, z: 0, kind: null }, count = (now) => { let n = 0, last = ''; for (let i = 0; i < 2000; i += 1) { last = shoutFor(Math.random, w, 2010, last, now); if (SHOUTS_NOW.snow.includes(last)) n += 1; } return n; }; assert.equal(count([]), 0); const n = count(SHOUTS_NOW.snow); assert.ok(n > 350 && n < 800, `${n}`); assert.ok(Walkers); });
test('an order at a door by the river may mention it', () => { const deal = (list) => list[0], at = (now, roll) => OrderBook.prototype.noteAt.call({ about: () => now, rng: () => roll, words: { deal }, run: null }, 0, 0); assert.equal(at(NOTES_NOW.river, 0.1), NOTES_NOW.river[0]); assert.ok(!NOTES_NOW.river.includes(at(NOTES_NOW.river, 0.9))); assert.ok(at([], 0.1)); });
