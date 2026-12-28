import assert from 'node:assert/strict';
import test from 'node:test';
import { NEWS } from '../src/radio.js';
import { THIRD_ITEMS, THIRD_NEWS, THIRD_NOTES } from '../src/third-words.js';

test('three more news lines and two more notes for every neighborhood, six orders a decade', () => { assert.deepEqual(Object.keys(THIRD_NEWS).sort(), Object.keys(NEWS).sort()); assert.deepEqual(Object.keys(THIRD_NOTES).sort(), Object.keys(NEWS).sort()); for (const l of Object.values(THIRD_NEWS)) assert.equal(l.length, 3); for (const l of Object.values(THIRD_NOTES)) assert.equal(l.length, 2); for (const l of Object.values(THIRD_ITEMS)) { assert.equal(l.length, 6); for (const t of l) assert.ok(t.length <= 40, t); } });
test('two more news lines still for every neighborhood, short, none said twice', async () => { const { FOURTH_NEWS } = await import('../src/fourth-words.js'), { linesFor } = await import('../src/radio.js'); assert.deepEqual(Object.keys(FOURTH_NEWS).sort(), Object.keys(NEWS).sort()); const all = Object.values(FOURTH_NEWS).flat(); assert.equal(all.length, 38); for (const t of all) assert.ok(t.length < 96 && !/[—–"]/.test(t), t); for (const a of Object.keys(NEWS)) for (const d of [1990, 2020]) { const l = linesFor(a, d); assert.equal(new Set(l).size, l.length, a); } });
