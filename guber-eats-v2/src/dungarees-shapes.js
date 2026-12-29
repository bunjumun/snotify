/* A hardcore show in a laundromat: tile floor, dryers behind the band, a pit in front. No rendering. */
const TILE = [0xe8e2d2, 0x7fa6b4], STEEL = 0xb4bcc4, WHITE = 0xf0eee8, DARK = 0x26282c, RED = 0xb3202c, GOLD = 0xd9b04a;
export function dungareesShapes({ box, cyl, person }) {
  const dryer = (x, i) => [box(x, 1.05, -1.75, 0.84, 2.1, 0.7, i % 2 ? WHITE : 0xd8d4ca), ...[0.62, 1.5].flatMap((y) => [cyl(x, y, -1.4, 0.32, 0.32, 0.03, STEEL, Math.PI / 2), cyl(x, y, -1.38, 0.26, 0.26, 0.04, DARK, Math.PI / 2)]), box(x, 2.0, -1.38, 0.6, 0.1, 0.03, i % 3 ? 0x5dbb7a : RED)];
  const floor = Array.from({ length: 48 }, (_, i) => box((i % 8 - 3.5) * 0.65, 0.03, (Math.floor(i / 8) - 2.5) * 0.65, 0.64, 0.05, 0.64, TILE[(i + Math.floor(i / 8)) % 2]));
  return {
    washpit: { size: () => 2.9, solid: () => [1.9, 2.1], make: () => [...floor, ...[-1.75, -0.875, 0, 0.875, 1.75].flatMap(dryer),
      cyl(0.1, 0.38, -0.95, 0.3, 0.3, 0.42, RED, Math.PI / 2), cyl(-0.35, 0.62, -0.85, 0.17, 0.17, 0.16, WHITE), cyl(0.6, 1.0, -0.9, 0.24, 0.24, 0.02, GOLD, 0.15), cyl(0.6, 0.5, -0.9, 0.015, 0.015, 1, STEEL), ...person(0.1, 0, -1.2, 0x24262b, { arms: [1.3, 1.3] }),
      ...person(-1.3, 0, -0.7, 0x6a2f3a, { arms: [1.1, 0.7] }), box(-1.2, 0.95, -0.44, 0.75, 0.2, 0.07, RED, 0, 0, 0.35), ...person(1.4, 0, -0.55, 0x2f4f7a, { arms: [2.4, 0.4] }), box(2.1, 0.45, -1, 0.6, 0.9, 0.4, DARK),
      ...[[-2.1, 0.5, 0x5a3f7a, 2.6], [-0.65, 1.35, 0x3f6a4a, 0.4], [2.1, 0.7, 0x8a5a34, 2.7]].flatMap(([x, z, c, a]) => person(x, 0, z, c, { turn: Math.PI + x * 0.2, arms: [a, a * 0.8] })), cyl(-2.2, 0.3, 1.5, 0.3, 0.36, 0.6, 0x3f6fa8)] },
  };
}
