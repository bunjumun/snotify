/* Traffic, routes and orders on the real map, no rendering. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { bounds, city, freshCity, graph, map, overDrop, VehiclePhysics } from './world.js';
import { CityQuery } from '../src/city-query.js';
import { Config } from '../src/config.js';
import { OrderBook } from '../src/orders.js';
import { RoadGraph } from '../src/roads.js';
import { Traffic } from '../src/traffic.js';
import { mulberry32 } from '../src/util.js';

const DT = 1 / 60;

test('an empty street list gives an empty network, no traffic and no route', () => { const g = new RoadGraph([]); assert.equal(g.locate(0, 0), null); const t = new Traffic(g, null, mulberry32(1)); t.update(DT, null, { x: 0, z: 0, h: 0 }); assert.equal(t.cars.length, 0); });
test('the network is one connected city and every traffic link leads on', () => { console.log(`${graph.nodes.length} junctions, ${graph.main.size} connected, ${graph.traffic.length} of ${graph.links.length} lanes-ways used by traffic`); assert.ok(graph.main.size / graph.nodes.length > 0.9); assert.ok(graph.traffic.every((l) => l.next.length > 0)); });
test('traffic lanes keep right and clear of the kerb', () => { for (const l of graph.traffic) for (const o of l.lanes) { assert.ok(Math.abs(o) < l.e.st.width / 2 - 0.8, l.e.st.name); if (!l.e.st.oneway) assert.ok(o > 1); } });
test('routes reach their target and are never shorter than a straight line', () => {
  const rng = mulberry32(4), e = graph.edges.filter((x) => graph.main.has(x.a)); for (let k = 0; k < 150; k++) { const a = e[Math.floor(rng() * e.length)], b = e[Math.floor(rng() * e.length)], p = a.st.at(a.len / 2), q = b.st.at(b.len / 2), r = graph.route(graph.field(graph.locate(q.x, q.z)), p.x, p.z), end = r.points[r.points.length - 1]; assert.ok(Math.hypot(end[0] - q.x, end[1] - q.z) < 1, 'ends at the target'); assert.ok(r.dist >= Math.hypot(p.x - q.x, p.z - q.z) - 1); }
});
test('ten minutes of traffic downtown: moving, not overlapping, never in a wall or a drop', () => {
  const t = new Traffic(graph, city, mulberry32(8)), view = { x: 0, z: 0, h: 0 }; t.populate(view, true); let speed = 0, n = 0, bad = [], overlaps = 0;
  for (let i = 0; i < 36000; i++) { t.update(DT, null, view); if (i % 60) continue; for (const c of t.cars) { speed += c.v; n += 1; if (!Number.isFinite(c.x + c.z + c.h)) bad.push('NaN'); if (city.pointInBuilding(c.x, c.z, 0.5) || overDrop(c.x, c.z)) bad.push([Math.round(c.x), Math.round(c.z)]); for (const o of t.cars) if (o.id > c.id && Math.hypot(o.x - c.x, o.z - c.z) < 1.8) overlaps += 1; } }
  console.log(`traffic: ${t.cars.length} cars, mean ${(speed / n).toFixed(1)} m/s, ${t.stats.stuck} gave up, ${(overlaps / n * 100).toFixed(2)}% of samples overlapping`, bad.slice(0, 5)); assert.ok(t.cars.length > 50); assert.ok(speed / n > 3); assert.deepEqual(bad, []); assert.ok(overlaps / n < 0.01);
});
test('every pickup is a real place you can stop at', () => { const b = new OrderBook({ food: map.food, graph, city, rng: mulberry32(1) }); console.log(`${b.places.length} of ${map.food.length} places reachable, ${b.homes.length} doors`); assert.ok(b.places.length > map.food.length * 0.8); for (const p of b.places) { assert.ok(!city.pointInBuilding(p.x, p.z, 0.5), p.name); assert.ok(!overDrop(p.x, p.z), p.name); } });
test('pay, lateness, tips and spills', () => {
  const b = new OrderBook({ food: map.food, graph, city, rng: mulberry32(2) }), car = { x: 0, z: 0, speed: 0, grounded: true }; assert.equal(b.tip(5), 0, 'no order, no tip'); assert.equal(b.spill(), 0); b.update(DT, car); assert.equal(b.board.length, Config.order.board);
  const go = () => { let ev = []; b.update(DT, car); Object.assign(car, { x: b.target.x, z: b.target.z }); for (let i = 0; i < 60 && !ev.length; i++) ev = b.update(DT, car); return ev[0]; };
  assert.equal(go().type, 'pickup'); assert.equal(b.tip(2), 2); assert.ok(Math.abs(b.tip(2) - 2.2) < 1e-9); assert.ok(b.spill() > 1); assert.equal(b.order.combo, 0); const paid = go(); assert.equal(paid.type, 'deliver'); assert.ok(Math.abs(b.wallet - paid.total) < 1e-9); assert.ok(paid.total > paid.order.base);
  assert.equal(go().type, 'pickup'); const before = b.wallet; let ev = []; car.x += 200; for (let i = 0; i < 60 * 400 && !ev.length; i++) ev = b.update(DT, car); assert.equal(ev[0].type, 'late'); assert.equal(b.wallet, before); assert.equal(b.missed, 1);
});
test('the least-used places come first, so the board is not the same four', () => { const b = new OrderBook({ food: map.food, graph, city, rng: mulberry32(3) }), car = { x: -200, z: -1400, speed: 0, grounded: true }, seen = new Set(); for (let i = 0; i < 25; i++) { b.board = []; b.refill(car); b.board.forEach((p) => seen.add(p.name)); } console.log(`${seen.size} different places in 100 offers`); assert.ok(seen.size > 45); });
test('ramming a car shoves it, slows the van and never leaves either in a wall', () => {
  const w = freshCity(), t = new Traffic(graph, w, mulberry32(5)); w.movers = (x, z) => t.solids(x, z); t.populate({ x: -150, z: 20, h: 0 }, true); let crashes = 0;
  for (const c of [...t.cars].slice(0, 40)) { const v = new VehiclePhysics(); v.reset(c.x - Math.sin(c.h) * 9, c.z - Math.cos(c.h) * 9, c.h); v.vx = Math.sin(c.h) * 34; v.vz = Math.cos(c.h) * 34; for (let i = 0; i < 120; i++) { crashes += v.step(1 / 120, { throttle: 1, brake: 0, steer: 0, hand: false }, w).filter((e) => e.type === 'crash').length; t.pose(c, 1 / 120); } assert.ok(!w.pointInBuilding(v.x, v.z, 0.5)); assert.ok(!w.pointInBuilding(c.x, c.z, 0.5)); }
  console.log(`${crashes} crash contacts`); assert.ok(crashes > 20);
});
test('a real handbrake slide earns the drift bonus, gentle steering does not', () => {
  const open = new CityQuery({ buildings: [], rails: [], streets: [], bounds: [-9e3, -9e3, 9e3, 9e3], curb: 0.14 }), slide = (hand, steer) => { const v = new VehiclePhysics(); v.reset(0, 0, 0); let n = 0; for (const [s, inp] of [[2.5, { steer: 0, hand: false }], [1.2, { steer, hand }], [1, { steer: 0, hand: false }]]) for (let k = 0; k < s * 120; k++) n += v.step(1 / 120, { throttle: 1, brake: 0, ...inp }, open).filter((e) => e.type === 'driftEnd').length; return n; };
  assert.equal(slide(true, 1), 1); assert.equal(slide(true, -0.6), 1); assert.equal(slide(false, 0.3), 0);
});
test('crossing a road that is not joined does not send the route round the block', () => {
  const target = graph.field(graph.locate(39, -608)), south = [[-138, -928], [-133, -910], [-131, -900], [-130, -893], [-128, -885], [-124, -860]].map(([x, z]) => graph.route(target, x, z, 0.1).dist); south.forEach((d, i) => assert.ok(i === 0 || d < south[i - 1] + 15, `distance to go jumped: ${south.map(Math.round)}`));
});
test('R finds a street from anywhere on the map', () => {
  const rng = mulberry32(9), spots = [[142.7, -132.7, 3.1], ...Array.from({ length: 400 }, () => [bounds[0] + 20 + rng() * (bounds[2] - bounds[0] - 40), bounds[1] + 20 + rng() * (bounds[3] - bounds[1] - 40), rng() * 6.28])];
  for (const [x, z, h] of spots) { const p = graph.pose(x, z, h); assert.ok(city.onStreet(p.x, p.z), `${x},${z}`); assert.ok(!city.pointInBuilding(p.x, p.z, 0.5)); assert.ok(!overDrop(p.x, p.z)); }
});
