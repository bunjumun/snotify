import assert from 'node:assert/strict';
import test from 'node:test';
import { city, overDrop } from './world.js';
import { LOCALS } from '../src/local-list.js';
const { PIECES } = await import('../src/festival-kinds.js'), { layShow, SHOWS, STAGES } = await import('../src/festivals.js');

const free = (x, z, r) => !city.onStreet(x, z, r) && !city.pointInBuilding(x, z, 1, r) && !overDrop(x, z);
test('every festival stage has its own things and every piece exists', () => { const ids = LOCALS.filter((l) => l[1] === 'stage' && l[2]).map((l) => l[0]); for (const id of Object.keys(SHOWS)) assert.ok(ids.includes(id), id); for (const k of new Set(Object.values(SHOWS).flat())) assert.ok(PIECES[k], k); assert.deepEqual(Object.keys(PIECES).filter((k) => !Object.values(SHOWS).flat().includes(k)), []); });
test('pieces are real numbers, stand on the ground and stay small', () => { for (const [k, make] of Object.entries(PIECES)) { const s = make(); assert.ok(s.length < 130, `${k} ${s.length}`); for (const p of s) { assert.ok(p.slice(1).every((v) => v === undefined || Number.isFinite(v)), k); assert.ok(p[2] > -0.05, `${k} ${p[2]}`); } } });
test('most of it finds open ground near its stage', () => { let n = 0, all = 0; for (const s of STAGES) { const t = layShow(s, free); n += t.length; all += SHOWS[s[0]].length; for (const p of t) assert.ok(Math.hypot(p.x - s[3], p.z - s[4]) < 45 && free(p.x, p.z, 1)); } console.log(`${n} of ${all} festival pieces`); assert.ok(n > all * 0.7, `${n} of ${all}`); });
