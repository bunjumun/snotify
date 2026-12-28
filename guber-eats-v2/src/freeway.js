/* The level below the streets: freeways in their cuts and the ramps that lead down to them. Answers one question, how high is the road here for somebody
   at height y, because over a freeway there are two right answers. No rendering, so it can be tested in Node. */
import { Config } from './config.js';
import { pairs } from './util.js';

const CELL = 40, REACH = 0.8, SHOULDER = 4.2; // the cut is this much wider than the road on each side, see tools/bake.py
export const UNDER = -2; // below this you are down there, not on the street

export class Freeway {
  /** data: {roads: [[ref, width, points]], ramps: [[ref, width, x, z, depth, ...]]} from tools/ramps.py. */
  constructor(data = { roads: [], ramps: [] }) {
    this.cells = new Map(); this.roads = data.roads.map(([name, w, flat]) => ({ name, width: w / 10, pts: pairs(flat) }));
    this.ramps = data.ramps.map(([name, w, ...v]) => ({ name, width: w / 10, pts: Array.from({ length: v.length / 3 }, (_, i) => [v[i * 3] / 10, v[i * 3 + 1] / 10, -v[i * 3 + 2] / 100]) }));
    const add = (line, ramp) => { for (let i = 1; i < line.pts.length; i++) this.put({ a: line.pts[i - 1], b: line.pts[i], half: line.width / 2 + (ramp ? 0.3 : SHOULDER), ramp, name: line.name }); };
    this.roads.forEach((r) => add(r, false)); this.ramps.forEach((r) => add(r, true));
  }
  put(s) {
    const c = (v) => Math.floor(v / CELL), { a, b, half: h } = s;
    for (let i = c(Math.min(a[0], b[0]) - h); i <= c(Math.max(a[0], b[0]) + h); i++) for (let j = c(Math.min(a[1], b[1]) - h); j <= c(Math.max(a[1], b[1]) + h); j++) { const k = `${i},${j}`, l = this.cells.get(k); if (l) l.push(s); else this.cells.set(k, [s]); }
  }
  /** The surface here nearest to height y: {y, ramp, name}, or null where there is only ground. Of two within REACH, the one whose middle is closer: ramps overlap where they part. */
  at(x, z, y = 0) {
    let best = null;
    for (const s of this.cells.get(`${Math.floor(x / CELL)},${Math.floor(z / CELL)}`) || []) {
      const dx = s.b[0] - s.a[0], dz = s.b[1] - s.a[1], l2 = dx * dx + dz * dz; if (l2 < 1e-6) continue;
      const t = Math.min(1, Math.max(0, ((x - s.a[0]) * dx + (z - s.a[1]) * dz) / l2)), d = Math.hypot(x - s.a[0] - dx * t, z - s.a[1] - dz * t); if (d > s.half) continue;
      const h = s.ramp ? s.a[2] + (s.b[2] - s.a[2]) * t : Config.trenchY + 0.04, off = Math.max(REACH, Math.abs(h - y)); if (!best || off < best.off - 1e-3 || (off < best.off + 1e-3 && d < best.d)) best = { y: h, ramp: s.ramp, name: s.name, off, d };
    }
    return best;
  }
  /** Is this spot part of a ramp? Keeps lamps and parked cars off it. */
  ramp(x, z) { return !!this.at(x, z)?.ramp; }
}
