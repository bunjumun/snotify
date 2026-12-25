/* Giant DOINKs on street corners. A full stash of baggies lights them; drive into a lit one and the trip starts, the stash is spent and
   that DOINK burns down for a while. No rendering. */
import { Config } from './config.js';

const D = Config.doink;
export class Doinks {
  constructor(graph, city, rng, stash) {
    this.list = []; this.trip = 0; this.stash = stash; this.nag = 0; this.city = city; this.rng = rng; this.extend([...graph.main]);
  }
  /** Stand more of them on these corners. */
  extend(nodes) {
    const { city, rng } = this, B = city.bounds, corners = nodes.filter((n) => n.edges.length > 2).map((n) => [rng(), n]).sort((a, b) => a[0] - b[0]);
    for (const [, n] of corners) {
      const e = n.edges[0], st = e.st, near = n === e.a, p = st.at(near ? Math.min(D.setback, e.len / 2) : e.len - Math.min(D.setback, e.len / 2)), off = st.width / 2 + 1.3;
      for (const s of [1, -1]) { const x = p.x - Math.cos(p.h) * off * s, z = p.z + Math.sin(p.h) * off * s; if (x < B[0] + 30 || x > B[2] - 30 || z < B[1] + 30 || z > B[3] - 30 || city.onStreet(x, z) || city.pointInBuilding(x, z, 1, 2.5) || city.collide({ x, z }, 1.5, 0, false).length) continue; if (this.list.every((d) => Math.hypot(d.x - x, d.z - z) > D.minApart)) this.list.push({ x, z, out: 0, lean: rng() * 6.283 }); break; }
    }
  }
  nearest(car) { let best = null; for (const d of this.list) { if (d.out > 0) continue; const m = Math.hypot(d.x - car.x, d.z - car.z); if (!best || m < best.m) best = { d, m }; } return best; }
  get lit() { return this.stash.full; }
  /** Strength of the trip, 0 to 1, easing out at the end. */
  get level() { return Math.min(1, this.trip / D.taper, (D.time - this.trip) / 0.5 + 0.2); }
  update(dt, car) {
    const ev = this.stash.update(dt, car, this.trip <= 0); this.nag = Math.max(0, this.nag - dt); for (const d of this.list) d.out = Math.max(0, d.out - dt); if (this.trip > 0) { this.trip = Math.max(0, this.trip - dt); if (!this.trip) ev.push({ type: 'tripEnd' }); }
    const n = this.nearest(car); if (!n || n.m >= D.radius || car.speed <= 1) return ev;
    if (!this.lit) { if (this.nag <= 0 && this.trip <= 0) ev.push({ type: 'unlit', amount: this.stash.amount }); this.nag = D.nag; return ev; }
    this.stash.spend(); n.d.out = D.relight; this.trip = D.time; ev.push({ type: 'doink', doink: n.d }); return ev;
  }
}
