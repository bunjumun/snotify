/* Puts the street musicians of buskers.js on corners people walk past, a set for each decade: node tools/buskers.mjs, after the other placers. Writes src/busker-list.js and nothing else. */
import { writeFileSync } from 'node:fs';
import { city, core } from '../tests/world.js';
const { PLAYERS, DECADES, fits } = await import('../src/buskers.js'), { PATIO_LIST } = await import('../src/patio-list.js'), { POSTCARDS } = await import('../src/postcard-list.js'), { VENUES } = await import('../src/venues.js'), { mulberry32 } = await import('../src/util.js'), { LOCALS } = await import('../src/local-list.js'), { onTrack } = await import('../src/train.js'), { STREET } = await import('../src/street-list.js'), { METERS } = await import('../src/meter-list.js'), { CORNERS } = await import('../src/corner-list.js'), { unpack } = await import('../src/street-props.js'), { YARDS } = await import('../src/yard-list.js'), { FENCES } = await import('../src/fence-list.js'), { ALLEYS } = await import('../src/alley-list.js'), { JOBS } = await import('../src/job-list.js');
const others = (await Promise.all([['riverside', 'RIVERSIDE_LIST'], ['trackside', 'TRACKSIDE_LIST'], ['party', 'PARTY_LIST']].map(async ([f, n]) => (await import(`../src/${f}-list.js`))[n]))).flat();

const SEED = 911, REACH = 30, EACH = 60, APART = 85, CURB = 0.9, WALL = 0.25, rng = mulberry32(SEED);
const small = [STREET, METERS, CORNERS, YARDS, FENCES, ALLEYS, JOBS].flatMap((o) => Object.values(o).flatMap(unpack)), grid = new Map(), cell = (x, z) => `${Math.floor(x / 10)},${Math.floor(z / 10)}`; for (const p of small) { const k = cell(p.x, p.z); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(p); }
const post = (x, z, r) => { for (let i = -1; i <= 1; i += 1) for (let j = -1; j <= 1; j += 1) if ((grid.get(cell(x + i * 10, z + j * 10)) || []).some((p) => Math.hypot(p.x - x, p.z - z) < r)) return true; return false; };
const round = [[0, 0], ...Array.from({ length: 10 }, (_, i) => [Math.cos(i * 0.6283), Math.sin(i * 0.6283)])], out = [];
const free = (x, z, r) => round.every(([a, b]) => { const X = x + a * r, Z = z + b * r; return Math.abs(city.groundAt(X, Z)) < 0.5 && !city.onStreet(X, Z, CURB) && !city.freeway?.at(X, Z, -6) && !city.pointInBuilding(X, Z, 1, WALL); }) && !post(x, z, r + 0.5) && !onTrack(x, z, r + 3) && !LOCALS.some((l) => Math.hypot(l[3] - x, l[4] - z) < 2.5 + r) && !others.some((l) => Math.hypot(l[1] - x, l[2] - z) < 4 + r) && !out.some((l) => Math.hypot(l[1] - x, l[2] - z) < 3 + r) && !PATIO_LIST.some((l) => Math.hypot(l[1] - x, l[2] - z) < 3 + r) && !POSTCARDS.some((l) => Math.hypot(l[2] - x, l[3] - z) < 7 + r);
const stops = [...core.food.map(([X, Z]) => [X / 10, Z / 10]), ...VENUES.map((v) => [v.x, v.z])], shuffled = (l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i -= 1) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
for (const decade of DECADES) {
  let bag = [], n = 0; for (const [fx, fz] of shuffled(stops)) {
    if (n >= EACH) break; if (out.some((o) => o[4] === decade && Math.hypot(o[1] - fx, o[2] - fz) < APART)) continue; let spot = null;
    for (let t = 0; t < 200 && !spot; t += 1) { const a = rng() * 6.283, d = 3 + rng() * REACH, x = fx + Math.sin(a) * d, z = fz + Math.cos(a) * d, q = city.street(x, z); if (q && q.street.cls && q.street.cls !== 3 && q.d - q.street.width / 2 < 3.6 && free(x, z, 1.3)) spot = [x, z, q]; } if (!spot) continue;
    const [x, z, q] = spot; let h = q.h + Math.PI / 2; const gap = (a) => city.street(x + Math.sin(a) * 2, z + Math.cos(a) * 2)?.d ?? 99; if (gap(h + Math.PI) < gap(h)) h += Math.PI; if (!bag.length) bag = shuffled(PLAYERS.map((_, i) => i).filter((i) => fits(PLAYERS[i], decade)));
    out.push([bag.pop(), +x.toFixed(1), +z.toFixed(1), +(h % (2 * Math.PI)).toFixed(2), decade]); n += 1;
  }
}
writeFileSync(new URL('../src/busker-list.js', import.meta.url), `/* Written by tools/buskers.mjs. player, x, z, heading (toward the street), decade */\nexport const BUSKER_LIST = ${JSON.stringify(out).replaceAll('],[', '],\n[')};\n`);
console.log(DECADES.map((d) => `${d}: ${out.filter((o) => o[4] === d).length}`).join(', '));
