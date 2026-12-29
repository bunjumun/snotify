/* Parking at the gig: something for each decade, never a fortune, never the same twice running. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { ERAS } from '../src/eras.js';
import { PARKING, Parking } from '../src/parking.js';
import { mulberry32 } from '../src/util.js';
test('every decade has a ticket, a small bill and a lucky night, and no dashes', () => { for (const e of ERAS) { const l = PARKING[e.decade]; assert.ok(l.some((p) => p.cost >= 15) && l.some((p) => !p.cost), e.id); for (const p of l) { assert.ok(p.cost <= 40); assert.ok(!/[—–]/.test(p.title + p.line)); } } });
test('no night twice in a row, and it only ever costs', () => { const k = new Parking(mulberry32(3)); let was = ''; for (let i = 0; i < 200; i += 1) { const n = k.night(2010, 0.8); assert.notEqual(n.title, was); assert.ok(n.money <= 0 && Number.isFinite(n.money)); was = n.title; } assert.equal(k.night(1840, 1), null); });
