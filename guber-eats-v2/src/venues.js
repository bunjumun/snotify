/* Music venues of past decades at their real addresses: which were open when, what hangs over the door, and who there orders food.
   Researched 2026-12-27; the sources are in the user's review list, outside this repo. No rendering here.
   House venues are left out on purpose: they are private homes and this repo is public. */

import { ERAS } from './eras.js';
import { ROWS } from './venue-list.js';

/** Every place: name on the sign, address, first and last decade it was open in, and the spot on the wall its sign hangs from.
    Places that had closed before the game's first decade stay in venue-list.js but are left out here: they come back by themselves if an earlier era does. */
export const VENUES = ROWS.map(([name, address, first, last, x, z], id) => ({ id, name, address, first, last, x, z })).filter((v) => v.last >= ERAS[0].decade);
export const WHO = ['the drummer', 'the opening band', 'the sound guy', 'the door guy', 'the merch table', 'the bass player', 'the bartender', 'the headliner'];
export const LEASE = 'FOR LEASE|*EXNER REALTY';

/** Open in this decade (1990, 2000...)? */
export const isOpen = (v, era) => era >= v.first && era <= v.last;
const LET = 10; // years a FOR LEASE sign hangs; after that somebody has moved in, and a brass plate says who was there (tools/stood-src.mjs)
/** What the sign says in this era: the name, a lease sign in the decade after it closed, or nothing before it opened or if someone else is in there now. */
export function signText(v, era, list = VENUES) {
  if (isOpen(v, era)) return v.name; if (era < v.first) return null;
  const near = list.filter((o) => o !== v && Math.hypot(o.x - v.x, o.z - v.z) < 6), later = near.some((o) => era > o.last && (o.last > v.last || (o.last === v.last && o.id > v.id))); if (era - v.last > LET) return null;
  return later || near.some((o) => isOpen(o, era)) ? null : LEASE;
}
/** The wall of `buildings` nearest to a spot, or null if none is within `reach` metres: {b, x, z, nx, nz}, normal pointing out. */
export function wallAt(buildings, x, z, reach = 2) {
  let best = null;
  for (const b of buildings) {
    if (x < b.x0 - reach || x > b.x1 + reach || z < b.z0 - reach || z > b.z1 + reach) continue;
    b.pts.forEach((p, i) => { const q = b.pts[(i + 1) % b.pts.length], dx = q[0] - p[0], dz = q[1] - p[1], L = Math.hypot(dx, dz); if (L < 1) return; const t = Math.min(1, Math.max(0, ((x - p[0]) * dx + (z - p[1]) * dz) / (L * L))), wx = p[0] + dx * t, wz = p[1] + dz * t, d = Math.hypot(x - wx, z - wz); if (d <= reach && (!best || d < best.d)) best = { b, x: wx, z: wz, nx: dz / L, nz: -dx / L, d }; });
  }
  return best;
}
