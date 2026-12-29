import assert from 'node:assert/strict';
import test from 'node:test';
import './world.js';
const { FROM_AREA, FROM_DECADE, KEEPSAKES, keepsake } = await import('../src/keepsakes.js'), { AREAS } = await import('../src/config.js');

test('every neighborhood and decade has its own, all different and short', () => { for (const a of AREAS) assert.equal(FROM_AREA[a.name]?.length, 3, a.name); for (const d of [1990, 2000, 2010, 2020]) assert.equal(FROM_DECADE[d].length, 8); assert.equal(new Set(KEEPSAKES.map((k) => k.line)).size, KEEPSAKES.length); for (const k of KEEPSAKES) assert.ok(k.name && k.line && k.line.length < 115 && !/[—–]/.test(k.name + k.line), k.name); });
test('new ones come first, none twice in a run, and sometimes nothing', () => {
  assert.equal(keepsake(0, 0, 1990, () => false, new Set(), () => 0.99), null); const given = new Set(), all = [...FROM_DECADE[1990]].map((k) => k.line), had = (l) => all.includes(l), draw = () => keepsake(300, 300, 1990, had, given, () => 0.1);
  for (let i = 0; i < 3; i += 1) { const k = draw(); assert.ok(!had(k.line)); given.add(k.line); } for (let i = 0; i < 8; i += 1) { const k = draw(); assert.ok(had(k.line) && !given.has(k.line)); given.add(k.line); } assert.equal(draw(), null);
});
