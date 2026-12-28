import assert from 'node:assert/strict';
import test from 'node:test';
import { SKIES, SPELLS, Weather } from '../src/weather.js';
import { mulberry32 } from '../src/util.js';

test('every spell names a sky that exists and no line has a long dash', () => { for (const list of Object.values(SPELLS)) for (const [sky, title, line] of list) { assert.ok(SKIES[sky], sky); assert.ok(title && line); assert.ok(!/[\u2013\u2014]/.test(title + line)); } });
test('twenty minutes of each decade: all its weather comes round, it clears up, and nothing leaves 0 to 1', () => {
  for (const decade of [1990, 2000, 2010, 2020]) {
    const w = new Weather(mulberry32(decade), decade), seen = new Set(); let clear = 0, low = 1; for (let i = 0; i < 20 * 60 * 20; i += 1) { const e = w.update(1 / 20); if (e) seen.add(e.title); if (w.gloom < 0.05) clear += 1; low = Math.min(low, w.hold); for (const k of ['gloom', 'thick', 'rain', 'flakes', 'wind', 'wet', 'snow']) assert.ok(w[k] >= 0 && w[k] <= 1, k); }
    assert.deepEqual([...seen].sort(), SPELLS[decade].map((s) => s[1]).sort()); assert.ok(clear / 24000 > 0.4, `${decade} clear ${clear / 24000}`); assert.ok(low > 0.5 && low < 0.9);
  }
});
test('the first minute and a half is always clear, and so is a new decade', () => { const w = new Weather(mulberry32(3), 1990); for (let i = 0; i < 95; i += 1) assert.equal(w.update(1), null); for (let i = 0; i < 60; i += 1) w.update(1); w.setEra(2000); assert.equal(w.sky, 'clear'); assert.equal(w.update(1), null); });
