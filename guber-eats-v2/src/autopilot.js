/* A demo driver: follows the delivery route, keeps right, brakes for corners and traffic, backs out when wedged. Used by ?demo and by the tests. */
import { RoadGraph } from './roads.js';
import { angDiff, clamp } from './util.js';

export class Autopilot {
  constructor(graph, orders, traffic, cruise = 19) { Object.assign(this, { graph, orders, traffic, cruise, t: 0, route: null, stuck: 0, reverse: 0, held: 0, spot: null }); }
  /** tour: something with next(car, dt) that may know a better place to go than the orders do (demo-tour.js). */
  drive(c, dt) {
    const T = this.tour?.next(c, dt) || this.orders.target, idle = { throttle: 0, brake: 0, steer: 0, hand: false }; if (!T) return idle; if (T.direct) return this.aim(T, c); this.t -= dt; if (this.t <= 0 || !this.route || this.for !== T.place) { this.t = 0.15; this.for = T.place; this.route = this.graph.route(T.field, c.x, c.z, c.h); } if (!this.route) return idle;
    this.held = this.spot && Math.hypot(c.x - this.spot[0], c.z - this.spot[1]) < 14 ? this.held + dt : 0; if (!this.held) this.spot = [c.x, c.z]; if (this.held > 14) { this.spot = null; this.stuck = this.reverse = 0; return { ...idle, reset: true }; } // boxed in: do what a player would, press R
    const left = Math.hypot(T.x - c.x, T.z - c.z), r = this.route, look = 6 + c.speed * 0.45, a = RoadGraph.ahead(r, look), off = r.dist > 12 && a.h !== null ? 2.4 : 0, ax = left < 16 ? T.x : a.x - Math.cos(a.h ?? 0) * off, az = left < 16 ? T.z : a.z + Math.sin(a.h ?? 0) * off, want = angDiff(c.h, Math.atan2(ax - c.x, az - c.z));
    let v = this.cruise; for (const m of [10, 18, 28, 40]) { const q = RoadGraph.ahead(r, Math.min(r.dist, look + m)), bend = a.h === null || q.h === null ? 0 : Math.abs(angDiff(c.h, q.h)); if (bend > 0.5) v = Math.min(v, Math.sqrt(64 + 2 * 9 * m)); } if (Math.abs(want) > 0.7) v = Math.min(v, 7); v = Math.min(v, Math.sqrt(16 + 2 * 9 * Math.max(0, left - 6))); if (left < 6) v = 0; if (T.through && left < 30) v = Math.max(v, 11);
    const room = this.traffic ? this.traffic.room({ x: c.x, z: c.z, h: c.h, bold: this.stuck > 5 ? 1 : 0 }, this.traffic.cars) : Infinity; if (this.stuck < 5) v = Math.min(v, Math.sqrt(2 * 9 * Math.max(0, room - 3)));
    this.stuck = c.speed < 1 && left > 6 ? this.stuck + dt : Math.max(0, this.stuck - dt * 0.5); if (this.stuck > 7 && this.reverse <= 0) this.reverse = 1.4; if (this.reverse > 0) { this.reverse -= dt; if (this.reverse <= 0) this.stuck = 3; return { throttle: 0, brake: 1, steer: clamp(-want * 2, -1, 1), hand: false }; }
    return { throttle: c.speed < v ? 1 : 0, brake: c.speed > v + 1.5 ? 1 : 0, steer: clamp(want * 2.4, -1, 1), hand: false };
  }
  /** Straight at it, road or no road. */
  aim(T, c) { this.stuck = this.reverse = this.held = 0; this.spot = this.route = null; const want = angDiff(c.h, Math.atan2(T.x - c.x, T.z - c.z)); return { throttle: Math.abs(want) > 1.2 && c.speed > 8 ? 0 : 1, brake: Math.abs(want) > 1.6 && c.speed > 9 ? 1 : 0, steer: clamp(want * 2.6, -1, 1), hand: false }; }
}
