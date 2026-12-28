import assert from 'node:assert/strict';
import test from 'node:test';
import { city, overDrop } from './world.js';
import { PLACES, hidesMural } from '../src/finds.js';
import { KINDS } from '../src/street-kinds.js';
import { YARD_KINDS } from '../src/yard-kinds.js';
import { StreetProps, around, unpack } from '../src/street-props.js';

const all = new StreetProps(), car = (x, z, v = 10) => ({ x, z, y: 0, vx: v, vz: 0 });

test('thousands of real pieces stand on the sidewalk: none in a street, a wall or the river', () => {
  assert.ok(all.items.length > 2800, `${all.items.length}`);
  const bad = all.items.filter((i) => !i.kind.low && (city.onStreet(i.x, i.z) || city.pointInBuilding(i.x, i.z, 1) || overDrop(i.x, i.z))); assert.deepEqual(bad.map((i) => `${i.kind.id} ${i.x} ${i.z}`), []);
  for (const k of [...KINDS, ...YARD_KINDS]) assert.ok(all.items.some((i) => i.kind === k), `no ${k.id}`);
});
test('an empty list gives an empty street', () => { assert.deepEqual(unpack(''), []); const none = new StreetProps({}); assert.equal(none.items.length, 0); assert.deepEqual(none.update(car(0, 0), 2010), []); });
test('pay phones leave after the 2000s, bike docks come in the 2010s', () => {
  const at = (id) => [1990, 2000, 2010, 2020].map((d) => around(KINDS.find((k) => k.id === id), d));
  assert.deepEqual(at('phone'), [true, true, false, false]); assert.deepEqual(at('dock'), [false, false, true, true]); assert.deepEqual(at('litter'), [false, false, true, true]); assert.deepEqual(at('bench'), [true, true, true, true]);
});
test('the van knocks a hydrant over once, and it is back after a long drive', () => {
  const S = new StreetProps(), h = S.items.find((i) => i.kind.id === 'hydrant');
  assert.equal(S.update(car(h.x, h.z, 1), 2010).length, 0, 'too slow'); assert.equal(S.update({ ...car(h.x, h.z), y: 3 }, 2010).length, 0, 'jumped over it');
  const hit = S.update(car(h.x, h.z), 2010).find((e) => e.item === h); assert.ok(hit?.first); assert.ok(!S.update(car(h.x, h.z), 2010).some((e) => e.item === h)); assert.ok(h.down);
  S.update(car(h.x + 400, h.z), 2010); assert.ok(!h.down);
});
test('a pay phone cannot be hit in a decade without pay phones', () => { const S = new StreetProps(), p = S.items.find((i) => i.kind.id === 'phone'); assert.ok(!S.update(car(p.x, p.z), 2020).some((e) => e.item === p)); assert.ok(S.update(car(p.x, p.z), 1990).some((e) => e.item === p)); });
test('what cannot be knocked over is a bus shelter you bump into, or a pole you pass like a lamp', () => { assert.deepEqual([...KINDS, ...YARD_KINDS].filter((k) => !k.r).map((k) => k.id), ['shelter', 'signal', 'flag', 'dumpster', 'cat', 'jobskip', 'jobscaf', 'jobscafman', 'alstage', 'alcat', 'almeters', 'alghost']); assert.ok(all.posts().every(([, , r, h]) => r > 0 && h > 0)); });
test('every decade has its own yards, and nobody can run over a cat', () => {
  const ids = (d) => YARD_KINDS.filter((k) => around(k, d) && all.items.some((i) => i.kind === k)).map((k) => k.id); for (const d of [1990, 2000, 2010, 2020]) assert.ok(all.items.filter((i) => YARD_KINDS.includes(i.kind) && around(i.kind, d)).length > 2500, `${d}`);
  assert.ok(ids(1990).includes('dish') && !ids(2000).includes('dish')); assert.ok(ids(2020).includes('skeleton') && !ids(2010).includes('skeleton')); const S = new StreetProps(), cat = S.items.find((i) => i.kind.id === 'cat'); assert.ok(!S.update(car(cat.x, cat.z), 2010).some((e) => e.item === cat));
  for (const k of YARD_KINDS) { assert.ok(k.make().length > 0); if (k.r) assert.ok(k.name && k.line, k.id); assert.ok(!/—/.test(`${k.name}${k.line}`)); }
});
test('no tree stands in front of a mural', () => { const m = PLACES.find((p) => p.kind === 'mural'); assert.ok(hidesMural(m.x + Math.sin(m.h) * 5, m.z + Math.cos(m.h) * 5)); assert.ok(!hidesMural(m.x + Math.sin(m.h) * 40, m.z + Math.cos(m.h) * 40)); });
