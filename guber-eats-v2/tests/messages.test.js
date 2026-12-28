/* Messages between orders. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { FIRST, MESSAGES, Messages } from '../src/messages.js';
import { mulberry32 } from '../src/util.js';

test('every decade has twenty-eight messages, all different and short enough to read while driving', () => {
  const all = Object.values(MESSAGES).flat(); for (const d of [1990, 2000, 2010, 2020]) assert.equal(MESSAGES[d].length, 28); assert.equal(new Set(all.map(([, t]) => t)).size, all.length);
  for (const [who, text] of all) assert.ok(who.length <= 28 && text.length <= 96 && !/—/.test(who + text), text);
});
test('each comes once before any comes again, never early, and waits while it is loud', () => {
  const m = new Messages(mulberry32(4)), got = []; assert.equal(m.update(FIRST - 1, 1990), null); assert.equal(m.update(2, 1990, true), null);
  for (let i = 0; i < 16 * 400 && got.length < 16; i += 1) { const x = m.update(1, 1990); if (x) got.push(x[1]); } assert.equal(new Set(got).size, 16);
  for (let i = 0; i < 300; i += 1) { const x = m.update(1, 2020); if (x) { assert.ok(MESSAGES[2020].includes(x)); return; } } assert.fail('nothing in 2020');
});
