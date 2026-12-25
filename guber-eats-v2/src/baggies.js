/* Things to collect in the traffic lanes. Baggies: an eighth, a quarter or a half each; eight eighths fill the stash, and a full stash lights
   the DOINKs. Bernstain folders use the same rules with their own numbers. No rendering. */
import { Config } from './config.js';

const EIGHTHS = ['0', '1/8', '1/4', '3/8', '1/2', '5/8', '3/4', '7/8', 'full'];
export const eighths = (n) => EIGHTHS[Math.max(0, Math.min(8, n))];
const shuffled = (a, rng) => a.map((v) => [rng(), v]).sort((p, q) => p[0] - q[0]).map(([, v]) => v);

export class Stash {
  constructor(graph, city, rng, rules = Config.baggie, type = 'baggie') {
    this.rules = rules; this.type = type; this.amount = 0; this.rng = rng; this.deck = []; this.list = []; this.graph = graph; this.city = city; this.extend(graph.traffic.filter((l) => graph.main.has(l.from)));
  }
  /** Lay more of them, in these lanes. */
  extend(links) {
    const { graph, city, rng, rules: B } = this, [x0, z0, x1, z1] = city.bounds, spots = [];
    for (const l of links) for (let d = Math.max(l.start, 12); d < l.end - 12; d += B.apart / 2) spots.push([l, d]);
    for (const [l, d] of shuffled(spots, rng)) {
      const p = graph.point(l, d, l.lanes[Math.floor(rng() * l.lanes.length)]); if (p.x < x0 + 30 || p.x > x1 - 30 || p.z < z0 + 30 || p.z > z1 - 30 || city.collide(p, 1.6, 0, false).length) continue;
      if (this.list.every((b) => Math.hypot(b.x - p.x, b.z - p.z) > B.apart)) this.list.push({ x: p.x, z: p.z, out: 0, worth: this.deal() });
    }
  }
  /** From a shuffled deck, not a dice roll, so every size keeps turning up. */
  deal() { if (!this.deck.length) this.deck = shuffled(this.rules.deck, this.rng); const [top, ...rest] = this.deck; this.deck = rest; return top; }
  get full() { return this.amount >= this.rules.needed; }
  nearest(car) { let best = null; for (const d of this.list) { if (d.out > 0) continue; const m = Math.hypot(d.x - car.x, d.z - car.z); if (!best || m < best.m) best = { d, m }; } return best; }
  /** `live` is false during a trip: bags stay on the road until it ends. A full stash leaves them too. */
  update(dt, car, live = true) {
    const ev = [], B = this.rules;
    for (const b of this.list) {
      if (b.out > 0) { b.out = Math.max(0, b.out - dt); if (!b.out) b.worth = this.deal(); continue; }
      if (!live || this.full || Math.hypot(b.x - car.x, b.z - car.z) > B.radius) continue;
      this.amount = Math.min(B.needed, this.amount + b.worth); b.out = B.respawn; ev.push({ type: this.type, worth: b.worth, amount: this.amount, full: this.full });
    }
    return ev;
  }
  spend() { this.amount = 0; }
}
