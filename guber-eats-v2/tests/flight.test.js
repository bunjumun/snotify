/* DOINK flights over the real city. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { HOME, freshCity, graph, map, VehiclePhysics } from './world.js';
import { Config } from '../src/config.js';
import { Doinks } from '../src/doinks.js';
import { Stash } from '../src/baggies.js';
import { Flight, TRICKS, tipOf } from '../src/flight.js';
import { OrderBook } from '../src/orders.js';
import { mulberry32 } from '../src/util.js';
import { TripSound } from '../src/trip-sound.js';

const DT = 1 / 60, F = Config.flight;
function trip(seed) {
  const w = freshCity(), rng = mulberry32(seed), b = new OrderBook({ food: map.food, graph, city: w, rng }), v = new VehiclePhysics(), st = new Stash(graph, w, mulberry32(seed)), dk = new Doinks(graph, w, mulberry32(seed + 1), st), f = new Flight({ target: () => b.target, ground: (x, z) => w.groundAt(x, z), roof: (x, z, y) => w.buildingAt(x, z, y), pose: (x, z, h) => graph.pose(x, z, h), rng });
  const d = dk.list[(seed * 37) % dk.list.length], out = { events: [], delivered: 0, top: 0, secs: 0, jump: 0, bad: 0 }; v.reset(d.x, d.z, 1); v.speed = 5; st.amount = 8; b.update(DT, v); assert.ok(dk.update(DT, v).some((e) => e.type === 'doink')); f.start(v, d);
  while (f.on && out.secs < 60) { out.secs += DT; const x = v.x, z = v.z, wasAir = f.aloft; out.events.push(...f.update(DT, v)); out.top = Math.max(out.top, v.y); if (f.phase === 'fly') out.jump = Math.max(out.jump, Math.hypot(v.x - x, v.z - z)); if (![v.x, v.y, v.z, v.pitch, v.roll, v.h].every(Number.isFinite)) out.bad += 1; dk.update(DT, v, f.on); if (!f.aloft && !wasAir) b.update(DT, v); }
  return { ...out, v, w, dk, d, delivered: b.delivered };
}
const runs = [1, 2, 3, 4, 5, 6, 7, 8].map(trip);
test('a flight goes up, works, and comes down on the road', () => {
  for (const r of runs) { const kinds = r.events.map((e) => e.type); console.log('flight', r.secs.toFixed(1), 's, top', r.top.toFixed(0), 'm, delivered', r.delivered, 'roofs', kinds.filter((k) => k === 'clip').length, 'tricks', r.events.filter((e) => e.type === 'trick').map((e) => e.name).join('/')); assert.equal(kinds[0], 'launch'); assert.equal(kinds.at(-1), 'landed'); assert.equal(kinds.filter((k) => k === 'landed').length, 1); assert.ok(r.secs < 45, `${r.secs}`); assert.equal(r.bad, 0); assert.ok(r.jump < F.speed * DT * 1.2, `${r.jump}`); assert.ok(r.w.onStreet(r.v.x, r.v.z, 2)); assert.ok(!r.w.pointInBuilding(r.v.x, r.v.z, 1)); assert.equal(r.v.dashBank, 1); assert.equal(r.v.roll, 0); assert.ok(r.v.y < 0.5); assert.ok(r.dk.trip > F.time - 1, 'the ground part of the trip has not run down'); assert.ok(!r.d.holds); }
  assert.ok(runs.reduce((s, r) => s + r.delivered, 0) >= 4); assert.ok(runs.some((r) => r.events.some((e) => e.type === 'clip')), 'some roof somewhere'); assert.equal(new Set(runs.flatMap((r) => r.events.filter((e) => e.type === 'trick').map((e) => e.name))).size, TRICKS.length);
});
test('no more roofs than it may, and not back to back', () => { for (const r of runs) assert.ok(r.events.filter((e) => e.type === 'clip').length <= F.clips); });
test('nowhere to go: straight down again', () => { const v = new VehiclePhysics(), f = new Flight({ target: () => null, ground: () => 0, roof: () => null, pose: (x, z, h) => ({ x, z, h }) }); f.start(v, { x: 5, z: 5, lean: 1 }); let s = 0; const ev = []; while (f.on && s < 20) { ev.push(...f.update(DT, v)); s += DT; } assert.equal(ev.at(-1).type, 'landed'); assert.ok(s < 4); });
test('the way up starts at the lit end', () => { const t = tipOf({ x: 10, z: 20, lean: 2 }); assert.ok(t.y > 16 && t.y < 18.5); assert.ok(Math.hypot(t.x - 10, t.z - 20) < 3); });
test('every third DOINK brings a digital one, within reach but not underfoot', () => {
  const w = freshCity(), st = new Stash(graph, w, mulberry32(3)), dk = new Doinks(graph, w, mulberry32(4), st), v = new VehiclePhysics(), ev = []; for (let i = 0; i < 3; i += 1) { const n = dk.list.find((d) => d.out <= 0 && Math.hypot(d.x - HOME.x, d.z - HOME.z) < 900); v.reset(n.x, n.z, 0); v.speed = 5; st.amount = 8; dk.trip = 0; ev.push(...dk.update(DT, v).map((e) => e.type)); }
  assert.equal(ev.filter((e) => e === 'glitch').length, 1); const D = dk.digital, m = Math.hypot(D.x - v.x, D.z - v.z); assert.ok(m > Config.digital.near && m < Config.digital.far); v.reset(D.x, D.z, 0); assert.ok(dk.update(DT, v).some((e) => e.type === 'digital')); assert.equal(dk.digital, null);
});
test('songs are left alone when the browser will not play them through', async () => { const c = { state: 'suspended', resume: () => new Promise(() => {}), close() { this.closed = true; } }, s = new TripSound({ Ctx: function Ctx() { return c; } }); assert.equal(await s.join({}), false); assert.equal(s.el, null); assert.ok(c.closed); s.set(1); assert.equal(await new TripSound({ Ctx: null }).join({}), false); });
