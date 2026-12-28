/* The CEO: top hat, on the phone, on some sidewalk near you. He is the only one who does not look up. Clip him and he flies, dusts himself off, and his
   lawyers make your insurance premiums go away for two minutes. No rendering. */
import { Config } from './config.js';

const C = Config.ceo;
export class Ceo {
  /** walkers: they know where the sidewalks are. */
  constructor(walkers) { Object.assign(this, { walkers, at: null, out: C.first, fly: 0 }); }
  place(car) {
    const { graph, rng } = this.walkers, pool = graph.edges.filter((e) => { if (!e.open || e.len < 30 || !graph.main.has(e.a)) return false; const p = e.st.at(e.len / 2), m = Math.hypot(p.x - car.x, p.z - car.z); return m > C.near && m < C.far; });
    for (let i = 0; pool.length && i < 12; i += 1) { const e = pool[Math.floor(rng() * pool.length)], w = { e, side: rng() < 0.5 ? 1 : -1, dir: 1, d: e.len / 2, step: 0, y: 0 }, p = this.walkers.spot(w, w.d); if (this.walkers.free(p)) { this.at = Object.assign(w, p); return; } }
  }
  /** Returns hit when you got him. */
  update(dt, car) {
    if (this.out > 0) { this.out -= dt; return []; } if (!this.at) { this.place(car); if (!this.at) this.out = 2; return []; } const w = this.at;
    if (this.fly > 0) { this.fly -= dt; const t = C.fly - this.fly; w.x += w.vx * dt; w.z += w.vz * dt; w.y = Math.max(0, 9 * t - 9 * t * t); if (this.fly <= 0) { this.at = null; this.out = C.again; } return []; }
    const m = Math.hypot(w.x - car.x, w.z - car.z); if (m > C.lost) { this.at = null; return []; }
    if (m < C.radius && car.speed > C.speed && car.grounded) { this.fly = C.fly; w.vx = car.vx * 0.8; w.vz = car.vz * 0.8; return [{ type: 'hit' }]; }
    const d = w.d + w.dir * C.pace * dt; if (d < 3 || d > w.e.len - 3 || !this.walkers.free(this.walkers.spot(w, d + w.dir))) w.dir = -w.dir; else w.d = d; Object.assign(w, this.walkers.spot(w, w.d), { step: w.step + C.pace * dt * 3.4 }); return [];
  }
}
