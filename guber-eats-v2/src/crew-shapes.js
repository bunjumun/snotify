/* Fans in black and gold holding scarves over their heads, a banner behind them and a big drum. No rendering. */
const BLACK = 0x1c1c20, GOLD = 0xf2c62e, WOOD = 0x8a6540, WHITE = 0xf0eee8, Q = Math.PI / 2;
const FANS = [[-2, 0.5, 0], [-0.9, 0.9, 1], [0.35, 0.6, 0], [1.4, 1, 1]];
export function crewShapes({ box, cyl, person }) {
  const scarf = (x, z, k) => Array.from({ length: 5 }, (_, i) => box(x + (i - 2) * 0.2, 1.98, z + 0.05, 0.2, 0.17, 0.03, (i + k) % 2 ? BLACK : GOLD));
  return { scarfcrowd: { size: () => 3, solid: () => [2.4, 2], text: (o) => ({ lines: o.t.split('/'), w: 3.4, h: 1.3, y: 3, z: -0.52, bg: BLACK }), make: () => [
    ...[-1.9, 1.9].map((x) => box(x, 1.8, -0.6, 0.09, 3.6, 0.09, WOOD)), box(0, 3, -0.6, 3.8, 1.6, 0.06, BLACK), ...[2.25, 3.75].map((y) => box(0, y, -0.56, 3.8, 0.1, 0.08, GOLD)),
    ...FANS.flatMap(([x, z, k]) => [...person(x, 0, z, k ? BLACK : GOLD, { arms: [2.7, 2.7] }), ...scarf(x, z, k)]),
    ...person(2.6, 0, 0.1, BLACK, { arms: [1.2, 1.5] }), cyl(2.6, 1, 0.62, 0.48, 0.48, 0.42, GOLD, Q), cyl(2.6, 1, 0.84, 0.44, 0.44, 0.03, WHITE, Q)] } };
}
