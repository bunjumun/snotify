/* What drifts down the rivers, besides the finds. tools/river.mjs deals it, river-view.js draws it. y 0 is the water. All made up. No rendering. */
import { ball, box, cyl, person, ring } from './local-shapes.js';

const DARK = 0x26282c, WHITE = 0xf2f0ea, RED = 0xb3202c, BLUE = 0x27508f, GOLD = 0xf0c22e, GREEN = 0x3f7a4a, BARK = 0x5b4636, STEEL = 0xb4bcc4, WOOD = 0x8a6540, ORANGE = 0xe8742a, PINK = 0xe86fa8, FOAM = 0xdfe9ec, Q = Math.PI / 2;
const row = (n, f) => Array.from({ length: n }, (_, i) => f(i)).flat(), sink = (solids, d) => solids.map((s) => [s[0], s[1], s[2] - d, ...s.slice(3)]);
const bird = (x, z, k, body, head, bill) => [ball(x, 0.12 * k, z, 0.2 * k, 0.75, body), box(x, 0.17 * k, z - 0.22 * k, 0.12 * k, 0.07 * k, 0.16 * k, body, 0.4), ball(x, 0.36 * k, z + 0.17 * k, 0.09 * k, 1, head), box(x, 0.35 * k, z + 0.28 * k, 0.06 * k, 0.03 * k, 0.1 * k, bill)];
const goose = (x, z) => [ball(x, 0.2, z, 0.34, 0.75, 0x8a7a66), box(x, 0.3, z - 0.36, 0.2, 0.1, 0.24, WHITE, 0.3), cyl(x, 0.55, z + 0.25, 0.06, 0.05, 0.55, DARK, 0.15), ball(x, 0.86, z + 0.3, 0.09, 1, DARK), box(x, 0.83, z + 0.31, 0.19, 0.05, 0.08, WHITE), box(x, 0.86, z + 0.42, 0.06, 0.05, 0.12, DARK)];
/** r: metres of open water it needs round it. share: how many of a hundred. */
export const RIVER_KINDS = [
  { id: 'mallards', r: 2.5, share: 15, make: () => row(5, (i) => bird((i % 2 ? 0.45 : -0.45) * (i ? 1 : 0), 0.8 - i * 0.55, 1, i % 2 ? 0x8a6a48 : 0x9a9c98, i % 2 ? 0x7a5a3c : 0x1f6a4a, GOLD)) },
  { id: 'ducklings', r: 2.5, share: 9, make: () => [...bird(0, 1.2, 1, 0x8a6a48, 0x7a5a3c, ORANGE), ...row(6, (i) => bird(Math.sin(i * 1.3) * 0.12, 0.65 - i * 0.32, 0.45, GOLD, GOLD, ORANGE))] },
  { id: 'geese', r: 3, share: 12, make: () => [[0, 1.3], [-0.9, 0.3], [0.9, 0.2], [-1.7, -0.8], [1.8, -0.9]].flatMap(([x, z]) => goose(x, z)) },
  { id: 'log', r: 3, share: 9, make: () => [cyl(0, 0.02, 0, 0.27, 0.2, 3.6, BARK, 0, 0, Q), cyl(0.8, 0.4, 0.1, 0.06, 0.03, 0.8, BARK, 0.3, 0, 0.4), cyl(-1.2, 0.2, -0.2, 0.05, 0.02, 0.6, BARK, -0.8, 0, 0)] },
  { id: 'branches', r: 3, share: 8, make: () => [...row(5, (i) => [cyl(-0.8 + i * 0.4, 0.15, (i % 2) * 0.5 - 0.2, 0.05, 0.03, 2 + (i % 3) * 0.4, BARK, Q + 0.12 * (i - 2), i * 0.7, 0.1)]), box(0.4, 0.12, 0.5, 0.3, 0.05, 0.4, WHITE, 0.1, 0.4), ball(-0.6, 0.1, -0.5, 0.13, 1, ORANGE)] },
  { id: 'cans', r: 1.5, share: 6, make: () => row(5, (i) => [cyl(Math.cos(i * 1.26) * (0.4 + i * 0.1), 0.03, Math.sin(i * 1.26) * 0.6, 0.035, 0.035, 0.12, [RED, BLUE, STEEL, GOLD, GREEN][i], Q, i, 0)]) },
  { id: 'kickball', r: 1.5, share: 5, make: () => [ball(0, 0.12, 0, 0.19, 1, RED)] },
  { id: 'bottlenote', r: 1.5, share: 4, make: () => [cyl(0, 0.06, 0, 0.06, 0.06, 0.24, GREEN, 0.9), cyl(0, 0.17, 0.14, 0.025, 0.025, 0.14, GREEN, 0.9), box(0, 0.08, 0, 0.05, 0.05, 0.17, WHITE, -0.67)] },
  { id: 'conebuoy', r: 1.5, share: 6, make: () => [cyl(0, 0.3, 0, 0.17, 0.03, 0.66, ORANGE, 0.25, 0, 0.12), cyl(0.01, 0.36, 0.08, 0.13, 0.09, 0.14, WHITE, 0.25, 0, 0.12)] },
  { id: 'swanboat', r: 4, share: 3, make: () => [ball(0, 0.35, 0, 1.15, 0.6, WHITE), box(0, 0.8, 0.1, 1.2, 0.3, 1.1, BLUE), cyl(0, 1.5, 1, 0.16, 0.13, 1.5, WHITE, -0.15), ball(0, 2.3, 1.15, 0.24, 0.9, WHITE), box(0, 2.24, 1.45, 0.13, 0.12, 0.32, ORANGE), box(0, 2.16, 1.36, 0.36, 0.16, 0.2, FOAM), ...[-0.32, 0.32].flatMap((x, i) => sink(person(x, 0.9, 0, [RED, GREEN][i], { k: 0.9 }), 0.55))] },
  { id: 'paddler', r: 3, share: 5, from: 2010, make: () => [box(0, 0.08, 0, 0.75, 0.12, 2.9, GOLD), box(0, 0.12, 1.5, 0.45, 0.08, 0.4, GOLD, -0.2), ...person(0, 0.14, 0, BLUE, { arms: [0.4, 1.1] }), cyl(0.7, 0.9, 0.25, 0.022, 0.022, 1.9, WOOD, 0, 0, 0.12), box(0.8, 0.02, 0.25, 0.2, 0.4, 0.04, RED, 0, 0, 0.12)] },
  { id: 'kickdrum', r: 2, share: 4, make: () => [cyl(0, 0.12, 0, 0.32, 0.32, 0.42, RED, Q - 0.35, 0.3), cyl(0, 0.24, 0.2, 0.3, 0.3, 0.03, WHITE, Q - 0.35, 0.3), ...row(2, (i) => [cyl(0.8 + i * 0.12, 0.02, -0.4 + i * 0.2, 0.014, 0.01, 0.42, WOOD, Q, 1.1 + i * 0.6)])] },
  { id: 'sunkscooter', r: 2, share: 5, from: 2018, make: () => [cyl(0, 0.35, 0, 0.03, 0.03, 1.1, DARK, 0.35), cyl(0, 0.86, 0.18, 0.025, 0.025, 0.5, DARK, 0, 0, Q), ...[-0.25, 0.25].map((x) => cyl(x, 0.86, 0.18, 0.035, 0.035, 0.12, GREEN, 0, 0, Q)), ring(0, 0.03, -0.75, 0.13, 0.04, DARK, 0.3, 0.4)] },
  { id: 'pizzaraft', r: 1.8, share: 3, make: () => [box(0, 0.05, 0, 0.55, 0.06, 0.55, 0xc9a26b), ball(0.05, 0.13, 0.02, 0.1, 0.8, 0x6a6a6e), ball(0.05, 0.2, 0.1, 0.06, 1, 0x6a6a6e), box(0.05, 0.2, 0.16, 0.02, 0.02, 0.06, DARK), cyl(-0.12, 0.09, 0.1, 0.09, 0.09, 0.02, GOLD)] },
  { id: 'jumper', r: 2, share: 4, make: () => [ball(0, 0.5, 0, 0.16, 1, 0x7a8a72), cyl(0, 0.36, -0.25, 0.13, 0.04, 0.5, 0x7a8a72, -0.9), box(0, 0.16, -0.5, 0.03, 0.34, 0.2, 0x5a6a52, -0.7), ball(0.08, 0.55, 0.12, 0.03, 1, DARK), ring(0, 0.02, -0.5, 0.4, 0.03, FOAM, Q), ring(0, 0.02, -0.5, 0.75, 0.02, FOAM, Q), ...row(5, (i) => [ball(Math.cos(i * 1.26) * 0.35, 0.2 + (i % 2) * 0.18, -0.5 + Math.sin(i * 1.26) * 0.35, 0.03, 1, FOAM)])] },
  { id: 'flamingofloat', r: 2, share: 3, from: 2015, make: () => [ring(0, 0.14, 0, 0.6, 0.2, PINK, Q), cyl(0, 0.65, 0.62, 0.11, 0.09, 0.8, PINK, 0.1), ball(0, 1.1, 0.66, 0.15, 1, PINK), box(0, 1.05, 0.84, 0.08, 0.09, 0.2, DARK, 0.4)] },
];
export const RIVER_BY = Object.fromEntries(RIVER_KINDS.map((k) => [k.id, k]));
