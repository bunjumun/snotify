/* Moths round the street lamps near the van, in weather a moth would go out in. No rendering. */
export const LAMPS = 12, EACH = 9, HEAD = { out: 1.42, y: 6.28 };
const REACH = 90, noise = (n) => { const v = Math.sin(n * 91.7 + 1.3) * 43758.5453; return v - Math.floor(v); };
/** The lit end of a lamp post {x, z, h}. */
export const headOf = (l) => ({ x: l.x + Math.sin(l.h) * HEAD.out, y: HEAD.y, z: l.z + Math.cos(l.h) * HEAD.out });
/** The nearest lamps, at most LAMPS of them. */
export const nearest = (lamps, x, z) => lamps.map((l) => ({ l, d: Math.hypot(l.x - x, l.z - z) })).filter((o) => o.d < REACH).sort((a, b) => a.d - b.d).slice(0, LAMPS).map((o) => o.l);
/** Moth i of a lamp at time t, metres from its head. They circle, lose the thread, and come back. */
export function moth(i, t, seed = 0) { const k = noise(i + seed * 17), a = t * (2.2 + k * 2.6) * (i % 2 ? 1 : -1) + k * 6.283, r = 0.35 + 0.55 * Math.abs(Math.sin(t * (0.6 + k) + i)) + (i % 4 === 0 ? 0.35 : 0); return { x: Math.sin(a) * r + Math.sin(t * 9 + i) * 0.06, y: Math.sin(t * (1.7 + k) + i * 2) * 0.45 - 0.1, z: Math.cos(a) * r + Math.cos(t * 11 + i) * 0.06 }; }
