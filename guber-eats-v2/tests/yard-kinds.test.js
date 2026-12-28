import assert from 'node:assert/strict';
import test from 'node:test';
import { KINDS } from '../src/street-kinds.js';
import { YARD_KINDS } from '../src/yard-kinds.js';

test('everything left in yards, on curbs and streets is built from real solids and has something to say', () => {
  const ids = new Set(); for (const k of [...KINDS, ...YARD_KINDS]) {
    assert.ok(!ids.has(k.id), `${k.id} twice`); ids.add(k.id); if (!k.make) continue; if (k.r) { assert.ok(k.name && k.line, k.id); assert.ok(!/—/.test(k.name + k.line), k.id); }
    const solids = k.make(); assert.ok(solids.length && solids.length < 90, k.id);
    for (const s of solids) { assert.ok(Array.isArray(s) && ['box', 'cyl', 'ball', 'ring'].includes(s[0]), `${k.id}: ${JSON.stringify(s)}`); assert.ok(s.slice(1).every(Number.isFinite), `${k.id}: ${JSON.stringify(s)}`); assert.ok(s[2] > -0.05 && s[2] < 16, k.id); }
  }
});
