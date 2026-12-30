/* Where the demo goes: lit DOINKs first, then the hidden things, with a delivery now and then. While the trip lasts it drives at a building, because that is what the trip is for. No rendering. */
import { Finds, standing } from './finds.js';

export const TOUR = { near: 45, far: 950, seek: 1000 /* m to a lit DOINK worth the drive */, onTheWay: 170 /* the same with somebody's food in the van */, direct: 32 /* m: leave the lane and aim */, close: 7, look: 3.8 /* s to stand and look */, giveUp: 75, off: 26 /* m from the curb and still worth stopping for */, ram: 75 };
/** Finds worth a stop, and how much: 1 is worth a 250 m detour. The rest is seen in passing. */
export const COOL = { stage: 3, float: 3, arch: 2, script: 2, gavel: 2, artsign: 2, wave: 2, truckrow: 1.5, archcrew: 2, lastcall: 1.5, comingsoon: 1, clubnight: 2, recordboard: 2, mallhall: 3, commonscarousel: 3, washpit: 3, sawtooth: 3, scarfcrowd: 3, strongman: 2, trolleytour: 1.5, hotair: 2, soccer: 2, crane: 1, tapestack: 1, buttercow: 2, fieldtrip: 1, marathon: 1.5, drumcircle: 1.5, onemanband: 1.5, garageband: 2, minirail: 1.5 };
/** Metres of luck: how far out of its way a sight may be and still win, so no two demos go the same round. */
export const LUCK = 420;
/** One round: baggies until the stash is full, then a sight, a delivery and two more sights. The stash starts empty, like a player's. A lit DOINK goes before all of it. */
const ROUND = ['bags', 'sight', 'order', 'sight', 'sight'];
/** Does this end the demo? Anything a person does, except the sound key. Never what the demo's own driver does. */
export const endsDemo = (action, byDriver) => !byDriver && action !== 'mute' && action !== 'reset';
const far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export class DemoTour {
  /** stop(x, z): the curb in front of a spot. open(at): is that street loaded? more(): other sights now, [{name, x, z, h, size, worth, stay}]. inside(x, z): is that in a building? fresh(x, z): in one that is still itself? */
  constructor({ graph, orders, doinks, stop, open = () => true, more = () => [], decade = () => 2020, inside = () => false, fresh = inside, rng = Math.random }) { Object.assign(this, { graph, orders, doinks, stop, open, more, decade, inside, fresh, rng, luck: new Map() }); this.list = new Finds({ open: () => null }).list.filter((p) => COOL[p.kind] && !p.o.sky && !p.o.afloat); this.seen = new Set(); this.step = 0; this.goal = null; this.t = 0; this.shot = null; this.wall = undefined; this.rest = 0; }
  /** What the driver heads for: {x, z, place, field, through, direct}, or null to follow the orders. */
  next(car, dt) {
    if (this.doinks.trip > 0) return this.ram(car, dt); if (this.wall !== undefined) { this.wall = undefined; this.goal = null; }
    const G = this.goal; if (G) { this.t += dt; if (this.over(G, car, dt)) this.goal = null; }
    if (!this.shot) { const d = this.doink(car); if (d && this.goal?.what !== 'doink') { if (this.goal?.sight) this.seen.delete(this.goal.sight.name); this.set(d); } }
    if (!this.goal) this.plan(car); const g = this.goal; if (!g) return null; g.direct = !!g.through && far(g, car) < TOUR.direct && g.what === 'doink'; return g;
  }
  set(g) { this.goal = g; this.t = 0; this.shot = null; }
  target(p, name, what, o = {}) { const at = p.at || this.stop(p.x, p.z).at; if (!at || !this.open(at)) return null; return { kind: 'tour', what, x: p.x, z: p.z, field: this.graph.field(at), place: { name, at, x: p.x, z: p.z }, ...o }; }
  doink(car) { if (!this.doinks.lit) return null; const n = this.doinks.nearest(car); if (!n || n.m > (this.orders.order ? TOUR.onTheWay : TOUR.seek) || this.missed === n.d) return null; return this.target(n.d, 'A lit DOINK', 'doink', { through: true, spot: n.d }); }
  over(g, car, dt) {
    if (this.t > TOUR.giveUp) { if (g.what === 'doink') this.missed = g.spot; if (g.what === 'bag' || g.what === 'sight') this.step += 1; this.shot = null; return true; }
    if (g.what === 'doink') return g.spot.out > 0 || !this.doinks.lit; if (g.what === 'bag') { if (this.doinks.lit) this.step += 1; return g.spot.out > 0 || this.doinks.lit; }
    if (!this.shot && far(g, car) < TOUR.close && car.speed < 1.2) this.shot = { at: g.sight, t: 0 }; if (!this.shot) return false; this.shot.t += dt; if (this.shot.t < (g.sight.stay || TOUR.look)) return false; this.shot = null; this.step += 1; return true;
  }
  plan(car) {
    if (this.orders.order) { this.took = true; return; } const now = ROUND[this.step % ROUND.length];
    if (now === 'order') { if (this.took) { this.took = false; this.step += 1; this.plan(car); } return; }
    if (now === 'bags') { const n = this.doinks.lit ? null : this.doinks.stash.nearest(car), g = n && this.target(n.d, 'A baggie', 'bag', { through: true, spot: n.d }); if (g) this.set(g); else this.step += 1; return; }
    const s = this.sight(car); if (s) this.set(s); else this.step += 1;
  }
  /** The same all through one demo, different in the next. */
  chance(name) { if (!this.luck.has(name)) this.luck.set(name, this.rng()); return this.luck.get(name); }
  sight(car) {
    const D = this.decade(), all = [...this.list.filter((p) => standing(p, D)).map((p) => ({ name: p.name, x: p.x, z: p.z, h: p.h, size: p.size, worth: COOL[p.kind] })), ...this.more()], score = (p) => far(p, car) - p.worth * 250 + this.chance(p.name) * LUCK;
    for (const p of all.filter((q) => !this.seen.has(q.name) && far(q, car) > TOUR.near && far(q, car) < TOUR.far).sort((a, b) => score(a) - score(b)).slice(0, 12)) { const s = this.stop(p.x, p.z); this.seen.add(p.name); if (!s.at || far(s, p) > TOUR.off + p.size) continue; const g = this.target(s, p.name, 'sight', { sight: p }); if (g) return g; }
    return null;
  }
  /** On a trip: the nearest wall more or less ahead, straight at it. */
  ram(car, dt) {
    this.shot = null; if (this.wall === null && (this.rest += dt) > 1.3) this.wall = undefined; if (this.wall === undefined) this.rest = 0; if (this.wall === undefined) this.wall = this.ahead(car); if (this.wall && far(this.wall, car) > TOUR.ram * 1.3) this.wall = null; if (!this.wall) return null;
    return { kind: 'tour', what: 'ram', direct: true, through: true, place: { name: 'That building', at: this.goal?.place.at || this.wall.at }, field: null, ...this.wall };
  }
  /** One building down: back off a little, then look for the next. */
  hit() { if (this.doinks.trip > 0) this.wall = null; }
  ahead(car) { let best = null; for (let i = -7; i <= 7; i += 1) { const h = car.h + i * 0.17; for (let d = 8; d < TOUR.ram; d += 2) { const x = car.x + Math.sin(h) * d, z = car.z + Math.cos(h) * d; if (!this.inside(x, z)) continue; const cost = d + Math.abs(i) * 5; if (d > 10 && this.fresh(x + Math.sin(h), z + Math.cos(h)) && (!best || cost < best.cost)) best = { x: x + Math.sin(h) * 3, z: z + Math.cos(h) * 3, cost, at: this.stop(car.x, car.z).at }; break; } } return best; }
  /** The camera while it stands and looks: [[eye], [target]], or null when a wall is in the way. */
  framing(groundAt = () => 0) {
    const s = this.shot; if (!s) return null; const { x, z, h, size } = s.at, r = Math.max(8, size * 2 + 5), y = groundAt(x, z) || 0, a = h + (s.t - TOUR.look / 2) * 0.09, tall = Math.max(1.5, size * 0.6), eye = [x + Math.sin(a) * r, y + 1.6 + size * 0.35, z + Math.cos(a) * r];
    for (const k of [0.4, 0.7, 1]) if (this.inside(x + (eye[0] - x) * k, z + (eye[2] - z) * k)) return null; return [eye, [x, y + tall, z]];
  }
}
