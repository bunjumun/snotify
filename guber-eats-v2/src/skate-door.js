/* The doors of the venues you can skate in: stop in the ring outside and you are in. Keeps what each room has already paid. No rendering. */
import { Config } from './config.js';
import { PARKS } from './skate-parks.js';

const S = Config.skate;
export class SkateDoors {
  constructor(graph) { this.graph = graph; this.list = PARKS.map((park) => { const at = graph.locate(...park.at, null, true), p = graph.pose(...park.at, 0, true); return { park, name: park.name, at, x: p.x, z: p.z, done: new Set(), record: 0, armed: true }; }); this.hold = 0; }
  open(d) { return !d.shut && d.at.e.open && this.graph.main.has(d.at.e.a); }
  nearest(car) { let best = null; for (const d of this.list) { if (!this.open(d)) continue; const m = Math.hypot(d.x - car.x, d.z - car.z); if (!best || m < best.m) best = { d, m }; } return best; }
  /** The door you have been stopped at long enough, or null. You have to drive off before the same one lets you in again. */
  update(dt, car) { const n = this.nearest(car); for (const d of this.list) if (Math.hypot(d.x - car.x, d.z - car.z) > S.radius + 6) d.armed = true; this.hold = n && n.d.armed && n.m < S.radius && car.speed < S.stopSpeed && car.grounded ? this.hold + dt : 0; if (this.hold < S.hold) return null; this.hold = 0; n.d.armed = false; return n.d; }
  /** Settle up after a run: what it pays at today's prices. */
  finish(d, card) { const pay = card.pay(d.record); d.done = new Set([...d.done, ...card.fresh]); d.record = Math.max(d.record, card.score); return pay; }
}
