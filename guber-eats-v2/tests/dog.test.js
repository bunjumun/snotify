/* The loose dog on the real streets. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { Dog } from '../src/dog.js';
import { mulberry32 } from '../src/util.js';
import { city, streets } from './world.js';

const road = streets.filter((s) => s.name && s.pts.length === 2).map((s) => ({ s, l: Math.hypot(s.pts[1][0] - s.pts[0][0], s.pts[1][1] - s.pts[0][1]) })).sort((a, b) => b.l - a.l)[0].s;
/** Drives along one straight street, there and back. */
function drive(dog, seconds, v = 9) { const [a, b] = road.pts, L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, log = []; let at = 10, k = 1; for (let t = 0; t < seconds; t += 1 / 60) { at += k * v / 60; if (at > L - 10 || at < 10) k = -k; const car = { x: a[0] + ux * at, z: a[1] + uz * at, h: Math.atan2(ux * k, uz * k), vx: ux * k * v, vz: uz * k * v }, said = dog.update(1 / 60, car); log.push({ said, state: dog.state, d: Math.hypot(dog.x - car.x, dog.z - car.z), x: dog.x, z: dog.z }); } return log; }
test('it comes out, runs beside the van, barks, and sits down again', () => {
  const log = drive(new Dog(city, mulberry32(4)), 300), ran = log.filter((l) => l.state === 'run'); assert.ok(ran.length > 300, `${ran.length}`); assert.equal(log.filter((l) => l.said === 'met').length, 1); assert.ok(log.some((l) => l.said === 'bark') && log.some((l) => l.state === 'sit')); assert.ok(ran.filter((l) => l.d < 9).length > ran.length * 0.5, 'it keeps up');
});
test('the van can never touch it, and it is never inside a house', () => { for (const seed of [1, 2, 3]) { const log = drive(new Dog(city, mulberry32(seed)), 240, 8 + seed * 2); assert.ok(log.every((l) => l.state === 'home' || l.d > 3.2)); assert.ok(log.every((l) => l.state === 'home' || !city.pointInBuilding(l.x, l.z, 0, 0.1))); } });
test('it leaves a parked van alone', () => { const dog = new Dog(city, mulberry32(9)); for (let i = 0; i < 9000; i += 1) dog.update(1 / 60, { x: 0, z: 0, h: 0, vx: 0, vz: 0 }); assert.equal(dog.state, 'home'); });
