import assert from 'node:assert/strict';
import test from 'node:test';
import { city } from './world.js';
import { LINE, lineAt } from '../src/venue-line.js';
import { VENUES, isOpen, wallAt } from '../src/venues.js';

const { roomAlong } = await import('../src/venue-line-view.js');
test('every decade has a line, a door person and something by the door', () => { for (const d of [1990, 2000, 2010, 2020]) for (const v of VENUES) { const l = lineAt(v, d, 30); assert.ok(l.length >= 2 + LINE.least, `${v.name} ${d}`); for (const p of l) for (const s of p.make()) assert.ok(s.every((k, i) => !i || Number.isFinite(k)), v.name); } });
test('six feet apart in the 2020s, shoulder to shoulder before', () => { const xs = (d) => lineAt(VENUES[0], d, 60).filter((p) => p.h > 0.9).map((p) => p.x); const gaps = (a) => a.slice(1).map((x, i) => a[i] - x); assert.ok(Math.min(...gaps(xs(2020))) > 1.8); assert.ok(Math.max(...gaps(xs(1990))) < 0.8); });
test('nobody lines up past the end of the wall', () => { let lines = 0; for (const v of VENUES) { const s = wallAt(city.houses.near(v.x, v.z), v.x, v.z); if (!s) continue; const h = Math.atan2(s.nx, s.nz), room = roomAlong(s, -Math.cos(h), Math.sin(h)); assert.ok(room >= 0 && room < 200); for (const p of lineAt(v, 2010, room)) assert.ok(-p.x <= Math.max(1, room), v.name); if (isOpen(v, 2010) && room > 4) lines += 1; } assert.ok(lines > 5, String(lines)); });
