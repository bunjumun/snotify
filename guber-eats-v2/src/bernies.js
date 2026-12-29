/* Bernie's side entrance on 16th Avenue: a patio, and the black stairs down to the basement. The side, the patio and the stairs are as the user remembers them (lovelettertocolumbus.com also puts a patio along 16th);
   the furniture and the exact spot along the wall are guesses. Drawn while the place is open. */
import * as THREE from 'three';
import { placed } from './behind.js';
import { box, cyl, ball, person, reaching } from './local-shapes.js';
import { NearView } from './near-view.js';
import { litTexture, writeSign } from './signs.js';
import { isOpen } from './venues.js';

export const NAME = 'Bernie\'s', AT = 9.5 /* metres from the High Street corner to the top of the stairs */, STAIRS = { long: 4, wide: 1.35 }, PATIO = { from: 4.9, to: 12.1, out: 2.7 };
const DARK = 0x17181b, WHITE = 0xf2f0ea, STEEL = 0x8d949b, WOOD = 0x8a5a34, RED = 0xb3202c, GOLD = 0xd9b04a, GREEN = 0x3f7a4a, GLOW = 0xffd890, Q = Math.PI / 2, STEPS = 9, WALK = 0.12, BOARD = { w: 3.4, h: 1.15, y: 3.05 };
const WEAR = { 1990: [0x7a2f2a, 0x2f4a36], 2000: [0x24262b, 0x3f7a4a], 2010: [0x6a7a5a, 0x8c4a38] }, row = (n, f) => Array.from({ length: n }, (_, i) => f(i)).flat();
/** The long wall on the right as you face the front from High Street, and the top of the stairs on it: {b, x, z, nx, nz}. s: the front spot from wallAt. */
export function sideDoor(s) {
  const right = [s.nz, -s.nx], walls = s.b.pts.map((p, i) => { const q = s.b.pts[(i + 1) % s.b.pts.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return { p, q, L, n: [(q[1] - p[1]) / L, -(q[0] - p[0]) / L] }; }).map((w) => { const f = w.n[0] * right[0] + w.n[1] * right[1]; return { ...w, f: Math.abs(f), n: f < 0 ? [-w.n[0], -w.n[1]] : w.n }; }).filter((w) => w.f > 0.9 && w.L > AT + PATIO.to);
  const out = (w) => w.p[0] * right[0] + w.p[1] * right[1], w = walls.sort((a, b) => out(b) - out(a))[0]; if (!w) return null;
  const ahead = (p) => p[0] * s.nx + p[1] * s.nz, [a, b] = ahead(w.p) > ahead(w.q) ? [w.p, w.q] : [w.q, w.p], x = a[0] + (b[0] - a[0]) / w.L * AT, z = a[1] + (b[1] - a[1]) / w.L * AT;
  return { b: s.b, x, z, nx: w.n[0], nz: w.n[1], get gone() { return s.gone; } };
}
const chair = (x, z, turn) => [box(x, 0.44, z, 0.42, 0.05, 0.42, DARK), box(x, 0.72, z - 0.2 * turn, 0.42, 0.5, 0.04, DARK), ...[-0.17, 0.17].flatMap((i) => [-0.17, 0.17].map((j) => cyl(x + i, 0.22, z + j, 0.02, 0.02, 0.44, DARK)))];
const fence = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / 0.24), a = Math.abs(x1 - x0) > Math.abs(z1 - z0); return [...[0.35, 0.95].map((y) => box((x0 + x1) / 2, y, (z0 + z1) / 2, a ? L : 0.05, 0.05, a ? 0.05 : L, DARK)), ...row(n + 1, (i) => [box(x0 + (x1 - x0) * i / n, 0.5, z0 + (z1 - z0) * i / n, 0.03, 1, 0.03, DARK)])]; };
/** Local metres: x along the wall away from High Street, z out to 16th, 0 at the top of the stairs. */
export function sideSolids(decade) {
  const { long, wide } = STAIRS, z0 = 0.12, mid = z0 + wide / 2, [c1, c2] = WEAR[decade] || WEAR[2010], mx = (PATIO.from + PATIO.to) / 2;
  return [
    ...row(STEPS, (i) => { const k = 1 - i / STEPS, g = Math.round(8 + 74 * k * k); return [box((i + 0.5) * long / STEPS, 0.012, mid, long / STEPS, 0.024, wide, g * 0x10101), box(i * long / STEPS + 0.03, 0.027, mid, 0.05, 0.01, wide, Math.round(30 + 190 * k) * 0x10101)]; }), // seen from the street this reads as steps going down into the dark
    box(long / 2, 0.09, z0 + wide + 0.07, long + 0.14, 0.18, 0.14, 0x77736c), box(long + 0.07, 0.09, mid, 0.14, 0.18, wide, 0x77736c), box(long - 0.02, 0.5, mid, 0.06, 0.8, wide, 0x0a0a0b), ...[0.55, 1].map((y) => box(long / 2, y, z0 + wide + 0.07, long, 0.05, 0.05, DARK)), ...[0.55, 1].map((y) => box(long + 0.07, y, mid, 0.05, 0.05, wide, DARK)), ...row(6, (i) => [cyl(i * long / 5, 0.55, z0 + wide + 0.07, 0.025, 0.025, 0.95, DARK)]),
    box(long / 2, 2.42, 0.75, long + 0.5, 0.06, 1.5, RED, 0.22), box(long / 2, BOARD.y, 0.05, BOARD.w + 0.16, BOARD.h + 0.14, 0.08, WOOD), ...[0.4, long - 0.4].map((x) => ball(x, 2.2, 0.35, 0.09, 1, GLOW)), // awning, board, two bulbs
    ...fence(PATIO.from, 0.1, PATIO.from, PATIO.out), ...fence(PATIO.from, PATIO.out, PATIO.to, PATIO.out), ...fence(PATIO.to, PATIO.out, PATIO.to, 1.1), box(mx, 1.05, 0.04, 1, 2.1, 0.08, DARK), box(mx, 1.5, 0.09, 0.6, 0.7, 0.02, GLOW),
    ...[PATIO.from + 1.5, PATIO.to - 1.6].flatMap((x, i) => [cyl(x, 0.72, 1.5, 0.45, 0.45, 0.04, i ? GREEN : WHITE), cyl(x, 0.36, 1.5, 0.04, 0.04, 0.72, STEEL), ...chair(x - 0.72, 1.5, 1), ...chair(x + 0.72, 1.5, 1), cyl(x + 0.1, 0.8, 1.42, 0.035, 0.035, 0.13, 0x6a4a1e), cyl(x - 0.14, 0.79, 1.6, 0.04, 0.045, 0.1, WHITE), ...(i ? [cyl(x, 1.5, 1.5, 0.025, 0.025, 1.6, STEEL), cyl(x, 2.3, 1.5, 1.15, 0.04, 0.36, RED)].map((s) => s) : [])]).filter((s) => !(s[0] === 'cyl' && s[4] === 1.15)), cyl(PATIO.to - 1.6, 2.3, 1.5, 0.04, 1.15, 0.36, RED),
    ...reaching(person(PATIO.from + 0.78, 0, 1.45, c1).map((s) => [s[0], s[1], s[2] - 0.3, ...s.slice(3)]), 0.9, 0.3).filter((s) => s[2] > 0.35), ...reaching(person(mx + 0.9, 0, 2.2, c2), 0.3, 1.2), cyl(mx + 1.19, 1.24, 2.77, 0.012, 0.012, 0.12, WHITE, Q), ball(mx + 1.19, 1.24, 2.84, 0.018, 1, 0xff5a36),
    ...row(9, (i) => [ball(PATIO.from + i * 0.9, 2.55 - Math.sin(i / 8 * Math.PI) * 0.35, PATIO.out, 0.05, 1, [GLOW, RED, GREEN, GOLD][i % 4])]), ...[PATIO.from, PATIO.to].map((x) => cyl(x, 1.3, PATIO.out, 0.035, 0.035, 2.6, DARK)),
  ];
}
export class BerniesView extends NearView {
  /** block(x, z, r, up): makes a spot solid while up() is true. */
  constructor(block) {
    super((it, decade) => { this.now = decade; this.sign(it, decade); return !it.s.gone && isOpen(it.v, decade) ? placed({ ...it, kind: { make: () => sideSolids(decade) } }, WALK) : []; }); this.block = block; this.done = false; this.now = null; this.board = null;
  }
  open(venues, spots) {
    const v = venues.find((o) => o.name === NAME), front = v && spots.get(v.id); if (this.done || !front) return; const s = sideDoor(front); this.done = true; if (!s) return; const h = Math.atan2(s.nx, s.nz); this.it = { x: s.x, z: s.z, h, v, s }; this.add(this.it);
    const S = Math.sin(h), C = Math.cos(h), up = () => !s.gone && this.now !== null && isOpen(v, this.now); for (const [x, z] of [[0.7, 0.7], [2, 0.7], [3.3, 0.7], ...row(6, (i) => [[PATIO.from + 0.6 + i * 1.2, 1.9]])]) this.block(s.x + x * C + z * S, s.z - x * S + z * C, 0.8, up);
  }
  /** The lettering over the stairs, a texture like the other signs. */
  sign(it, decade) {
    if (!this.board) { const mat = litTexture(768, 256, (g) => { g.fillStyle = '#17120f'; g.fillRect(0, 0, 768, 256); g.strokeStyle = '#ff5a36'; g.lineWidth = 10; g.strokeRect(12, 12, 744, 232); writeSign(g, 'BERNIE\'S', 384, 92, 120, '#fff6df', 680); writeSign(g, 'BAGELS UP, BANDS DOWN', 384, 194, 54, '#ffd23f', 680); }, 0.85); this.board = new THREE.Mesh(new THREE.PlaneGeometry(BOARD.w, BOARD.h), mat); this.group.add(this.board); }
    const C = Math.cos(it.h), S = Math.sin(it.h), x = STAIRS.long / 2, z = 0.1; this.board.position.set(it.x + x * C + z * S, BOARD.y + WALK, it.z - x * S + z * C); this.board.rotation.y = it.h; this.board.visible = !it.s.gone && isOpen(it.v, decade);
  }
  fall() { this.redo((it) => it.s.gone); if (this.board && this.it.s.gone) this.board.visible = false; }
}
