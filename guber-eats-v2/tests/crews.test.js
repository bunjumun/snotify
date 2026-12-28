import assert from 'node:assert/strict';
import test from 'node:test';
import { city, graph, HOME } from './world.js';
import { mulberry32 } from '../src/util.js';
const { CREWS } = await import('../src/crew-kinds.js'), { Crews } = await import('../src/crews.js');

const free = (x, z) => !city.onStreet(x, z, 0.3) && !city.pointInBuilding(x, z, 1, 0.4);
test('every group is drawn with real numbers and has its words', () => { for (const c of CREWS) { assert.ok(c.name && c.line && c.said && !/[—–]/.test(c.name + c.line + c.said), c.id); const p = c.people(); assert.ok(p.length > 2, c.id); for (const s of p.flat()) assert.ok(s.slice(1).every((v) => v === undefined || Number.isFinite(v)) && s[2] > -0.05, c.id); } assert.equal(new Set(CREWS.map((c) => c.id)).size, CREWS.length); });
test('a group turns up near the van, keeps to the sidewalk, turns round, and speaks when met', () => {
  const crews = new Crews(graph, free, mulberry32(4)), car = { x: HOME.x, z: HOME.z, vx: 0, vz: 0, speed: 0, grounded: true }; for (let i = 0; i < 4000 && !crews.crew; i += 1) crews.update(0.05, car, 2010); assert.ok(crews.crew);
  const dirs = new Set(); for (let i = 0; i < 8000 && dirs.size < 2; i += 1) { crews.update(0.05, car, 2010); dirs.add(crews.crew.dir); for (const m of crews.crew.members) assert.ok(!city.onStreet(m.x, m.z, 0) && !city.pointInBuilding(m.x, m.z, 1, 0)); } assert.equal(dirs.size, 2); crews.crew.told = false; const m = crews.crew.members[0], met = crews.update(0.05, { ...car, x: m.x + 5, z: m.z }, 2010); assert.equal(met.line, crews.crew.kind.line);
  const all = crews.crew.members[2], said = crews.update(0.05, { x: all.x - 3, z: all.z, vx: 9, vz: 0, speed: 9, grounded: true }, 2010); assert.equal(said.line, crews.crew.kind.said); assert.ok(crews.crew.members[2].out > 0);
});
test('each decade sees only its own', () => { for (const d of [1990, 2000, 2010, 2020]) { const c = new Crews(graph, free, mulberry32(d)), seen = new Set(); for (let i = 0; i < 60; i += 1) seen.add(c.pick(d)); for (const k of seen) assert.ok((k.from ?? 0) <= d + 9 && (k.to ?? 9999) >= d, k.id); assert.ok(seen.size > 12); } });
test('weather groups come out in their weather and only then', () => { for (const sky of ['snow', 'rain', 'fog', 'windstorm']) { const c = new Crews(graph, free, mulberry32(9)), seen = Array.from({ length: 60 }, () => c.pick(2010, () => [sky])); assert.ok(seen.some((k) => k.sky)); for (const k of seen) assert.ok(!k.sky || k.sky.includes(sky), k.id); } const dry = new Crews(graph, free, mulberry32(9)); for (let i = 0; i < 80; i += 1) assert.ok(!dry.pick(2010).sky); });
test('a phone booth is bulky and a pole is not', async () => { const { freshCity } = await import('./world.js'), q = freshCity(); q.post(HOME.x, HOME.z, 0.9, 2.4); q.post(HOME.x + 9, HOME.z, 0.17, 8); assert.ok(q.bulky(HOME.x + 0.8, HOME.z)); assert.ok(!q.bulky(HOME.x + 9, HOME.z) && !q.bulky(HOME.x + 3, HOME.z)); });
