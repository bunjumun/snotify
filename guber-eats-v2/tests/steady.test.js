import assert from 'node:assert/strict';
import test from 'node:test';
import { GIVE_UP, steady } from '../src/steady.js';

test('one bad frame is logged once and the game goes on', () => {
  const logged = [], broke = []; let n = 0; const go = steady(() => { n += 1; if (n % 3 === 0) throw new Error('oops'); }, (e) => logged.push(e.message), (e) => broke.push(e));
  for (let i = 0; i < GIVE_UP * 6; i += 1) assert.equal(go(i), true); assert.deepEqual(logged, ['oops']); assert.equal(broke.length, 0); assert.equal(n, GIVE_UP * 6);
});
test('a game that never works again says so, once, and stops', () => {
  const broke = []; let n = 0; const go = steady(() => { n += 1; throw new Error(`no ${n % 2}`); }, () => {}, (e) => broke.push(e.message));
  for (let i = 1; i < GIVE_UP; i += 1) assert.equal(go(i), true); assert.equal(go(0), false); assert.equal(go(0), false); assert.equal(broke.length, 1); assert.equal(n, GIVE_UP);
});
