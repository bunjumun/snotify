/* The last night of a real place, and what went up after: lettering comes from the find's own t=. Same solids as local-shapes.js, which hands in its helpers. */
import { reaching } from './local-shapes.js';
const DARK = 0x17181b, WHITE = 0x9a968c, STEEL = 0x8d949b, WOOD = 0x8a5a34, CARD = 0xb98f5a, GLASS = 0x6f97b0, GOLD = 0xd9b04a, Q = Math.PI / 2;
export function lastcallShapes({ box, cyl, person }) {
  const tint = (o, d) => (o.k ? parseInt(o.k, 16) : d), who = (x, z, c, a) => reaching(person(x, 0, z, c), ...a), words = (w, h, y, z, bg) => (o) => ({ lines: o.t.split('/'), w, h, y, z, bg: tint(o, bg) }), kind = (size, r, h, text, make) => ({ size: () => size, solid: () => [r, h], text, make });
  const carton = (x, y, z, r = 0) => [box(x, y, z, 0.62, 0.5, 0.5, CARD, 0, r), box(x, y + 0.255, z, 0.1, 0.015, 0.5, 0xd8c49a, 0, r)], stool = (x, z) => [cyl(x, 0.78, z, 0.2, 0.2, 0.08, 0x7a2f2a), cyl(x, 0.4, z, 0.04, 0.04, 0.75, STEEL), cyl(x, 0.03, z, 0.2, 0.2, 0.04, STEEL)];
  return {
    /* The sign is out on the sidewalk, two of the staff are holding on to each other, and the boxes are packed. */
    lastcall: kind(2.6, 1.6, 2, words(2.5, 1.35, 1.65, 0.06, 0x3a2f2a), (o) => [box(0, 1.65, 0, 2.7, 1.5, 0.08, tint(o, 0x3a2f2a)), ...[-1.15, 1.15].map((x) => box(x, 0.8, -0.08, 0.1, 1.6, 0.08, WOOD)), ...who(1.75, 0.95, 0x24262b, [1.35, 1.35]), ...who(2.0, 1.42, 0x7a4a8a, [1.35, 1.35]), ...carton(-1.8, 0.26, 0.55), ...carton(-1.75, 0.78, 0.5, 0.2), ...carton(-1.1, 0.26, 0.75, -0.3), ...stool(-2.35, 0.95), ...stool(-0.45, 0.95)]),
    /* The developer's board: a shiny picture of what is coming and a bouquet of utility flags. */
    comingsoon: kind(2.4, 1.5, 3, words(1.75, 1.7, 2, 0.06, WHITE), (o) => [box(0, 2, 0, 3.5, 2.1, 0.08, tint(o, WHITE)), ...[-1.5, 1.5].map((x) => box(x, 1.5, -0.1, 0.12, 3, 0.1, DARK)), ...[-1, 1].flatMap((s) => [0, 1, 2, 3].map((i) => box(s * 1.32, 1.35 + i * 0.4, 0.06, 0.55 - (i % 2) * 0.12, 0.32, 0.02, i % 2 ? GOLD : GLASS))), ...[-0.9, -0.5, 0.6, 1].flatMap((x, i) => [cyl(x, 0.25, 0.55 + (i % 2) * 0.2, 0.012, 0.012, 0.5, STEEL), box(x + 0.09, 0.45, 0.55 + (i % 2) * 0.2, 0.18, 0.12, 0.01, [0xe8742a, 0x3f7ab8, 0xe8742a, 0xd9427a][i])])]),
  };
}
