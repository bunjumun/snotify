/* Deals party-kinds.js beside the small streets: node tools/parties.mjs, after the other placers. Writes src/party-list.js and nothing else. */
import { writeFileSync } from 'node:fs';
import { city, pieces } from '../tests/world.js';
const { PARTY_KINDS } = await import('../src/party-kinds.js'), { mulberry32, pairs } = await import('../src/util.js'), { LOCALS } = await import('../src/local-list.js'), { onTrack } = await import('../src/train.js');
const lists = await Promise.all([['riverside', 'RIVERSIDE_LIST'], ['trackside', 'TRACKSIDE_LIST']].map(async ([f, n]) => (await import(`../src/${f}-list.js`))[n])), others = lists.flat();

/** Which two decades each one is held in: 1 the 1990s, 2 the 2000s, 4 the 2010s, 8 the 2020s. */
const PAIRS = [3, 12, 5, 10, 9, 6];
const GRID = 13, APART = 150, SEED = 731, REACH = 9, [x0, z0, x1, z1] = [-2030, -7960, 1790, 1850];
const trees = new Map(); for (const p of pieces.values()) for (const [x, z] of pairs(p.trees)) { const k = `${Math.floor(x / 10)},${Math.floor(z / 10)}`; if (!trees.has(k)) trees.set(k, []); trees.get(k).push([x, z]); }
const treeNear = (x, z, r) => { for (let i = -1; i <= 1; i += 1) for (let j = -1; j <= 1; j += 1) if ((trees.get(`${Math.floor(x / 10) + i},${Math.floor(z / 10) + j}`) || []).some(([a, b]) => Math.hypot(a - x, b - z) < r)) return true; return false; };
const round = [0.55, 1].flatMap((k) => Array.from({ length: 10 }, (_, i) => [Math.cos(i * 0.6283) * k, Math.sin(i * 0.6283) * k]));
const free = (x, z, r) => [[0, 0], ...round].every(([a, b]) => { const X = x + a * r, Z = z + b * r; return Math.abs(city.groundAt(X, Z)) < 0.5 && !city.onStreet(X, Z, 1) && !city.freeway?.at(X, Z, -6) && !city.pointInBuilding(X, Z, 1, 0.4); }) && !onTrack(x, z, r + 3) && !treeNear(x, z, r + 0.3) && !LOCALS.some((l) => Math.hypot(l[3] - x, l[4] - z) < 4 + r) && !others.some((l) => Math.hypot(l[1] - x, l[2] - z) < 3 + r);
const rng = mulberry32(SEED), shuffled = (list) => { const l = [...list]; for (let i = l.length - 1; i > 0; i -= 1) { const j = Math.floor(rng() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const spots = []; for (let x = x0; x < x1; x += GRID) for (let z = z0; z < z1; z += GRID) spots.push([x + rng() * GRID, z + rng() * GRID]);
let bag = []; const out = [];
for (const [x, z] of shuffled(spots)) {
  if (out.some((o) => Math.hypot(o[1] - x, o[2] - z) < APART)) continue; const s = city.street(x, z); if (!s || s.street.cls !== 2 || s.d - s.street.width / 2 > REACH) continue;
  if (!bag.length) bag = shuffled(PARTY_KINDS.flatMap((k) => Array(k.share).fill(k))); const i = bag.findIndex((k) => free(x, z, k.r)); if (i < 0) continue;
  let h = s.h + Math.PI / 2; const near = (a) => city.street(x + Math.sin(a) * 2, z + Math.cos(a) * 2)?.d ?? 99; if (near(h + Math.PI) < near(h)) h += Math.PI; const [k] = bag.splice(i, 1); out.push([k.id, +x.toFixed(1), +z.toFixed(1), +(h % (2 * Math.PI)).toFixed(2), PAIRS[out.length % PAIRS.length]]);
}
writeFileSync(new URL('../src/party-list.js', import.meta.url), `/* Written by tools/parties.mjs. kind, x, z, heading (toward the street), decades (1, 2, 4, 8) */\nexport const PARTY_LIST = ${JSON.stringify(out).replaceAll('],[', '],\n[')};\n`);
console.log(out.length, 'parties', JSON.stringify(Object.fromEntries(PARTY_KINDS.map((k) => [k.id, out.filter((o) => o[0] === k.id).length]))));
