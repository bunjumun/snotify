/* Deals patio-kinds.js in front of the places that sell food, one set for each decade: node tools/patios.mjs, after the other placers. Writes src/patio-list.js and nothing else. */
import { writeFileSync } from 'node:fs';
import { city, core } from '../tests/world.js';
const { PATIO_KINDS } = await import('../src/patio-kinds.js'), { mulberry32 } = await import('../src/util.js'), { LOCALS } = await import('../src/local-list.js'), { onTrack } = await import('../src/train.js'), { STREET } = await import('../src/street-list.js'), { METERS } = await import('../src/meter-list.js'), { CORNERS } = await import('../src/corner-list.js'), { unpack } = await import('../src/street-props.js'), { YARDS } = await import('../src/yard-list.js'), { FENCES } = await import('../src/fence-list.js'), { ALLEYS } = await import('../src/alley-list.js'), { JOBS } = await import('../src/job-list.js');
const others = (await Promise.all([['riverside', 'RIVERSIDE_LIST'], ['trackside', 'TRACKSIDE_LIST'], ['party', 'PARTY_LIST']].map(async ([f, n]) => (await import(`../src/${f}-list.js`))[n]))).flat();

const SEED = 419, REACH = 22, CURB = 0.9, WALL = 0.25, rng = mulberry32(SEED), DECADES = [1990, 2000, 2010, 2020];
const small = [STREET, METERS, CORNERS, YARDS, FENCES, ALLEYS, JOBS].flatMap((o) => Object.values(o).flatMap(unpack)), grid = new Map(), cell = (x, z) => `${Math.floor(x / 10)},${Math.floor(z / 10)}`; for (const p of small) { const k = cell(p.x, p.z); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(p); }
const post = (x, z, r) => { for (let i = -1; i <= 1; i += 1) for (let j = -1; j <= 1; j += 1) if ((grid.get(cell(x + i * 10, z + j * 10)) || []).some((p) => Math.hypot(p.x - x, p.z - z) < r)) return true; return false; };
const round = [[0, 0], ...Array.from({ length: 10 }, (_, i) => [Math.cos(i * 0.6283), Math.sin(i * 0.6283)])], out = [];
const free = (x, z, r) => round.every(([a, b]) => { const X = x + a * r, Z = z + b * r; return Math.abs(city.groundAt(X, Z)) < 0.5 && !city.onStreet(X, Z, CURB) && !city.freeway?.at(X, Z, -6) && !city.pointInBuilding(X, Z, 1, WALL); }) && !post(x, z, r + 0.5) && !onTrack(x, z, r + 3) && !LOCALS.some((l) => Math.hypot(l[3] - x, l[4] - z) < 2.5 + r) && !others.some((l) => Math.hypot(l[1] - x, l[2] - z) < 4 + r) && !out.some((l) => Math.hypot(l[1] - x, l[2] - z) < 2 + r);
const inYears = (k, d) => (k.from ?? 0) <= d + 9 && (k.to ?? 9999) >= d;
for (const [X, Z] of core.food) {
  const fx = X / 10, fz = Z / 10, s = city.street(fx, fz); if (!s || s.street.cls === 0) continue; let spot = null;
  for (let t = 0; t < 260 && !spot; t += 1) { const a = rng() * 6.283, d = 3 + rng() * REACH, x = fx + Math.sin(a) * d, z = fz + Math.cos(a) * d, q = city.street(x, z); if (q && q.street.cls !== 3 && q.d - q.street.width / 2 < 9 && free(x, z, 1.5)) spot = [x, z, q]; } if (!spot) continue;
  const [x, z, q] = spot; let h = q.h + Math.PI / 2; const gap = (a) => city.street(x + Math.sin(a) * 2, z + Math.cos(a) * 2)?.d ?? 99; if (gap(h + Math.PI) < gap(h)) h += Math.PI;
  const by = new Map(); DECADES.forEach((d, i) => { if (rng() < 0.2) return; const fit = PATIO_KINDS.filter((k) => inYears(k, d) && (k.r <= 1.5 || free(x, z, k.r))), sum = fit.reduce((n, k) => n + k.share * (k.from || k.to ? 2 : 1), 0); let n = rng() * sum; const k = fit.find((o) => (n -= o.share * (o.from || o.to ? 2 : 1)) < 0) || fit[0]; by.set(k.id, (by.get(k.id) || 0) | (1 << i)); });
  for (const [id, bits] of by) out.push([id, +x.toFixed(1), +z.toFixed(1), +(h % (2 * Math.PI)).toFixed(2), bits]);
}
writeFileSync(new URL('../src/patio-list.js', import.meta.url), `/* Written by tools/patios.mjs. kind, x, z, heading (toward the street), decades (1, 2, 4, 8) */\nexport const PATIO_LIST = ${JSON.stringify(out).replaceAll('],[', '],\n[')};\n`);
console.log(new Set(out.map((o) => `${o[1]},${o[2]}`)).size, 'patios of', core.food.length, JSON.stringify(Object.fromEntries(PATIO_KINDS.map((k) => [k.id, out.filter((o) => o[0] === k.id).length]))));
