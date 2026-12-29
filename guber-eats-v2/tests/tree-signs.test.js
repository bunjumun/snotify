import assert from 'node:assert/strict';
import test from 'node:test';
import { city, pieces } from './world.js';
import { pairs } from '../src/util.js';
const { ALWAYS, BY_DECADE, COLS, ROWS, signOn, signsOf } = await import('../src/tree-signs.js');

test('each decade fills the sheet with short signs, none twice', () => { for (const d of [1990, 2000, 2010, 2020]) assert.equal(signsOf(d).length, COLS * ROWS, String(d)); const all = [...ALWAYS, ...Object.values(BY_DECADE).flat()]; assert.equal(new Set(all).size, all.length); for (const t of all) for (const l of t.split('/')) assert.ok(l.length && l.length < 19 && t.split('/').length < 4 && !/[—–]/.test(l), t); });
test('they face the street they are on, on side streets only', () => { let n = 0; const tiles = new Set(); for (const p of pieces.values()) for (const [x, z] of pairs(p.trees)) { const s = city.street(x, z), k = signOn(x, z, s); if (!k) continue; n += 1; tiles.add(k.tile); assert.ok(s.street.cls > 1); const to = Math.atan2(s.x - x, s.z - z); assert.ok(Math.cos(k.h - to) > 0.6); } assert.ok(n > 300 && n < 2000, String(n)); assert.equal(tiles.size, COLS * ROWS); console.log(n, 'tree signs'); });
