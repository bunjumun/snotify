/* The crew that puts the arches up over High Street, and later changes the bulbs. Same solids as local-shapes.js, which hands in its helpers. */
import { reaching } from './local-shapes.js';
const STEEL = 0x8d949b, YELLOW = 0xd9a22e, DARK = 0x1b1c20, ORANGE = 0xe0662e, GLOW = 0xffe0a0, Q = Math.PI / 2;
export function archShapes({ box, cyl, ball, person }) {
  const who = (x, y, z, c, a) => reaching(person(x, y, z, c), ...a), cone = (x, z) => [cyl(x, 0.35, z, 0.04, 0.18, 0.66, ORANGE), box(x, 0.02, z, 0.44, 0.04, 0.44, DARK)];
  /* A piece of arch on trestles, bulbs along the top. */
  const piece = (z) => Array.from({ length: 9 }, (_, i) => { const a = (i - 4) / 4, x = a * 2.1, y = 1.35 - a * a * 0.5; return [box(x, y, z, 0.6, 0.12, 0.16, STEEL, 0, 0, -a * 0.42), ball(x, y + 0.15, z, 0.08, 1, GLOW)]; }).flat();
  return {
    archcrew: { size: () => 3, solid: () => [2.6, 2.2], make: () => [...piece(0.9), ...[-1.7, 1.7].flatMap((x) => [cyl(x, 0.45, 0.75, 0.04, 0.04, 0.95, YELLOW, 0.25), cyl(x, 0.45, 1.05, 0.04, 0.04, 0.95, YELLOW, -0.25)]),
      box(0, 0.62, -0.9, 2.4, 0.5, 1.1, YELLOW), ...[-0.8, 0.8].flatMap((x) => [-1.42, -0.38].map((z) => cyl(x, 0.36, z, 0.36, 0.36, 0.2, DARK, Q))), cyl(0.2, 2.3, -0.9, 0.11, 0.13, 3.1, STEEL, 0, 0, 0.25), box(-0.2, 3.95, -0.9, 0.95, 0.75, 0.8, YELLOW), ...who(-0.2, 3.62, -0.9, ORANGE, [1.9, 0.6]), ...who(2.5, 0, 1.4, 0x3a5a7a, [0.9, 0.2]), ...cone(-2.7, 1.5), ...cone(2.9, 0.2), ...cone(-2.7, -0.8)] },
  };
}
