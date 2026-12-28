/* What ends up on top of a front porch. About one porch in five, the same every time. The porches are real houses', what is on them is made up, everybody masked. No rendering.
   Solids round the middle of the porch roof, z toward the street. The roof falls that way: roofAt(z) is how high it is. */
import { ball, box, cyl, person, reaching, ring } from './local-shapes.js';
import { mulberry32 } from './util.js';

const DARK = 0x17181b, WHITE = 0xf2f0ea, RED = 0xb3202c, GOLD = 0xd9b04a, STEEL = 0x9aa3aa, WOOD = 0x8a5a34, PALE = 0xc9a26b, BLUE = 0x27508f, GREEN = 0x3f7a4a, PINK = 0xe86fa8, TEAL = 0x3f9fa8, ORANGE = 0xe8742a, CAT = [0x34363d, 0xd98a3a, 0xf2f0ea], SKIN = [0x8d5a3a, 0xe0b08a, 0xc68a5e], Q = Math.PI / 2;
export const FALL = 0.238, TILT = Math.atan(FALL);
export const roofAt = (z) => -FALL * z;
const row = (n, f) => Array.from({ length: n }, (_, i) => f(i)).flat(), moved = (l, x, z, y = roofAt(z)) => l.map((s) => [s[0], s[1] + x, s[2] + y, s[3] + z, ...s.slice(4)]);
/** Somebody sitting on the shingles with their feet toward the street. */
const sits = (x, z, c, k = 0) => moved([box(0, 0.36, 0, 0.44, 0.6, 0.28, c), box(0, 0.12, 0.34, 0.38, 0.17, 0.6, DARK), box(0, 0.02, 0.68, 0.36, 0.3, 0.14, DARK), ball(0, 0.86, 0, 0.16, 1.1, SKIN[k % 3]), box(0, 0.81, 0.12, 0.22, 0.13, 0.08, WHITE), ball(0, 0.93, -0.02, 0.17, 0.75, [DARK, 0x6a4a2a, RED][k % 3])], x, z);
const chair = (x, z, c) => moved([box(0, 0.36, 0, 0.52, 0.05, 0.48, c), box(0, 0.66, -0.25, 0.52, 0.58, 0.05, c, -0.15), ...[-0.23, 0.23].map((a) => box(a, 0.12, 0, 0.03, 0.5, 0.44, STEEL))], x, z), guitar = (x, z, c) => moved([box(0.05, 0.38, 0.22, 0.4, 0.32, 0.1, c), box(-0.36, 0.48, 0.22, 0.52, 0.06, 0.05, WOOD)], x, z);
const pumpkin = (x, z, r) => moved([ball(0, r * 0.7, 0, r, 0.8, ORANGE), cyl(0, r * 1.5, 0, 0.03, 0.04, r * 0.5, GREEN), ...[-0.35, 0.35].map((a) => box(a * r, r * 0.85, r * 0.92, r * 0.25, r * 0.22, 0.03, DARK)), box(0, r * 0.45, r * 0.9, r * 0.8, r * 0.16, 0.03, DARK)], x, z);
/** share: how often. from, to: years. */
export const PORCH_ROOFS = [
  { id: 'frisbees', share: 14, make: () => row(4, (i) => moved([cyl(0, 0.03, 0, 0.15, 0.15, 0.035, [RED, TEAL, GOLD, PINK][i], TILT)], -1 + i * 0.65, [0.2, -0.4, 0.5, -0.1][i])) },
  { id: 'roofcat', share: 14, make: () => moved([ball(0, 0.16, 0, 0.17, 1, CAT[1]), ball(0, 0.38, 0.09, 0.11, 1, CAT[1]), ...[-0.06, 0.06].map((x) => box(x, 0.49, 0.08, 0.05, 0.08, 0.03, CAT[1])), cyl(0.2, 0.1, -0.06, 0.03, 0.03, 0.4, CAT[1], 0, 0, Q)], 0.3, 0.4) },
  { id: 'roofcouch', share: 9, make: () => [...moved([box(0, 0.24, 0, 1.7, 0.42, 0.7, 0x7a5a3a), box(0, 0.6, -0.3, 1.7, 0.5, 0.18, 0x7a5a3a), ...[-0.8, 0.8].map((x) => box(x, 0.4, 0, 0.18, 0.5, 0.7, 0x6a4a2a))], 0, -0.2), ...sits(-0.4, -0.12, BLUE, 1).map((s) => [s[0], s[1], s[2] + 0.4, ...s.slice(3)])] },
  { id: 'roofguitar', share: 10, make: () => [...sits(0, 0, RED, 0), ...guitar(0, 0, GOLD)] },
  { id: 'twoofthem', share: 10, make: () => [...sits(-0.35, 0.1, TEAL, 1), ...sits(0.35, 0.1, PINK, 2), box(0, 0.3 + roofAt(0.3), 0.3, 0.3, 0.05, 0.3, PALE)] },
  { id: 'roofpumpkins', share: 12, make: () => [...pumpkin(-0.8, 0.5, 0.26), ...pumpkin(0, 0.6, 0.34), ...pumpkin(0.85, 0.45, 0.22)] },
  { id: 'inflatable', share: 6, from: 2002, make: () => [ball(0, 0.75, 0, 0.72, 1.05, 0x5a4a8a), ball(0, 1.75, 0, 0.45, 1, 0x5a4a8a), ...[-0.16, 0.16].map((x) => ball(x, 1.84, 0.38, 0.1, 1, GOLD)), box(0, 1.6, 0.42, 0.44, 0.24, 0.08, WHITE), ...[-0.7, 0.7].map((x) => ball(x, 0.95, 0.15, 0.22, 1, 0x5a4a8a))] },
  { id: 'flamingos', share: 7, make: () => row(4, (i) => moved([cyl(0, 0.25, 0, 0.015, 0.015, 0.6, DARK), ball(0, 0.62, 0, 0.17, 0.8, PINK), cyl(0, 0.85, 0.16, 0.035, 0.045, 0.45, PINK, 0.25), ball(0, 1.08, 0.24, 0.07, 1, PINK), box(0, 1.05, 0.33, 0.04, 0.04, 0.12, DARK)], -0.9 + i * 0.6, i % 2 ? 0.3 : -0.2)) },
  { id: 'stuckball', share: 10, make: () => [...moved([ball(0, 0.13, 0, 0.14, 1, ORANGE)], -0.5, 0.7), ...moved([ball(0, 0.1, 0, 0.11, 1, WHITE)], 0.7, 0.5), ...moved([ball(0, 0.05, 0, 0.06, 1, 0xc8e04a)], 0.2, 0.75)] },
  { id: 'roofdrums', share: 6, make: () => [...moved([cyl(0, 0.3, 0, 0.3, 0.3, 0.36, RED, Q), cyl(-0.45, 0.42, -0.05, 0.17, 0.17, 0.16, RED), cyl(0.5, 0.34, -0.05, 0.2, 0.2, 0.4, RED), cyl(-0.62, 0.9, 0.05, 0.22, 0.22, 0.015, GOLD, 0.15), cyl(-0.62, 0.45, 0.05, 0.012, 0.012, 0.95, STEEL), cyl(0.62, 0.95, -0.1, 0.24, 0.24, 0.015, GOLD, 0.15), cyl(0.62, 0.45, -0.1, 0.012, 0.012, 1, STEEL)], 0, 0.35), ...moved(reaching(person(0, 0, 0, DARK, { k: 0.95 }), 1.2, 1.7), 0, -0.6, 0)] },
  { id: 'satellites', share: 8, from: 1996, make: () => row(3, (i) => moved([cyl(0, 0.2, 0, 0.02, 0.02, 0.5, STEEL), cyl(0, 0.5, 0.06, 0.27, 0.2, 0.05, 0xc9ced2, 1.1), cyl(0, 0.55, 0.24, 0.012, 0.012, 0.34, STEEL, 1.2)], -0.8 + i * 0.8, -0.2)) },
  { id: 'windowgarden', share: 8, make: () => row(4, (i) => moved([cyl(0, 0.13, 0, 0.17, 0.13, 0.28, 0xb0643a), ball(0, 0.42, 0, 0.23, 1.1, GREEN), ...row(3, (k) => [ball(Math.sin(k * 2.1) * 0.17, 0.42 + (k % 2) * 0.12, Math.cos(k * 2.1) * 0.17, 0.05, 1, [RED, GOLD, RED][k])])], -1 + i * 0.66, -0.3)) },
  { id: 'escapee', share: 6, make: () => [...moved(reaching(person(0, 0, 0, GREEN, { k: 0.75 }), 2.6, 0.5), 0.3, 0.5), ...row(6, (i) => moved([box(0, -0.12 - i * 0.36, 0, 0.2, 0.36, 0.05, [WHITE, BLUE, WHITE][i % 3], 0, 0, i % 2 ? 0.1 : -0.1)], -0.5, 1.12, roofAt(1.05)))] },
  { id: 'roofchairs', share: 9, make: () => [...chair(-0.55, 0, TEAL), ...chair(0.55, 0, GOLD), ...moved([box(0, 0.14, 0, 0.36, 0.3, 0.26, BLUE), box(0, 0.31, 0, 0.38, 0.05, 0.28, WHITE)], 0, 0.1)] },
  { id: 'gnomeroof', share: 6, make: () => row(3, (i) => moved([cyl(0, 0.14, 0, 0.11, 0.08, 0.3, [BLUE, GREEN, RED][i]), ball(0, 0.34, 0, 0.08, 1, SKIN[i]), box(0, 0.31, 0.07, 0.11, 0.09, 0.05, WHITE), cyl(0, 0.5, 0, 0.1, 0.005, 0.28, [RED, RED, GOLD][i])], -0.6 + i * 0.6, 0.7)) },
  { id: 'telescoper', share: 5, make: () => [...moved(reaching(person(0, 0, 0, BLUE, { k: 0.92 }), 1.2, 1.2), 0, -0.45), ...moved([...row(3, (i) => [cyl(Math.sin(i * 2.09) * 0.2, 0.5, Math.cos(i * 2.09) * 0.2, 0.015, 0.015, 1.1, WOOD)]), cyl(0, 1.2, 0.05, 0.05, 0.08, 0.9, WHITE, 0.9)], 0, 0.35)] },
  { id: 'ringlight', share: 5, from: 2019, make: () => [...moved([cyl(0, 0.6, 0, 0.015, 0.015, 1.3, DARK), ring(0, 1.35, 0, 0.2, 0.03, 0xffffff), box(0, 1.35, 0, 0.07, 0.14, 0.02, DARK)], 0, 0.8), ...moved(reaching(person(0, 0, 0, PINK, { k: 0.95 }), 2.4, 1.8), 0, -0.4)] },
  { id: 'nests', share: 7, make: () => row(3, (i) => moved([ball(0, 0.1, 0, 0.1, 0.9, i % 2 ? 0x6a7078 : 0x8a9098), ball(0, 0.21, 0.08, 0.05, 1, 0x4a6a5a), box(0, 0.09, -0.13, 0.06, 0.02, 0.12, 0x4a5058)], -0.7 + i * 0.35, 0.8)) },
];
const ONE_IN = 0.2, TOTAL = PORCH_ROOFS.reduce((n, k) => n + k.share, 0), WIDE = 3.4; // metres of porch it takes
/** What is up there, or null. A thing of another decade leaves the roof bare. */
export function onPorch({ x, z, w }, decade) {
  const rng = mulberry32((Math.round(x * 4) * 73856093) ^ (Math.round(z * 4) * 19349663)); if (w < WIDE || rng() > ONE_IN) return null; let n = rng() * TOTAL; const k = PORCH_ROOFS.find((o) => (n -= o.share) < 0) || PORCH_ROOFS[0];
  return decade === undefined || ((k.from ?? 0) <= decade + 9 && (k.to ?? 9999) >= decade) ? k : null;
}
