/* Shop signs: every board on a wall that looks at the street, none in another's way, and nearly every food place gets one. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { buildings, city, graph, map } from './world.js';
import { LOCALS } from '../src/local-list.js';
import { NAMES } from '../src/name-list.js';
import { signSpots } from '../src/sign-spots.js';
import { SHOP, boardRatio, clearOfShops, shopSpots } from '../src/shop-spots.js';

const places = map.food.map(([x, z, name]) => ({ name, x0: x / 10, z0: z / 10, at: graph.locate(x / 10, z / 10, null, true) })).filter((p) => p.at), spots = shopSpots(places, city);
test('nearly every food place gets its name up', () => { assert.ok(spots.length > places.length * 0.9, `${spots.length} of ${places.length}`); });
test('no board is inside a building, off its wall or roof line or wider than allowed', () => { for (const s of spots) { const b = buildings[s.id]; assert.ok(s.y + s.h / 2 <= b.h || Math.abs(s.y - s.h / 2 - b.h) < 1e-6, s.name); assert.ok(s.y - s.h / 2 > 2, `${s.name} hangs at ${s.y}`); assert.ok(s.w <= SHOP.longest + 1e-6 && s.h >= SHOP.low - 1e-6, s.name); assert.ok(!city.pointInBuilding(s.x + s.n[0] * 0.5, s.z + s.n[1] * 0.5, 1), s.name); } });
test('boards on one wall never overlap', () => { spots.forEach((a, i) => spots.slice(i + 1).forEach((b) => { if (a.id !== b.id || Math.abs(a.n[0] - b.n[0]) + Math.abs(a.n[1] - b.n[1]) > 1e-6) return; const along = Math.abs((a.x - b.x) * a.u[0] + (a.z - b.z) * a.u[1]), out = Math.abs((a.x - b.x) * a.n[0] + (a.z - b.z) * a.n[1]); assert.ok(out > 0.5 || along >= (a.w + b.w) / 2, `${a.name} and ${b.name}`); })); });
test('loading the town piece by piece puts up no board twice', () => { const hung = new Map(), half = Math.floor(places.length / 2), two = [...shopSpots(places.slice(0, half), city, hung), ...shopSpots(places.slice(half), city, hung)]; assert.deepEqual(two, spots); });
test('Kafe Kerouac is signed near its door', () => { const p = places.find((q) => q.name === 'Kafe Kerouac'); assert.ok(p); assert.ok(spots.some((s) => s.name === p.name && Math.hypot(s.x - p.x0, s.z - p.z0) < 25)); });
test('no name needs the red tape: the boards cannot draw it', () => { for (const p of places) assert.ok(!/wexner/i.test(p.name), p.name); });
test('longer names get wider boards', () => { assert.ok(boardRatio('Subway') < boardRatio('Kafe Kerouac')); });
test('no *exner sign covers a shop name, and most of them stay up', () => {
  const hung = new Map(), shops = shopSpots(places, city, hung), all = signSpots(buildings, city), kept = clearOfShops(all, buildings, hung); assert.ok(kept.length < all.length && kept.length > all.length * 0.7, `${kept.length} of ${all.length}`);
  for (const s of kept) for (const p of shops) { if (p.id !== s.id) continue; const L = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]), u = [(s.b[0] - s.a[0]) / L, (s.b[1] - s.a[1]) / L]; if (u[0] * p.u[0] + u[1] * p.u[1] < 0.999) continue; const dx = p.x - (s.a[0] + s.b[0]) / 2, dz = p.z - (s.a[1] + s.b[1]) / 2; if (Math.abs(dx * u[1] - dz * u[0]) > 0.5) continue; const apart = Math.abs(dx * u[0] + dz * u[1]) >= p.w / 2 + s.size * 4 || Math.abs(p.y - s.y) >= p.h / 2 + s.size / 4; assert.ok(apart, p.name); }
});
test('no shop hangs its name across a mural', () => {
  const spots = shopSpots([...map.food, ...NAMES].flatMap(([x, z, name]) => { const at = graph.locate(x / 10, z / 10, null, true); return at ? [{ name, x0: x / 10, z0: z / 10, at }] : []; }), city), murals = LOCALS.filter((r) => r[1] === 'mural'); assert.ok(spots.length > 500 && murals.length > 25);
  for (const [, , name, x, z, h, , , , , o] of murals) for (const s of spots) { const dx = s.x - x, dz = s.z - z, out = dx * Math.sin(h) + dz * Math.cos(h), along = Math.abs(dx * Math.cos(h) - dz * Math.sin(h)); assert.ok(Math.abs(out) > 1 || s.n[0] * Math.sin(h) + s.n[1] * Math.cos(h) < 0.7 || along > (Number(o?.w) || 9) / 2 + s.w / 2 - 0.05, `${s.name} over ${name}`); }
});
