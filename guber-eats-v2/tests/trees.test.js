/* Trees stand where the map says. They once all ended up downtown, ten times too close to the middle. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { pieces } from './world.js';
import { pairs } from '../src/util.js';

const pen = new Proxy({}, { get: (o, k) => o[k] ?? (() => ({ addColorStop() {}, data: [] })), set: (o, k, v) => { o[k] = v; return true; } });
globalThis.document ||= { createElement: () => ({ getContext: () => pen }) };
const { standing } = await import('../src/city-builder.js'), { buildTrees } = await import('../src/props.js');

test('every tree is built within a metre of its place on the map', () => {
  let built = 0, mapped = 0; for (const p of pieces.values()) {
    const want = new Set(pairs(p.trees).map((q) => q.map(Math.round).join())); mapped += want.size; const spots = standing(p.trees); if (!spots.length) continue;
    for (const m of buildTrees(spots)) { if (m.userData.near) continue; const a = m.instanceMatrix.array; for (let i = 0; i < m.count; i++) { built += 0.5; assert.ok(want.has(`${Math.round(a[i * 16 + 12])},${Math.round(a[i * 16 + 14])}`), `${a[i * 16 + 12]} ${a[i * 16 + 14]}`); } }
  }
  assert.ok(built > mapped * 0.97, `${built} of ${mapped}`);
});
