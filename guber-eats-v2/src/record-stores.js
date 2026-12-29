/* Consignment: leave five copies at a real record store, come back later in the decade for the money. No rendering. */
import { FORMAT, SOLD, STORES } from './record-list.js';

export const RULE = { copies: 5, wait: 75 /* seconds before anything can have sold */, radius: 7, still: 3, hold: 0.6, deck: [0, 1, 1, 2, 2, 3, 3, 4, 5] };
export class RecordStores {
  /** stop(x, z): where the van stops for a door, as in orders.js. usable(at): has that street loaded? */
  constructor(stop, usable = () => true, rng = Math.random) { this.rng = rng; this.usable = usable; this.all = STORES.flatMap((s) => s.at.map((a) => ({ ...s, ...a, door: { x: a.x, z: a.z }, ...stop(a.x, a.z) }))).filter((s) => s.at); this.left = new Map(); this.held = 0; this.decade = null; this.visits = 0; }
  open(decade) { return this.all.filter((s) => s.from <= decade && s.to >= decade); }
  /** What is on the shelf there: undefined, seconds since you left it, or 'done'. */
  update(dt, car, decade) {
    if (decade !== this.decade) { this.decade = decade; this.left = new Map(); this.held = 0; } for (const [id, t] of this.left) if (t !== 'done') this.left.set(id, t + dt);
    const s = this.open(decade).find((p) => Math.hypot(p.x - car.x, p.z - car.z) < RULE.radius && this.usable(p.at)); if (!s) { this.held = 0; this.just = null; return null; } this.held = car.speed < RULE.still ? this.held + dt : 0; if (this.held < RULE.hold || this.just === s) return null;
    const t = this.left.get(s.id), [what, price] = FORMAT[decade]; this.just = s; if (t === 'done') return null; if (t === undefined) { this.left.set(s.id, 0); return { type: 'leave', store: s, what, copies: RULE.copies, line: s.says[this.visits++ % s.says.length] }; }
    if (t < RULE.wait) return { type: 'early', store: s }; const sold = RULE.deck[Math.floor(this.rng() * RULE.deck.length)]; this.left.set(s.id, 'done'); return { type: 'paid', store: s, what, sold, money: sold * price, line: SOLD[sold] };
  }
}
