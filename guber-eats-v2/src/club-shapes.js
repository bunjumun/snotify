/* Show tonight at a small club: a hand painted board, somebody at the door with a cash box, a short line and the PA. Lettering comes from the find's own t=. Same solids as local-shapes.js, which hands in its helpers. */
import { reaching } from './local-shapes.js';
const DARK = 0x1b1c20, GREY = 0x55585e, WOOD = 0x7a5232, STEEL = 0x8d949b, PAPER = 0x9a968c;
export function clubShapes({ box, cyl, person }) {
  const tint = (o) => (o.k ? parseInt(o.k, 16) : 0x2f2a3a), who = (x, z, c, a) => reaching(person(x, 0, z, c), ...a);
  const speaker = (x, z) => [box(x, 0.3, z, 0.62, 0.6, 0.5, DARK), box(x, 0.98, z, 0.56, 0.74, 0.46, DARK), cyl(x, 0.3, z + 0.255, 0.23, 0.23, 0.02, GREY, Math.PI / 2), cyl(x, 0.86, z + 0.235, 0.19, 0.19, 0.02, GREY, Math.PI / 2), box(x, 1.22, z + 0.235, 0.36, 0.13, 0.02, GREY)];
  const table = (x, z) => [box(x, 0.74, z, 1.1, 0.05, 0.55, PAPER), ...[-0.48, 0.48].flatMap((a) => [-0.2, 0.2].map((b) => cyl(x + a, 0.37, z + b, 0.02, 0.02, 0.74, STEEL))), box(x + 0.25, 0.83, z, 0.3, 0.13, 0.22, 0x3a5a4a), box(x - 0.25, 0.79, z + 0.05, 0.12, 0.05, 0.08, 0x7a2f2a)];
  return {
    clubnight: { size: () => 2.7, solid: () => [1.7, 2.2], text: (o) => ({ lines: o.t.split('/'), w: 2.1, h: 1.3, y: 1.6, z: 0.05, bg: tint(o) }), make: (o) => [box(0, 1.6, 0, 2.3, 1.45, 0.07, tint(o)), ...[-1, 1].map((x) => box(x, 0.78, -0.07, 0.1, 1.56, 0.08, WOOD)), ...speaker(-1.65, 0.2), ...speaker(-2.3, 0.1), ...table(1.85, 0.55), ...who(1.85, 0.02, 0x24262b, [0.2, 0.9]), ...who(1.6, 1.25, 0x5a3f6a, [0.1, 0.9]), ...who(2.35, 1.5, 0x3f5a4a, [0.1, 0.1])] },
  };
}
