/* The demo's own plan, driven for real: DOINKs, walls and hidden things. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { HOME, freshCity, graph, map, VehiclePhysics } from './world.js';
import { Ace } from '../src/ace.js';
import { Stash } from '../src/baggies.js';
import { Config } from '../src/config.js';
import { DemoCam } from '../src/demo-cam.js';
import { DemoTour, COOL, endsDemo } from '../src/demo-tour.js';
import { readFileSync } from 'node:fs';
import { Doinks } from '../src/doinks.js';
import { Flight } from '../src/flight.js';
import { SHAPES } from '../src/local-shapes.js';
import { OrderBook } from '../src/orders.js';
import { Traffic } from '../src/traffic.js';
import { mulberry32 } from '../src/util.js';

const DT = 1 / 60;
function watch(seed, minutes) {
  const down = new Set();
  const w = freshCity(), rng = mulberry32(seed), t = new Traffic(graph, w, rng), b = new OrderBook({ food: map.food, graph, city: w, rng }), v = new VehiclePhysics(), st = new Stash(graph, w, mulberry32(seed)), dk = new Doinks(graph, w, mulberry32(seed + 1), st), pilot = new Ace(graph, b, t), f = new Flight({ target: () => b.target, ground: (x, z) => w.groundAt(x, z), roof: (x, z, y) => w.buildingAt(x, z, y), pose: (x, z, h) => graph.pose(x, z, h), rng }), cam = new DemoCam({ inside: (x, z, y) => w.pointInBuilding(x, z, y, 0.4), ground: (x, z) => w.groundAt(x, z), cars: () => t.cars, rng: mulberry32(9) }), out = { flown: 0, shots: {}, blind: 0, dist: 0, doinks: 0, walls: 0, sights: [], bags: 0, eighths: 0, paid: [], at: [], resets: 0, longest: 0 };
  const tour = pilot.tour = new DemoTour({ graph, orders: b, doinks: dk, stop: (x, z) => b.stop(x, z), inside: (x, z) => w.pointInBuilding(x, z, 1.5, 0.4), fresh: (x, z) => { const q = w.buildingAt(x, z, 1.5, 0.4); return !!q && !down.has(q.id); }, decade: () => 2010, rng: mulberry32(seed + 90) }); w.movers = (x, z) => t.solids(x, z); v.reset(HOME.x, HOME.z - 3, HOME.heading); t.populate({ x: v.x, z: v.z, h: v.h }, true); let still = 0, shot = null;
  for (let i = 0; i < 60 * 60 * minutes; i += 1) {
    const wasAt = [v.x, v.z], shotCam = cam.update(DT, v, { route: pilot.route, since: pilot.since, flying: f.phase === 'fly', busy: !!tour.shot }); if (cam.shot) out.shots[cam.shot.k.id] = (out.shots[cam.shot.k.id] || 0) + DT; if (shotCam && w.pointInBuilding(shotCam[0][0], shotCam[0][2], shotCam[0][1])) out.blind += 1;
    const up = f.on, inp = up ? { throttle: 0, brake: 0, steer: 0 } : pilot.drive(v, DT); if (inp.dash) v.tryBoost(); if (up) for (const e of f.update(DT, v)) if (e.type === 'landed') out.flown += 1; if (inp.reset) { const p = graph.pose(v.x, v.z, v.h); v.reset(p.x, p.z, p.h); out.resets += 1; } for (let k = 0; k < (up ? 0 : 2); k += 1) for (const e of v.step(1 / 120, inp, w)) if (e.type === 'impact' && e.building && dk.trip > 0 && e.speed > Config.gentrify.hitSpeed) { if (!down.has(e.building.id)) out.walls += 1; down.add(e.building.id); tour.hit(); }
    if (tour.shot && !shot) out.sights.push(tour.shot.at.name); shot = tour.shot; out.dist += f.on ? 0 : Math.hypot(v.x - wasAt[0], v.z - wasAt[1]); still = v.speed < 1 && !up ? still + DT : 0; out.longest = Math.max(out.longest, still); t.update(DT, v, { x: v.x, z: v.z, h: v.h }); for (const e of dk.update(DT, v, f.on)) { if (e.type === 'doink') { out.doinks += 1; out.at.push(Math.round(i * DT)); out.paid.push(out.eighths); out.eighths = 0; f.start(v, e.doink); } if (e.type === 'baggie') { out.bags += 1; out.eighths += e.worth; } } if (!f.aloft) b.update(DT, v);
  }
  return { ...out, delivered: b.delivered };
}
test('the demo gets to DOINKs, puts up towers, sees hidden things and still delivers', () => { const r = watch(5, 7); console.log('demo', JSON.stringify(r)); assert.ok(r.doinks >= 2); assert.ok(r.paid.every((n) => n >= Config.baggie.needed), `every DOINK is paid for with a full stash: ${r.paid}`); assert.ok(r.walls >= r.doinks * 2, 'more than one new tower a trip'); assert.ok(r.sights.length >= 3); assert.equal(new Set(r.sights).size, r.sights.length, 'nothing twice'); assert.ok(r.delivered >= 1); assert.ok(r.longest < 45); assert.ok(r.flown >= 1); assert.equal(r.blind, 0, 'the camera is never in a wall'); assert.ok(Object.keys(r.shots).length >= 4, 'more than one kind of shot'); });
test('everything it goes to see exists', () => { for (const k of Object.keys(COOL)) assert.ok(SHAPES[k], k); });
test('two demos from the same corner go to see different things', () => {
  const b = new OrderBook({ food: map.food, graph, city: freshCity(), rng: mulberry32(1) }), first = (seed) => { const t = new DemoTour({ graph, orders: b, doinks: { lit: false, trip: 0 }, stop: (x, z) => b.stop(x, z), decade: () => 2010, rng: mulberry32(seed) }), out = []; for (let i = 0; i < 4; i += 1) { const g = t.sight({ x: HOME.x, z: HOME.z }); if (g) out.push(g.place.name); } return out; };
  const all = [1, 2, 3, 4, 5, 6].map(first); for (const l of all) assert.equal(new Set(l).size, l.length); assert.ok(new Set(all.map((l) => l[0])).size >= 3, JSON.stringify(all)); assert.deepEqual(first(3), first(3));
});
test('only a person ends the demo, never its own driver', () => {
  for (const a of ['boost', 'reset', 'horn', 'pause', 'start', 'mute']) assert.equal(endsDemo(a, true), false, `the driver: ${a}`);
  for (const a of ['boost', 'horn', 'pause', 'start']) assert.equal(endsDemo(a, false), true, a); assert.equal(endsDemo('mute', false), false);
  const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8'), pilot = main.match(/this\.pilot = \(c, dt\) => \{.*?return inp; \}/)[0], calls = [...pilot.matchAll(/this\.act\(([^)]*)\)/g)].map((m) => m[1]);
  assert.ok(calls.length >= 2); for (const c of calls) assert.match(c, /, true$/, 'the driver says it is the driver'); assert.doesNotMatch(main, /stash\.amount = this\.stash\.rules\.needed/, 'no free stash');
});
