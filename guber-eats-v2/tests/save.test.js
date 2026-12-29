/* A run that is left and picked up again. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { bounds, buildings, core, pieces, streets } from './world.js';
import { ChunkMap, CityStream } from '../src/city-stream.js';
import { CityQuery } from '../src/city-query.js';
import { Config } from '../src/config.js';
import { ERAS, Run } from '../src/eras.js';
import { Town } from '../src/gentrify.js';
import { homeOf, readBooks, startCash } from '../src/household.js';
import { OrderBook } from '../src/orders.js';
import { RoadGraph } from '../src/roads.js';
import { SaveSlot, pack, summary, unpack, worthKeeping } from '../src/save.js';
import { Traffic } from '../src/traffic.js';
import { mulberry32 } from '../src/util.js';

const state = (over = {}) => ({ run: new Run('2000s'), ride: { id: 'scooter' }, house: { home: homeOf('struggle'), books: readBooks({ clock: 40, months: 3, surcharge: 0.16, tickets: -20 }) }, orders: { wallet: startCash(homeOf('struggle'), new Run('2000s').era), delivered: 0, missed: 0 }, town: Town.sized(core.blocks), stash: { amount: 0 }, files: { amount: 0, rules: Config.file }, hunt: { whistle: null }, doors: { list: [] }, car: { x: 12.34, z: -56.78, h: 1.234 }, ...over });
const trip = (s) => unpack(JSON.stringify(pack(s, buildings.length)), buildings.length);

test('money, decade, towers, collected things and the spot survive a save', () => {
  const s = state({ orders: { wallet: 123.456, delivered: 9, missed: 2 }, stash: { amount: 5 }, files: { amount: 2, rules: Config.file }, doors: { list: [{ park: { id: 'a' }, record: 900, done: new Set(['x']) }, { park: { id: 'b' }, record: 0, done: new Set() }] } });
  s.run.advance(); s.run.deliver(); s.run.deliver(); const block = buildings[0].block, lots = buildings.filter((b) => b.block === block); lots.forEach((b) => s.town.take(b));
  const o = trip(s), r = Run.from(o), t = Town.sized(core.blocks); t.restore(o.taken); t.restore(o.taken);
  assert.equal(o.wallet, 123.46); assert.equal(o.delivered, 9); assert.equal(o.missed, 2); assert.equal(o.stash, 5); assert.equal(o.files, 2); assert.equal(o.ride, 'scooter'); assert.deepEqual([o.x, o.z, o.h], [12.3, -56.8, 1.23]); assert.deepEqual(o.skate, [['a', 900, ['x']]]);
  assert.equal(r.era.id, '2010s'); assert.equal(r.first.id, '2000s'); assert.equal(r.done, 2); assert.equal(t.rent, s.town.rent); assert.equal(t.tipBoost, s.town.tipBoost); assert.equal(t.extraOrders, s.town.extraOrders); assert.equal(t.taken.size, lots.length); assert.equal(t.take(lots[0]), null, 'a tower is not taken twice');
});
test('the songs the band learned survive a save, and a strange number does not', () => { assert.equal(trip(state({ practice: { known: 2 } })).songs, 2); const none = trip(state()); assert.equal(none.songs, 0); const s = pack(state(), buildings.length); for (const [bad, is] of [[-4, 0], [99, 3], ['2', 0], [1.5, 0], [undefined, 0]]) assert.equal(unpack(JSON.stringify({ ...s, songs: bad }), buildings.length).songs, is); });
test('a run that is won stays won', () => { const s = state(); while (!s.run.finished) s.run.advance(); const r = Run.from(trip(s)); assert.ok(r.finished); assert.equal(r.era, ERAS.at(-1)); assert.equal(r.deliver(), null); });
test('leaving during a chase puts you one folder short, not at zero and not stuck at full', () => { const o = trip(state({ hunt: { whistle: { name: 'x' } } })); assert.equal(o.files, Config.file.needed - 1); });
test('a run in which nothing has happened does not replace the last one', () => {
  assert.ok(!worthKeeping(pack(state(), 1))); assert.ok(worthKeeping(pack(state({ orders: { wallet: 4, delivered: 1, missed: 0 } }), 1))); const s = state(); s.run.advance(); assert.ok(worthKeeping(pack(s, 1))); const g = state(); g.town.take(buildings[3]); assert.ok(worthKeeping(pack(g, 1)));
});
test('damaged, foreign or outdated saves are refused; a changed map only costs the towers', () => {
  const s = state({ orders: { wallet: 7, delivered: 1, missed: 0 } }); s.town.take(buildings[3]); const good = pack(s, buildings.length);
  for (const bad of ['', '{', 'null', '[]', '3', JSON.stringify({ ...good, v: 99 }), JSON.stringify({ ...good, era: '1870s' }), JSON.stringify({ ...good, x: null })]) assert.equal(unpack(bad, buildings.length), null, bad);
  const moved = unpack(JSON.stringify(good), buildings.length + 1); assert.equal(moved.wallet, 7); assert.deepEqual(moved.taken, []); const odd = unpack(JSON.stringify({ ...good, taken: [[1, 2], 'x', [-4, 1], [1.5, 2]], skate: 'no', wallet: 'lots' }), buildings.length); assert.deepEqual(odd.taken, [[1, 2]]); assert.deepEqual(odd.skate, []); assert.equal(odd.wallet, 0);
});
test('no storage, or a full one, never stops the game', () => {
  const warn = console.warn; console.warn = () => {}; const none = new SaveSlot(5, () => { throw new Error('blocked'); }); assert.equal(none.read(), null); assert.equal(none.write({}), false);
  const full = new SaveSlot(5, () => ({ getItem: () => null, setItem: () => { throw new Error('quota'); } })); assert.equal(full.read(), null); assert.equal(full.write({}), false); console.warn = warn;
  const box = new Map(), ok = new SaveSlot(buildings.length, () => ({ getItem: (k) => box.get(k) ?? null, setItem: (k, v) => box.set(k, v) })); assert.ok(ok.write(pack(state({ orders: { wallet: 3, delivered: 1, missed: 0 } }), buildings.length))); assert.equal(ok.read().wallet, 3);
});
test('wherever the van was left there is somewhere to go and something to deliver', async () => {
  const rng = mulberry32(11), pause = () => new Promise((r) => { setImmediate(r); }), all = new RoadGraph(streets), spots = Array.from({ length: 24 }, () => { const e = all.edges.filter((q) => all.whole.has(q.a))[Math.floor(rng() * all.edges.length * 0.9)] || all.edges[0]; return e.st.at(e.len * rng()); }); let most = 0;
  for (const s of spots) {
    const query = new CityQuery({ streets, bounds, curb: Config.curb }), graph = new RoadGraph(streets), map = new ChunkMap(bounds, core.piece, core.pieces), touch = new Map(graph.edges.map((e) => [e, map.touched(e.st.pts)])), S = new CityStream({ map, wait: pause, fetchPiece: async (k) => pieces.get(k), make: { *solid(k, d) { query.add(buildings.slice(d.first, d.first + d.buildings.length), d.rails); }, *open() { yield; } } });
    const root = graph.locate(s.x, s.z, null, true).e.a; S.startAt(s.x, s.z, Config.stream.reach); let tried = -1; const roomy = () => { if (S.open.size === tried) return false; tried = S.open.size; graph.grow((e) => S.drivable(touch.get(e)), root); return S.done || (graph.main.size >= 40 && core.food.some(([x, z]) => { const at = graph.locate(x / 10, z / 10, null, true); return at && at.gap < Config.order.maxWalk && graph.reachable(at.e); })); };
    for (let i = 0; i < 9000 && !(S.ready && roomy()); i++) { S.tick(5); await pause(); } most = Math.max(most, S.open.size);
    const p = graph.pose(s.x, s.z, 0), b = new OrderBook({ food: core.food, graph, city: query, rng: mulberry32(1) }), t = new Traffic(graph, query, rng); b.update(0.1, { ...p, speed: 0, grounded: true }); t.populate(p, true); const at = `${s.x | 0},${s.z | 0}`;
    assert.ok(Math.hypot(p.x - s.x, p.z - s.z) < 60, `${at} moved ${Math.hypot(p.x - s.x, p.z - s.z) | 0} m`); assert.ok(b.board.length, at); assert.ok(b.homes.length > 5, at); assert.ok(t.cars.length, at); assert.ok(Number.isFinite(graph.route(b.target.field, p.x, p.z).dist), at);
  } console.log(`at most ${most} of ${core.pieces.length} pieces open before driving`);
});
test('background and books survive a save, and a gig that is due stays due', () => {
  const s = state(); s.run.skip(); const o = trip(s); assert.equal(o.home, 'struggle'); assert.equal(o.older, false); assert.deepEqual(o.books, s.house.books); assert.ok(Run.from(o).gigDue); assert.match(summary(o), /gig tonight/);
});
test('a run from before there was rent loads as Middle Class with clean books', () => {
  const { home, books, ...old } = pack(state({ orders: { wallet: 92.55, delivered: 1, missed: 0 } }), 1), o = unpack(JSON.stringify(old), 1); assert.equal(o.home, 'middle'); assert.equal(o.older, true); assert.equal(o.wallet, 92.55); assert.deepEqual(o.books, readBooks(null)); assert.deepEqual(readBooks({ clock: NaN, rent: -5, months: 'x', tickets: -9 }), { ...readBooks(null), tickets: -9 });
});
test('a run that is over is gone from this browser', () => { const m = new Map(), slot = new SaveSlot(1, () => ({ getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) })); slot.write(pack(state(), 1)); assert.ok(slot.read()); slot.clear(); assert.equal(slot.read(), null); });
