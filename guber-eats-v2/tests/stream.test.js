/* The city arriving piece by piece, with the real map files and no rendering. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { bounds, buildings, core, graph as whole, map, overDrop, pieces, streets, VehiclePhysics } from './world.js';
import { Stash } from '../src/baggies.js';
import { ChunkMap, CityStream } from '../src/city-stream.js';
import { CityQuery } from '../src/city-query.js';
import { Config, STARTS } from '../src/config.js';
import { Town } from '../src/gentrify.js';
import { OrderBook } from '../src/orders.js';
import { RoadGraph } from '../src/roads.js';
import { Traffic } from '../src/traffic.js';
import { mulberry32 } from '../src/util.js';

const pause = () => new Promise((r) => { setImmediate(r); }), first = (key) => buildings.slice(pieces.get(key).first, pieces.get(key).first + pieces.get(key).buildings.length);
function world(start, fetchPiece = async (k) => pieces.get(k)) {
  const query = new CityQuery({ streets, bounds, curb: Config.curb }), graph = new RoadGraph(streets), chunks = new ChunkMap(bounds, core.piece, core.pieces), touch = new Map(graph.edges.map((e) => [e, chunks.touched(e.st.pts)])), order = [], off = [], back = [];
  const stream = new CityStream({ map: chunks, fetchPiece, wait: pause, make: { *solid(key, d) { order.push(key); query.add(first(key), d.rails); yield; }, *open() { yield; }, undress(key) { off.push(key); }, *redress(key) { back.push(key); yield; } } }); query.gate = (x, z, room) => stream.gate(x, z, room); stream.startAt(start.x, start.z, Config.stream.reach);
  const root = graph.locate(start.x, start.z, null, true).e.a; return { query, graph, stream, order, off, back, grow: () => graph.grow((e) => stream.drivable(touch.get(e)), root), until: async (f) => { for (let i = 0; i < 20000 && !f(); i++) { stream.tick(5); await pause(); } assert.ok(f(), 'never got there'); } };
}

test('the counts in the city file match the buildings themselves', () => { const a = Town.sized(core.blocks), b = new Town(buildings, core.sealed); for (const [id, k] of b.blocks) { if (id < 0) continue; assert.deepEqual(a.blocks.get(id), k); } assert.equal(buildings.length, core.buildings); });
test('every start opens on a few pieces, with somewhere to go and something to deliver', async () => {
  for (const s of STARTS) {
    const w = world(s); await w.until(() => w.stream.ready); const n = w.grow(), p = w.graph.pose(s.x, s.z, s.heading), b = new OrderBook({ food: core.food, graph: w.graph, city: w.query, rng: mulberry32(1) }), car = { ...p, speed: 0, grounded: true }; b.update(0.1, car);
    const kb = w.order.reduce((t, k) => t + JSON.stringify(pieces.get(k)).length, 0) / 1e3; console.log(`${s.name}: ${w.order.length} of ${core.pieces.length} pieces, ${kb.toFixed(0)} KB, ${n.edges.length} streets, ${b.board.length} pickups, ${b.homes.length} doors`);
    assert.ok(w.order.length < core.pieces.length * 0.5, s.name); assert.ok(Math.hypot(p.x - s.x, p.z - s.z) < 15, s.name); assert.ok(b.board.length >= 1, s.name); assert.ok(b.homes.length > 10, s.name); for (const q of b.board) assert.ok(Number.isFinite(w.graph.route(w.graph.field(q.at), p.x, p.z).dist), s.name);
  }
});
test('once everything has loaded it is the same city as if it had come at once', async () => {
  const w = world(STARTS[0]); let edges = 0, links = 0, nodes = 0; const count = () => { const n = w.grow(); edges += n.edges.length; links += n.links.length; nodes += n.nodes.length; }; await w.until(() => w.stream.ready); count(); for (let i = 0; i < 20000 && !w.stream.done; i++) { const before = w.stream.open.size; w.stream.tick(5); await pause(); if (w.stream.open.size > before) count(); }
  assert.ok(w.stream.done); assert.equal(w.stream.share, 1); assert.equal(new Set(w.order).size, core.pieces.length); assert.equal(w.order.length, core.pieces.length); assert.equal(w.graph.main.size, whole.main.size); assert.equal(nodes, whole.main.size, 'each junction handed over once'); assert.equal(w.graph.traffic.length, whole.traffic.length); assert.equal(links, whole.traffic.filter((l) => whole.main.has(l.from)).length); assert.equal(edges, whole.edges.filter((e) => whole.main.has(e.a)).length);
  for (const b of buildings) if (b.x1 - b.x0 > 8) assert.ok(w.query.houses.at((b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2).includes(b));
});
test('with only the start loaded, reckless driving and traffic stay in the part that is open', async () => {
  let shut = 0; for (const s of STARTS) {
    const w = world(s), rng = mulberry32(5); await w.until(() => w.stream.ready); w.grow(); const t = new Traffic(w.graph, w.query, rng), at = w.graph.pose(s.x, s.z, s.heading), inside = (x, z) => w.stream.open.has(w.stream.map.key(x, z)); t.populate(at, true); assert.ok(t.cars.length > 5, s.name);
    for (let i = 0; i < 3600; i++) { t.update(1 / 60, null, at); if (i % 60 === 0) for (const c of t.cars) assert.ok(inside(c.x, c.z), `${s.name}: a car left`); }
    for (let k = 0; k < 12; k++) { const v = new VehiclePhysics(); v.reset(at.x, at.z, k * 0.52); let steer = 0; for (let i = 0; i < 120 * 25; i++) { if (i % 90 === 0) { steer = rng() < 0.5 ? 0 : (rng() - 0.5) * 1.4; if (rng() < 0.4) v.tryBoost(); } v.step(1 / 120, { throttle: 1, brake: 0, steer, hand: false }, w.query); if (!inside(v.x, v.z)) assert.fail(`${s.name}: the van got out at ${v.x},${v.z}`); } assert.ok(!overDrop(v.x, v.z)); }
    shut += w.query.shutHits;
  } console.log(`${shut} touches of the closed edge`); assert.ok(shut > 0, 'the test must reach the edge');
});
test('a failed download is asked for again, and nothing is built twice', async () => { let n = 0; const warn = console.warn; console.warn = () => {}; const w = world(STARTS[0], async (k) => { n += 1; if (n % 3) throw new Error('busy'); return pieces.get(k); }); await w.until(() => w.stream.ready); console.warn = warn; assert.equal(new Set(w.order).size, w.order.length); assert.ok(n > w.order.length * 2); });
test('baggies laid as streets open keep their distance and are never laid twice', async () => { const w = world(STARTS[0]), rng = mulberry32(3); await w.until(() => w.stream.ready); w.grow(); const st = new Stash(w.graph, w.query, rng), a = st.list.length; await w.until(() => w.stream.done); st.extend(w.grow().links); const full = new Stash(whole, w.query, mulberry32(4)).list.length; console.log(`${a} baggies at the start, ${st.list.length} in the end, ${full} at once`); assert.ok(a > 5 && st.list.length > full * 0.85); st.list.forEach((p, i) => st.list.slice(i + 1).forEach((q) => assert.ok(Math.hypot(p.x - q.x, p.z - q.z) > Config.baggie.apart))); });
test('leaving the page keeps the part of town around the player, and coming back builds the rest once more, nearest first', async () => {
  const s = STARTS[0], w = world(s); await w.until(() => w.stream.done); const built = w.order.length, n = w.stream.thin(s.x, s.z, Config.stream.reach), here = w.stream.map.key(s.x, s.z);
  assert.equal(n, w.off.length); assert.ok(n > core.pieces.length * 0.6, 'most of the city is let go'); assert.ok(!w.off.includes(here)); for (const k of w.stream.map.neighbours(here)) assert.ok(!w.off.includes(k)); assert.ok(!w.stream.done); assert.ok(w.stream.share < 0.4);
  const far = w.off.find((k) => w.stream.map.neighbours(k).some((m) => !w.off.includes(m))); assert.ok(w.stream.bare.has(far)); assert.equal(w.stream.thin(s.x, s.z, Config.stream.reach), 0, 'nothing is let go twice');
  await w.until(() => w.stream.done); assert.deepEqual([...w.back].sort(), [...w.off].sort()); assert.equal(w.order.length, built, 'the solid city is not built again'); const gap = (k) => w.stream.map.gap(k, s.x, s.z); assert.ok(gap(w.back[0]) <= gap(w.back.at(-1))); assert.equal(w.stream.share, 1);
});
test('a piece without its shapes is closed to the van until they are back', async () => {
  const s = STARTS[0], w = world(s); await w.until(() => w.stream.done); w.stream.thin(s.x, s.z, 0); const M = w.stream.map; let shut = 0;
  for (const k of w.off) for (const m of M.neighbours(k)) { const [i, j] = k.split('_').map(Number), [a, b] = m.split('_').map(Number); if (w.off.includes(m) || Math.abs(i - a) + Math.abs(j - b) !== 1) continue; const x = M.x0 + (a + 0.5) * M.size + (i - a) * (M.size / 2 - 1), z = M.z0 + (b + 0.5) * M.size + (j - b) * (M.size / 2 - 1); assert.ok(w.stream.gate(x, z).length > 0); shut += 1; }
  assert.ok(shut > 0); await w.until(() => w.stream.done); assert.equal(w.stream.gate(s.x, s.z).length, 0);
});
