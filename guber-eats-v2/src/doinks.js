/* Giant lit DOINKs on street corners. Drive into one and the trip starts; it burns down and is lit again later. No rendering. */
import { Config } from './config.js';

const D = Config.doink;
export class Doinks {
  constructor(graph, city, rng) {
    this.list = []; this.trip = 0; const B = city.bounds, corners = graph.nodes.filter((n) => graph.main.has(n) && n.edges.length > 2).map((n) => [rng(), n]).sort((a, b) => a[0] - b[0]);
    for (const [, n] of corners) {
      const e = n.edges[0], st = e.st, near = n === e.a, p = st.at(near ? Math.min(D.setback, e.len / 2) : e.len - Math.min(D.setback, e.len / 2)), off = st.width / 2 + 1.3;
      for (const s of [1, -1]) { const x = p.x - Math.cos(p.h) * off * s, z = p.z + Math.sin(p.h) * off * s; if (x < B[0] + 30 || x > B[2] - 30 || z < B[1] + 30 || z > B[3] - 30 || city.onStreet(x, z) || city.pointInBuilding(x, z, 1, 2.5) || city.collide({ x, z }, 1.5, 0, false).length) continue; if (this.list.every((d) => Math.hypot(d.x - x, d.z - z) > D.minApart)) this.list.push({ x, z, out: 0, lean: rng() * 6.283 }); break; }
    }
  }
  nearest(car) { let best = null; for (const d of this.list) { if (d.out > 0) continue; const m = Math.hypot(d.x - car.x, d.z - car.z); if (!best || m < best.m) best = { d, m }; } return best; }
  /** Strength of the trip, 0 to 1, easing out at the end. */
  get level() { return Math.min(1, this.trip / D.taper, (D.time - this.trip) / 0.5 + 0.2); }
  update(dt, car) {
    const ev = []; for (const d of this.list) d.out = Math.max(0, d.out - dt); if (this.trip > 0) { this.trip = Math.max(0, this.trip - dt); if (!this.trip) ev.push({ type: 'tripEnd' }); }
    const n = this.nearest(car); if (n && n.m < D.radius && car.speed > 1) { n.d.out = D.relight; this.trip = D.time; ev.push({ type: 'doink', doink: n.d }); } return ev;
  }
}
