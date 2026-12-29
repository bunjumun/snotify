/* The demo's camera crew. Most of the time you ride behind the van; every so often it cuts to somebody on the pavement, a low one at the wheel, one out in front, or a drone, and in the air to one off the wing or down below. Never through a wall. No rendering. */
import { RoadGraph } from './roads.js';
import { clamp, dampAngle, lerp } from './util.js';

export const CREW = { home: [6, 10] /* s behind the van between shots */, space: 1.6 /* m between the lens and a car */, clear: [0.25, 0.5, 0.75, 1] };
const side = (c, h, f, s, y) => [c.x + Math.sin(h) * f - Math.cos(h) * s, c.y + y, c.z + Math.cos(h) * f + Math.sin(h) * s];
/** dur: seconds. eye(c, h, u, s): where the camera is; h is the van's heading, steadied, u goes 0 to 1, s is -1 or 1. A `stand` stays where it was put. fast: only above this speed. */
export const SHOTS = [
  { id: 'kerb', dur: 5, stand: 1, fast: 14 },
  { id: 'wheel', dur: 4, fast: 12, eye: (c, h, u, s) => side(c, h, lerp(-3.4, 2.6, u), s * 2.9, 0.75) },
  { id: 'front', dur: 4, fast: 12, eye: (c, h, u, s) => side(c, h, 8.5, s * lerp(1.8, -1.8, u), 1.1) },
  { id: 'drone', dur: 6, fast: 8, eye: (c, h, u, s) => side(c, h, lerp(-24, -6, u), s * lerp(14, 3, u), lerp(26, 34, u)) },
];
export const AIR = [
  { id: 'wing', dur: 3.4, eye: (c, h, u, s) => side(c, h, lerp(5, -4, u), s * 11, lerp(-1, 3, u)) },
  { id: 'below', dur: 3, eye: (c, h, u, s) => side(c, h, 15, s * 5, -7) },
  { id: 'ahead', dur: 3, eye: (c, h, u, s) => side(c, h, lerp(20, 12, u), s * 3, 3) },
];
export class DemoCam {
  /** cars(): the traffic. inside(x, z, y): is that in a building? ground(x, z): height of the street. */
  constructor({ inside, ground, cars = () => [], rng = Math.random }) { Object.assign(this, { inside, ground, cars, rng }); this.shot = null; this.wait = CREW.home[0]; this.h = null; this.bag = []; this.air = false; }
  /** A car about to fill the picture. */
  crowded(eye) { return eye[1] < 4 && this.cars().some((o) => Math.hypot(o.x - eye[0], o.z - eye[2]) < CREW.space + (o.job?.len || 4.7) / 2); }
  clear(eye, c) { if (this.crowded(eye)) return false; const y = c.y + 1.4; return CREW.clear.every((k) => !this.inside(lerp(c.x, eye[0], k), lerp(c.z, eye[2], k), lerp(y, eye[1], k))); }
  rest(short = false) { this.shot = null; this.wait = short ? 1.2 : lerp(...CREW.home, this.rng()); return null; }
  /** [[eye], [target]], or null to stay behind the van. route, since: where the driver is going. busy: something the usual camera is needed for. */
  update(dt, c, { route = null, since = 0, flying = false, busy = false } = {}) {
    this.h = this.h === null ? c.h : dampAngle(this.h, c.h, 5, dt); if (flying !== this.air) { this.air = flying; this.bag = []; this.rest(true); } if (busy) return this.rest(true);
    if (!this.shot) { this.wait -= dt; if (this.wait > 0) return null; if (!this.pick(c, route, since)) return this.rest(true); }
    const S = this.shot; S.t += dt; const u = S.t / S.k.dur; if (u >= 1) return this.rest(this.air); const eye = S.at || S.k.eye(c, this.h, u, S.side), low = this.ground(eye[0], eye[2]) + 0.5; if (eye[1] < low) eye[1] = low;
    if (S.k.stand) { const d = Math.hypot(eye[0] - c.x, eye[2] - c.z), gone = (c.x - eye[0]) * S.dir[0] + (c.z - eye[2]) * S.dir[1]; if (d > 95 || gone > 32) return this.rest(); } if (!this.clear(eye, c)) return this.rest(true); return [eye, [c.x, c.y + 1.2, c.z]];
  }
  pick(c, route, since) {
    if (!this.bag.length) this.bag = (this.air ? AIR : SHOTS).map((k) => [this.rng(), k]).sort((a, b) => a[0] - b[0]).map(([, k]) => k); const [k, ...left] = this.bag; if (k.fast && c.speed < k.fast) return null; this.bag = left; const s = this.rng() < 0.5 ? -1 : 1; if (!k.stand) { this.shot = { k, t: 0, side: s }; return true; }
    const m = clamp(c.speed * 1.9, 30, 62); if (!route || route.dist < since + m + 15) return null; const p = RoadGraph.ahead(route, since + m); if (p.h === null) return null; const off = route.st.width / 2 + 1.6, eye = [p.x - Math.cos(p.h) * off * s, this.ground(p.x, p.z) + 1.5, p.z + Math.sin(p.h) * off * s]; if (!this.clear(eye, c)) return null; this.shot = { k, t: 0, at: eye, side: s, dir: [Math.sin(p.h), Math.cos(p.h)] }; return true;
  }
}
