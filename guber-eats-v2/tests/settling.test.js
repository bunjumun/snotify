/* Settling up at the end of the night: every decade has a promoter, and the promoter usually comes out ahead. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { ERAS } from '../src/eras.js';
import { SETTLING, Settling } from '../src/settling.js';
import { mulberry32 } from '../src/util.js';

test('every decade has nights that cost you and one that does not, and no dashes', () => {
  for (const e of ERAS) {
    const l = SETTLING[e.decade];
    assert.ok(l.length >= 5 && l.some((s) => s.share < 1) && l.some((s) => s.share >= 1), e.id);
    for (const s of l) { assert.ok(s.share >= 0.7 && s.share <= 1.2, s.line); assert.ok(s.line.length < 110 && !/[—–]/.test(s.line), s.line); }
  }
  const lines = Object.values(SETTLING).flat().map((s) => s.line); assert.equal(new Set(lines).size, lines.length);
});
test('no line twice running, the money stays sensible, and it never pays for an empty room', () => {
  const s = new Settling(mulberry32(5)); let was = '';
  for (let i = 0; i < 300; i += 1) { const n = s.night(2000, 100); assert.notEqual(n.line, was); assert.ok(n.money >= 70 && n.money <= 120); was = n.line; }
  assert.equal(s.night(2000, 0), null); assert.equal(s.night(1840, 100), null); assert.equal(s.night(2000, NaN), null);
});
