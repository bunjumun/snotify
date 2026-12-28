/* What the wheels tell you: brick streets hum, potholes and railroad tracks thump. No rendering, no sound: main.js hands these on. */
import { MARKS, marksOf } from './road-marks.js';
import { onTrack } from './train.js';

const CELL = 3, ROOM = 1.15, SLOW = 2, FAST = 14, AGAIN = 0.35, HARD = { pothole: 1, dig: 0.45, patch: 0.3, manhole: 0.3, grate: 0.3 }, TRACKS = 0.7, keyOf = (x, z) => (Math.floor(x / CELL) + 4096) * 8192 + Math.floor(z / CELL) + 4096;
export class RoadFeel {
  /** rows: BRICKS. streetAt(x, z): the street there, or nothing. */
  constructor(rows, streetAt) {
    Object.assign(this, { streetAt, brick: new Set(), marks: new WeakMap(), last: null, rest: 0, rail: false });
    for (const [w, ...flat] of rows) for (let i = 2; i < flat.length; i += 2) { const [x0, z0, x1, z1] = flat.slice(i - 2, i + 2).map((v) => v / 10), L = Math.hypot(x1 - x0, z1 - z0) || 1, nx = -(z1 - z0) / L, nz = (x1 - x0) / L, half = w / 20; for (let d = 0; d <= L; d += 1.5) for (let o = -half; o <= half; o += 1.5) this.brick.add(keyOf(x0 + (x1 - x0) * d / L + nx * o, z0 + (z1 - z0) * d / L + nz * o)); }
  }
  bumpsOf(st) { let b = this.marks.get(st); if (!b) { b = marksOf(st).filter((m) => HARD[MARKS[m.tile].id]).map((m) => ({ x: m.x, z: m.z, k: HARD[MARKS[m.tile].id] })); this.marks.set(st, b); } return b; }
  /** Is there a brick street within a front yard of here? */
  bricked(x, z) { return [-14, 0, 14].some((a) => [-14, 0, 14].some((b) => this.brick.has(keyOf(x + a, z + b)))); }
  /** hum: 0 to 1, how much the brick shakes you. bump: 0, or how hard the thing you just drove over was. */
  update(dt, car) {
    this.rest -= dt; const pace = Math.max(0, Math.min(1, (car.speed - SLOW) / (FAST - SLOW))); if (!pace || !car.grounded || car.y > 1.5 || car.y < -1.5) return { hum: 0, bump: 0 };
    const hum = this.brick.has(keyOf(car.x, car.z)) ? 0.35 + 0.65 * pace : 0, st = this.streetAt(car.x, car.z), on = onTrack(car.x, car.z, 0.9); let bump = 0;
    if (on && !this.rail) bump = TRACKS; this.rail = on; const hit = st && this.bumpsOf(st).find((m) => Math.abs(m.x - car.x) < ROOM && Math.abs(m.z - car.z) < ROOM); if (hit && hit !== this.last) bump = Math.max(bump, hit.k); this.last = hit || null;
    if (bump && this.rest > 0) bump = 0; if (bump) this.rest = AGAIN; return { hum, bump: bump * (0.4 + 0.6 * pace) };
  }
}
