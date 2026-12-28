import assert from 'node:assert/strict';
import test from 'node:test';
import { buildings, city, graph, map } from './world.js';
import { NAMES, ROOFS } from '../src/name-list.js';
import { shopSpots } from '../src/shop-spots.js';
import { signSpots } from '../src/sign-spots.js';
import { clearOfShops } from '../src/shop-spots.js';
import { pointInRing } from '../src/util.js';

const { ROOF } = await import('../src/roofs-view.js');
const place = ([x, z, name]) => ({ name, x0: x / 10, z0: z / 10, at: graph.locate(x / 10, z / 10, null, true) }), food = map.food.map(place).filter((p) => p.at), hung = new Map(), first = shopSpots(food, city, hung).length, more = shopSpots(NAMES.map(place), city, hung);
test('over a thousand real names go up beside the food places, and none of theirs comes down', () => { assert.ok(NAMES.length > 1000); assert.ok(more.length > NAMES.length * 0.97, `${more.length} of ${NAMES.length}`); assert.equal(shopSpots(food, city).length, first); });
test('no name the boards cannot draw, and nobody who did not ask to be a landmark', () => { for (const [, , n] of NAMES) assert.ok(!/wexner|recovery|shelter|amethyst|clinic/i.test(n) && n.length <= 34, n); });
test('most of the *exner signs still have room', () => { const all = signSpots(buildings, city), kept = clearOfShops(all, buildings, hung); assert.ok(kept.length > all.length * 0.55, `${kept.length} of ${all.length}`); });
test('every steeple stands on a roof and has a shape', () => { for (const [x, z, , kind] of ROOFS) { assert.ok(buildings.some((b) => pointInRing(x / 10, z / 10, b.pts)), `${kind} ${x} ${z}`); assert.ok(ROOF[kind]?.().length, kind); } assert.ok(ROOFS.length >= 50); });
