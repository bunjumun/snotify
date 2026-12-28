/* The rides: each can work a shift, and each differs from the van in the way it promises. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { HOME, city, freshCity, graph, map, VehiclePhysics } from './world.js';
import { Autopilot } from '../src/autopilot.js';
import { Config } from '../src/config.js';
import { OrderBook } from '../src/orders.js';
import { RIDES, feeFor, rideOf } from '../src/rides.js';
import { Traffic } from '../src/traffic.js';
import { mulberry32 } from '../src/util.js';

const flat = (extra = {}) => ({ groundAt: () => 0, streetHeading: () => null, collide: () => [], ...extra }), gas = { throttle: 1, brake: 0, steer: 0, hand: false };
const run = (ride, seconds, world = flat(), inp = gas) => { const v = new VehiclePhysics(ride.drive), ev = []; for (let i = 0; i < seconds * 120; i++) ev.push(...v.step(1 / 120, inp, world)); return { v, ev }; };

test('the van is the default and drives as it always did', () => { assert.equal(rideOf('nonsense').id, 'van'); assert.equal(rideOf(null).id, 'van'); const a = run(rideOf('van'), 8).v, b = new VehiclePhysics(); for (let i = 0; i < 960; i++) b.step(1 / 120, gas, flat()); assert.equal(a.z, b.z); assert.equal(b.spec.maxSpeed, Config.car.maxSpeed); });
test('every ride gets near its own top speed and no further', () => { for (const r of RIDES) { const { v } = run(r, 25), top = v.spec.maxSpeed * 0.96; assert.ok(v.speed > top * 0.9 && v.speed < top + 1, `${r.id}: ${v.speed.toFixed(1)} of ${top.toFixed(1)}`); } });
test('only the horse jumps, high enough to clear a car, and not twice in the air', () => { for (const r of RIDES) { const { v } = run(r, 4), z0 = v.z; assert.ok(v.tryBoost()); let high = 0, over = 0; for (let i = 0; i < 240; i++) { const z = v.z; v.step(1 / 120, gas, flat()); high = Math.max(high, v.y); if (v.y > 1.4) over += v.z - z; if (i === 20 && r.id === 'horse') { v.boostCd = 0; assert.equal(v.tryBoost(), false); } } assert.ok(v.z > z0); if (r.id === 'horse') assert.ok(high > 1.7 && over > 6, `${high.toFixed(2)} m high, ${over.toFixed(1)} m over car height`); else assert.equal(high, 0); assert.ok(v.grounded); } });
test('a bus shoves a car harder than a scooter does, and slows less', () => { const hit = (id) => { const m = { x: 0, z: 0, vx: 0, vz: 0, h: 0, kx: 0, kz: 0, spin: 0 }, v = new VehiclePhysics(rideOf(id).drive); v.vz = 14; v.step(1 / 120, gas, flat({ collide: () => [{ nx: 0, nz: -1, mover: m }] })); return { push: m.kz, left: v.vz }; }, bus = hit('bus'), scooter = hit('scooter'); assert.ok(bus.push > scooter.push * 1.5); assert.ok(bus.left > scooter.left); });
test('the long rides touch walls with both ends', () => { for (const id of ['bus', 'pedal']) { const v = new VehiclePhysics(rideOf(id).drive), wall = 10, w = flat({ collide: (p, r) => { if (p.z + r <= wall) return []; p.z = wall - r; return [{ nx: 0, nz: -1, building: {} }]; } }); for (let i = 0; i < 600; i++) v.step(1 / 120, gas, w); const nose = v.z + Math.max(...v.spec.ends) + v.spec.radius; assert.ok(Math.abs(nose - wall) < 0.2, `${id} nose at ${nose.toFixed(2)}`); } });
test('scooter rental is charged, the rest ride free, and a delivery still pays under any rent', () => {
  assert.equal(feeFor(rideOf('van'), 300), 0); assert.ok(Math.abs(feeFor(rideOf('scooter'), 120) - 1.78) < 1e-9);
  const paid = (id) => { const ride = rideOf(id), b = new OrderBook({ food: map.food, graph, city, rng: mulberry32(5), ride, town: { rent: 1e6, tipBoost: 0, extraOrders: 0 } }), car = { x: 0, z: 0, speed: 0, grounded: true }; let e; for (let leg = 0; leg < 2; leg++) { let ev = []; b.update(1 / 60, car); if (leg) { b.order.time *= 0.05; b.tip(2); } Object.assign(car, { x: b.target.x, z: b.target.z }); for (let i = 0; i < 90 && !ev.length; i++) ev = b.update(1 / 60, car); e = ev[0]; } return e; };
  const van = paid('van'); for (const r of RIDES) { const e = paid(r.id); assert.equal(e.type, 'deliver'); assert.ok(e.total > 0, r.id); assert.ok(Math.abs(e.order.base / van.order.base - r.fare) < 1e-9); assert.ok(Math.abs(e.tips / van.tips - r.tips) < 1e-9); assert.ok(r.fee ? e.fee > 1 : e.fee === 0); }
});
for (const r of RIDES.slice(1)) test(`the demo driver works six minutes by ${r.name}`, () => {
  const w = freshCity(), rng = mulberry32(31), t = new Traffic(graph, w, rng), b = new OrderBook({ food: map.food, graph, city: w, rng, ride: r }), v = new VehiclePhysics(r.drive), pilot = new Autopilot(graph, b, t); w.movers = (x, z) => t.solids(x, z); v.reset(HOME.x, HOME.z - 3, HOME.heading); t.populate({ x: v.x, z: v.z, h: v.h }, true); let resets = 0; const left = [];
  for (let i = 0; i < 6 * 3600; i++) { const inp = pilot.drive(v, 1 / 60); if (inp.reset) { const p = graph.pose(v.x, v.z, v.h); v.reset(p.x, p.z, p.h); resets += 1; } v.step(1 / 120, inp, w); v.step(1 / 120, inp, w); t.update(1 / 60, v, { x: v.x, z: v.z, h: v.h }); for (const e of b.update(1 / 60, v)) if (e.type === 'deliver') left.push(e.order.time / e.order.total); }
  console.log(`${r.id}: ${b.delivered} delivered, ${b.missed} late, $${b.wallet.toFixed(0)}, ${resets} resets, clock left ${left.map((k) => `${Math.round(k * 100)}%`).join(' ')}`); assert.ok(b.delivered >= 2); assert.ok(b.missed <= 1); assert.ok(!w.pointInBuilding(v.x, v.z, 0.5));
});
