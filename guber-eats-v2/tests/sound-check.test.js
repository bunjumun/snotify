import assert from 'node:assert/strict';
import test from 'node:test';
import { SAYS, SoundCheck, moodOf } from '../src/sound-check.js';
const shelf = (start = {}) => { const m = new Map(Object.entries(start)); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; }, V = { name: 'Dick\'s Den' };
test('one line per load-in, by how the last gig there went, and it is remembered', () => {
  const s = shelf(), a = new SoundCheck({ open: () => s, rng: () => 0 }); assert.equal(a.hello(V, 0.05), null); assert.equal(a.hello(V, 0.2), SAYS.first[0]); assert.equal(a.hello(V, 0.6), null, 'said once'); a.hello(V, 0); assert.equal(a.hello(V, 0.2), SAYS.first[0]); a.played(V, 14);
  const b = new SoundCheck({ open: () => s, rng: () => 0 }); assert.equal(b.hello(V, 0.2), SAYS.full[0]); b.played(V, 0); b.hello(null, 0); assert.equal(b.hello(V, 0.2), SAYS.empty[0]); assert.equal(b.hello(null, 0.5), null, 'nobody does sound in a basement'); assert.deepEqual([undefined, 0, 1, 11, 12].map(moodOf), ['first', 'empty', 'some', 'some', 'full']);
});
test('damaged or missing storage is a sound person who has not met you', () => { for (const v of ['{', '[1]', 'null', '{"x":"y"}']) assert.deepEqual(new SoundCheck({ open: () => shelf({ 'guber-eats-v2.sound': v }) }).rooms, {}); const n = new SoundCheck({ open: () => { throw new Error('no'); } }); n.played(V, 3); assert.equal(n.rooms[V.name], 3); });
test('the lines are short and easy to read', () => { for (const l of Object.values(SAYS).flat()) assert.ok(l.length > 10 && l.length < 92 && !/[—–]/.test(l), l); });
