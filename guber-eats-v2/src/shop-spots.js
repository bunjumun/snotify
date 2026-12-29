/* Where the name of every mapped food place goes: which wall, how far along and how wide. No rendering here, so the tests can check it. */
import { LOCALS } from './local-list.js';

export const SHOP = { tall: 1, low: 0.55, y: 3.8, off: 0.12, reach: 26, minWall: 3.4, gap: 0.5, perChar: 0.42, pad: 0.7, longest: 10 };
/** How wide a board is for its height: enough for the letters and a margin. */
export const boardRatio = (name) => name.length * SHOP.perChar + SHOP.pad;

const PICTURES = LOCALS.filter((r) => r[1] === 'mural').map((r) => ({ x: r[3], z: r[4], half: (Number(r[10]?.w) || 9) / 2 + 0.2 }));
/** The stretches of wall a to c that a mural already covers: [from, to] along it. */
export function painted(a, c) {
  const L = Math.hypot(c[0] - a[0], c[1] - a[1]), u = [(c[0] - a[0]) / L, (c[1] - a[1]) / L]; return PICTURES.flatMap(({ x, z, half }) => { const t = (x - a[0]) * u[0] + (z - a[1]) * u[1], off = Math.abs((z - a[1]) * u[0] - (x - a[0]) * u[1]); return off < 1 && t + half > 0 && t - half < L ? [[t - half, t + half]] : []; });
}
/** The walls near a door that look at the street outside it, best first: {b, i, a, n, u, L, t}, t = where along the wall the door is. */
function fronts(p, query) {
  const foot = p.at, out = [];
  for (const b of query.houses.near(p.x0, p.z0)) b.pts.forEach((a, i) => {
    const c = b.pts[(i + 1) % b.pts.length], dx = c[0] - a[0], dz = c[1] - a[1], L = Math.hypot(dx, dz); if (L < SHOP.minWall) return; const u = [dx / L, dz / L], n = [u[1], -u[0]], t = Math.min(L, Math.max(0, (p.x0 - a[0]) * u[0] + (p.z0 - a[1]) * u[1])), x = a[0] + u[0] * t, z = a[1] + u[1] * t, away = Math.hypot(p.x0 - x, p.z0 - z); if (away > SHOP.reach) return;
    const vx = foot.x - x, vz = foot.z - z, d = Math.hypot(vx, vz) || 1, faces = (n[0] * vx + n[1] * vz) / d; if (faces < 0.4) return;
    out.push({ b, i, a, n, u, L, t, rank: away + d * 0.5 + 12 * (1 - faces) });
  });
  return out.sort((p1, p2) => p1.rank - p2.rank);
}
const open = (f, t, w, query) => [-0.4, 0, 0.4].every((k) => [0.6, 2.5].every((o) => !query.pointInBuilding(f.a[0] + f.u[0] * (t + w * k) + f.n[0] * o, f.a[1] + f.u[1] * (t + w * k) + f.n[1] * o, 0.2)));
/** The free place on the wall nearest to the door, or null. used: [from, to] of the boards that already hang there. */
function slot(want, w, L, used) {
  const lo = w / 2 + 0.2, hi = L - lo; if (hi < lo) return null; const fits = (t) => t >= lo - 1e-6 && t <= hi + 1e-6 && used.every(([a, b]) => t + w / 2 + SHOP.gap <= a + 1e-6 || t - w / 2 - SHOP.gap >= b - 1e-6);
  return [Math.min(hi, Math.max(lo, want)), ...used.flatMap(([a, b]) => [a - SHOP.gap - w / 2, b + SHOP.gap + w / 2])].filter(fits).sort((p, q) => Math.abs(p - want) - Math.abs(q - want))[0] ?? null;
}
/** Boards for these places: [{id, name, x, y, z, u, n, w, h}], id = the building. `hung` remembers the boards already up, wall by wall. */
export function shopSpots(places, query, hung = new Map()) {
  return places.flatMap((p) => {
    for (const f of fronts(p, query).slice(0, 4)) {
      const key = `${f.b.id}/${f.i}`, used = hung.get(key) || painted(f.a, f.b.pts[(f.i + 1) % f.b.pts.length]), full = Math.min(SHOP.tall, SHOP.longest / boardRatio(p.name));
      for (const h of [full, full * 0.75, SHOP.low]) {
        if (h < SHOP.low - 1e-6) continue; const w = h * boardRatio(p.name), t = slot(f.t, w, f.L, used); if (t === null || !open(f, t, w, query)) continue;
        hung.set(key, [...used, [t - w / 2, t + w / 2]]); return [{ id: f.b.id, name: p.name, boards: p.boards, salt: p.salt, x: f.a[0] + f.u[0] * t + f.n[0] * SHOP.off, y: f.b.h < SHOP.y ? f.b.h + h / 2 : Math.min(SHOP.y, f.b.h - h / 2 - 0.1) /* low roofs carry it on top */, z: f.a[1] + f.u[1] * t + f.n[1] * SHOP.off, u: f.u, n: f.n, w, h }];
      }
    }
    return [];
  });
}
/** Signs of the other kind ({id, a, b, y, size}, centred on wall a to b) that would hang across a shop's name are dropped; the rest are written into `hung`, so later shops keep clear of them. */
export function clearOfShops(signs, buildings, hung) {
  const byId = new Map(buildings.map((b) => [b.id, b])); return signs.filter((s) => {
    if (s.y - s.size / 4 > SHOP.y + SHOP.tall) return true; const i = byId.get(s.id).pts.indexOf(s.a), L = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]), from = L / 2 - s.size * 4, to = L / 2 + s.size * 4, key = `${s.id}/${i}`, used = hung.get(key) || painted(s.a, s.b);
    if (used.some(([a, b]) => from < b + SHOP.gap && to > a - SHOP.gap)) return false; hung.set(key, [...used, [from, to]]); return true;
  });
}
