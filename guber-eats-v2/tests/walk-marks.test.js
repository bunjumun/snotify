import assert from 'node:assert/strict';
import test from 'node:test';
import { streets } from './world.js';
import { GROUND_WORDS, TINY, tinyOf } from '../src/walk-marks.js';
import { PICTURES } from '../src/walk-pictures.js';

test('thirty-two tiny things, each with a picture, and eight sayings a decade', () => { assert.equal(TINY.length, 32); for (const t of TINY) assert.ok(PICTURES[t.id] || /^then[0-7]$/.test(t.id), t.id); for (const w of Object.values(GROUND_WORDS)) { assert.equal(w.length, 8); for (const t of w) assert.ok(!/—/.test(t)); } });
test('the same street always has the same gum, beside the road and never in an alley', () => { let n = 0; for (const s of streets) { const a = tinyOf(s); n += a.length; if (s.cls === 3) assert.equal(a.length, 0); assert.deepEqual(a, tinyOf(s)); } assert.ok(n > 5000, String(n)); });
