import assert from 'node:assert/strict';
import test from 'node:test';
import './world.js';
import { ADS, adsFor } from '../src/radio-ads.js';
import { Radio } from '../src/radio.js';

test('commercials fit the screen, never repeat, and every decade has its own', () => {
  const all = Object.values(ADS).flat(); assert.equal(new Set(all).size, all.length); for (const t of all) { assert.ok(t.length < 96, t); assert.ok(!/[—"]/.test(t), t); } for (const d of [1990, 2000, 2010, 2020]) assert.ok(adsFor(d).length >= 20, `${d}`);
});
test('staying in one place gets you a commercial, but never two in a row without a rest', () => {
  const r = new Radio(Math.random), heard = []; for (let t = 0; t < 400; t++) { const s = r.update(1, 0, 0, 2000); if (s) heard.push([t, s]); }
  assert.ok(heard.length >= 3 && heard.length <= 6, `${heard.length}`); assert.ok(!heard[0][1].ad); for (const [, s] of heard.slice(1)) assert.ok((s.ad ? adsFor(2000).includes(s.line) : s.dj)); for (let i = 1; i < heard.length; i++) assert.ok(heard[i][0] - heard[i - 1][0] >= 60);
});
