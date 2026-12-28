/* Deals stand-kinds.js: trucks and store clutter by the food spots, yard sales by the houses, a different one in each decade: node tools/stands.mjs, after patios. Writes src/stand-list.js and nothing else. */
import { writeFileSync } from 'node:fs';
import { city, core, buildings } from '../tests/world.js';
const { STAND_KINDS } = await import('../src/stand-kinds.js'), { mulberry32 } = await import('../src/util.js'), { LOCALS } = await import('../src/local-list.js'), { onTrack } = await import('../src/train.js'), { STREET } = await import('../src/street-list.js'), { METERS } = await import('../src/meter-list.js'), { CORNERS } = await import('../src/corner-list.js'), { unpack } = await import('../src/street-props.js'), { YARDS } = await import('../src/yard-list.js'), { FENCES } = await import('../src/fence-list.js'), { ALLEYS } = await import('../src/alley-list.js'), { JOBS } = await import('../src/job-list.js');
const others = (await Promise.all([['riverside', 'RIVERSIDE_LIST'], ['trackside', 'TRACKSIDE_LIST'], ['party', 'PARTY_LIST'], ['patio', 'PATIO_LIST']].map(async ([f, n]) => (await import(`../src/${f}-list.js`))[n]))).flat();

const SEED = 733, REACH = 30, CURB = 0.9, WALL = 0.25, rng = mulberry32(SEED), DECADES = [1990, 2000, 2010, 2020];
const small = [STREET, METERS, CORNERS, YARDS, FENCES, ALLEYS, JOBS].flatMap((o) => Object.values(o).flatMap(unpack)), grid = new Map(), cell = (x, z) => `${Math.floor(x / 10)},${Math.floor(z / 10)}`; for (const p of small) { const k = cell(p.x, p.z); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(p); }
const post = (x, z, r) => { for (let i = -1; i <= 1; i += 1) for (let j = -1; j <= 1; j += 1) if ((grid.get(cell(x + i * 10, z + j * 10)) || []).some((p) => Math.hypot(p.x - x, p.z - z) < r)) return true; return false; };
const round = [[0, 0], ...Array.from({ length: 10 }, (_, i) => [Math.cos(i * 0.6283), Math.sin(i * 0.6283)])], out = [];
const free = (x, z, r) => round.every(([a, b]) => { const X = x + a * r, Z = z + b * r; return Math.abs(city.groundAt(X, Z)) < 0.5 && !city.onStreet(X, Z, CURB) && !city.freeway?.at(X, Z, -6) && !city.pointInBuilding(X, Z, 1, WALL); }) && !post(x, z, r + 0.5) && !onTrack(x, z, r + 3) && !LOCALS.some((l) => Math.hypot(l[3] - x, l[4] - z) < 2.5 + r) && !others.some((l) => Math.hypot(l[1] - x, l[2] - z) < 4 + r) && !out.some((l) => Math.hypot(l[1] - x, l[2] - z) < 2 + r);
const inYears = (k, d) => (k.from ?? 0) <= d + 9 && (k.to ?? 9999) >= d;
/** Every: one in this many addresses gets a try. */
const HOUSES = buildings.filter((b) => b.h < 11 && b.pts), mid = (b) => [b.pts.reduce((n, p) => n + p[0], 0) / b.pts.length, b.pts.reduce((n, p) => n + p[1], 0) / b.pts.length], FOOD = core.food.map(([x, z]) => [x / 10, z / 10]);
const SETS = { truck: { near: FOOD, every: 2, r: 3.4, chance: 0.75 }, store: { near: FOOD, every: 1, r: 1.6, chance: 0.6 }, sale: { near: HOUSES.map(mid), every: 34, r: 2.6, chance: 0.5 } }, count = {};
for (const [set, how] of Object.entries(SETS)) {
  const kinds = STAND_KINDS.filter((k) => k.set === set); how.near.forEach(([fx, fz], n) => {
    if (n % how.every) return; let spot = null; for (let t = 0; t < 120 && !spot; t += 1) { const a = rng() * 6.283, d = 3 + rng() * REACH, x = fx + Math.sin(a) * d, z = fz + Math.cos(a) * d, q = city.street(x, z); if (!q || q.street.cls === 0 || q.d - q.street.width / 2 > 14 || (set === 'sale' && q.street.width > 11) || !free(x, z, how.r)) continue; spot = [x, z, q]; } if (!spot) return;
    const [x, z, q] = spot; let h = q.h + Math.PI / 2; const gap = (a) => city.street(x + Math.sin(a) * 2, z + Math.cos(a) * 2)?.d ?? 99; if (gap(h + Math.PI) < gap(h)) h += Math.PI;
    /** A truck is long: the ground under both ends has to be open too. */
    if (set === 'truck' && ![-3.6, 4.4].every((k) => { const X = x + Math.cos(h) * k, Z = z - Math.sin(h) * k; return free(X, Z, 1); })) return;
    const by = new Map(); DECADES.forEach((d, i) => { if (rng() > how.chance) return; const fit = kinds.filter((k) => inYears(k, d)), w = (k) => k.share * (k.from || k.to ? 1.6 : 1); let n2 = rng() * fit.reduce((s, k) => s + w(k), 0); const k = fit.find((o) => (n2 -= w(o)) < 0) || fit[0]; by.set(k.id, (by.get(k.id) || 0) | (1 << i)); });
    for (const [id, bits] of by) { out.push([id, +x.toFixed(1), +z.toFixed(1), +(((h % 6.2832) + 6.2832) % 6.2832).toFixed(2), bits]); } if (by.size) count[set] = (count[set] || 0) + 1;
  });
}
writeFileSync(new URL('../src/stand-list.js', import.meta.url), `/* Written by tools/stands.mjs. kind, x, z, heading (toward the street), decades (1, 2, 4, 8) */\nexport const STAND_LIST = ${JSON.stringify(out).replaceAll('],[', '],\n[')};\n`);
console.log(JSON.stringify(count), JSON.stringify(Object.fromEntries(STAND_KINDS.map((k) => [k.id, out.filter((o) => o[0] === k.id).length]))));
