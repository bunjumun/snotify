import assert from 'node:assert/strict';
import test from 'node:test';
import { ADS, adFor, facesOf } from '../src/shelter-ads.js';

test('eight ads for each decade, none repeated, all short enough for the panel', () => {
  const all = Object.values(ADS).flat(); assert.equal(new Set(all).size, 32); for (const d of [1990, 2000, 2010, 2020]) assert.equal(ADS[d].length, 8); for (const t of all) { const l = t.split('/'); assert.ok(l.length >= 2 && l.length <= 3 && l.every((s) => s.length <= 22), t); assert.ok(!/—/.test(t)); }
});
test('the two sides of a panel look opposite ways and show different ads', () => { for (let i = 0; i < 102; i += 1) { const [a, b] = facesOf({ x: 5, z: 9, h: i * 0.3 }); assert.ok(Math.abs(a.nx + b.nx) < 1e-9 && Math.abs(a.nz + b.nz) < 1e-9); assert.ok((a.x - b.x) * a.nx + (a.z - b.z) * a.nz > 0.1); assert.notEqual(adFor(i, 0), adFor(i, 1)); assert.ok(adFor(i, 1) < 8); } });
