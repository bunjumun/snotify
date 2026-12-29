/* What the driving code asks of the city: what is solid here, which street is this, how high is the ground. No rendering, so it can be tested in Node. */
import { UNDER } from './freeway.js';
import { angDiff, pairs, pointInRing } from './util.js';

const CELL = 32, PAVEMENT = 3.4, BULKY = 0.5;
const key = (x, z) => `${Math.floor(x / CELL)},${Math.floor(z / CELL)}`;

class Grid {
  constructor() { this.cells = new Map(); }
  add(item, x0, z0, x1, z1) { for (let i = Math.floor(x0 / CELL); i <= Math.floor(x1 / CELL); i++) for (let j = Math.floor(z0 / CELL); j <= Math.floor(z1 / CELL); j++) { const k = `${i},${j}`, a = this.cells.get(k); if (a) a.push(item); else this.cells.set(k, [item]); } }
  at(x, z) { return this.cells.get(key(x, z)) || []; }
  near(x, z) { const out = new Set(); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const it of this.at(x + i * CELL, z + j * CELL)) out.add(it); return out; }
}

export const readStreets = (rows, names) => rows.map(([cls, w, name, oneway, lanes, ends, flat]) => {
  const pts = pairs(flat), acc = [0]; for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { acc, cls, width: w / 10, name: names[name] || '', oneway: !!oneway, lanes, junctionA: !!(ends & 1), junctionB: !!(ends & 2), pts, length: acc[acc.length - 1],
    at(d) { let i = 1; while (i < acc.length - 1 && acc[i] < d) i++; const [a, b] = [pts[i - 1], pts[i]], l = acc[i] - acc[i - 1] || 1, t = Math.min(1, Math.max(0, (d - acc[i - 1]) / l)); return { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, h: Math.atan2(b[0] - a[0], b[1] - a[1]) }; } };
});

export class CityQuery {
  /** Buildings and rails can also arrive later, with `add`. `gate`, when set, says which parts of town may be entered: see CityStream. */
  constructor({ buildings = [], rails = [], banks = [], streets, bounds, curb, freeway = null }) {
    this.freeway = freeway;
    this.curb = curb; this.bounds = bounds; this.gate = null; this.shutHits = 0; this.walls = new Grid(); this.houses = new Grid(); this.roads = new Grid(); this.posts = new Grid();
    this.add(buildings, rails, banks);
    for (const s of streets) for (let i = 1; i < s.pts.length; i++) { const [a, b] = [s.pts[i - 1], s.pts[i]], w = s.width / 2 + 4; this.roads.add({ s, a, b }, Math.min(a[0], b[0]) - w, Math.min(a[1], b[1]) - w, Math.max(a[0], b[0]) + w, Math.max(a[1], b[1]) + w); }
  }
  add(buildings, rails = [], banks = []) {
    for (const b of buildings) { this.houses.add(b, b.x0, b.z0, b.x1, b.z1); b.pts.forEach((p, i) => this.wall(p, b.pts[(i + 1) % b.pts.length], b.h, b)); }
    for (const l of rails) { const p = pairs(l); for (let i = 1; i < p.length; i++) this.wall(p[i - 1], p[i], this.curb + 1.1, null); }
    for (const l of banks) { const p = pairs(l); for (let i = 1; i < p.length; i++) this.wall(p[i - 1], p[i], 0, null, true); }
  }
  /** `low` walls hold up the sides of a cut: they stop who is down there, the rest only who is on the street. */
  wall(a, b, h, building, low = false) { this.walls.add({ a, b, h, building, low }, Math.min(a[0], b[0]) - 2, Math.min(a[1], b[1]) - 2, Math.max(a[0], b[0]) + 2, Math.max(a[1], b[1]) + 2); }
  /** up, when given, says whether it stands right now. */
  /** Does something as wide as a phone booth stand here? Poles do not count: people walk round those. */
  bulky(x, z, margin = 0.3) { return this.posts.at(x, z).some((o) => o.r >= BULKY && (!o.up || o.up()) && Math.hypot(o.x - x, o.z - z) < o.r + margin); }
  post(x, z, r, h, up = null) { this.posts.add({ x, z, r, h, up }, x - r - 2, z - r - 2, x + r + 2, z + r + 2); }
  /** Push a circle off every wall it overlaps. Returns contacts [{nx,nz,building}] and moves p. */
  collide(p, r, y, movers = true) {
    const hits = [], B = this.bounds, push = (nx, nz, d, building, mover = null) => { p.x += nx * d; p.z += nz * d; hits.push({ nx, nz, building, mover }); };
    const under = y < UNDER; if (movers && this.movers && y < 1.4 && !under) for (const o of this.movers(p.x, p.z)) { const ox = p.x - o.x, oz = p.z - o.z, d = Math.hypot(ox, oz) || 1e-4; if (d < r + o.r) push(ox / d, oz / d, r + o.r - d, null, o.mover); } // first, so walls have the last word
    for (let pass = 0; pass < 2; pass++) {
      for (const w of this.walls.at(p.x, p.z)) {
        if (y > (w.building?.h ?? w.h) - 0.4 || (under && !w.low)) continue; const dx = w.b[0] - w.a[0], dz = w.b[1] - w.a[1], l2 = dx * dx + dz * dz; if (l2 < 1e-6) continue;
        const t = Math.min(1, Math.max(0, ((p.x - w.a[0]) * dx + (p.z - w.a[1]) * dz) / l2)), ox = p.x - w.a[0] - dx * t, oz = p.z - w.a[1] - dz * t, d = Math.hypot(ox, oz); if (d >= r) continue;
        if (d > 1e-4) push(ox / d, oz / d, r - d, w.building); else { const l = Math.sqrt(l2); push(dz / l, -dx / l, r, w.building); }
      }
      if (under) continue;
      for (const o of this.posts.at(p.x, p.z)) { if (y > o.h || (o.up && !o.up())) continue; const ox = p.x - o.x, oz = p.z - o.z, d = Math.hypot(ox, oz) || 1e-4; if (d < r + o.r) push(ox / d, oz / d, r + o.r - d, null); }
      for (const h of this.houses.at(p.x, p.z)) if (y < h.h - 0.4 && pointInRing(p.x, p.z, h.pts)) { const e = this.exit(p, h.pts); push(e.nx, e.nz, e.d + r, h); } // got inside in one step: leave by the nearest wall
    }
    for (const [lim, nx, nz] of [[p.x - B[0], 1, 0], [B[2] - p.x, -1, 0], [p.z - B[1], 0, 1], [B[3] - p.z, 0, -1]]) if (lim < 6) push(nx, nz, 6 - lim, null);
    if (movers && this.gate) for (const [nx, nz, d] of this.gate(p.x, p.z, 6)) { push(nx, nz, d, null); this.shutHits += 1; } // only the player's van is held back
    return hits;
  }
  exit(p, pts) {
    let best = { d: Infinity, nx: 1, nz: 0 };
    pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length], dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz; if (l2 < 1e-6) return; const t = Math.min(1, Math.max(0, ((p.x - a[0]) * dx + (p.z - a[1]) * dz) / l2)), ox = a[0] + dx * t - p.x, oz = a[1] + dz * t - p.z, d = Math.hypot(ox, oz); if (d < best.d) best = { d, nx: d > 1e-4 ? ox / d : 1, nz: d > 1e-4 ? oz / d : 0 }; });
    return best;
  }
  pointInBuilding(x, z, y, margin = 0) { return !!this.buildingAt(x, z, y, margin); }
  buildingAt(x, z, y, margin = 0) { for (const b of this.houses.near(x, z)) if (y < b.h + 1 && x > b.x0 - margin && x < b.x1 + margin && z > b.z0 - margin && z < b.z1 + margin && (pointInRing(x, z, b.pts) || (margin && this.exit({ x, z }, b.pts).d < margin))) return b; return null; }
  /** Nearest street centre-line: {street, d, x, z, h} or null. Named streets win over alleys when both are close. */
  street(x, z) {
    let best = null;
    for (const { s, a, b } of this.roads.near(x, z)) {
      const dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz; if (l2 < 1e-6) continue; const t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / l2)), px = a[0] + dx * t, pz = a[1] + dz * t, d = Math.hypot(x - px, z - pz), rank = d - s.width / 2 + (s.name ? 0 : 5);
      if (!best || rank < best.rank) best = { street: s, d, x: px, z: pz, h: Math.atan2(dx, dz), rank };
    }
    return best;
  }
  onStreet(x, z, room = 0) { for (const { s, a, b } of this.roads.at(x, z)) { const dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz || 1, t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / l2)); if (Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) < s.width / 2 + room) return true; } return false; }
  /** Height of the ground for somebody at height y: under a bridge that is the freeway, on it the street. */
  groundAt(x, z, y = 0) {
    const low = this.freeway?.at(x, z, y); if (low && (y < UNDER || (low.ramp && low.y < -0.3 && Math.abs(low.y - y) < 0.5))) return low.y;
    if (this.onStreet(x, z)) return 0; if (low && !(low.y < -0.3 && this.onStreet(x, z, PAVEMENT))) return low.y; return this.curb;
  }
  streetHeading(x, z, h) { const s = this.street(x, z); if (!s || s.d > s.street.width / 2 + 1) return null; return Math.abs(angDiff(h, s.h)) < Math.PI / 2 ? s.h : s.h + Math.PI; }
}
