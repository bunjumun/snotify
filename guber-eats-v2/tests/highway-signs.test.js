import test from 'node:test';
import assert from 'node:assert/strict';
import { city, overDrop } from './world.js';
import { JOKES, ROADS, gantries } from '../src/highway-signs.js';

const { gantries: G, markers: M } = gantries(city.freeway, city.bounds, (x, z) => city.onStreet(x, z, 2), (x, z) => city.street(x, z));
test('every freeway has signs, and none hangs under a street', () => { for (const r of Object.keys(ROADS)) assert.ok(G.some((g) => g.road === r), r); for (const g of G) assert.ok(overDrop(g.x, g.z), `${g.x},${g.z}`); assert.ok(G.length > 25 && M.length > 60, `${G.length} ${M.length}`); });
test('north is up the map and south is down it', () => { for (const g of G) { const w = g.words[0]; if (/NORTH/.test(w)) assert.ok(Math.cos(g.h) < 0); if (/SOUTH/.test(w)) assert.ok(Math.cos(g.h) > 0); if (/EAST/.test(w)) assert.ok(Math.sin(g.h) > 0); } });
test('twelve jokes in each decade', () => { for (const d of [1990, 2000, 2010, 2020]) assert.equal(JOKES[d].length, 12); });
