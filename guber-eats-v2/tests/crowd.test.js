import assert from 'node:assert/strict';
import test from 'node:test';
import { Crowd, HEAD, ROOMS, SOURCES } from '../src/crowd.js';

test('everybody is told once; the first of a kind is announced', () => { const c = new Crowd(); assert.equal(c.tell('coffee', 'Brioso').first, true); assert.equal(c.tell('coffee', 'Brioso'), null); assert.equal(c.tell('coffee', 'Kafe Kerouac').first, false); assert.equal(c.count, 2 * SOURCES.coffee.n); });
test('they pay at the door, and the next decade starts empty', () => { const c = new Crowd(); assert.deepEqual(c.play(1), { n: 0, money: 0, line: ROOMS[0][1] }); for (let i = 0; i < 6; i += 1) c.tell('delivery', i); const g = c.play(0.5); assert.equal(g.n, 6); assert.equal(g.money, 6 * HEAD * 0.5); assert.equal(g.line, ROOMS[2][1]); assert.equal(c.count, 0); });
test('a save keeps them and drops what it does not know', () => { const c = new Crowd(['coffee/a', 'delivery/3', 'junk/1', 7]); assert.equal(c.count, SOURCES.coffee.n + 1); });
test('the words are short and have no dashes', () => { for (const l of [...Object.values(SOURCES).map((s) => s.line), ...ROOMS.map((r) => r[1])]) assert.ok(l.length > 15 && l.length < 85 && !/[—–]/.test(l), l); });
