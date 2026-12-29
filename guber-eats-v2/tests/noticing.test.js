import assert from 'node:assert/strict';
import test from 'node:test';
import { BILLBOARDS } from '../src/billboards.js';
import { NOTICES, Noticing, boardFor } from '../src/noticing.js';

const NONE = { delivered: 0, towers: 0, knocks: 0, tipped: 0, missed: 0, coffees: 0, wallet: 2000, finds: 0, cards: 0, caught: 0, stash: 0, files: 0, ride: 'van' };
test('every notice fits a board and says nothing at the start of a run', () => { for (const [when, l] of NOTICES) { assert.equal(l.length, 3); assert.ok(l[0].length < 24 && l[1].length < 26 && l[2].length < 48, l[0]); assert.ok(!/[—–]/.test(l.join(' '))); assert.equal(when(NONE), false, l[0]); } });
test('it notices one thing at a time, once', () => { const n = new Noticing(), f = { ...NONE, delivered: 1, knocks: 7 }; assert.equal(n.update(1, f), null); assert.equal(n.update(30, f)[0], 'ONE DELIVERY'); assert.equal(n.update(5, f), null); assert.equal(n.update(60, f)[0], 'HURT BY A VAN?'); assert.equal(n.update(60, f), null); });
test('a horse is noticed first', () => { assert.equal(new Noticing().update(30, { ...NONE, ride: 'horse' })[0], 'HAY'); });
test('the board that changes is not one in front of you', () => { const b = BILLBOARDS.find((q) => q.says === 4); assert.notEqual(boardFor(BILLBOARDS, b.x, b.z), 8); assert.equal(boardFor(BILLBOARDS, b.x + 200, b.z), 8); });
