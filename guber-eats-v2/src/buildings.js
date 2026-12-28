/* Real footprints raised to real heights. One mesh per tile; each building keeps its vertex range, so a single one can be taken down later
   (the gentrification mechanic needs exactly that). */
import { fireEscape, wants } from './fire-escape.js';
import { DOOR, porchThings } from './porch-things.js';
import * as THREE from 'three';
import { CIVIC } from './civic-list.js';
import { convention, landmarkAt, northMarket, ohioTheatre } from './landmarks.js';
import { SKIN, facadeMaterial } from './facade.js';
import { mulberry32, pairs } from './util.js';

const PARAPET = 0.5, EAVE = 0.45, HOUSE_STYLES = new Set([1, 2]);
/** Added to a wall style: the same wall with no shopfront. The shader rounds the style and looks at what is left. */
const CIVIC_SKIN = 0.2, BACK_SKIN = 0.4, BRICK = 0, OFFICE = 3;

export class Shell {
  constructor() { this.pos = []; this.nor = []; this.wall = []; this.skin = []; }
  get count() { return this.pos.length / 3; }
  vert(x, y, z, n, u, v, L, H, st, sd) { this.pos.push(x, y, z); this.nor.push(n[0], n[1], n[2]); this.wall.push(u, v, L, H); this.skin.push(st, sd); }
  /** An upright wall a to b, seen from outside. `v0` is what the shader counts as street level. */
  wallQuad(a, b, y0, y1, st, sd, H = y1, v0 = 0) {
    const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); if (L < 0.02) return; const n = [dz / L, 0, -dx / L];
    for (const [p, y, u] of [[a, y0, 0], [a, y1, 0], [b, y1, L], [a, y0, 0], [b, y1, L], [b, y0, L]]) this.vert(p[0], y, p[1], n, u, y - v0, L, H - v0, st, sd);
  }
  prism(pts, y0, y1, st, sd, v0 = 0) { pts.forEach((a, i) => this.wallQuad(a, pts[(i + 1) % pts.length], y0, y1, st, sd, y1, v0)); }
  flat(pts, y, st, sd) {
    const c = pts.map(([x, z]) => new THREE.Vector2(x, z));
    for (const f of THREE.ShapeUtils.triangulateShape(c, [])) {
      const [a, b, d] = f.map((i) => pts[i]), up = (b[1] - a[1]) * (d[0] - a[0]) - (b[0] - a[0]) * (d[1] - a[1]) > 0;
      for (const p of up ? [a, b, d] : [a, d, b]) this.vert(p[0], y, p[1], [0, 1, 0], p[0], p[1], 0, 0, st, sd);
    }
  }
  /** A free quad or triangle; normal from the winding. */
  face(pts, st, sd) {
    const [a, b, c] = pts.map((p) => new THREE.Vector3(...p)), n = b.clone().sub(a).cross(c.clone().sub(a)).normalize(), t = [0, 1, 2, ...(pts.length === 4 ? [0, 2, 3] : [])], along = b.clone().sub(a), L = along.length(); along.normalize();
    for (const i of t) { const q = new THREE.Vector3(...pts[i]).sub(a), u = q.dot(along); this.vert(...pts[i], [n.x, n.y, n.z], u, q.addScaledVector(along, -u).length(), L, 0, st, sd); }
  }
  box(cx, y0, cz, w, h, d, ang, st, sd) { const p = rect(cx, cz, w, d, ang); this.prism(p, y0, y0 + h, st, sd, y0); this.flat(p, y0 + h, st < SKIN.ROOF ? SKIN.ROOF : st, sd); /* a wall skin laid flat would divide by its zero height */ }
  mesh(mat) {
    const g = new THREE.BufferGeometry(); for (const [k, a, n] of [['position', this.pos, 3], ['normal', this.nor, 3], ['aWall', this.wall, 4], ['aSkin', this.skin, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, n));
    const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m;
  }
}
export const rect = (cx, cz, w, d, ang) => { const c = Math.cos(ang), s = Math.sin(ang); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [cx + i * w / 2 * c - j * d / 2 * s, cz + i * w / 2 * s + j * d / 2 * c]); };
export const footprintCentre = (pts) => centre(pts);
const centre = (pts) => pts.reduce((s, p) => [s[0] + p[0] / pts.length, s[1] + p[1] / pts.length], [0, 0]);
const shrink = (pts, k, c = centre(pts)) => pts.map(([x, z]) => [c[0] + (x - c[0]) * k, c[1] + (z - c[1]) * k]);
const ringPoly = (c, r, n) => Array.from({ length: n }, (_, i) => [c[0] + Math.cos(i / n * 6.2832) * r, c[1] + Math.sin(i / n * 6.2832) * r]);

function gable(s, b, sd, rng) {
  const [cx, cz, L, W, a] = [b.roof[0] / 10, b.roof[1] / 10, b.roof[2] / 10, b.roof[3] / 10, b.roof[4] / 1000], c = Math.cos(a), sn = Math.sin(a), y = b.h, rise = Math.min(4.2, W * (0.32 + rng() * 0.16));
  const P = (i, j, h) => [cx + i * c - j * sn, y + h, cz + i * sn + j * c], l = L / 2, w = W / 2, drop = -EAVE * rise / w, le = l + 0.3, we = w + EAVE;
  s.face([P(-le, -we, drop), P(-le, 0, rise), P(le, 0, rise), P(le, -we, drop)].reverse(), SKIN.SHINGLE, sd); s.face([P(-le, we, drop), P(le, we, drop), P(le, 0, rise), P(-le, 0, rise)], SKIN.SHINGLE, sd);
  s.face([P(-l, -w, 0), P(-l, w, 0), P(-l, 0, rise)], SKIN.PLAIN, b.style === 1 ? 0.1 : sd); s.face([P(l, w, 0), P(l, -w, 0), P(l, 0, rise)], SKIN.PLAIN, b.style === 1 ? 0.1 : sd);
  if (rng() < 0.7) { const q = P(l * (rng() - 0.5), w * 0.3, 0); s.box(q[0], y, q[2], 0.8, rise + 0.9, 0.6, a, SKIN.PLAIN, 0.1); }
}

/** The wall that looks at the street, and how far from the kerb it stands. */
function front(b, streetAt) {
  let best = null; b.pts.forEach((a, i) => { const q = b.pts[(i + 1) % b.pts.length], L = Math.hypot(q[0] - a[0], q[1] - a[1]); if (L < 4) return; const m = [(a[0] + q[0]) / 2, (a[1] + q[1]) / 2], n = [(q[1] - a[1]) / L, -(q[0] - a[0]) / L], s = streetAt(m[0], m[1]); if (!s || !s.street.name) return; const face = ((s.x - m[0]) * n[0] + (s.z - m[1]) * n[1]) / (s.d || 1), room = s.d - s.street.width / 2; if (face > 0.8 && (!best || room < best.room)) best = { a, q, L, m, n, room }; });
  return best;
}
/** A house with no porch: a door and two steps. */
function stoop(s, b, f) { const t = [(f.q[0] - f.a[0]) / f.L, (f.q[1] - f.a[1]) / f.L], u = f.L * ((b.seed * 17.3) % 1 < 0.5 ? 0.24 : 0.76), x = f.a[0] + t[0] * u, z = f.a[1] + t[1] * u, ang = Math.atan2(t[1], t[0]); frontDoor(s, [x, 0, z], t, f.n, 0.36, b.seed); b.door = { x, z, n: f.n, up: 0.36 }; for (const [o, h, d] of [[0.55, 0.36, 1.1], [1.25, 0.18, 0.4]]) if (f.room > o + d) s.box(x + f.n[0] * o, 0, z + f.n[1] * o, 1.7, h, d, ang, SKIN.STONE, 0.5); }
/** Wall styles the shader gives shopfronts, and how far back from the curb one is still worth having. */
const SHOPS = new Set([0, 3, 4, 5, 8]), SETBACK = 16, AHEAD = 5;
/** Does this wall look at a street, and not at a yard or the back of the block? */
export function onStreet(a, q, streetAt) { const L = Math.hypot(q[0] - a[0], q[1] - a[1]) || 1, n = [(q[1] - a[1]) / L, -(q[0] - a[0]) / L], m = [(a[0] + q[0]) / 2, (a[1] + q[1]) / 2], s = streetAt(m[0] + n[0] * AHEAD, m[1] + n[1] * AHEAD); if (!s?.street.name) return false; const dx = s.x - m[0], dz = s.z - m[1], d = Math.hypot(dx, dz) || 1; return d - s.street.width / 2 < SETBACK && (dx * n[0] + dz * n[1]) / d > 0.6; }
/** A painted door in a pale frame with a light over it, and steps up to it if it is off the ground. foot: where it stands on the wall. */
function frontDoor(s, [x, , z], t, n, up, seed) {
  const ang = Math.atan2(t[1], t[0]), at = (o, y, w, h, d, skin, sd) => s.box(x + n[0] * o, y, z + n[1] * o, w, h, d, ang, skin, sd); at(0.03, up, DOOR.w + 0.28, DOOR.h + 0.16, 0.08, SKIN.STONE, 0.6); at(0.07, up, DOOR.w, DOOR.h, 0.08, SKIN.PAINT, (seed * 31.7) % 1); at(0.12, up + 1.35, 0.5, 0.5, 0.02, SKIN.METAL, 0.2);
}
/** A front porch: a floor, two posts and a roof. Kept to a few faces, because there are thousands. */
function porch(s, b, f, rng) {
  const deep = 1.9, w = f.L * (rng() < 0.6 ? 0.94 : 0.55), side = (f.L - w) / 2 * (rng() < 0.5 ? 1 : 0.1), t = [(f.q[0] - f.a[0]) / f.L, (f.q[1] - f.a[1]) / f.L], P = (u, o, y) => [f.a[0] + t[0] * u + f.n[0] * o, y, f.a[1] + t[1] * u + f.n[1] * o], u0 = side, u1 = side + w, tone = rng() < 0.5 ? 0.4 : b.seed, top = 2.75, rim = 3.05, hi = 3.55;
  const quad = (p, st, sd) => s.face(p, st, sd); quad([P(u0, deep, 0), P(u0, deep, 0.5), P(u1, deep, 0.5), P(u1, deep, 0)], SKIN.STONE, 0.5); quad([P(u0, 0, 0.5), P(u1, 0, 0.5), P(u1, deep, 0.5), P(u0, deep, 0.5)].reverse(), SKIN.PLAIN, 0.6);
  quad([P(u0, deep + 0.2, rim), P(u0, 0, hi), P(u1, 0, hi), P(u1, deep + 0.2, rim)], SKIN.SHINGLE, b.seed); quad([P(u0, deep + 0.2, top), P(u0, deep + 0.2, rim), P(u1, deep + 0.2, rim), P(u1, deep + 0.2, top)], SKIN.PLAIN, tone); for (const u of [u0, u1]) quad([P(u, 0, top), P(u, 0, hi), P(u, deep + 0.2, rim), P(u, deep + 0.2, top)], SKIN.PLAIN, tone);
  for (const u of [u0 + 0.12, u1 - 0.12]) quad([P(u - 0.12, deep, 0.5), P(u - 0.12, deep, top), P(u + 0.12, deep, top), P(u + 0.12, deep, 0.5)], SKIN.PLAIN, tone);
  const top0 = P((u0 + u1) / 2, (deep + 0.2) / 2, (hi + rim) / 2); b.porch = { x: top0[0], y: top0[1], z: top0[2], h: Math.atan2(f.n[0], f.n[1]), w };
  if (w > 3) { const at = P(u1 - DOOR.in, 0, 0); frontDoor(s, at, t, f.n, 0.5, b.seed); b.door = { x: at[0], z: at[2], n: f.n, up: 0.5 }; }
  if (rng() < 0.7) for (const k of porchThings(w, deep, rng, SKIN)) { const [x, , z] = P(u0 + k.u, k.o, 0); s.box(x, k.y, z, k.w, k.h, k.d, Math.atan2(t[1], t[0]), k.skin, k.tone); }
}
/** A cornice standing out from the top of the street front of an old commercial block. */
function cornice(s, b, f) {
  const o = 0.55, h = b.h, y = h - 0.85, P = (p, k, v) => [p[0] + f.n[0] * k, v, p[1] + f.n[1] * k], sd = (b.seed * 5) % 1; s.face([P(f.a, o, y + 0.3), P(f.a, o, h + 0.15), P(f.q, o, h + 0.15), P(f.q, o, y + 0.3)], SKIN.PLAIN, sd); s.face([P(f.a, 0, h + 0.15), P(f.q, 0, h + 0.15), P(f.q, o, h + 0.15), P(f.a, o, h + 0.15)].reverse(), SKIN.PLAIN, sd); s.face([P(f.a, 0, y), P(f.a, o, y + 0.3), P(f.q, o, y + 0.3), P(f.q, 0, y)], SKIN.PLAIN, sd);
}

/** A bowl: each half of the ring falls from its outer wall to the field. Corners near the field are low, the rest full height. */
const FIELD = { x: -1624, z: -4374, low: 3.5 };
function stadium(s, b, sd) {
  const far = b.pts.map((p) => Math.hypot(p[0] - FIELD.x, (p[1] - FIELD.z) * 0.62)), n = b.pts.length, y = far.map((d) => (d < 60 ? FIELD.low : b.h));
  b.pts.forEach((p, i) => { const j = (i + 1) % n, q = b.pts[j]; if (y[i] === y[j]) s.wallQuad(p, q, 0, y[i], y[i] === b.h ? OFFICE + CIVIC_SKIN : SKIN.STONE, sd); else s.face([[p[0], 0, p[1]], [p[0], y[i], p[1]], [q[0], y[j], q[1]], [q[0], 0, q[1]]], SKIN.STONE, sd); });
  for (const f of THREE.ShapeUtils.triangulateShape(b.pts.map(([x, z]) => new THREE.Vector2(x, z)), [])) { const [i, j, k] = f, P = (v) => [b.pts[v][0], y[v], b.pts[v][1]], up = (b.pts[j][1] - b.pts[i][1]) * (b.pts[k][0] - b.pts[i][0]) - (b.pts[j][0] - b.pts[i][0]) * (b.pts[k][1] - b.pts[i][1]) > 0; s.face(up ? [P(i), P(j), P(k)] : [P(i), P(k), P(j)], SKIN.STONE, 0.5); }
}

/** The Statehouse: limestone with no shops in it, a row of columns in the middle of each long front, under the drum that roofs-view.js puts on top. Its outline is the main block and the annex behind, so the middle is the main block's. */
const COLUMNS = 8, STATEHOUSE = { x: 136, z: 108, turn: -0.151 };
function statehouse(s, b, sd) {
  const wall = OFFICE + CIVIC_SKIN, c = [STATEHOUSE.x, STATEHOUSE.z], co = Math.cos(STATEHOUSE.turn), sn = Math.sin(STATEHOUSE.turn), at = (u, v) => [c[0] + u * co - v * sn, c[1] + u * sn + v * co];
  s.prism(b.pts, 0, b.h, wall, 0.3); s.flat(b.pts, b.h - PARAPET, SKIN.ROOF, sd);
  for (const [out, along] of [[-30.2, 3.2], [29.6, 3.2]]) { const m = at(out, 0), span = COLUMNS * along; for (let i = 0; i < COLUMNS; i += 1) { const p = at(out, (i - (COLUMNS - 1) / 2) * along); s.prism(ringPoly(p, 0.85, 10), 0.7, 13, SKIN.STONE, 0.4); } s.box(m[0], 0, m[1], 3.4, 0.7, span + 1.4, STATEHOUSE.turn, SKIN.STONE, 0.4); s.box(m[0], 13, m[1], 2.6, 2.6, span + 0.8, STATEHOUSE.turn, SKIN.STONE, 0.4); }
}
/** The LeVeque Tower: wings at its feet, then a square shaft with three setbacks and big carved figures on the first two, turning many sided above (its National Register form, sah-archipedia.org). Shops at street level only. */
function leveque(s, b, sd) {
  const wall = OFFICE + CIVIC_SKIN, turn = 0.14, c = centre(b.pts), w = Math.min(30, Math.sqrt(area(b.pts)) * 0.55), WINGS = 58, step = (y0, y1, k) => s.box(c[0], y0, c[1], w * k, y1 - y0, w * k, turn, wall, sd), round = (y0, y1, k, st) => { const p = ringPoly(c, w * k, 8); s.prism(p, y0, y1, st, sd); s.flat(p, y1, SKIN.ROOF, sd); };
  const figures = (y, k, h) => { for (const q of rect(c[0], c[1], w * k, w * k, turn)) { s.box(q[0], y, q[1], 2.6, h, 2.6, turn, SKIN.STONE, 0.4); s.box(q[0], y + h, q[1], 1.6, 1.4, 1.6, turn, SKIN.STONE, 0.5); } };
  s.prism(b.pts, 0, WINGS, OFFICE, sd); s.flat(b.pts, WINGS, SKIN.ROOF, sd);
  step(WINGS, 122, 1); figures(121, 0.93, 6); step(122, 137, 0.84); figures(136.5, 0.76, 5); round(137, 150, 0.4, wall); round(150, 159, 0.31, wall); round(159, 160.2, 0.33, SKIN.STONE); round(160.2, 164, 0.2, SKIN.STONE); round(164, 169, 0.1, SKIN.COPPER);
}
/* Buildings people know by outline get their own shape. */
const SPECIAL = {
  'Ohio Stadium': stadium,
  'LeVeque Tower': leveque,
  'Ohio Statehouse': statehouse,
  'Greater Columbus Convention Center': convention,
  'Ohio Theatre': ohioTheatre,
  'North Market': northMarket,
};
function area(p) { return Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2; }

/** The longest back wall of an old brick building with nothing right behind it, or null. */
export function escapeWall(b, around, streetAt) {
  if (b.style !== BRICK || b.roof || b.civic) return null; let best = null;
  b.pts.forEach((a, i) => { const q = b.pts[(i + 1) % b.pts.length], L = Math.hypot(q[0] - a[0], q[1] - a[1]); if (!wants(b.h, L, b.seed) || (best && L <= best.L) || onStreet(a, q, streetAt)) return; const x = (a[0] + q[0]) / 2 + (q[1] - a[1]) / L * 1.6, z = (a[1] + q[1]) / 2 - (q[0] - a[0]) / L * 1.6; if (!around.some((o) => x > o.x0 && x < o.x1 && z > o.z0 && z < o.z1 && inside(x, z, o.pts, 0))) best = { a, q, L }; });
  return best;
}
function raise(s, b, rng, streetAt, around) {
  const sd = b.seed, special = Object.keys(SPECIAL).find((k) => b.name.includes(k)); if (special) return SPECIAL[special](s, b, sd, SKIN);
  if (b.roof) { s.prism(b.pts, 0, b.h, b.style, sd); s.flat(b.pts, b.h, SKIN.ROOF, sd); gable(s, b, sd, rng); if (streetAt && b.h > 3.6 ) { const has = rng() < 0.62, f = front(b, streetAt); if (f && has && f.room > 4.2 && f.room < 22) porch(s, b, f, rng); else if (f && f.room > 1.2 && f.room < 30) stoop(s, b, f); } return; }
  const a = area(b.pts), setback = b.h > 70 && b.style !== 6 && a > 500, y1 = setback ? b.h * (0.78 + rng() * 0.12) : b.h;
  b.pts.forEach((p, i) => { const q = b.pts[(i + 1) % b.pts.length]; s.wallQuad(p, q, 0, y1, b.style + (b.civic ? CIVIC_SKIN : streetAt && SHOPS.has(b.style) && !onStreet(p, q, streetAt) ? BACK_SKIN : 0), sd); }); s.flat(b.pts, y1 - (HOUSE_STYLES.has(b.style) ? 0.1 : PARAPET), SKIN.ROOF, sd);
  if (streetAt && b.h < 26 && b.h > 5 && (b.style === 0 || b.style === 3) && rng() < 0.75) { const f = front(b, streetAt); if (f && f.room < 9) cornice(s, b, f); }
  const e = streetAt && escapeWall(b, around, streetAt); if (e) for (const f of fireEscape(e.a, e.q, b.h, b.seed)) s.face(f, SKIN.METAL, 0.1);
  const c = centre(b.pts);
  if (setback) { const t = shrink(b.pts, 0.8, c); s.prism(t, y1 - PARAPET, b.h, b.style, sd, y1 - 6); s.flat(t, b.h - PARAPET, SKIN.ROOF, sd); s.box(c[0], b.h - PARAPET, c[1], 9, 5, 7, 0.1, SKIN.METAL, sd); }
  else if (a > 160 && b.style !== 6) { const n = Math.min(7, 1 + Math.floor(a / 420)), w = Math.sqrt(a) * 0.28; for (let i = 0; i < n; i++) { const x = c[0] + (rng() - 0.5) * w * 2, z = c[1] + (rng() - 0.5) * w * 2; if (inside(x, z, b.pts, 2)) s.box(x, y1 - PARAPET, z, 1.4 + rng() * 2.6, 1.1 + rng() * 1.7, 1.3 + rng() * 2, 0.14, SKIN.METAL, rng()); } }
}
function inside(x, z, p, m) { let k = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, zi] = p[i], [xj, zj] = p[j]; if (Math.abs(x - xi) + Math.abs(z - zi) < m) return false; if (zi > z !== zj > z && x < (xj - xi) * (z - zi) / (zj - zi) + xi) k = !k; } return k; }

/** The middle of downtown, in metres. The bake takes anything small for a wooden house; in here it is a kiosk, a garage stair or a storefront. */
const CORE = { x0: -600, x1: 480, z0: -420, z1: 900 }, SHED = 5;
export const downtownLook = (h, style, roof, [x, z]) => (!HOUSE_STYLES.has(style) || x < CORE.x0 || x > CORE.x1 || z < CORE.z0 || z > CORE.z1 ? { style, roof } : { style: h > SHED ? BRICK : OFFICE, roof: 0 });
/** The map gives it no name. This is its south west corner. */
const isStatehouse = ([x, z]) => Math.hypot(x - 115, z - 158) < 2;
/** Parse the baked rows into objects the rest of the game uses. `first` is the id of the first row: ids count through the whole city. */
export const readBuildings = (rows, first = 0) => rows.map(([h, style, block, name, roof, flat], k) => {
  const i = first + k, pts = pairs(flat), xs = pts.map((p) => p[0]), zs = pts.map((p) => p[1]);
  return { id: i, h: h / 10, ...downtownLook(h / 10, style, roof, pts[0]), block, name: name || (isStatehouse(pts[0]) ? 'Ohio Statehouse' : landmarkAt(pts[0])), civic: CIVIC.has(i), pts, seed: mulberry32(i * 7919 + 13)(), x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) };
});

/** Yields a mesh for each tile, and null in between so the caller can pause: a tile can hold a hundred buildings. */
export function* buildBuildings(list, tileSize, [ox, oz] = [0, 0], streetAt = null) {
  const mat = facadeMaterial(), tiles = new Map();
  for (const b of list) { const k = `${Math.floor(((b.x0 + b.x1) / 2 - ox) / tileSize)},${Math.floor(((b.z0 + b.z1) / 2 - oz) / tileSize)}`; if (!tiles.has(k)) tiles.set(k, []); tiles.get(k).push(b); }
  for (const group of tiles.values()) {
    const s = new Shell(), ranges = new Map(); for (const [n, b] of group.entries()) { const from = s.count; raise(s, b, mulberry32(b.id + 99), streetAt, group); ranges.set(b.id, [from, s.count - from]); if (n % 12 === 11) yield null; }
    const m = s.mesh(mat); m.userData.ranges = ranges; yield m;
  }
}

/** Embankments, bridge edges and the wall look they share. */
export function buildBanks(banks, rails, depth, deck) {
  const s = new Shell(), both = (a, b, y0, y1) => { s.wallQuad(a, b, y0, y1, SKIN.STONE, 0.5); };
  for (const l of banks) { const p = pairs(l); for (let i = 1; i < p.length; i++) both(p[i - 1], p[i], depth, -0.06) /* below the road, or it shows as a step across every bridge */; }
  for (const l of rails) { const p = pairs(l); for (let i = 1; i < p.length; i++) both(p[i - 1], p[i], -deck, 0.16); }
  return s.mesh(facadeMaterial());
}
