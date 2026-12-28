import assert from 'node:assert/strict';
import test from 'node:test';
import { city } from './world.js';
import { BASES, DOORS, ahead, FIELDS, Grounds, fromField, toField } from '../src/grounds.js';

const van = (x, z, vx = 0, vz = 0) => ({ x, z, y: 0, h: 0, vx, vz }), field = (id) => FIELDS.find((f) => f.id === id);
test('fields fit between their walls, and doors are clear on both sides', () => {
  for (const id of ['gridiron', 'pitch']) { const f = field(id); for (const u of [-0.5, 0, 0.5]) for (const v of [-0.5, -0.25, 0, 0.25, 0.5]) { const p = fromField(f, u * f.w, v * f.l); assert.ok(!city.pointInBuilding(p.x, p.z, 0), `${id} ${u} ${v}`); } }
  for (const [u, v] of BASES) { const p = fromField(field('diamond'), u, v); assert.ok(!city.pointInBuilding(p.x, p.z, 0, 2)); }
  for (const d of DOORS) for (const e of [d.out, d.in]) for (const k of [0, 4, 9, 12]) assert.ok(!city.pointInBuilding(e.x + Math.sin(e.h) * k, e.z + Math.cos(e.h) * k, 0, 1.6), `${d.id} ${k}`);
  assert.ok(DOORS.every((d) => { const s = city.street(d.out.x, d.out.z); return s && s.d < 40; }));
});
test('a door takes you in once, and back out once you have moved off', () => {
  const G = new Grounds(), d = DOORS[0], [a] = G.update(0.1, van(d.out.x, d.out.z), 1990); assert.deepEqual(a.go, ahead(d.in)); assert.equal(G.update(0.1, van(d.in.x, d.in.z), 1990).length, 0); G.update(0.1, van(d.in.x, d.in.z + 20), 1990); assert.deepEqual(G.update(0.1, van(d.in.x, d.in.z), 1990)[0].go, ahead(d.out)); const H = new Grounds(), p = ahead(d.in); H.update(0.1, van(d.out.x, d.out.z), 1990); assert.equal(H.update(0.1, van(p.x, p.z), 1990).length, 0, 'arriving is not a touchdown'); assert.equal(new Grounds().update(0.1, van(DOORS[1].out.x, DOORS[1].out.z), 2010).length, 0);
});
test('touchdown, home run and goal', () => {
  const G = new Grounds(), on = (f, u, v, vel = 0) => { const p = fromField(f, u, v); return van(p.x, p.z, Math.sin(f.h) * vel, Math.cos(f.h) * vel); }, g = field('gridiron'); assert.equal(G.update(0.1, on(g, 0, 0), 1990).length, 0); assert.ok(G.update(0.1, on(g, 0, 50), 1990)[0].score); assert.equal(G.update(0.1, on(g, 0, 51), 1990).length, 0); G.update(0.1, on(g, 0, 0), 1990); assert.ok(G.update(0.1, on(g, 0, -50), 1990)[0].score);
  const d = field('diamond'), run = (order) => order.flatMap((i) => G.update(0.1, on(d, ...BASES[i]), 2010)); assert.equal(run([0, 1, 2, 3, 0]).length, 1); assert.equal(run([2, 3, 0]).length, 0); assert.equal(run([1, 2, 3, 0]).length, 1);
  const p = field('pitch'); let v = -30, hit = 0; for (let i = 0; i < 400; i++) { v = Math.min(45, v + 0.33); hit += G.update(1 / 60, on(p, 0, v, 20), 2020).filter((e) => e.score).length; } assert.equal(hit, 1);
  const q = fromField(p, 3, 7), back = toField(p, q.x, q.z); assert.ok(Math.abs(back.u - 3) < 1e-9 && Math.abs(back.v - 7) < 1e-9);
});
