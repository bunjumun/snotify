/* What the rent was: a FOR RENT board on a lawn, a lockbox, and somebody reading it twice. No rendering. */
const WOOD = 0x8a6540, WHITE = 0xf0e8d6, DARK = 0x26282c, STEEL = 0xb4bcc4, RED = 0xb3202c;
export function rentShapes({ box, cyl, person }) {
  const post = [box(-1.15, 1.35, 0, 0.13, 2.7, 0.13, WHITE), box(0, 2.62, 0, 2.5, 0.12, 0.12, WHITE), ...[-0.75, 0.75].map((x) => box(x, 2.48, 0, 0.03, 0.2, 0.03, STEEL)), cyl(-1.15, 2.76, 0, 0.02, 0.1, 0.14, WHITE)];
  return {
    forrent: { size: () => 1.5, solid: () => null, text: (o) => ({ lines: o.t.split('/'), w: 1.95, h: 1.3, y: 1.72, z: 0.06, bg: o.k ? parseInt(o.k, 16) : RED }), make: (o) => [...post, box(0, 1.72, 0, 2.05, 1.4, 0.08, WHITE), box(-1.15, 1.05, 0.12, 0.2, 0.28, 0.1, DARK), box(-1.15, 1.24, 0.12, 0.12, 0.12, 0.03, STEEL), ...person(1.75, 0, 0.75, 0x3f6fa8, { arms: [0.9, 1.5] }), box(1.62, 1.18, 1.12, 0.24, 0.3, 0.03, WOOD)] },
  };
}
