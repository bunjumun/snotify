import assert from 'node:assert/strict';
import test from 'node:test';
import './world.js';
import { AREAS } from '../src/config.js';
import { mulberry32 } from '../src/util.js';
const { AFTER, ARC, PLACE, WHO } = await import('../src/band-lines.js'), { BandTalk } = await import('../src/band.js');
const rows = [...Object.values(PLACE), ...Object.values(ARC), ...Object.values(AFTER)].flat();

test('every line belongs to somebody, is short, and is said once', () => { for (const r of rows) { const [w, l, more] = r.split('|'); assert.ok(WHO[w] && l && !more && l.length < 96 && !/[—–]/.test(l), r); } assert.equal(new Set(rows.map((r) => r.slice(2))).size, rows.length); for (const a of AREAS) assert.ok(PLACE[a.name]?.length >= 4, a.name); });
test('they settle into a part of town before they talk about it, and the story goes in order', () => { const t = new BandTalk(mulberry32(2)), said = []; for (let i = 0; i < 6000; i += 1) { const l = t.update(0.1, i < 3000 ? 'Campus' : 'Linden', 1990); if (l) said.push(l.line); } const has = (list) => said.filter((l) => list.some((r) => r.slice(2) === l)); assert.equal(has(PLACE.Campus).length, 1); assert.equal(has(PLACE.Linden).length, 1); assert.deepEqual(has(ARC[1990]), ARC[1990].map((r) => r.slice(2))); });
test('they notice what you do, not every time, and never over somebody else', () => { const t = new BandTalk(mulberry32(3)); t.after('tower'); assert.equal(t.update(1, 'Campus', 2010), null); assert.equal(t.update(3, 'Campus', 2010, true), null); const l = t.update(0.1, 'Campus', 2010); assert.ok(AFTER.tower.some((r) => r.slice(2) === l.line)); t.after('tower'); assert.equal(t.due, null); t.after('venue'); assert.ok(t.due); t.update(30, 'Campus', 2010, true); const late = t.update(0.1, 'Campus', 2010); assert.ok(!late || !AFTER.venue.some((r) => r.slice(2) === late.line)); });
