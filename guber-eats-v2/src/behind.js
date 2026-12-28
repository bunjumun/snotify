/* What is behind the houses, in front of them and on top of the flat roofs, by decade. The houses and roofs are real; who has a trampoline is made up, the same every time. No rendering. */
import { ball, box, cyl, ring } from './local-shapes.js';
import { EVENING_YARDS } from './evening-yards.js';
import { LOCAL_FRONTS } from './front-kinds.js';
import { areaOf as hoodOf } from './order-words.js';
import { MORE_ROOFTOPS } from './rooftop-kinds.js';
import { mulberry32, pointInRing } from './util.js';

const WOOD = 0x8a6540, DARK = 0x2b2d31, STEEL = 0xb4bcc4, WHITE = 0xeeeae0, RED = 0xb3403a, GREEN = 0x4f7a45, WATER = 0x5fb4cf, Q = Math.PI / 2;
const legs = (w, d, h, c = STEEL) => [-w, w].flatMap((x) => [-d, d].map((z) => box(x, h / 2, z, 0.07, h, 0.07, c))), chair = (x, z, c) => [box(x, 0.42, z, 0.45, 0.06, 0.45, c), box(x, 0.7, z - 0.22, 0.45, 0.5, 0.05, c)];
/** r: room it needs. from, to: the years it was around. n: how many in the deck. */
export const YARDS = [
  { id: 'shed', r: 1.9, n: 8, make: (c) => [box(0, 1.05, 0, 2.6, 2.1, 2.1, c), box(-0.66, 2.4, 0, 1.55, 0.08, 2.4, DARK, 0, 0, 0.5), box(0.66, 2.4, 0, 1.55, 0.08, 2.4, DARK, 0, 0, -0.5), box(0, 0.9, 1.06, 0.95, 1.75, 0.04, WHITE)] },
  { id: 'line', soft: true, r: 2.2, n: 7, make: (c) => [...[-2, 2].flatMap((x) => [cyl(x, 1, 0, 0.05, 0.05, 2, STEEL), box(x, 1.95, 0, 0.06, 0.06, 1.1, STEEL)]), ...[-0.4, 0.4].map((z) => box(0, 1.95, z, 4, 0.015, 0.015, WHITE)), ...[-1.4, -0.6, 0.25, 1.1].map((x, i) => box(x, 1.55, i % 2 ? 0.4 : -0.4, 0.62, 0.78 - (i % 3) * 0.14, 0.03, [c, WHITE, 0x3f6fa8, 0xd9b44a][i]))] },
  { id: 'pool', r: 2.4, n: 4, make: () => [cyl(0, 0.55, 0, 2.2, 2.2, 1.1, 0x7fa8c9), cyl(0, 1.06, 0, 2.05, 2.05, 0.1, WATER), box(2.3, 0.7, 0, 0.06, 1.5, 0.5, WHITE), ring(0.5, 1.16, 0.6, 0.42, 0.13, 0xf08fb4, Q)] },
  { id: 'trampoline', r: 2.1, n: 6, from: 1990, make: () => [cyl(0, 0.85, 0, 1.75, 1.75, 0.04, DARK), ring(0, 0.86, 0, 1.85, 0.11, 0x2f62b5, Q), ...[0, 1, 2, 3, 4, 5].map((i) => cyl(Math.cos(i * 1.047) * 1.75, 0.42, Math.sin(i * 1.047) * 1.75, 0.03, 0.03, 0.84, STEEL))] },
  { id: 'net', r: 2.1, n: 4, from: 2005, make: () => [cyl(0, 0.85, 0, 1.75, 1.75, 0.04, DARK), ring(0, 0.86, 0, 1.85, 0.11, 0x35a35a, Q), ring(0, 2.6, 0, 1.85, 0.04, DARK, Q), ...[0, 1, 2, 3, 4, 5].map((i) => cyl(Math.cos(i * 1.047) * 1.85, 1.3, Math.sin(i * 1.047) * 1.85, 0.03, 0.03, 2.6, DARK))] },
  { id: 'firepit', soft: true, r: 1.7, n: 6, from: 2000, make: () => [cyl(0, 0.2, 0, 0.62, 0.62, 0.4, 0x8d867a), cyl(0, 0.42, 0, 0.5, 0.5, 0.05, 0x1a1512), cyl(0, 0.62, 0, 0.28, 0.02, 0.5, 0xff8a2a), ...[-1.2, 1.2].flatMap((x) => chair(x, 0, x > 0 ? RED : GREEN)), ...chair(0, -1.2, WOOD)] },
  { id: 'garden', soft: true, r: 1.7, n: 6, make: () => [box(0, 0.06, 0, 2.8, 0.12, 1.9, 0x3b2a1e), ...[-0.9, -0.3, 0.3, 0.9].flatMap((x, i) => [-0.55, 0, 0.55].map((z) => ball(x, 0.32, z, i % 2 ? 0.2 : 0.15, i % 2 ? 1.6 : 1, i === 3 ? 0x7a9a4a : GREEN))), ...[-0.3, 0.9].map((x) => cyl(x, 0.6, 0, 0.02, 0.02, 1.1, WOOD))] },
  { id: 'swing', r: 2, n: 5, make: (c) => [...[-1.6, 1.6].flatMap((x) => [cyl(x, 1.15, -0.6, 0.05, 0.05, 2.45, c, 0.46), cyl(x, 1.15, 0.6, 0.05, 0.05, 2.45, c, -0.46)]), box(0, 2.25, 0, 3.4, 0.09, 0.09, c), ...[-0.8, 0.5].flatMap((x) => [box(x - 0.2, 1.4, 0, 0.02, 1.7, 0.02, STEEL), box(x + 0.2, 1.4, 0, 0.02, 1.7, 0.02, STEEL), box(x, 0.55, 0, 0.5, 0.05, 0.24, DARK)])] },
  { id: 'tarpcar', r: 2.4, n: 4, make: () => [box(0, 0.62, 0, 1.8, 0.75, 4.1, 0x3f6f9a), box(0, 1.15, -0.2, 1.5, 0.5, 2, 0x3f6f9a), ...[-1.3, 1.3].flatMap((z) => [-0.8, 0.8].map((x) => box(x, 0.12, z, 0.4, 0.24, 0.4, 0x8f8a82)))] },
  { id: 'treehouse', r: 1.7, n: 3, make: (c) => [cyl(0, 1.5, 0, 0.26, 0.34, 3, 0x5b4636), box(0, 2.9, 0, 2.4, 0.12, 2.2, WOOD), box(0, 3.7, -0.2, 1.8, 1.5, 1.6, c), box(0, 4.55, -0.2, 2.1, 0.1, 1.9, DARK, 0.15), box(0, 3.7, 0.61, 0.5, 0.6, 0.02, 0xffd890), ...[0.5, 1, 1.5, 2, 2.5].map((y) => box(0.2, y, 0.42, 0.5, 0.05, 0.08, WOOD))] },
  { id: 'drums', r: 1.4, n: 2, make: () => [cyl(0, 0.36, 0, 0.36, 0.36, 0.4, RED, Q), cyl(-0.5, 0.35, -0.3, 0.22, 0.22, 0.4, RED), cyl(0.6, 1, -0.1, 0.24, 0.24, 0.02, 0xd9b04a, 0.2), cyl(0.6, 0.5, -0.1, 0.015, 0.015, 1, STEEL), box(0, 0.02, 0, 1.9, 0.03, 1.5, 0x6a3f5a)] },
  { id: 'studio', r: 2.2, n: 5, from: 2015, make: () => [box(0, 1.3, 0, 3.2, 2.5, 2.6, 0x2f3a40), box(0, 2.62, 0, 3.5, 0.12, 2.9, 0xc9a877), box(-0.4, 1.2, 1.31, 1.7, 1.9, 0.03, 0xffdfa0), box(1.1, 1.05, 1.31, 0.8, 2, 0.04, 0xe0662e)] },
  { id: 'patio', r: 1.8, n: 4, from: 2010, make: () => [box(0, 0.72, 0, 1.5, 0.06, 0.9, WOOD), ...legs(0.65, 0.38, 0.7, DARK), cyl(0, 1.4, 0, 0.03, 0.03, 2.8, WHITE), cyl(0, 2.6, 0, 1.6, 0.05, 0.5, 0xd9694a), ...[-1.1, 1.1].flatMap((x) => chair(x, 0, DARK))] },
  ...EVENING_YARDS,
];
/** Between the porch and the sidewalk. It is always fall here, so it is always nearly Halloween. */
const PUMP = 0xe07a22, LEAF = [0xc9702a, 0xb8483e, 0xd9a441], stem = (x, y, z, r) => [ball(x, y + r * 0.8, z, r, 0.8, PUMP), cyl(x, y + r * 1.7, z, r * 0.12, r * 0.12, r * 0.4, GREEN)], bone = (x, y, z, l, t, rz = 0) => box(x, y, z, t, l, t, WHITE, 0, 0, rz);
export const FRONTS = [
  { id: 'pumpkins', r: 0.8, n: 12, make: () => [...stem(-0.4, 0, 0, 0.32), ...stem(0.25, 0, 0.1, 0.24), ...stem(0.05, 0, -0.45, 0.18), ...[-0.12, 0.12].map((x) => box(-0.4 + x, 0.32, 0.31, 0.08, 0.08, 0.02, 0xffd23a)), box(-0.4, 0.2, 0.32, 0.26, 0.05, 0.02, 0xffd23a)] },
  { id: 'leaves', r: 1.1, n: 12, make: () => [ball(0, 0.05, 0, 0.95, 0.45, LEAF[0]), ball(0.5, 0.04, 0.35, 0.55, 0.4, LEAF[1]), ball(-0.5, 0.04, 0.3, 0.5, 0.4, LEAF[2]), cyl(0.9, 0.75, -0.3, 0.02, 0.02, 1.5, WOOD, 0.25, 0, 0.3), box(1.12, 0.06, -0.48, 0.5, 0.04, 0.1, GREEN)] },
  { id: 'bags', r: 0.9, n: 7, make: () => [-0.5, 0, 0.5].flatMap((x, i) => [box(x, 0.42, (i % 2) * 0.12, 0.4, 0.84, 0.32, 0xb98f5a), ball(x, 0.86, (i % 2) * 0.12, 0.17, 0.6, LEAF[i])]) },
  { id: 'graves', r: 1.3, n: 6, make: () => [[-0.8, 0], [0, -0.3], [0.8, 0.1]].flatMap(([x, z], i) => [box(x, 0.35, z, 0.5, 0.7, 0.1, 0x9a9d9f, 0, i * 0.2 - 0.2), box(x, 0.45, z + 0.06, 0.3, 0.05, 0.02, DARK, 0, i * 0.2 - 0.2)]).concat([bone(0.35, 0.22, 0.5, 0.45, 0.06), bone(0.45, 0.22, 0.52, 0.4, 0.05)]) },
  { id: 'skeleton', r: 0.9, n: 5, from: 2020, make: () => [ball(0, 3.35, 0, 0.32, 1.15, WHITE), ...[-0.12, 0.12].map((x) => ball(x, 3.4, 0.27, 0.08, 1, DARK)), bone(0, 2.5, 0, 1.2, 0.12), ...[2.8, 2.6, 2.4].map((y) => box(0, y, 0, 0.75 - (2.8 - y) * 0.4, 0.08, 0.3, WHITE)), box(0, 1.95, 0, 0.5, 0.16, 0.2, WHITE), ...[-0.2, 0.2].map((x) => bone(x, 1, 0, 1.85, 0.11)), bone(-0.6, 2.35, 0, 1.2, 0.09, -0.35), bone(0.72, 3.1, 0, 1.2, 0.09, -0.5)] },
  { id: 'blowup', r: 1.1, n: 5, from: 2005, make: (c) => [ball(0, 0.65, 0, 0.75, 0.9, WHITE), ball(0, 1.65, 0, 0.5, 1, WHITE), ...[-0.17, 0.17].map((x) => ball(x, 1.75, 0.42, 0.08, 1.4, DARK)), cyl(0, 2.3, 0, 0.36, 0.3, 0.45, c), ...[-0.75, 0.75].map((x) => ball(x, 1, 0.2, 0.24, 1, WHITE)), box(0.8, 0.12, -0.5, 0.3, 0.24, 0.3, DARK)] },
  { id: 'scarecrow', r: 0.7, n: 5, make: (c) => [box(0, 1, 0, 0.07, 2, 0.07, WOOD), box(0, 1.35, 0, 1.4, 0.16, 0.16, c), box(0, 1.15, 0, 0.5, 0.65, 0.26, c), ball(0, 1.7, 0, 0.2, 1.1, 0xd9b98a), cyl(0, 1.92, 0, 0.36, 0.34, 0.03, 0xc9a05a), cyl(0, 2.02, 0, 0.2, 0.14, 0.2, 0xc9a05a), box(0.75, 0.2, 0, 0.8, 0.4, 0.5, 0xd9b45a)] },
  { id: 'gnome', r: 0.4, n: 4, make: () => [cyl(0, 0.18, 0, 0.16, 0.12, 0.36, 0x3f6fa8), ball(0, 0.42, 0, 0.11, 1, 0xe0b08a), ball(0, 0.36, 0.06, 0.1, 1.2, WHITE), cyl(0, 0.62, 0, 0.13, 0.01, 0.34, RED)] },
  { id: 'kidstuff', r: 1, n: 7, make: () => [ring(-0.5, 0.3, 0, 0.27, 0.05, RED), box(-0.1, 0.42, 0, 0.7, 0.08, 0.1, RED), ...[-0.2, 0.2].map((z) => ring(0.3, 0.16, z, 0.13, 0.04, DARK)), box(-0.42, 0.72, 0, 0.04, 0.05, 0.5, STEEL), ball(0.75, 0.16, 0.5, 0.16, 1, 0xd9b44a), cyl(0.5, 0.02, -0.6, 0.34, 0.34, 0.03, 0x35a35a)] },
  { id: 'mower', r: 0.9, n: 5, make: (c) => [box(0, 0.22, 0, 0.6, 0.18, 0.75, c), cyl(0, 0.4, 0, 0.16, 0.16, 0.2, DARK), ...[-0.32, 0.32].flatMap((x) => [-0.28, 0.28].map((z) => ring(x, 0.13, z, 0.1, 0.04, DARK, 0, Q))), box(0, 0.72, -0.75, 0.5, 0.04, 1.1, STEEL, 0.75)] },
  { id: 'bath', r: 0.6, n: 4, make: () => [cyl(0, 0.05, 0, 0.26, 0.26, 0.1, WHITE), cyl(0, 0.42, 0, 0.1, 0.08, 0.7, WHITE), cyl(0, 0.82, 0, 0.18, 0.42, 0.14, WHITE), cyl(0, 0.89, 0, 0.36, 0.36, 0.02, WATER), ball(0.3, 0.97, 0, 0.07, 1, RED)] },
  { id: 'doorbell', r: 0.6, n: 5, from: 2015, make: () => [box(-0.1, 0.18, 0, 0.55, 0.36, 0.4, 0xc49a62), box(0.1, 0.47, 0, 0.36, 0.22, 0.3, 0xb98850), box(-0.1, 0.2, 0.205, 0.5, 0.05, 0.01, 0x2f3a4a)] },
];
export const ROOFTOPS = [
  { id: 'ac', r: 1.5, n: 14, make: () => [box(0, 0.75, 0, 2.2, 1.3, 1.7, 0x9da3a6), cyl(-0.5, 1.45, 0, 0.42, 0.42, 0.12, DARK), cyl(0.55, 1.45, 0, 0.42, 0.42, 0.12, DARK), box(0, 0.7, 0.86, 1.9, 0.8, 0.02, 0x6f767a)] },
  { id: 'vents', r: 1, n: 8, make: () => [[-0.6, 0.2], [0, -0.3], [0.6, 0.3]].flatMap(([x, z], i) => [cyl(x, 0.45, z, 0.13, 0.13, 0.9, STEEL), i % 2 ? cyl(x, 1, z, 0.24, 0.05, 0.2, STEEL) : ball(x, 1, z, 0.2, 0.9, STEEL)]) },
  { id: 'hatch', r: 1.8, n: 5, make: () => [box(0, 1.2, 0, 2.5, 2.4, 2.8, 0x8d857a), box(0, 2.45, 0, 2.7, 0.12, 3, DARK), box(0, 1, 1.41, 0.95, 2, 0.04, 0x4a5a66)] },
  { id: 'skylight', r: 1.4, n: 5, make: () => [box(0, 0.15, 0, 2, 0.3, 1.5, DARK), box(0, 0.45, 0.38, 1.9, 0.05, 0.9, 0xffe2a8, 0.6), box(0, 0.45, -0.38, 1.9, 0.05, 0.9, 0xffe2a8, -0.6)] },
  { id: 'aerial', r: 0.9, n: 5, to: 2009, make: () => [cyl(0, 1.5, 0, 0.03, 0.03, 3, STEEL), ...[1.9, 2.3, 2.7].map((y, i) => box(0, y, 0, 1.5 - i * 0.3, 0.03, 0.03, STEEL)), box(0, 2.3, 0, 0.03, 0.03, 1.3, STEEL)] },
  { id: 'duct', r: 1.9, n: 5, make: () => [box(0, 0.6, 0, 3.4, 0.55, 0.6, STEEL), box(1.45, 0.45, 0, 0.6, 0.9, 0.7, STEEL), cyl(-1.5, 0.9, 0, 0.35, 0.35, 1.2, STEEL), cyl(-1.5, 1.6, 0, 0.5, 0.2, 0.25, STEEL)] },
  { id: 'cooler', r: 1.8, n: 2, make: () => [...legs(1, 1, 0.7, DARK), box(0, 1.6, 0, 2.6, 1.8, 2.6, 0xb8b2a2), cyl(0, 2.6, 0, 0.95, 1.05, 0.3, DARK)] },
  { id: 'panels', r: 2.3, n: 7, from: 2010, make: () => [-1, 0.6].flatMap((z) => [-1.1, 0, 1.1].map((x) => box(x, 0.5, z, 1.05, 0.05, 1.5, 0x1f2f5a, 0.45))) },
  { id: 'cell', r: 1, n: 5, from: 2000, make: () => [cyl(0, 1.7, 0, 0.09, 0.09, 3.4, STEEL), ...[0, 2.094, 4.189].map((a) => box(Math.cos(a) * 0.45, 2.8, Math.sin(a) * 0.45, 0.24, 1.2, 0.14, WHITE, 0, -a))] },
  { id: 'bar', r: 2.4, n: 4, from: 2010, make: () => [box(-1.2, 0.55, -1, 1.9, 1.1, 0.5, WOOD), ...[[0.8, 0.7], [-0.9, 0.9]].flatMap(([x, z], i) => [cyl(x, 0.36, z, 0.4, 0.4, 0.05, WHITE), cyl(x, 0.2, z, 0.03, 0.03, 0.4, DARK), cyl(x, 1.3, z, 0.025, 0.025, 2.2, STEEL), cyl(x, 2.3, z, 1.15, 0.04, 0.4, i ? 0xe0662e : 0x35a8a0)]), ...Array.from({ length: 9 }, (_, i) => ball(-2 + i * 0.5, 2.6 - Math.sin(i / 8 * 3.14) * 0.35, 0, 0.06, 1.1, 0xffd27a)), ...[-2, 2].map((x) => cyl(x, 1.35, 0, 0.03, 0.03, 2.7, DARK))] },
  { id: 'beehive', r: 1, n: 2, from: 2010, make: () => [-0.45, 0.45].flatMap((x, i) => [box(x, 0.5, 0, 0.55, 0.9, 0.5, i ? WHITE : 0xf0d38a), box(x, 0.98, 0, 0.62, 0.07, 0.57, STEEL)]) },
  { id: 'pigeons', r: 1.2, n: 3, to: 2009, make: () => [...legs(0.7, 0.4, 0.5, WOOD), box(0, 0.95, 0, 1.7, 0.9, 1, WOOD), box(0, 1.0, 0.51, 1.4, 0.6, 0.02, 0x4a4238), ...[-0.5, 0, 0.55].map((x) => ball(x, 1.5, 0, 0.11, 0.9, 0x8f96a3))] },
  ...MORE_ROOFTOPS,
];
const PAINT = [0x7a4a3a, 0x4f6f5a, 0x8a8478, 0x5a6a7a, 0xb09a6a], SHARE = 0.62, FRONT_SHARE = 0.6, OWN_SHARE = 0.5 /* of those, how many look like their neighborhood */, EVERY = 90 /* square metres of roof to a thing on it */, MOST = 7, EDGE = 1.2;
const DECK = (list) => list.flatMap((k) => Array(k.n).fill(k)), YARD_DECK = DECK(YARDS), FRONT_DECK = DECK(FRONTS), ROOF_DECK = DECK(ROOFTOPS), pick = (rng, list) => list[Math.floor(rng() * list.length)];
export const around = (kind, decade) => decade >= Math.floor((kind.from || 0) / 10) * 10 && decade <= (kind.to || 9999);
/** A point just inside one of the walls: every second thing on a roof stands there, or nobody down on the street would ever see it. */
const byTheEdge = (pts, rng, inside) => { const k = Math.floor(rng() * pts.length), a = pts[k], q = pts[(k + 1) % pts.length], l = Math.hypot(q[0] - a[0], q[1] - a[1]) || 1, t = rng(); return [a[0] + (q[0] - a[0]) * t - ((q[1] - a[1]) / l) * inside, a[1] + (q[1] - a[1]) * t + ((q[0] - a[0]) / l) * inside]; };
const bouncy = (k) => k.id === 'net' || k.id === 'trampoline', sameSort = (a, b) => a === b || (bouncy(a) && bouncy(b));
const areaOf = (pts) => Math.abs(pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);

/** Is there room for something this big, clear of walls, streets and the freeway, with no riverbank between it and the house? */
const side = (a, b, x, z) => (b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0]), crosses = (w, x, z, p, q) => side(w.a, w.b, x, z) * side(w.a, w.b, p, q) < 0 && side([x, z], [p, q], ...w.a) * side([x, z], [p, q], ...w.b) < 0;
export const openGround = (city, x, z, r, cx = x, cz = z) => !city.pointInBuilding(x, z, 1, r + 0.4) && [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].every(([p, q]) => !city.onStreet(x + p, z + q, 2.2) && !city.freeway?.at(x + p, z + q) && !city.freeway?.ramp(x + p, z + q)) && ![[x, z], [(x + cx) / 2, (z + cz) / 2]].some(([p, q]) => [...city.walls.near(p, q)].some((w) => w.low && crosses(w, x, z, cx, cz)));

/** Everything behind and on top of one building: {b, up, kind, x, z, h, c}. Two kinds that swap with the decade can share a place. streetAt(x, z): the nearest street. free(x, z, r, cx, cz): open ground that the house at cx, cz can walk to. busy(b): its roof is taken. */
export function behind(b, { streetAt, free, busy = () => false }) {
  const rng = mulberry32((b.id + 1) * 48271), A = areaOf(b.pts), out = [];
  if (b.roof) {
    if (b.h > 12 || A < 45 || A > 260 || rng() > SHARE) return out; const cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2, s = streetAt(cx, cz); if (!s?.street.name || s.d > 40 || s.d < 3) return out;
    const dx = (cx - s.x) / s.d, dz = (cz - s.z) / s.d, deep = Math.max(b.x1 - b.x0, b.z1 - b.z0) / 2, kinds = [pick(rng, YARD_DECK), pick(rng, YARD_DECK)];
    for (const kind of kinds) for (let t = 0; t < 5; t += 1) { const d = deep + kind.r + 0.8 + t * 1.3, side = (rng() - 0.5) * 9, x = cx + dx * d - dz * side, z = cz + dz * d + dx * side; if (!free(x, z, kind.r, cx, cz) || out.some((o) => sameSort(o.kind, kind) || Math.hypot(o.x - x, o.z - z) < o.kind.r + kind.r)) continue; out.push({ b, up: false, kind, x, z, h: Math.atan2(dx, dz) + (rng() - 0.5) * 0.7, c: pick(rng, PAINT) }); break; }
    if (rng() < FRONT_SHARE) { const own = LOCAL_FRONTS.filter((k) => k.where.test(hoodOf(cx, cz))), kind = own.length && rng() < OWN_SHARE ? pick(rng, own) : pick(rng, FRONT_DECK), gap = s.d - deep; for (let t = 0; t < 6; t += 1) { const d = deep + kind.r + 0.3 + rng() * Math.max(0, gap - 4), side = (rng() - 0.5) * deep * 1.6, x = cx - dx * d - dz * side, z = cz - dz * d + dx * side; if (!free(x, z, kind.r, cx, cz)) continue; out.push({ b, up: false, front: true, kind, x, z, h: Math.atan2(-dx, -dz) + (rng() - 0.5) * 0.5, c: pick(rng, PAINT) }); break; } }
    return out;
  }
  if (b.h < 4 || b.h > 90 || A < 70 || busy(b)) return out; const wall = b.pts.reduce((m, p, i) => { const q = b.pts[(i + 1) % b.pts.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return l > m.l ? { l, h: Math.atan2(q[0] - p[0], q[1] - p[1]) } : m; }, { l: 0, h: 0 });
  for (let i = 0, n = Math.min(MOST, 1 + Math.floor(A / EVERY)); i < n; i += 1) { const kind = pick(rng, ROOF_DECK), R = kind.r + EDGE; for (let t = 0; t < 8; t += 1) { const [x, z] = i % 2 ? byTheEdge(b.pts, rng, R + 0.05) : [b.x0 + rng() * (b.x1 - b.x0), b.z0 + rng() * (b.z1 - b.z0)]; if (![[0, 0], [R, 0], [-R, 0], [0, R], [0, -R], [R * 0.7, R * 0.7], [-R * 0.7, R * 0.7], [R * 0.7, -R * 0.7], [-R * 0.7, -R * 0.7]].every(([p, q]) => pointInRing(x + p, z + q, b.pts)) || out.some((o) => Math.hypot(o.x - x, o.z - z) < o.kind.r + kind.r)) continue; out.push({ b, up: true, kind, x, z, h: wall.h + (rng() < 0.5 ? 0 : Q), c: PAINT[0] }); break; } }
  return out;
}
/** Its solids in the world, standing at height y: each part's own tilt, then the whole thing turned to its heading. */
export function placed(it, y) {
  const s = Math.sin(it.h), c = Math.cos(it.h);
  return it.kind.make(it.c).map(([form, x, py, z, a, b, d, color, rx = 0, ry = 0, rz = 0]) => {
    const [cx, sx, cy, sy, cz, sz] = [rx, ry, rz].flatMap((v) => [Math.cos(v), Math.sin(v)]), r = [[cy * cz, -cy * sz, sy], [cx * sz + sx * cz * sy, cx * cz - sx * sz * sy, -sx * cy], [sx * sz - cx * cz * sy, sx * cz + cx * sz * sy, cx * cy]];
    const m = [r[0].map((v, i) => c * v + s * r[2][i]), r[1], r[0].map((v, i) => -s * v + c * r[2][i])], flat = Math.abs(m[0][2]) < 0.99999;
    return [form, it.x + x * c + z * s, y + py, it.z - x * s + z * c, a, b, d, color, flat ? Math.atan2(-m[1][2], m[2][2]) : Math.atan2(m[2][1], m[1][1]), Math.asin(Math.max(-1, Math.min(1, m[0][2]))), flat ? Math.atan2(-m[0][1], m[0][0]) : 0];
  });
}
