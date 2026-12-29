/* The music venues: right wall, right decade, and orders that go there. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { buildings, city, graph, map } from './world.js';
import { ERAS, Run } from '../src/eras.js';
import { OrderBook } from '../src/orders.js';
import { mulberry32 } from '../src/util.js';
import { LOCALS } from '../src/local-list.js';
import { ROWS } from '../src/venue-list.js';
import { LEASE, VENUES, isOpen, signText, wallAt } from '../src/venues.js';

const named = (name) => VENUES.find((v) => v.name === name), decades = ERAS.map((e) => e.decade);
test('every venue hangs on a real wall that looks at a street', () => {
  assert.ok(VENUES.length > 40); for (const v of VENUES) { const w = wallAt(buildings, v.x, v.z); assert.ok(w, v.name); assert.ok(!city.pointInBuilding(w.x + w.nx, w.z + w.nz, 0.5), `${v.name} is walled in`); assert.ok([3, 6, 10, 15, 20, 30, 45, 60].some((k) => city.onStreet(w.x + w.nx * k, w.z + w.nz * k)), `${v.name} cannot be seen from a street`); }
});
test('the wall finder says no when nothing is near', () => { assert.equal(wallAt([], 0, 0), null); assert.equal(wallAt(buildings, 1e6, 0), null); });
test('eras are in order and reach the decades in the game', () => { for (const v of VENUES) assert.ok(v.first <= v.last && v.last >= decades[0] && v.last <= decades.at(-1), v.name); for (const e of decades) assert.ok(VENUES.filter((v) => isOpen(v, e)).length >= 8, `era ${e}`); });
test('a sign goes up with the place, turns into a lease sign after it, and not before', () => { const v = named("Little Brother's"); assert.equal(signText(v, 1980), null); assert.equal(signText(v, 1990), v.name); assert.equal(signText(v, 2000), v.name); assert.equal(signText(v, 2010), LEASE); assert.equal(signText(v, 2020), null); });
test('brass plates say what the venue list says', () => {
  const plates = LOCALS.filter((p) => p[1] === 'stood'); assert.ok(plates.length >= 20); for (const p of plates) { const [name, when] = p[10].t.split('/'), v = named(name), tens = when.match(/\d{4}/g).map(Number); assert.ok(v, name); assert.equal(tens.at(-1), v.last, name); assert.ok(tens[0] === ROWS.find((r) => r[0] === name)[2], name); assert.ok(p[6] > v.last + 10, name); assert.ok(p[9].startsWith(v.address.split(' ')[0]), name); assert.ok(Math.hypot(p[3] - v.x, p[4] - v.z) < 30, `${name} hangs ${Math.hypot(p[3] - v.x, p[4] - v.z).toFixed(0)} m off`); }
});
test('the next tenant takes the sign over: Summit Station to the Music Hall', () => { for (const [a, b] of [['Summit Station', 'Summit Music Hall'], ['PromoWest Pavilion', 'KEMBA Live!']]) { const [x, y] = [named(a), named(b)]; assert.equal(signText(x, x.last), a); assert.equal(signText(y, x.last), null); assert.equal(signText(x, y.first), null); assert.equal(signText(y, y.first), b); } });
test('no two signs hang in the same spot in the same decade', () => { for (const e of decades) { const up = VENUES.filter((v) => signText(v, e)); up.forEach((a, i) => up.slice(i + 1).forEach((b) => assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 2.5, `${e}: ${a.name} and ${b.name}`))); } });
const book = (index, seed = 7) => new OrderBook({ food: map.food, graph, city, rng: mulberry32(seed), run: index === null ? null : Object.assign(new Run(), { index }) });
const sent = (b, near, n = 120) => { const from = [...b.places].sort((p, q) => Math.hypot(p.x - near.x, p.z - near.z) - Math.hypot(q.x - near.x, q.z - near.z))[8]; return Array.from({ length: n }, () => b.makeOrder(from, { x: from.x, z: from.z })).filter((o) => o.venue); };
test('bands get fed: some orders go to venues, only to ones open that decade', () => { const near = named('Newport Music Hall'); for (const [i, e] of decades.entries()) { const got = sent(book(i), near); assert.ok(got.length > 15 && got.length < 60, `era ${e}: ${got.length} of 120`); for (const o of got) { assert.ok(isOpen(o.venue, e)); assert.ok(o.total > 0 && Number.isFinite(o.dist)); assert.match(o.who, /^the /); } } });
test('every venue can be delivered to', () => { const b = book(0), ok = new Set(b.stages.map((s) => s.venue.id)); assert.deepEqual(VENUES.filter((v) => !ok.has(v.id)).map((v) => v.name), []); for (const s of b.stages) assert.ok(graph.main.has(s.at.e.a), s.venue.name); });
test('nobody plays a tower: a venue that was gentrified gets no more orders', () => { const b = book(2); for (const v of VENUES) b.shut(v.id); assert.equal(sent(b, named('Newport Music Hall'), 60).length, 0); });
test('without a run through the decades there are no venue orders', () => { assert.equal(sent(book(null), named('Newport Music Hall'), 60).length, 0); });
test('places gone before the 1990s are left out, signs and all', () => { for (const n of ['Agora', "Mr. Brown's", 'Sugar Shack', 'Sufa Cough', 'Garden Theater']) assert.equal(named(n), undefined, n); });
test('no house venue is in the public list', () => { for (const v of VENUES) assert.ok(!/monster|neilhouse|legion|manor|dollhouse|goo lagoon|post office/i.test(v.name), v.name); });
