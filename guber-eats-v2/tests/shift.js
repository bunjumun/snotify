/* One simulated shift: the demo driver, real traffic, real orders. The shift-*.test.js files run it with different seeds, in parallel. */
import assert from 'node:assert/strict';
import { freshCity, graph, map, VehiclePhysics } from './world.js';
import { Autopilot } from '../src/autopilot.js';
import { Stash } from '../src/baggies.js';
import { Config } from '../src/config.js';
import { OrderBook } from '../src/orders.js';
import { Traffic } from '../src/traffic.js';
import { mulberry32 } from '../src/util.js';

const DT = 1 / 60, MINUTES = 15;
export function runShift(seed) {
  const w = freshCity(), rng = mulberry32(seed), t = new Traffic(graph, w, rng), b = new OrderBook({ food: map.food, graph, city: w, rng }), v = new VehiclePhysics(), pilot = new Autopilot(graph, b, t); w.movers = (x, z) => t.solids(x, z); v.reset(Config.start.x, Config.start.z - 3, Config.start.heading); t.populate({ x: v.x, z: v.z, h: v.h }, true);
  const st = new Stash(graph, w, mulberry32(seed)); let bags = 0, fills = 0; let crashes = 0, m = 0, still = 0, longest = 0, resets = 0; const left = [];
  for (let i = 0; i < 60 * 60 * MINUTES; i++) { const inp = pilot.drive(v, DT); if (inp.reset) { const p = graph.pose(v.x, v.z, v.h); v.reset(p.x, p.z, p.h); resets += 1; } for (let k = 0; k < 2; k++) crashes += v.step(1 / 120, inp, w).filter((e) => e.type === 'crash' && e.speed > 6).length; m += v.speed * DT; still = v.speed < 1 ? still + DT : 0; longest = Math.max(longest, still); t.update(DT, v, { x: v.x, z: v.z, h: v.h }); for (const e of st.update(DT, v)) { bags += 1; if (e.full) { fills += 1; st.spend(); } } for (const e of b.update(DT, v)) if (e.type === 'deliver') left.push(e.order.time / e.order.total); }
  left.sort((p, q) => p - q); console.log(`shift ${seed}: ${b.delivered} delivered, ${b.missed} late, $${b.wallet.toFixed(0)}, ${(m / 1000).toFixed(1)} km, ${crashes} hard crashes, longest wait ${longest.toFixed(0)} s, median clock left ${((left[left.length >> 1] || 0) * 100).toFixed(0)}%, ${t.stats.stuck} cars gave up, ${resets} resets, ${bags} baggies without trying (${fills} full stashes)`);
  assert.ok(b.delivered >= 5); assert.ok(b.delivered > b.missed * 3); assert.ok(longest < 60); assert.ok(!w.pointInBuilding(v.x, v.z, 0.5));
}
