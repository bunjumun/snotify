import test from 'node:test';
import assert from 'node:assert/strict';
import { HUNG, NEON, PAPER, hungAt, isShop } from '../src/window-words.js';

test('every decade has eight of each, short enough to read from a van', () => { for (const set of [NEON, PAPER]) for (const [d, list] of Object.entries(set)) { assert.equal(list.length, 8, d); for (const t of list) { assert.ok(t.split('/').length <= 3, t); assert.ok(t.split('/').every((l) => l.length <= 15), t); assert.ok(!/[\u2013\u2014]/.test(t)); } } });
test('the two signs of a shop never overlap', () => { for (const w of [2, 4, 9]) for (let i = 0; i < 6; i++) { const [a, b] = hungAt({ x: 0, z: 0, u: [1, 0], w }, i); assert.ok(Math.abs(a.x - b.x) >= HUNG.w); assert.ok(a.neon && !b.neon); } });
test('nothing neon on a church, a school, a hospital or a campus hall', async () => {
  for (const n of ['Mount Olivet Baptist Church', 'Indianola School', 'Orton Hall', 'Rhodes State Office Tower', 'University Hospital', 'Saint Joseph Cathedral', 'Columbus Museum of Art']) assert.equal(isShop(n), false, n);
  for (const n of ['Standard Hall', 'Short North Food Hall', "Church's Chicken", 'The Library', 'Courtside Cafe', 'Suzi-Cue Pool Hall', 'Statehouse Museum Shop']) assert.equal(isShop(n), true, n);
  const { core } = await import('./world.js'); const out = core.food.filter((f) => !isShop(f[2])).map((f) => f[2]); assert.ok(out.length < 8, out.join(', ')); console.log('food left out:', out.join(', '));
});
