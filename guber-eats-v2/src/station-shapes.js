/* A record press with somebody working it, and the stacks that come out. No rendering. */
const STEEL = 0x8d949b, DARK = 0x26282c, GREEN = 0x4f6b58, BLACK = 0x151518, LABEL = 0xd9582f, CREAM = 0xf0e8d6, WOOD = 0x8a6540, SHIRT = 0x3f5f8a;
export function stationShapes({ box, cyl, person }) {
  const disc = (x, y, z, label = LABEL) => [cyl(x, y, z, 0.3, 0.3, 0.02, BLACK), cyl(x, y + 0.012, z, 0.1, 0.1, 0.02, label)];
  const stack = (x, z, n) => Array.from({ length: n }, (_, i) => box(x, 0.97 + i * 0.05, z, 0.62, 0.04, 0.62, i % 2 ? CREAM : LABEL));
  return { pressplant: { size: () => 3.2, solid: () => [2.4, 2.2], text: (o) => ({ lines: o.t.split('/'), w: 3.2, h: 0.9, y: 3.1, z: -0.92, bg: DARK }), make: () => [
    ...[-1.9, 1.9].map((x) => box(x, 1.8, -1, 0.1, 3.6, 0.1, WOOD)), box(0, 3.1, -1, 3.8, 1.1, 0.08, DARK),
    box(-0.9, 0.45, 0, 1.3, 0.9, 1, GREEN), ...[[-0.52, -0.4], [0.52, -0.4], [-0.52, 0.4], [0.52, 0.4]].map(([x, z]) => cyl(x - 0.9, 1.45, z, 0.05, 0.05, 1.1, STEEL)),
    box(-0.9, 2.1, 0, 1.3, 0.3, 1, GREEN), cyl(-0.9, 1.75, 0, 0.16, 0.16, 0.5, STEEL), box(-0.9, 1.45, 0, 0.8, 0.14, 0.8, STEEL), ...disc(-0.9, 0.93, 0),
    box(1.2, 0.46, 0, 1.9, 0.92, 0.9, WOOD), ...stack(0.75, 0, 9), ...stack(1.5, 0, 14), ...disc(2, 0.95, 0.1, CREAM), ...person(0.05, 0, 0.75, SHIRT, { arms: [1.3, 0.9] })] } };
}
