import assert from 'node:assert/strict';
import test from 'node:test';
await import('./world.js');
const { SPECIES } = await import('../src/critters.js'), { MORE_BODY } = await import('../src/critter-bodies.js'), { CritterView } = await import('../src/critters-view.js');

test('every animal has a body, and one on its own is drawn', () => { const v = new CritterView(); assert.equal(v.sets.length, SPECIES.length); for (const id of Object.keys(MORE_BODY)) { assert.ok(SPECIES.some((s) => s.id === id), id); for (const s of MORE_BODY[id]) assert.ok(s[2] > 0 && s.slice(1).every((n) => n === undefined || Number.isFinite(n)), id); } const kind = SPECIES.find((s) => s.id === 'cat'); v.update([{ kind, x: 0, z: 0, y: 0, away: 0, list: [{ x: 0, z: 0, y: 0, h: 0, peck: 0 }] }], 0, 0); assert.equal(v.sets.find((s) => s.s === kind).body.count, 1); });
