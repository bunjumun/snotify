import assert from 'node:assert/strict';
import test from 'node:test';
import { COLS, DECADES, ROWS, SHARE, dustOf, pane, writtenOn } from '../src/dust.js';

test('a full sheet for every decade, short enough to write with a finger', () => { for (const d of DECADES) { const l = dustOf(d); assert.equal(l.length, COLS * ROWS); assert.equal(new Set(l).size, l.length); for (const t of l) assert.ok(t.split('/').every((r) => r.length < 13) && !/[—–]/.test(t), t); } });
test('about one car in four, the same one every time', () => { let n = 0; for (let i = 0; i < 4000; i += 1) { const t = writtenOn(i * 3.7, i * -1.9); if (t !== null) { n += 1; assert.ok(t >= 0 && t < COLS * ROWS); assert.equal(t, writtenOn(i * 3.7, i * -1.9)); } } assert.ok(Math.abs(n / 4000 - SHARE) < 0.04, n); });
test('the film lies on the outside of the glass', () => { const p = pane([-2, 1], [-1, 2], 0.1); assert.ok(p.z < -1.5 && p.y > 1.5); assert.ok(Math.abs(Math.hypot(p.z + 1.5, p.y - 1.5) - 0.1) < 1e-9); });
