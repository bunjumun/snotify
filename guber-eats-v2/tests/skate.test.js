/* Skating in the venues: the board does what the buttons say, the points add up, and every goal can be reached. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { city, graph } from './world.js';
import { Config } from '../src/config.js';
import { SkateDoors } from '../src/skate-door.js';
import { PARKS } from '../src/skate-parks.js';
import { Card } from '../src/skate-rules.js';
import { RAMP, Room, Skater } from '../src/skate.js';
import { angDiff, mulberry32 } from '../src/util.js';

const S = Config.skate, DT = 1 / 120, OFF = { throttle: 0, brake: 0, steer: 0, hand: false };
const EMPTY = { ...PARKS[0], w: 200, d: 200, quarters: [], kickers: [], boxes: [], rails: [], letters: [], word: 'X', tape: [0, 90, 0], start: [0, -80, 0] };
const make = (park = EMPTY, done) => new Skater(park, new Card(park, done));
const go = (k, secs, inp = {}) => { const ev = []; for (let i = 0; i < secs / DT; i++) ev.push(...k.step(DT, { ...OFF, ...inp })); return ev; };
const ollie = (k, inp = {}) => { go(k, 0.5, { ...inp, hand: true }); return go(k, DT, inp); };

test('pushing gets up to speed and no further, braking stops', () => { const k = make(); go(k, 8, { throttle: 1 }); assert.ok(k.s > S.pushTop * 0.93 && k.s <= S.pushTop + 0.1, `${k.s}`); go(k, 3, { brake: 1 }); assert.ok(k.s < 0.2); });
test('a longer hold ollies higher', () => { const top = (hold) => { const k = make(); go(k, 2, { throttle: 1 }); go(k, hold, { hand: true }); let y = 0; for (let i = 0; i < 120; i++) { k.step(DT, OFF); y = Math.max(y, k.y); } assert.equal(k.mode, 'ground'); return y; }; const low = top(0.05), high = top(0.6); assert.ok(low > 0.5 && high > low + 0.4 && high < 1.6, `${low} ${high}`); });
test('a kickflip lands, banks and is worth less the second time', () => { const k = make(); go(k, 2, { throttle: 1 }); const one = () => { ollie(k); k.flip(); return go(k, 2).find((e) => e.type === 'bank').got; }, a = one(), b = one(); assert.equal(a, 120); assert.equal(b, 80); assert.equal(k.card.score, 200); });
test('tricks in one combo multiply', () => { const k = make(); go(k, 2, { throttle: 1 }); ollie(k); k.flip(); go(k, 0.44); k.step(DT, { ...OFF, brake: 1 }); go(k, 0.1, { brake: 1 }); const e = go(k, 2).find((x) => x.type === 'bank'); assert.equal(e.mult, 2); assert.ok(e.got > (120 + 90) * 2); });
test('landing on a half-turned flip, a held grab or sideways is a bail that costs the combo', () => {
  const late = make(); go(late, 2, { throttle: 1 }); ollie(late); while (late.vy > -3.5) late.step(DT, OFF); late.flip(); assert.ok(go(late, 1).some((e) => e.type === 'bail' && e.lost === 1)); assert.equal(late.card.score, 0);
  const grab = make(); go(grab, 2, { throttle: 1 }); ollie(grab); go(grab, 0.1); assert.ok(go(grab, 1.2, { brake: 1 }).some((e) => e.type === 'bail'));
  const side = make(); go(side, 2, { throttle: 1 }); ollie(side); go(side, 0.22, { steer: 1 }); assert.ok(go(side, 1).some((e) => e.type === 'bail')); go(side, S.bail + 0.1); assert.equal(side.mode, 'ground');
});
test('a 180 lands and scores, a 360 is worth more', () => { const spin = (turns) => { const k = make(); go(k, 2, { throttle: 1 }); ollie(k); go(k, turns * Math.PI / S.spin, { steer: 1 }); const e = go(k, 2); assert.ok(!e.some((x) => x.type === 'bail')); return e.find((x) => x.type === 'bank').got; }; const a = spin(1), b = spin(1.8); assert.ok(b > a * 2, `${a} ${b}`); });
test('a quarter pipe sends you up and lets you back down on the ramp', () => { const park = { ...EMPTY, d: 40, quarters: [{ side: 'n', from: -9, to: 9 }], start: [0, 10, Math.PI] }, k = make(park); let high = 0; const ev = []; for (let i = 0; i < 8 / DT; i++) { ev.push(...k.step(DT, { ...OFF, throttle: i < 2.2 / DT ? 1 : 0 })); high = Math.max(high, k.y); } assert.ok(high > RAMP.lip + 0.4, `${high}`); assert.ok(!ev.some((e) => e.type === 'bail')); assert.ok(k.z > -14, `back out at ${k.z}`); });
test('a rail can be grinded, holding on takes steering, and it chains into a flip', () => {
  const ride = (steer) => { const k = make({ ...EMPTY, rails: [[0, -60, 0, steer ? -38 : 0, 0.7, 'Test']], start: [0.1, -80, 0] }); go(k, 2.6, { throttle: 1 }); while (k.z < -63) k.step(DT, { ...OFF, throttle: 1 }); ollie(k); for (let i = 0; i < 100 && k.mode !== 'grind'; i++) k.step(DT, OFF); assert.equal(k.mode, 'grind', `at ${k.x.toFixed(2)} ${k.y.toFixed(2)} ${k.z.toFixed(2)}`); const ev = []; for (let i = 0; i < (steer ? 1.1 : 3) / DT && k.mode === 'grind'; i++) ev.push(...k.step(DT, { ...OFF, steer: steer ? Math.sign(k.bal) * 0.7 : 0 })); return { k, ev }; };
  assert.ok(ride(false).ev.some((e) => e.type === 'bail')); const { k } = ride(true); assert.equal(k.mode, 'grind'); ollie(k, { steer: 0 }); assert.equal(k.mode, 'air'); k.flip(); assert.ok(go(k, 2).find((e) => e.type === 'bank').mult >= 2);
});
test('falling off a manual costs one bail, not a string of them', () => { const k = make(); go(k, 2, { throttle: 1 }); k.flip(); assert.equal(go(k, 8, { throttle: 1 }).filter((e) => e.type === 'bail').length, 1); assert.ok(k.s > 5); });
test('a manual keeps the combo alive', () => { const k = make(); go(k, 2, { throttle: 1 }); ollie(k); k.flip(); while (k.mode === 'air') k.step(DT, OFF); k.flip(); go(k, 0.9); assert.equal(k.card.mult, 2); assert.equal(k.card.score, 0); k.flip(); go(k, 0.6); assert.ok(k.card.score > 300); });
test('goals pay once, better scores pay the difference', () => { const doors = new SkateDoors(graph), d = doors.list[0], run = (score) => { const c = new Card(d.park, d.done); c.trick('x', score); c.bank(); return doors.finish(d, c); }; assert.equal(run(6000), S.goalPay + 6); assert.equal(run(5000), 0); assert.equal(run(21000), S.goalPay + 15); });
test('both doors are on a street you can reach, let you in once, and rearm when you drive off', () => {
  const doors = new SkateDoors(graph); for (const d of doors.list) { assert.ok(Math.hypot(d.x - d.park.at[0], d.z - d.park.at[1]) < 60, d.name); assert.ok(!city.pointInBuilding(d.x, d.z, 1)); assert.ok(doors.open(d), d.name); const car = { x: d.x, z: d.z, speed: 0, grounded: true }; assert.equal(doors.update(0.1, { ...car, speed: 9 }), null); let got = null; for (let i = 0; i < 20 && !got; i++) got = doors.update(0.1, car); assert.equal(got, d); for (let i = 0; i < 40; i++) assert.equal(doors.update(0.1, car), null); doors.update(0.1, { ...car, x: car.x + 40 }); assert.ok(d.armed); }
  assert.match(city.street(doors.list[0].x, doors.list[0].z).street.name, /Hudson/); assert.match(city.street(doors.list[1].x, doors.list[1].z).street.name, /High/);
});
test('a kicker throws you into the air', () => { const k = make({ ...EMPTY, kickers: [{ x: 0, z: -60, dir: 0, w: 4, len: 3, h: 1 }] }); let y = 0, t = 0; for (let i = 0; i < 6 / DT; i++) { k.step(DT, { ...OFF, throttle: 1 }); y = Math.max(y, k.y); if (k.air) t += DT; } assert.ok(y > 1.3 && t > 0.5, `${y} ${t}`); });
test('just pushing off from the start of the Dude Locker clears the gap onto the riser and rides on', () => { const k = make(PARKS[0]), ev = []; let top = false; while (k.x < 12 && k.left > 80) { ev.push(...k.step(DT, { ...OFF, throttle: 1 })); if (k.mode === 'ground' && Math.abs(k.y - 0.55) < 0.01) top = true; } assert.ok(top && k.x >= 12, `${k.x}`); assert.ok(!ev.some((e) => e.type === 'bail')); });
for (const park of PARKS) {
  test(`${park.name}: nothing sticks out of the room, and everything to collect can be collected`, () => {
    const room = new Room(park); for (const r of room.rails) for (const [x, z] of [[r.x0, r.z0], [r.x1, r.z1]]) assert.ok(Math.abs(x) <= park.w / 2 && Math.abs(z) <= park.d / 2, r.name); assert.equal(park.letters.length, park.word.length); assert.ok(room.height(...park.start) < 0.01); assert.ok(room.rails.some((r) => r.name === park.goals.grind));
    for (const p of park.letters) { const over = p[1] - room.height(p[0], p[2]); assert.ok(over > 0.3 && over < 2.6, `letter ${over}`); }
  });
  test(`${park.name}: twenty careless runs stay in the room and never get stuck`, () => {
    let scored = 0; const got = new Set(); for (let seed = 1; seed <= 20; seed++) {
      const rng = mulberry32(seed), k = make(park), at = new Set(); let inp = { ...OFF, throttle: 1 }, next = 0, ends = 0; for (let t = 0; t < S.time + 8 && !k.over; t += DT) { if (t > next) { next = t + 0.15 + rng() * 0.5; inp = { throttle: rng() < 0.85 ? 1 : 0, brake: rng() < 0.12 ? 1 : 0, steer: rng() < 0.5 ? 0 : rng() * 2 - 1, hand: rng() < 0.4 }; if (rng() < 0.3) k.flip(); } for (const e of k.step(DT, inp)) { if (e.type === 'end') ends += 1; if (e.type === 'goal') got.add(e.id); } assert.ok(Math.abs(k.x) <= park.w / 2 && Math.abs(k.z) <= park.d / 2 && k.y >= -0.01 && k.y < park.high + 3 && Number.isFinite(k.s), `seed ${seed}: ${k.x} ${k.y} ${k.z}`); at.add(`${Math.round(k.x / 3)},${Math.round(k.z / 3)}`); }
      assert.ok(k.over); assert.equal(ends, 1); assert.ok(at.size > 12, `seed ${seed} saw ${at.size} spots`); scored = Math.max(scored, k.card.score);
    } console.log(`${park.id}: best careless score ${scored}, goals met ${[...got].join(' ')}`); assert.ok(scored > 500);
  });
  test(`${park.name}: someone who knows the room can spell the word and grind the grind`, () => {
    /** Ride at a spot, popping when close if it is off the floor. */
    const reach = (goal, hit, high, tries = 14) => { for (let n = 0; n < tries; n++) { const k = make(park), a = n * 0.9, r = 7; k.left = 1e9; const lim = (v, m) => Math.max(-m, Math.min(m, v)); k.x = lim(goal[0] + Math.sin(a) * r, park.w / 2 - 3.2); k.z = lim(goal[2] + Math.cos(a) * r, park.d / 2 - 3.2); if (k.room.height(k.x, k.z) > 0) continue; k.h = k.yaw = Math.atan2(goal[0] - k.x, goal[2] - k.z); let hand = false; for (let i = 0; i < 9 / DT; i++) { const d = Math.hypot(goal[0] - k.x, goal[2] - k.z), off = angDiff(k.h, Math.atan2(goal[0] - k.x, goal[2] - k.z)); hand = high && k.mode === 'ground' && d < 9 && d > 0.32 * Math.max(4, k.s); if (hit(k, k.step(DT, { throttle: 1, brake: 0, steer: k.mode === 'ground' ? Math.max(-1, Math.min(1, off * 4)) : 0, hand }))) return true; } } return false; };
    park.letters.forEach((p, i) => assert.ok(reach(p, (k) => k.card.letters.has(i), p[1] > 1.2), `letter ${i}`)); assert.ok(reach(park.tape, (k) => k.tape, true, 30), 'tape');
    const rail = new Room(park).rails.filter((r) => r.name === park.goals.grind), grind = rail.some((r) => [1, -1].some((dir) => { for (let back = 2.5; back < 5; back += 0.25) { const k = make(park); const sx = dir > 0 ? r.x0 : r.x1, sz = dir > 0 ? r.z0 : r.z1; k.x = sx - r.dx * dir * back; k.z = sz - r.dz * dir * back; if (Math.abs(k.x) > park.w / 2 - 0.5 || Math.abs(k.z) > park.d / 2 - 0.5) continue; k.h = k.yaw = Math.atan2(r.dx * dir, r.dz * dir); k.s = 7; k.y = k.room.height(k.x, k.z); k.charge = S.charge; k.prev = { hand: true, brake: 0 }; for (let i = 0; i < 200; i++) if (k.step(DT, OFF).some((e) => e.type === 'goal' && e.id === 'grind')) return true; } return false; })); assert.ok(grind, 'grind');
  });
}
