/* The demo's own plan, driven for real: DOINKs, walls and hidden things. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { HOME, freshCity, graph, map, VehiclePhysics } from './world.js';
import { Autopilot } from '../src/autopilot.js';
import { Stash } from '../src/baggies.js';
import { Config } from '../src/config.js';
import { DemoTour, COOL } from '../src/demo-tour.js';
import { Doinks } from '../src/doinks.js';
import { SHAPES } from '../src/local-shapes.js';
import { OrderBook } from '../src/orders.js';
import { Traffic } from '../src/traffic.js';
import { mulberry32 } from '../src/util.js';

const DT = 1 / 60;
function watch(seed, minutes) {
  const w = freshCity(), rng = mulberry32(seed), t = new Traffic(graph, w, rng), b = new OrderBook({ food: map.food, graph, city: w, rng }), v = new VehiclePhysics(), st = new Stash(graph, w, mulberry32(seed)), dk = new Doinks(graph, w, mulberry32(seed + 1), st), pilot = new Autopilot(graph, b, t), out = { doinks: 0, walls: 0, sights: [], bags: 0, resets: 0, longest: 0 };
  const tour = pilot.tour = new DemoTour({ graph, orders: b, doinks: dk, stop: (x, z) => b.stop(x, z), inside: (x, z) => w.pointInBuilding(x, z, 1.5, 0.4), decade: () => 2010 }); st.amount = Config.baggie.needed; w.movers = (x, z) => t.solids(x, z); v.reset(HOME.x, HOME.z - 3, HOME.heading); t.populate({ x: v.x, z: v.z, h: v.h }, true); let still = 0, shot = null;
  for (let i = 0; i < 60 * 60 * minutes; i += 1) {
    const inp = pilot.drive(v, DT); if (inp.reset) { const p = graph.pose(v.x, v.z, v.h); v.reset(p.x, p.z, p.h); out.resets += 1; } for (let k = 0; k < 2; k += 1) for (const e of v.step(1 / 120, inp, w)) if (e.type === 'impact' && e.building && dk.trip > 0 && e.speed > Config.gentrify.hitSpeed) { out.walls += 1; tour.hit(); }
    if (tour.shot && !shot) out.sights.push(tour.shot.at.name); shot = tour.shot; still = v.speed < 1 ? still + DT : 0; out.longest = Math.max(out.longest, still); t.update(DT, v, { x: v.x, z: v.z, h: v.h }); for (const e of dk.update(DT, v)) { if (e.type === 'doink') out.doinks += 1; if (e.type === 'baggie') out.bags += 1; } b.update(DT, v);
  }
  return { ...out, delivered: b.delivered };
}
test('the demo gets to DOINKs, puts up towers, sees hidden things and still delivers', () => { const r = watch(5, 7); console.log('demo', JSON.stringify(r)); assert.ok(r.doinks >= 2); assert.ok(r.walls >= 1); assert.ok(r.sights.length >= 3); assert.equal(new Set(r.sights).size, r.sights.length, 'nothing twice'); assert.ok(r.delivered >= 1); assert.ok(r.longest < 45); });
test('everything it goes to see exists', () => { for (const k of Object.keys(COOL)) assert.ok(SHAPES[k], k); });
