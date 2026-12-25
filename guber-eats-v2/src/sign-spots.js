/* Where the name goes up: which buildings carry a sign, on which wall and how big. No rendering here, so the tests can check it. */
import { mulberry32 } from './util.js';

export const SIGN = { share: 0.38, minWall: 9, minHeight: 6, off: 0.22 };
const HOUSES = new Set([1, 2]), NAMED = /Wexner/;
const longest = (b) => b.pts.map((a, i) => { const c = b.pts[(i + 1) % b.pts.length]; return { a, b: c, L: Math.hypot(c[0] - a[0], c[1] - a[1]) }; }).sort((p, q) => q.L - p.L)[0];
const NEAR = [4, 7, 10, 14], FAR = [4, 7, 10, 14, 20, 26, 32, 40, 48, 56]; // metres out from the wall
/** The longest wall of b with a street in front of it and nothing built in between, or null. */
export function front(b, query, look = NEAR) {
  let best = null; b.pts.forEach((a, i) => { const c = b.pts[(i + 1) % b.pts.length], dx = c[0] - a[0], dz = c[1] - a[1], L = Math.hypot(dx, dz); if (L < SIGN.minWall || (best && L <= best.L)) return; const mx = (a[0] + c[0]) / 2, mz = (a[1] + c[1]) / 2; if (look.some((k) => query.onStreet(mx + dz / L * k, mz - dx / L * k)) && [-0.35, 0, 0.35].every((t) => [1.5, 5, ...look].every((k) => !query.pointInBuilding(mx + dx * t + dz / L * k, mz + dz * t - dx / L * k, 0.2)))) best = { a, b: c, L }; }); return best;
}
const sizeFor = (L, h) => Math.min(L * 0.7 / 8, h > 30 ? 3.4 : 1.5);
/** Which buildings carry the name, and where: [{id, a, b, y, size, word}]. */
export function signSpots(buildings, query) {
  return buildings.flatMap((b) => { const rng = mulberry32(b.id * 31 + 5), real = NAMED.test(b.name || ''); if (real) { const f = front(b, query) || front(b, query, FAR) || longest(b); return [{ id: b.id, a: f.a, b: f.b, y: b.h + sizeFor(f.L, 40) / 4, size: sizeFor(f.L, 40), word: 0 /* on the roofline, over the trees */ }]; }
    if (rng() > SIGN.share || HOUSES.has(b.style) || b.h < SIGN.minHeight) return []; const f = front(b, query); if (!f) return []; const size = sizeFor(f.L, b.h); return [{ id: b.id, a: f.a, b: f.b, y: b.h > 30 ? b.h - 1 - size : Math.min(b.h - 0.8, 4.4 + size / 2), size, word: b.style === 6 ? 5 : Math.floor(rng() * 5) + (rng() < 0.2 ? 2 : 0) }]; });
}
