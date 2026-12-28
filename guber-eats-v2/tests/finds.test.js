/* The local details: they stand on free ground, can be reached, and are logged once and for good. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { MURALS } from '../src/murals.js';
import { city, overDrop } from './world.js';
import { Config } from '../src/config.js';
import { ERAS } from '../src/eras.js';
import { Finds, PLACES, RANKS, rankOf, standing, wallOf } from '../src/finds.js';
import { SHAPES } from '../src/local-shapes.js';
const { localPosts, solidsToGeometry } = await import('../src/locals-view.js');

const shelf = (text = null) => { const s = { text, setItem: (k, v) => { s.text = v; }, getItem: () => s.text }; return s; }, finds = (store = shelf()) => new Finds({ open: () => store }), at = (p) => ({ x: p.x, z: p.z, y: 0 });
test('every detail stands on free, dry ground', () => { console.log(`${PLACES.length} details, ${PLACES.filter((p) => p.name).length} finds`); for (const p of PLACES) { if (p.o.afloat) { assert.ok(overDrop(p.x, p.z), p.name); continue; } if (SHAPES[p.kind].wall) { const s = Math.sin(p.h), c = Math.cos(p.h); assert.ok(city.pointInBuilding(p.x - s * 0.5, p.z - c * 0.5, 0.5) && !city.pointInBuilding(p.x + s * 0.5, p.z + c * 0.5, 0.5), `${p.name} hangs on a wall and looks out`); if (p.kind === 'mural') assert.ok(MURALS[p.o.m], p.o.m); assert.ok(wallOf(p, city), p.name); continue; } assert.ok(!city.pointInBuilding(p.x, p.z, 1), p.name); assert.ok(!city.onStreet(p.x, p.z), p.name); assert.ok(!overDrop(p.x, p.z), p.name); } });
test('ids are unique, every find has a line, and nothing on screen has a dash or an uncensored name problem', () => { const n = PLACES.filter((p) => p.name); assert.equal(new Set(n.map((p) => p.id)).size, n.length); for (const p of n) { assert.ok(p.line.length > 8 && p.line.length < 150, p.name); assert.doesNotMatch(p.line + p.name, /[\u2013\u2014]/); assert.doesNotMatch(p.line, /[.,]$/); } });
test('every shape is made of real numbers and stands on the ground', () => { const seen = new Set(); for (const p of PLACES) { const k = `${p.kind}${JSON.stringify(p.o)}`; if (seen.has(k)) continue; seen.add(k); const g = solidsToGeometry(SHAPES[p.kind].make(p.o)), a = g.attributes.position.array; assert.ok(a.length && a.every(Number.isFinite), p.kind); assert.ok(a.length / 9 < 6000, `${p.kind} has ${a.length / 9} faces`); g.computeBoundingBox(); assert.ok(g.boundingBox.min.y > -1.6 && g.boundingBox.min.y < 1.2 || p.o.afloat || SHAPES[p.kind].wall, `${p.kind} starts at ${g.boundingBox.min.y}`); } });
test('driving up logs a detail once, for good, and only in its own decades', () => {
  const store = shelf(), f = finds(store), p = f.list.find((q) => q.from > 2009); assert.ok(p); assert.equal(f.update(1, at(p), 1990).includes(p), false); const got = f.update(1, at(p), 2020); assert.ok(got.includes(p)); assert.equal(f.update(1, at(p), 2020).length, 0); assert.ok(finds(store).found.has(p.id));
  assert.equal(finds().update(1, { ...at(p), y: -5 }, 2020).length, 0); assert.equal(finds().update(1, { x: 1e6, z: 0, y: 0 }, 2020).length, 0);
});
test('a damaged or missing store never stops the game', () => { const w = console.warn; console.warn = () => {}; try { assert.equal(finds(shelf('{oops')).count, 0); assert.equal(finds(shelf('["nope", 3]')).count, 0); assert.equal(finds(shelf('7')).count, 0); const f = new Finds({ open: () => { throw new Error('off'); } }); assert.ok(f.update(1, at(f.list[0]), f.list[0].from || 2020).length); } finally { console.warn = w; } });
test('there is more to find than one decade shows, and the counts add up', () => { const f = finds(); for (const e of ERAS) assert.ok(f.list.filter((p) => standing(p, e.decade)).length < f.list.length, e.id); assert.equal(f.areas().reduce((s, a) => s + a.all, 0), f.list.length); assert.equal(rankOf(0, 100), RANKS[0][1]); assert.equal(rankOf(99, 100), 'Local legend'); assert.equal(rankOf(100, 100), 'Founding member'); });
test('the van stops at a statue, but not in a decade without it', () => { const p = PLACES.find((q) => q.from > 2009 && SHAPES[q.kind].solid(q.o)); let up = true; const [x, z, r, h] = localPosts([p])[0], n = city.collide({ x: x + 0.1, z }, Config.car.radius, 0, false).length; city.post(x, z, r, h, () => up); assert.ok(city.collide({ x: x + 0.1, z }, Config.car.radius, 0, false).length > n); up = false; assert.equal(city.collide({ x: x + 0.1, z }, Config.car.radius, 0, false).length, n); });

test('the town changes with the decade: the mall gives way to the park, and the ship sails', () => {
  const up = (name, decade) => PLACES.some((p) => p.name === name && standing(p, decade));
  assert.deepEqual([1990, 2000, 2010, 2020].map((d) => up('City Center', d)), [true, true, false, false]);
  assert.deepEqual([1990, 2000, 2010, 2020].map((d) => up('Columbus Commons', d)), [false, false, true, true]);
  assert.deepEqual([1990, 2010, 2020].map((d) => up('Santa Maria', d)), [true, true, false]);
  for (const d of [1990, 2000, 2010, 2020]) assert.ok(up('ComFest', d) && up('Doo Dah Parade', d), `${d}`);
});
test('a marquee says something new every decade, and goes when its theatre does', () => {
  const m = PLACES.filter((p) => p.kind === 'marquee'); assert.ok(m.length >= 20); for (const d of [1990, 2000, 2010, 2020]) assert.equal(new Set(m.filter((p) => standing(p, d)).map((p) => p.o.n)).size, m.filter((p) => standing(p, d)).length, `one each in ${d}`);
  const p = m[0], F = new Finds({ open: () => null }), at = { x: p.x + Math.sin(p.h) * 9, z: p.z + Math.cos(p.h) * 9, y: 0 }; assert.ok(!F.update(1, at, p.from, () => false).includes(p)); F.wait = 0; assert.ok(F.update(1, at, p.from).includes(p));
});
test('rumors point at the nearest unfound things without naming them', () => {
  const list = [['a', 0, -300], ['b', 700, 0], ['c', 0, 90], ['d', -5000, 0]].map(([id, x, z]) => ({ id, name: id, x, z, line: `line ${id}`, from: 0, to: 9999, o: {}, size: 1 })), f = new Finds({ places: list, open: () => shelf() }), r = f.rumors({ x: 0, z: 0 }, 2010);
  assert.deepEqual(r, [{ line: 'line c', far: 90, way: 'south' }, { line: 'line a', far: 300, way: 'north' }, { line: 'line b', far: 700, way: 'east' }]); f.found.add('c'); assert.equal(f.rumors({ x: 0, z: 0 }, 2010)[2].far, 5000);
});
