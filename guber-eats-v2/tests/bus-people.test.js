import assert from 'node:assert/strict';
import test from 'node:test';
import './world.js';
import { AREAS } from '../src/config.js';
const { BusTalk, RIDERS, linesAt, waiting } = await import('../src/bus-people.js');

test('riders are made of real numbers and stand on the ground', () => { for (const r of RIDERS) for (const s of r.make(0x445566)) for (const v of s.flat()) assert.ok(v === undefined || typeof v !== 'number' || Number.isFinite(v), r.id); });
test('a stop has the same people every time, never two of a kind, and nobody from another decade', () => { let n = 0; for (const d of [1990, 2000, 2010, 2020]) for (let i = 0; i < 300; i += 1) { const a = waiting(i, d, i % 3 === 0); n += a.length; assert.deepEqual(a.map((p) => p.id), waiting(i, d, i % 3 === 0).map((p) => p.id)); assert.equal(new Set(a.map((p) => p.id)).size, a.length); for (const p of a) { const r = RIDERS.find((q) => q.id === p.id); assert.ok((r.from ?? 0) <= d && (r.to ?? 9999) >= d); } } assert.ok(n > 900 && n < 2000, String(n)); });
test('every part of town has its own line, and no line is long or has a dash', () => { for (const a of AREAS) { for (let z = -7900; z < 1800; z += 60) for (let x = -2000; x < 1800; x += 60) if (AREAS.find((b) => b.test(x, z)) === a) { const l = linesAt(x, z, 1990); assert.ok(l.length === 17, `${a.name} ${l.length}`); for (const t of l) assert.ok(t.length < 90 && !/[—"]/.test(t), t); z = 1e9; break; } } });
test('they talk only when you pull up slowly, once a stop, with a rest between', () => {
  const stops = [{ x: 0, z: 0, people: () => [1] }, { x: 100, z: 0, people: () => [1] }, { x: 200, z: 0, people: () => [] }], t = new BusTalk(stops, () => 0.5, () => ['a', 'b', 'c']), car = (x, v = 0) => ({ x, z: 0, y: 0, vx: v, vz: 0 });
  assert.equal(t.update(1, car(0, 9), 1990), null); assert.ok(t.update(1, car(0), 1990)); assert.equal(t.update(60, car(0), 1990), null); assert.ok(t.update(1, car(100), 1990)); assert.equal(t.update(1, car(200), 1990), null);
});
