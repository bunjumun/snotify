/* Backgrounds, rent, repairs, insurance, scratch-offs, the estate, the CEO and the gig. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { Stash } from '../src/baggies.js';
import { Ceo } from '../src/ceo.js';
import { Config } from '../src/config.js';
import { ERAS, Run } from '../src/eras.js';
import { HOMES, Household, homeOf, startCash } from '../src/household.js';
import { OrderBook } from '../src/orders.js';
import { mulberry32 } from '../src/util.js';
import { VENUES, isOpen } from '../src/venues.js';
import { Walkers } from '../src/walkers.js';
import { city, graph, map } from './world.js';

const M = Config.money, near = (a, b, why) => assert.ok(Math.abs(a - b) < 0.006, `${why || ''} ${a} is not ${b}`);
const live = (id, { cash, era = '2020s', rent = 0 } = {}) => { const run = new Run(era), home = homeOf(id), orders = { wallet: cash ?? startCash(home, run.era), credit(a) { this.wallet += a; } }; return new Household(home, orders, { run, town: { rent } }); };
const months = (h, n) => { const ev = []; for (let i = 0; i < n * M.month; i += 1) ev.push(...h.update(1)); return ev; };

test('the backgrounds start with what the menu promises, less in older money', () => { assert.deepEqual(HOMES.map((h) => startCash(h, ERAS.at(-1))), [25000, 3000, 250]); assert.ok(startCash(homeOf('middle'), ERAS[0]) < 2500); assert.equal(homeOf('gone').id, 'middle'); });
test('rent is due once a month, follows the decade, and towers raise it up to a point', () => {
  const h = live('middle'), ev = months(h, 1); assert.equal(ev.length, 1); assert.equal(ev[0].rent, M.rent); assert.equal(h.orders.wallet, 3000 - M.rent); near(live('middle', { era: '1990s' }).rent, M.rent * 0.55 ** 0.55); assert.equal(live('middle', { rent: 50 }).rent, M.rent + 50); assert.equal(live('middle', { rent: 1e6 }).rent, M.rent + M.towerCap);
});
test('the run ends on the first rent day you cannot pay, not before', () => {
  const h = live('struggle', { cash: 100 }); h.crash('building', 40); assert.ok(h.orders.wallet < h.rent); h.orders.wallet = -5; for (let i = 0; i < M.month - 1; i += 1) assert.deepEqual(h.update(1), [], 'in the red is not the end yet'); assert.equal(h.update(1)[0].broke, true);
  const ok = live('struggle', { cash: -5 }); for (let i = 0; i < 50; i += 1) ok.update(1); ok.orders.credit(ok.rent + 5); assert.equal(months(ok, 0.5)[0].broke, false, 'paid to the cent');
});
test('insurance pays its share, remembers it, and forgets after a quiet quarter', () => {
  const none = live('struggle'), mid = live('middle'), nepo = live('nepo'); for (const h of [none, mid, nepo]) assert.equal(h.crash('building', M.free - 0.1), null); const hit = (h) => h.crash('building', M.free + M.span); const a = hit(none), b = hit(mid), c = hit(nepo); assert.equal(a.paid, 30); assert.equal(a.covered, 0); near(b.paid, 13.5); near(c.paid, 5); near(b.paid + b.covered, b.bill); assert.equal(none.books.surcharge, 0); near(mid.books.surcharge, M.surcharge);
  const small = live('middle').crash('building', M.free + 1); assert.equal(small.covered, 0, 'below the deductible it is yours'); for (let i = 0; i < 50; i += 1) hit(mid); near(mid.books.surcharge, M.surchargeCap); const [, , q1] = months(mid, 3), [, , q2] = months(mid, 3); near(q1.premium, 48); near(mid.books.surcharge, M.surchargeCap - M.surcharge); assert.ok(q2.premium <= q1.premium); assert.equal(months(live('struggle', { cash: 1e4 }), 3)[2].premium, 0);
});
test('hitting the CEO stops the premiums for two minutes', () => { const a = live('middle'), b = live('middle'); b.waive(); const pa = months(a, 3)[2].premium, pb = months(b, 3)[2].premium; near(pa, 30); near(pb, 30 * (300 - M.waive) / 300, 'waived'); });
test('scratch-offs: every outcome turns up at its odds, wins and losses stay in bounds, broke or rich', () => {
  for (const { id } of HOMES) { const g = mulberry32(5), seen = {}; let sum = 0; for (let i = 0; i < 8000; i += 1) { const h = live(id), t = h.scratch(g()); seen[`${t.kind}${t.v}`] = (seen[`${t.kind}${t.v}`] || 0) + 1; sum += t.change; assert.equal(t.change > 0, t.kind === 'times'); near(h.orders.wallet, startCash(h.home, h.run.era) + t.change); } const L = homeOf(id).lottery, all = L.reduce((s, [w]) => s + w, 0); for (const [w, k, v] of L) assert.ok(Math.abs(seen[`${k}${v}`] / 8000 - w / all) < 0.02); console.log(`${id}: a ticket is worth $${(sum / 8000).toFixed(0)} on average`); if (id === 'struggle') assert.ok(sum < 0); else assert.ok(sum > 0); }
  for (const cash of [-50, 0, 1e6]) for (const r of [0, 0.5, 0.999999]) { const h = live('middle', { cash }), t = h.scratch(r); assert.ok(Number.isFinite(t.change) && Math.abs(t.change) <= 300, `${t.change}`); }
});
test('the estate adds up to the cent', () => { for (const era of ERAS) { const h = live('struggle', { cash: -12.34, era: era.id }), e = h.estate(); assert.equal(e.items.reduce((s, [, v]) => s + v, 0), e.funeral); near(e.final, -12.34 - e.funeral); assert.ok(e.items.every(([, v]) => v > 0)); } });
test('pay and tips follow the background', () => { const go = (id) => { const b = new OrderBook({ food: map.food, graph, city, rng: mulberry32(2), home: id && homeOf(id) }), c = { x: 0, z: 0, speed: 0, grounded: true }; b.update(0.1, c); b.carry(b.give(b.target.place, c)); return [b.order.base, b.tip(10)]; }, [base, tip] = go(null); for (const h of HOMES) { const [p, t] = go(h.id); near(p, base * h.pay); near(t, tip * h.tips); } });
test('the gig is at a venue open that decade, a real drive away, and playing it is what ends the decade', () => {
  for (const era of ERAS) for (const seed of [1, 2, 3]) {
    const run = new Run(era.id), b = new OrderBook({ food: map.food, graph, city, rng: mulberry32(seed), run }), c = { x: -343, z: -2300, h: 0, speed: 0, grounded: true }; run.skip(); assert.deepEqual(b.update(0.1, c), []); const t = b.target; assert.equal(t.kind, 'gig'); assert.ok(isOpen(t.place.venue, era.decade)); assert.ok(Math.hypot(t.x - c.x, t.z - c.z) > Config.gig.near); assert.ok(Number.isFinite(graph.route(t.field, c.x, c.z).dist)); for (let i = 0; i < 99; i += 1) assert.deepEqual(b.update(0.1, c), []); assert.equal(b.target.place, t.place, 'it does not move'); assert.equal(b.board.length, 0);
    Object.assign(c, { x: t.x, z: t.z, speed: 30 }); assert.deepEqual(b.update(1, c), [], 'driving past is not playing'); c.speed = 0; const [e] = b.update(1, c); assert.equal(e.type, 'gig'); assert.equal(e.venue, t.place.venue); near(b.wallet, e.door / 4); assert.ok(run.gigDue); run.advance(); b.update(0.1, c); assert.equal(b.target.kind, 'pickup');
  }
});
test('an order still in the van comes first, a torn-down venue is replaced, and with none left it is a house show', () => {
  const run = new Run('1990s'), b = new OrderBook({ food: map.food, graph, city, rng: mulberry32(4), run }), c = { x: -343, z: -2300, h: 0, speed: 9, grounded: true }; b.update(0.1, c); b.carry(b.give(b.target.place, c)); run.skip(); b.update(0.1, c); assert.equal(b.target.kind, 'drop'); b.lose(); b.update(0.1, c); const first = b.target.place; b.shut(first.venue.id); b.update(0.1, c); assert.notEqual(b.target.place, first); assert.equal(b.target.kind, 'gig');
  VENUES.forEach((v) => b.shut(v.id)); b.update(0.1, c); assert.equal(b.target.kind, 'gig'); assert.ok(!b.target.place.venue); Object.assign(c, { x: b.target.x, z: b.target.z, speed: 0 }); assert.equal(b.update(1, c)[0].venue, null);
});
test('tickets lie in the lanes, spread out, and come back', () => { const T = new Stash(graph, city, mulberry32(8), Config.ticket, 'ticket'); console.log(`${T.list.length} tickets`); assert.ok(T.list.length > 15 && T.list.length < 120); const b = T.list[0], c = { x: b.x, z: b.z }; assert.equal(T.update(0.1, c).length, 1); assert.equal(T.update(0.1, c).length, 0); assert.ok(!T.full); for (let i = 0; i < 1810; i += 1) T.update(0.1, { x: 1e5, z: 1e5 }); assert.equal(T.update(0.1, c).length, 1); });
test('the CEO turns up on a sidewalk, only goes flying when you hit him at speed, and comes back', () => {
  const W = new Walkers(graph, city, mulberry32(6)), B = new Ceo(W), c = { x: -343, z: -2300, h: 0, vx: 0, vz: 0, speed: 0, grounded: true }; for (let i = 0; i < 60 * 60; i += 1) { assert.deepEqual(B.update(1 / 60, c), []); if (B.at) assert.ok(!city.onStreet(B.at.x, B.at.z) && !city.pointInBuilding(B.at.x, B.at.z, 0)); } assert.ok(B.at); const by = () => ({ ...c, x: B.at.x, z: B.at.z }); assert.deepEqual(B.update(1 / 60, by()), [], 'parked next to him'); assert.equal(B.update(1 / 60, { ...by(), speed: 12, vx: 12 })[0].type, 'hit'); let top = 0; for (let i = 0; i < 50; i += 1) { assert.deepEqual(B.update(1 / 60, c), []); top = Math.max(top, B.at?.y || 0); } assert.ok(top > 1); for (let i = 0; i < 60 * 100; i += 1) B.update(1 / 60, c); assert.ok(B.at, 'he is back');
});
