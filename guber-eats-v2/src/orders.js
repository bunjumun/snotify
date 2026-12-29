/* Orders: pick up at a real Columbus restaurant, drive the real route, get paid. Pay rules come from v1's Middle Class. No rendering. */
import { nameIn } from './then-names.js';
import { RIDES, feeFor } from './rides.js';
import { Config } from './config.js';
import { clamp } from './util.js';
import { BigDeal, bigFor, bigOf } from './haul.js';
import { Dealer, itemsFor, notesFor } from './order-words.js';
import { VENUES, WHO, isOpen } from './venues.js';

const O = Config.order, G = Config.gig;
export const NAMES = ['Marcy', 'Deshawn', 'Priya', 'Walt', 'Rosa', 'Kenji', 'Tasha', 'Omar', 'Birdie', 'Luis', 'Greta', 'Femi', 'Joan', 'Theo', 'Nadia', 'Curtis'];

const pick = (rng, list) => list[Math.floor(rng() * list.length)];

/** The two streets that meet nearest to a spot, as a driver would say it. */
export function crossStreet(graph, at) {
  const name = at.e.st.name; let best = null;
  for (const [n0, d0] of [[at.e.a, at.d], [at.e.b, at.e.len - at.d]]) { let n = n0, d = d0, e = at.e; for (let i = 0; i < 6; i++) { const other = n.edges.find((o) => o.st.name && o.st.name !== name); if (other) { if (!best || d < best.d) best = { d, name: other.st.name }; break; } const on = n.edges.find((o) => o !== e && o.st.name === name); if (!on) break; d += on.len; n = on.a === n ? on.b : on.a; e = on; } }
  return best?.name || '';
}

export class OrderBook {
  /** One order in three, when something is going on at the door, says so. about(x, z): those lines, set by main.js. */
  noteAt(x, z) { const now = this.about?.(x, z) || []; return this.words.deal(now.length && this.rng() < 0.34 ? now : notesFor(x, z, this.run?.era.decade)); }
  constructor({ food, graph, city, rng, town = null, run = null, ride = RIDES[0], home = null }) {
    this.words = new Dealer(rng); this.town = town; this.run = run; this.ride = ride; this.home = home; this.gig = null; this.graph = graph; this.city = city; this.rng = rng; this.order = null; this.board = []; this.hold = 0; this.wallet = 0; this.delivered = 0; this.missed = 0; this.target = null;
    this.places = food.map(([x, z, name], id) => ({ id, real: name, get name() { return nameIn(name, run?.era?.decade, Math.abs(x)); }, ...this.stop(x / 10, z / 10), used: 0 })).filter((p) => p.at && p.at.gap < O.maxWalk && this.inside(p)); this.homes = []; this.stages = VENUES.map((v) => ({ venue: v, ...this.stop(v.x, v.z) })).filter((p) => p.at && p.at.gap < O.maxWalk && this.inside(p)); this.closed = new Set(); this.extend(graph.edges.filter((e) => e.open && graph.main.has(e.a)));
  }
  /** More streets to deliver to. */
  extend(edges) {
    const { city } = this; this.homes.push(...edges.filter((e) => e.st.name && e.len > 24).flatMap((e) => [0.3, 0.7].map((t) => { const p = e.st.at(e.len * t); return { x: p.x, z: p.z, at: { e, d: e.len * t, x: p.x, z: p.z, gap: 0 } }; })).filter((p) => this.inside(p) && city.houses.near(p.x, p.z).size > 0));
  }
  /** Money that is not a fare, such as the bonus for a finished block. */
  credit(amount) { this.wallet += amount; }
  /** Prices and tips of the current era; today's when there is no run. */
  get wage() { return this.run?.wage ?? 1; }
  /** How many pickups are open at once: every finished block adds some. */
  get open() { return O.board + (this.town?.extraOrders || 0); }
  inside(p) { const b = this.city.bounds; return p.x > b[0] + 25 && p.x < b[2] - 25 && p.z > b[1] + 25 && p.z < b[3] - 25; }
  /** Where the van stops for a door at x, z: on the road outside, on the door's side. */
  stop(x, z) { const at = this.graph.locate(x, z, null, true); if (!at) return { x, z, at }; const k = at.gap > 0.1 ? at.e.st.width / 4 / at.gap : 0; return { x: at.x + (x - at.x) * k, z: at.z + (z - at.z) * k, at }; }
  /** Keep pickups near the van. The least-used places come first, so every real place turns up in time. */
  refill(car) {
    const far = (p) => Math.hypot(p.x - car.x, p.z - car.z); this.board = this.board.filter((p) => far(p) < O.boardRange * 1.6); const taken = new Set(this.board.map((p) => p.name)); if (this.order) taken.add(this.order.from.name);
    const pool = this.places.filter((p) => !taken.has(p.name) && p.at.e.open && this.graph.main.has(p.at.e.a)).map((p) => ({ p, k: p.used * 10 + (far(p) < O.boardRange ? 0 : far(p) / 10 + 1000) + (far(p) < 60 ? 5 : 0) + this.rng() })).sort((a, b) => a.k - b.k);
    for (const { p } of pool) { if (this.board.length >= this.open) break; if (this.board.some((b) => b.name === p.name || Math.hypot(b.x - p.x, b.z - p.z) < 40)) continue; p.used += 1; this.board.push(p); }
  }
  /** Music venues that can be delivered to now: open this decade, still standing, on a street that has loaded. */
  gigs() { const era = this.run?.era.decade; return era === undefined ? [] : this.stages.filter((p) => isOpen(p.venue, era) && !this.closed.has(p.venue.id) && p.at.e.open && this.graph.main.has(p.at.e.a)); }
  /** The place has been torn down. */
  shut(id) { this.closed.add(id); }
  aim(p, kind) { if (this.target?.place === p) return; this.target = { place: p, kind, x: p.x, z: p.z, field: this.graph.field(p.at) }; }
  /** keep: an order that changes hands stays the same order, with a fresh clock from here. */
  makeOrder(from, car, keep = null) {
    const span = (h) => Math.hypot(h.x - from.x, h.z - from.z), f = this.graph.field(from.at), fits = (h) => span(h) > O.minDrop && span(h) < O.maxDrop && Number.isFinite(f.cost[h.at.e.a.id]), gigs = this.gigs().filter(fits), near = gigs.length && this.rng() < Config.venue.share ? gigs : this.homes.filter(fits), pool = near.length ? near : this.homes.filter((h) => h.at.e !== from.at.e), to = keep?.to || pool[Math.floor(this.rng() * pool.length)];
    const field = this.graph.field(to.at), dist = this.graph.route(field, from.x, from.z)?.dist ?? span(to), drive = Math.max(dist, this.graph.route(field, car.x, car.z, car.h ?? null)?.dist ?? 0) /* the way the arrow will send you: it avoids U-turns */, total = Math.max(O.minTime, drive / O.pace + O.slack) * this.ride.clock, cross = crossStreet(this.graph, to.at);
    const big = !keep && (this.bigDeal ||= new BigDeal(this.rng)).next(), item = keep?.item || this.words.deal(big ? bigFor(this.run?.era.decade ?? 2020, !!to.venue).map((b) => b.item) : itemsFor(this.run?.era.decade, !!to.venue));
    return { from, to, field, dist, venue: to.venue || null, who: keep?.who || pick(this.rng, to.venue ? WHO : NAMES), item, note: keep?.note ?? bigOf(item)?.note ?? (to.venue ? '' : this.noteAt(to.x, to.z)), street: to.at.e.st.name, cross, base: (O.base + dist * O.perMetre) * this.wage * this.ride.fare * (this.home?.pay ?? 1), total, time: total, pot: 0, combo: 0, comboT: 0 };
  }
  /** Where you play tonight: a venue open this decade, a fair drive away. With none left standing or loaded, somebody's basement. */
  booking(car) {
    const far = (p) => Math.hypot(p.x - car.x, p.z - car.z), pool = this.gigs(), fit = pool.filter((p) => far(p) > G.near && far(p) < G.far), fresh = fit.filter((p) => !this.played?.(p.venue)) /* rooms you have never played come first */; if (fit.length) return pick(this.rng, fresh.length ? fresh : fit); if (pool.length) return pool.sort((a, b) => far(b) - far(a))[0];
    const homes = this.homes.filter((h) => far(h) > G.near && far(h) < G.far); return pick(this.rng, homes.length ? homes : this.homes);
  }
  /** How much of the load-in at the gig is done, 0 to 1. loadTime(): how long it takes, set by the game. */
  get loading() { return this.loadTime && this.target?.kind === 'gig' ? Math.min(1, this.hold / this.loadTime()) : 0; }
  /** On the way to the gig. The place can be torn down, or replaced, before you get there. */
  loadIn(dt, car) {
    this.board = []; if (!this.gig || (this.gig.venue && !this.gigs().includes(this.gig))) this.gig = this.booking(car); const first = this.first?.(car); if (first) { this.aim(first, 'mate'); this.hold = 0; return []; } /* no band, no gig: load-in.js */ this.aim(this.gig, 'gig'); const t = this.target, here = Math.hypot(t.x - car.x, t.z - car.z) < O.radius && car.speed < O.stopSpeed && car.grounded; this.hold = here ? this.hold + dt : 0;
    if (this.hold < (this.loadTime?.() ?? O.hold)) return []; const g = this.gig, door = G.pay * this.wage; this.gig = null; this.clear(); this.wallet += door / G.split; return [{ type: 'gig', venue: g.venue || null, door, share: door / G.split }];
  }
  /** Returns what happened: pickup, deliver, late, gig. */
  update(dt, car) {
    if (!this.order && this.run?.gigDue) return this.loadIn(dt, car);
    if (!this.order) { this.refill(car); const d = (p) => Math.hypot(p.x - car.x, p.z - car.z), best = [...this.board].sort((a, b) => d(a) - d(b))[0]; if (!best) { this.target = null; return []; } const cur = this.target?.kind === 'pickup' && this.board.includes(this.target.place) ? this.target.place : null; if (!cur || d(best) < d(cur) - 40 || d(best) < O.radius) this.aim(best, 'pickup'); }
    const o = this.order, t = this.target, here = Math.hypot(t.x - car.x, t.z - car.z) < O.radius && car.speed < O.stopSpeed && car.grounded; this.hold = here ? this.hold + dt : Math.max(0, this.hold - dt * 2);
    if (!o) { if (this.hold < O.hold) return []; this.carry(this.give(t.place, car)); return [{ type: 'pickup', order: this.order }]; }
    o.comboT -= dt; if (o.comboT <= 0) o.combo = 0;
    if (this.hold >= O.hold) { const bonus = o.base * O.fastBonus * clamp(o.time / o.total, 0, 1), tips = o.pot * (this.run?.tips ?? 1) * (1 + (this.town?.tipBoost || 0)), fee = feeFor(this.ride, o.total - o.time) * this.wage, total = o.base + bonus + tips - fee; this.wallet += total; this.delivered += 1; this.clear(); return [{ type: 'deliver', order: o, bonus, tips, fee, total }]; }
    o.time -= dt; if (o.time > 0) return []; this.missed += 1; this.clear(); return [{ type: 'late', order: o }];
  }
  /** Somebody picks up at p, you or a rival: it leaves the board. */
  give(p, by) { this.board = this.board.filter((q) => q !== p); return this.makeOrder(p, by); }
  carry(o) { this.hold = 0; this.order = o; this.target = { place: o.to, kind: 'drop', x: o.to.x, z: o.to.z, field: o.field }; }
  /** A rival's order is yours now. */
  receive(o, car) { this.carry(this.makeOrder(o.from, car, o)); }
  /** Yours is a rival's now. No penalty beyond losing it. */
  hand() { const o = this.order; this.clear(); return o; }
  /** The order is taken off you. Returns it, or null. */
  lose() { const o = this.order; if (o) { this.missed += 1; this.clear(); } return o; }
  clear() { this.order = null; this.target = null; this.hold = 0; }
  /** A stunt adds to the tip, more with each one in a row. Returns the dollars added. */
  tip(amount) { const o = this.order; if (!o) return 0; const add = amount * this.wage * this.ride.tips * (this.home?.tips ?? 1) * (1 + o.combo * 0.1); o.pot += add; o.combo = Math.min(o.combo + 1, O.maxCombo); o.comboT = O.comboWindow; return add; }
  /** A hard crash spills part of the tip and ends the streak. Returns the dollars lost. */
  spill() { const o = this.order; if (!o) return 0; const lost = o.pot * this.ride.spill; o.pot -= lost; o.combo = 0; return lost; }
}
