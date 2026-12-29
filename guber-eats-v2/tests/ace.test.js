/* The demo's driver: quick, and clean about it. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { HOME, freshCity, graph, map, VehiclePhysics } from './world.js';
import { Ace } from '../src/ace.js';
import { OrderBook } from '../src/orders.js';
import { Traffic } from '../src/traffic.js';
import { mulberry32 } from '../src/util.js';

const DT = 1 / 60, MINUTES = 3;
function run(seed) {
  const w = freshCity(), rng = mulberry32(seed), t = new Traffic(graph, w, rng), b = new OrderBook({ food: map.food, graph, city: w, rng }), v = new VehiclePhysics(), p = new Ace(graph, b, t), out = { dist: 0, hits: 0, resets: 0, dashes: 0, side: 0 }; let last = -1; w.movers = (x, z) => t.solids(x, z); v.reset(HOME.x, HOME.z - 3, HOME.heading); t.populate({ x: v.x, z: v.z, h: v.h }, true);
  for (let i = 0; i < MINUTES * 3600; i += 1) { const inp = p.drive(v, DT); if (inp.dash && v.tryBoost()) out.dashes += 1; if (inp.reset) { const q = graph.pose(v.x, v.z, v.h); v.reset(q.x, q.z, q.h); out.resets += 1; } for (let k = 0; k < 2; k += 1) for (const e of v.step(1 / 120, inp, w)) if ((e.type === 'impact' || e.type === 'crash') && e.speed > 6 && i - last > 30) { out.hits += 1; last = i; } out.dist += v.speed * DT; out.side = Math.max(out.side, Math.abs(v.vl || 0)); t.update(DT, v, { x: v.x, z: v.z, h: v.h }); b.update(DT, v); }
  return { ...out, mph: out.dist / (MINUTES * 60) * 2.237, delivered: b.delivered };
}
const runs = [2, 6].map(run);
test('fast, with dashes and slides', () => { console.log('ace', JSON.stringify(runs)); for (const r of runs) { assert.ok(r.mph > 42, `${r.mph}`); assert.ok(r.dashes >= 5); assert.ok(r.side > 5); assert.ok(r.delivered >= 1); } });
test('and still a good driver', () => { for (const r of runs) { assert.ok(r.hits <= 6, `${r.hits}`); assert.ok(r.resets <= 1); } });
