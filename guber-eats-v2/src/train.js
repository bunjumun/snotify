/* Freight trains on the two real main lines. Where each one is follows from the clock alone. No rendering here. */
import { RAILS } from './rail-list.js';
import { pairs } from './util.js';

export const CAR = 15.5, HALF = 1.5, COUPLED = 1.1, SPEED = 17, WARN = 6;
const REST = 420, STOP = 6.5, CLEAR = 4, PITCH = CAR + COUPLED;
/** One line: points, and how far along each one is. */
function measure([name, flat, crossings, bridges]) { const pts = pairs(flat); let s = 0; const at = pts.map((p, i) => { if (i) s += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]); return s; }); return { name, pts, at, length: s, bridges, crossings: crossings.map(([x, z, d, h, w, street]) => ({ x, z, d, h, w, street, shut: false })) }; }
export const LINES = RAILS.map(measure);
export function along(line, s) {
  const { pts, at } = line, d = Math.min(line.length, Math.max(0, s)); let lo = 0, hi = at.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (at[m] <= d) lo = m; else hi = m; }
  const a = pts[lo], b = pts[hi], k = (d - at[lo]) / (at[hi] - at[lo] || 1); return { x: a[0] + (b[0] - a[0]) * k, z: a[1] + (b[1] - a[1]) * k, h: Math.atan2(b[0] - a[0], b[1] - a[1]) };
}
const CELL = 24, cells = new Map(); for (const l of LINES) for (let s = 0; s < l.length; s += 4) { const p = along(l, s), k = `${Math.floor(p.x / CELL)},${Math.floor(p.z / CELL)}`; if (!cells.has(k)) cells.set(k, []); cells.get(k).push(p); }
/** Is this spot on or right beside the tracks? room: metres from the middle, up to one cell. */
export function onTrack(x, z, room = 3) { const i = Math.floor(x / CELL), j = Math.floor(z / CELL); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const p of cells.get(`${i + a},${j + b}`) || []) { const f = Math.sin(p.h), g = Math.cos(p.h), dx = x - p.x, dz = z - p.z; if (Math.abs(dx * f + dz * g) <= 2.5 && Math.abs(dx * g - dz * f) < room) return true; } return false; }

export class Trains {
  /** Two or three trains on each line, spread out unevenly so that nobody can set a watch by them. */
  constructor(rng) {
    this.time = 0; this.trains = LINES.flatMap((line, l) => { const n = l ? 1 : 3; return Array.from({ length: n }, (_, i) => { const cars = 9 + Math.floor(rng() * 8); return { line, cars, kinds: Array.from({ length: cars }, (_, k) => (k < 2 ? 0 : 1 + Math.floor(rng() * 4))), paint: Array.from({ length: cars }, () => Math.floor(rng() * 1000)), from: (i + rng() * 0.6) / n, head: 0 }; }); });
    this.update(0);
  }
  update(dt) { this.time += dt; for (const t of this.trains) { const lap = t.line.length + t.cars * PITCH + REST; t.head = (t.from * lap + this.time * SPEED) % lap; } for (const l of LINES) for (const c of l.crossings) c.shut = this.trains.some((t) => t.line === l && t.head > c.d - WARN * SPEED && t.head - t.cars * PITCH < c.d + CLEAR); }
  /** Every car that is on the map: {x, z, h, kind, paint, first}. */
  *rolling() { for (const t of this.trains) for (let i = 0; i < t.cars; i++) { const s = t.head - i * PITCH - CAR / 2; if (s > 0 && s < t.line.length) yield { ...along(t.line, s), kind: t.kinds[i], paint: t.paint[i], first: i === 0 }; } }
  solids(x, z) { const out = []; for (const c of this.rolling()) { if (Math.abs(c.x - x) > 12 || Math.abs(c.z - z) > 12) continue; const f = Math.sin(c.h), g = Math.cos(c.h), mover = { train: true, x: c.x, z: c.z, vx: f * SPEED, vz: g * SPEED, kx: 0, kz: 0 }; for (let o = -CAR / 2 + HALF; o <= CAR / 2 - HALF; o += 2.08) out.push({ x: c.x + f * o, z: c.z + g * o, r: HALF, mover }); } return out; }
  /** Metres a car at x, z heading h still has before a shut crossing on its own street. */
  room(x, z, h) { let best = Infinity; const f = Math.sin(h), g = Math.cos(h); for (const l of LINES) for (const c of l.crossings) { if (!c.shut) continue; const dx = c.x - x, dz = c.z - z; if (Math.abs(dx) > 45 || Math.abs(dz) > 45) continue; const ahead = dx * f + dz * g; if (Math.abs(Math.cos(h - c.h)) > 0.8 && ahead > STOP - 2.5 && Math.abs(dx * g - dz * f) < c.w / 2 + 1) best = Math.min(best, ahead - STOP); } return best; }
  /** The nearest shut crossing and the nearest engine, in metres: what there is to hear. */
  near(x, z) { let bell = Infinity, engine = Infinity; for (const l of LINES) for (const c of l.crossings) if (c.shut) bell = Math.min(bell, Math.hypot(c.x - x, c.z - z)); for (const c of this.rolling()) if (c.first) engine = Math.min(engine, Math.hypot(c.x - x, c.z - z)); return { bell, engine }; }
}
