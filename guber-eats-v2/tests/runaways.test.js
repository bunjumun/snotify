import assert from 'node:assert/strict';
import test from 'node:test';
import { city, streets } from './world.js';
const { RULES, RUNAWAYS, Runaways, runs } = await import('../src/runaways.js'), { solidsToGeometry } = await import('../src/locals-view.js');

test('each has its words, a shape that is light enough, and a decade or more', () => { assert.equal(new Set(RUNAWAYS.map((k) => k.id)).size, RUNAWAYS.length); for (const d of [1990, 2000, 2010, 2020]) assert.ok(RUNAWAYS.filter((k) => runs(k, d)).length >= 12); for (const k of RUNAWAYS) { for (const l of [k.see, k.got]) assert.ok(l.length < 90 && !/[—–]/.test(l), l); const g = solidsToGeometry(k.make()); assert.ok(g.attributes.position.count < 18000, k.id); g.computeBoundingBox(); if (k.move === 'slide' || k.move === 'run' || k.move === 'gallop') assert.ok(g.boundingBox.min.y > -0.05 && g.boundingBox.min.y < 0.15, `${k.id} ${g.boundingBox.min.y}`); } });
test('it comes loose ahead of you, stays on the road, and can be caught once', () => {
  const st = streets.find((s) => s.name === 'North High Street' && s.length > 300) || streets.filter((s) => s.cls === 1 && s.length > 300)[0], p = st.at(20), car = { x: p.x, z: p.z, h: p.h, speed: 12 }, r = new Runaways((x, z) => city.street(x, z), () => 0.3);
  assert.deepEqual(r.update(RULES.first - 1, car, 2010), []); let e = r.update(2, car, 2010); for (let i = 0; i < 5 && !e.length; i += 1) e = r.update(2, car, 2010); assert.equal(e[0]?.type, 'loose'); const d = Math.hypot(r.now.x - car.x, r.now.z - car.z); assert.ok(d > 40 && d < 110, d);
  for (let i = 0; i < 300; i += 1) { r.update(1 / 30, car, 2010); if (!r.now) break; const s = city.street(r.now.x, r.now.z); assert.ok(s.d < s.street.width / 2 + 4, `${i} ${s.d}`); }
  assert.ok(r.now); const near = { ...car, x: r.now.x + 2, z: r.now.z }; assert.equal(r.update(0.1, near, 2010)[0].type, 'caught'); assert.deepEqual(r.update(1, near, 2010), []); r.update(RULES.rest, near, 2010); assert.equal(r.now, null);
});
test('nothing comes twice in a run', () => { const r = new Runaways(() => ({ d: 0, x: 0, z: 0, h: 0, street: { cls: 1, width: 10, name: 'A' } }), Math.random), car = { x: 0, z: 0, h: 0, speed: 9 }; const got = []; for (let i = 0; i < 4000; i += 1) for (const e of r.update(1, car, 1990)) if (e.type === 'loose') got.push(e.kind.id); assert.equal(new Set(got).size, got.length); assert.ok(got.length > 8); });
