/* The convention center, the Ohio Theatre and North Market are on the map, and are built in their own shapes. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { city, map } from './world.js';
import { LANDMARKS, convention, northMarket, ohioTheatre, pavilions } from '../src/landmarks.js';

const { readBuildings, Shell } = await import('../src/buildings.js'), { SKIN } = await import('../src/facade.js');
const all = readBuildings(map.buildings), BUILD = [convention, ohioTheatre, northMarket];
test('each landmark is exactly one building of the map', () => { for (const [, , name] of LANDMARKS) assert.equal(all.filter((b) => b.name === name).length, 1, name); });
test('each is built of finite faces, close to its own outline', () => {
  LANDMARKS.forEach(([, , name], i) => { const b = all.find((o) => o.name === name), s = new Shell(); BUILD[i](s, b, b.seed, SKIN); assert.ok(s.count > 100 && s.count < 6000, `${name} ${s.count}`); assert.ok(s.pos.every(Number.isFinite) && s.wall.every(Number.isFinite), name); for (let k = 0; k < s.pos.length; k += 3) assert.ok(s.pos[k] > b.x0 - 3 && s.pos[k] < b.x1 + 3 && s.pos[k + 2] > b.z0 - 3 && s.pos[k + 2] < b.z1 + 3 && s.pos[k + 1] >= 0, `${name} ${s.pos.slice(k, k + 3)}`); });
});
test('the convention center has eleven fronts and none of them stands in High Street', () => {
  const p = pavilions(all.find((b) => b.name === LANDMARKS[0][2]).pts); assert.equal(p.length, 11); for (const o of p) { assert.ok(Number.isFinite(o.wall), `${o.z}`); assert.ok(!city.onStreet(o.wall - 1, o.z, 0), `${o.z}`); }
});
