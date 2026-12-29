/* Free sidewalk spots facing the street, clear of everything the other placers have put down. Shared by buskers.mjs and regulars.mjs; writes nothing. */
import { city } from '../tests/world.js';
const { PATIO_LIST } = await import('../src/patio-list.js'), { POSTCARDS } = await import('../src/postcard-list.js'), { LOCALS } = await import('../src/local-list.js'), { onTrack } = await import('../src/train.js'), { STREET } = await import('../src/street-list.js'), { METERS } = await import('../src/meter-list.js'), { CORNERS } = await import('../src/corner-list.js'), { unpack } = await import('../src/street-props.js'), { YARDS } = await import('../src/yard-list.js'), { FENCES } = await import('../src/fence-list.js'), { ALLEYS } = await import('../src/alley-list.js'), { JOBS } = await import('../src/job-list.js');
const others = (await Promise.all([['riverside', 'RIVERSIDE_LIST'], ['trackside', 'TRACKSIDE_LIST'], ['party', 'PARTY_LIST']].map(async ([f, n]) => (await import(`../src/${f}-list.js`))[n]))).flat();

const CURB = 0.9, WALL = 0.25, FROM_KERB = 3.6, TRIES = 200;
const small = [STREET, METERS, CORNERS, YARDS, FENCES, ALLEYS, JOBS].flatMap((o) => Object.values(o).flatMap(unpack)), grid = new Map(), cell = (x, z) => `${Math.floor(x / 10)},${Math.floor(z / 10)}`; for (const p of small) { const k = cell(p.x, p.z); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(p); }
const post = (x, z, r) => { for (let i = -1; i <= 1; i += 1) for (let j = -1; j <= 1; j += 1) if ((grid.get(cell(x + i * 10, z + j * 10)) || []).some((p) => Math.hypot(p.x - x, p.z - z) < r)) return true; return false; };
const round = [[0, 0], ...Array.from({ length: 10 }, (_, i) => [Math.cos(i * 0.6283), Math.sin(i * 0.6283)])];
const free = (x, z, r, out) => round.every(([a, b]) => { const X = x + a * r, Z = z + b * r; return Math.abs(city.groundAt(X, Z)) < 0.5 && !city.onStreet(X, Z, CURB) && !city.freeway?.at(X, Z, -6) && !city.pointInBuilding(X, Z, 1, WALL); }) && !post(x, z, r + 0.5) && !onTrack(x, z, r + 3) && !LOCALS.some((l) => Math.hypot(l[3] - x, l[4] - z) < 2.5 + r) && !others.some((l) => Math.hypot(l[1] - x, l[2] - z) < 4 + r) && !out.some((l) => Math.hypot(l[1] - x, l[2] - z) < 3 + r) && !PATIO_LIST.some((l) => Math.hypot(l[1] - x, l[2] - z) < 3 + r) && !POSTCARDS.some((l) => Math.hypot(l[2] - x, l[3] - z) < 7 + r);
/** A spot within `reach` of fx, fz and `ok`, as [x, z, heading toward the street], or null. out: rows [kind, x, z, ...] already placed this time. */
export function sidewalkSpot(rng, fx, fz, reach, out, ok = () => true) {
  for (let t = 0; t < TRIES; t += 1) {
    const a = rng() * 6.283, d = 3 + rng() * reach, x = fx + Math.sin(a) * d, z = fz + Math.cos(a) * d, q = city.street(x, z); if (!(q && q.street.cls && q.street.cls !== 3 && q.d - q.street.width / 2 < FROM_KERB && ok(x, z) && free(x, z, 1.3, out))) continue;
    let h = q.h + Math.PI / 2; const gap = (b) => city.street(x + Math.sin(b) * 2, z + Math.cos(b) * 2)?.d ?? 99; if (gap(h + Math.PI) < gap(h)) h += Math.PI; return [+x.toFixed(1), +z.toFixed(1), +(h % (2 * Math.PI)).toFixed(2)];
  }
  return null;
}
