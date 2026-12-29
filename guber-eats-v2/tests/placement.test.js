/* A thing named after a street stands on that street, and a house number on High Street is where that number is. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { streets } from './world.js';
const { LOCALS } = await import('../src/local-list.js');
const ORDINALS = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh'], NUM = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th', '11th'];
const norm = (s) => ORDINALS.reduce((t, o, i) => t.replace(new RegExp(`\\b${o}\\b`, 'g'), NUM[i]), s.toLowerCase()), bare = (s) => norm(s).replace(/^(east|west|north|south) /, '').replace(/ (street|avenue|road|boulevard)$/, '');
const by = new Map(); for (const s of streets.list || streets) if (/(Street|Avenue|Road|Boulevard)$/.test(s.name)) by.set(bare(s.name), [...(by.get(bare(s.name)) || []), s]);
const away = (name, x, z) => Math.min(...by.get(name).flatMap((s) => Array.from({ length: Math.ceil(s.length / 8) + 1 }, (_, i) => { const p = s.at(Math.min(s.length, i * 8)); return Math.hypot((p.x ?? p[0]) - x, (p.z ?? p[1]) - z); })));
/** Named after a street without claiming to be on it. */
const ELSEWHERE = new Set(['River Road Stall']);
test('what is named after a street is on it', () => {
  const lost = []; let n = 0; for (const p of LOCALS.filter((r) => r[2] && !ELSEWHERE.has(r[2]))) for (const m of norm(p[2]).matchAll(/([a-z0-9]+) (street|avenue|road|boulevard)\b/g)) if (by.has(m[1])) { n += 1; const d = away(m[1], p[3], p[4]); if (d > 90) lost.push(`${p[2]}: ${Math.round(d)} m from ${m[1]}`); }
  assert.ok(n > 30, `only ${n} looked at`); assert.deepEqual(lost, []);
});
test('house numbers on North High are where that number is', () => {
  const PINS = [[700, -1600], [1030, -2354], [1100, -2498], [1998, -4532], [2590, -5873]], z = (n) => { const i = Math.max(1, PINS.findIndex((p) => p[0] >= n)), a = PINS[i - 1], b = PINS[i]; return a[1] + (n - a[0]) * (b[1] - a[1]) / (b[0] - a[0]); };
  const lost = []; let n = 0; for (const p of LOCALS.filter((r) => r[2])) { const m = `${p[2]} ${p[9]}`.match(/\b(\d{3,4}) (?:N|North) High/); if (!m || +m[1] < 700 || +m[1] > 2590) continue; n += 1; if (Math.abs(p[4] - z(+m[1])) > 130) lost.push(`${p[2]}: ${m[1]} at ${p[4]}, not ${Math.round(z(+m[1]))}`); }
  assert.ok(n > 15, `only ${n} looked at`); assert.deepEqual(lost, []);
});
