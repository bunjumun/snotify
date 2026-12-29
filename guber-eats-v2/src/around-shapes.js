/* Tiny rental cars with a drum kit on top, a shuttle with nobody at the wheel, and a tree across a parked van. No rendering. */
const BLUE = 0x4f9ad0, WHITE = 0xf0eee8, DARK = 0x26282c, GLASS = 0x9fc4d0, GOLD = 0xd9b04a, RED = 0xb3392c, WOOD = 0x6a4a34, LEAF = 0x7a8a3a, RUST = 0xc06a2f, GREEN = 0x4f9a6a, STEEL = 0x8d949b, SHIRT = 0x5a4a8a;
export function aroundShapes({ box, cyl, ball, person }) {
  const Q = Math.PI / 2, wheel = (x, z, r = 0.32) => cyl(x, r, z, r, r, 0.2, DARK, 0, 0, Q);
  const drum = (x, y, z, r, h, c, rx = 0) => [cyl(x, y, z, r, r, h, c, rx), cyl(x, y, z, r + 0.02, r + 0.02, h * 0.24, WHITE, rx)];
  const leaves = [[2.3, 1.7, -0.3, 0.8, LEAF], [3, 1.3, 0.3, 0.75, RUST], [2.6, 0.9, 0.9, 0.65, LEAF], [3.4, 0.9, -0.5, 0.6, GOLD]];
  return {
    twoseater: { size: () => 2.6, solid: () => [1.6, 2.4], make: () => [
      box(0, 0.62, 0, 1.6, 0.6, 2.6, WHITE), box(0, 1.2, -0.1, 1.5, 0.75, 1.7, BLUE), box(0, 1.24, 0.77, 1.3, 0.55, 0.06, GLASS), box(0, 1.24, -0.97, 1.3, 0.5, 0.06, GLASS), ...[-0.77, 0.77].map((x) => box(x, 1.24, -0.05, 0.05, 0.5, 1.1, GLASS)),
      ...[-0.75, 0.75].flatMap((x) => [wheel(x, 0.85), wheel(x, -0.85)]), ...[-0.55, 0.55].map((x) => box(x, 0.68, 1.31, 0.3, 0.16, 0.05, GOLD)), box(0, 1.62, -0.1, 1.7, 0.08, 1.8, DARK),
      ...drum(0, 2.05, -0.45, 0.42, 0.5, RED, Q), ...drum(-0.4, 1.86, 0.42, 0.24, 0.36, RED), ...drum(0.36, 1.82, 0.4, 0.22, 0.28, RED), cyl(0.2, 2.5, -0.2, 0.36, 0.36, 0.03, GOLD, 0.35), box(0, 1.9, 0, 1.76, 0.05, 0.08, STEEL),
      ...person(1.5, 0, 0.5, SHIRT, { arms: [2.2, 1.1] })] },
    podshuttle: { size: () => 3, solid: () => [2, 3], text: (o) => ({ lines: [String(o.t)], w: 1.7, h: 0.32, y: 2.62, z: 2.03, bg: DARK }), make: () => [
      box(0, 0.6, 0, 2.1, 0.6, 4, GREEN), box(0, 2.6, 0, 2.1, 0.45, 4, WHITE), ...[-1.96, 1.96].map((z) => box(0, 1.65, z, 1.9, 1.5, 0.06, GLASS)), ...[-1, 1].flatMap((x) => [box(x, 1.65, 1.25, 0.06, 1.5, 1.3, GLASS), box(x, 1.65, -1.25, 0.06, 1.5, 1.3, GLASS), box(x, 1.6, 0, 0.08, 1.6, 1.1, DARK)]),
      ...[-1, 1].flatMap((x) => [-1.94, 1.94].map((z) => box(x, 1.65, z, 0.12, 1.6, 0.12, WHITE))), ...[-0.95, 0.95].flatMap((x) => [wheel(x, 1.3), wheel(x, -1.3)]), box(0, 2.95, 1.4, 0.4, 0.25, 0.4, DARK),
      ...[[-0.4, 0.9], [0.35, 1.1], [0, 0.5]].map(([x, z], i) => box(x, 1.12 + (i === 2 ? 0.1 : 0), z, 0.55, 0.45, 0.45, i % 2 ? 0xb58a5a : 0xc79a68))] },
    windfall: { size: () => 5, solid: () => [3.4, 2.4], make: () => [
      box(0.4, 0.9, -0.3, 3.8, 1.2, 1.8, SHIRT), box(-0.1, 1.72, -0.3, 2.6, 0.5, 1.7, SHIRT), ...[-0.8, 1.5].flatMap((x) => [cyl(x, 0.34, 0.62, 0.34, 0.34, 0.2, DARK, Q), cyl(x, 0.34, -1.2, 0.34, 0.34, 0.2, DARK, Q)]), box(-1.42, 1.3, -0.3, 0.08, 0.5, 1.4, GLASS),
      cyl(0.2, 1.75, -0.2, 0.34, 0.22, 6.4, WOOD, 0, 0, Q + 0.2), cyl(-3.1, 0.75, -0.2, 0.75, 0.9, 0.4, WOOD, 0, 0, Q), ...leaves.map(([x, y, z, r, c]) => ball(x, y, z, r, 0.8, c)),
      ...person(-1.2, 0, 1.6, RUST, { arms: [1.2, 0.9] }), box(-1.2, 1.12, 1.98, 0.75, 0.34, 0.1, 0xc98a4a), box(-0.62, 1.2, 1.98, 0.6, 0.07, 0.06, WOOD), ...person(1.1, 0, 1.7, GREEN, { arms: [0.3, 2.6] })] },
  };
}
