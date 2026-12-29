/* Practice in the van: only with the whole band and moving, a knock costs you the song, and it pays at the door. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { ERAS } from '../src/eras.js';
import { FLUBS, Practice, REHEARSE, SONGS } from '../src/practice.js';
const drive = (p, s, { speed = 12, decade = 1990, ready = true } = {}) => { const out = []; for (let t = 0; t < s; t += 0.1) { const e = p.update(0.1, speed, decade, ready); if (e) out.push(e); } return out; };
test('three songs for every decade, no dashes', () => { const all = ERAS.flatMap((e) => SONGS[e.decade]); assert.equal(all.length, ERAS.length * 3); assert.equal(new Set(all.map((s) => s.name)).size, all.length); for (const t of [...all.flatMap((s) => [s.name, s.line]), ...FLUBS]) assert.ok(!/[—–]/.test(t), t); });
test('nobody practices parked, or without the whole band', () => { const p = new Practice(); assert.equal(drive(p, 100, { speed: 0 }).length, 0); assert.equal(drive(p, 100, { ready: false }).length, 0); assert.equal(p.play(1).money, 0); });
test('three songs and then they are done, and the gig pays for them once', () => { const p = new Practice(); assert.deepEqual(drive(p, REHEARSE.time * 5).map((e) => e.left), [2, 1, 0]); assert.deepEqual(p.play(0.5), { n: 3, money: 3 * REHEARSE.each * 0.5 }); assert.equal(p.play(1).n, 0); });
test('a knock starts the song over, and only says so when it hurt', () => { const p = new Practice(() => 0); drive(p, 2); assert.equal(p.knock(), null); drive(p, REHEARSE.time - 5); assert.equal(p.knock(), FLUBS[0]); assert.equal(drive(p, REHEARSE.time - 5).length, 0); });
test('a decade without songs is quiet, not broken', () => assert.equal(drive(new Practice(), 100, { decade: 1840 }).length, 0));
