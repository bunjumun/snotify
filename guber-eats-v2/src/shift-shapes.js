/* A bear with a shopping cart, and somebody mopping up after closing with a guitar on their back. No rendering. */
const BROWN = 0x7a5236, SNOUT = 0xb58a5a, DARK = 0x26282c, STEEL = 0xa9b1b8, STONE = 0xb9b0a2, RED = 0xb3392c, GREEN = 0x5f8a4a, GOLD = 0xd9b04a, WOOD = 0x8a6540, APRON = 0x2f4a3a, YELLOW = 0xe2b52e, BLUE = 0x4f7a9a;
export function shiftShapes({ box, cyl, ball, person }) {
  const Q = Math.PI / 2;
  const chairUp = (x, z) => [box(x, 0.98, z, 0.4, 0.05, 0.4, WOOD), box(x, 0.72, z - 0.18, 0.4, 0.5, 0.05, WOOD), ...[-0.16, 0.16].flatMap((a) => [-0.16, 0.16].map((b) => cyl(x + a, 1.2, z + b, 0.02, 0.02, 0.42, DARK)))];
  const table = (x, z) => [cyl(x, 0.74, z, 0.55, 0.55, 0.05, RED), cyl(x, 0.37, z, 0.05, 0.05, 0.74, STEEL), cyl(x, 0.03, z, 0.28, 0.3, 0.05, DARK), ...chairUp(x - 0.24, z + 0.05), ...chairUp(x + 0.26, z - 0.05)];
  const cart = [box(0.95, 0.42, 0.7, 0.6, 0.05, 0.95, STEEL), ...[0.67, 1.23].map((x) => box(x, 0.88, 0.7, 0.04, 0.4, 1, STEEL)), ...[0.22, 1.18].map((z) => box(0.95, 0.88, z, 0.58, 0.4, 0.04, STEEL)), box(0.95, 0.7, 0.7, 0.58, 0.04, 1, STEEL), box(0.95, 1.18, 0.1, 0.62, 0.06, 0.06, RED),
    ...[0.7, 1.2].flatMap((x) => [0.3, 1.1].map((z) => cyl(x, 0.3, z, 0.08, 0.08, 0.05, DARK, 0, 0, Q))), box(0.85, 0.95, 0.5, 0.25, 0.45, 0.2, 0xc79a68), box(1.08, 0.92, 0.85, 0.2, 0.35, 0.2, GREEN), box(0.82, 0.88, 0.95, 0.2, 0.28, 0.2, GOLD)];
  return {
    bigbear: { size: () => 2.6, solid: () => [1.7, 2.6], make: () => [
      box(0.3, 0.11, 0.2, 2.8, 0.22, 2.4, STONE), ball(0, 1.15, -0.4, 0.62, 1.25, BROWN), ball(0, 2.2, -0.35, 0.42, 1, BROWN), ball(0, 2.1, 0.02, 0.2, 0.8, SNOUT), box(0, 2.19, 0.2, 0.12, 0.08, 0.06, DARK),
      ...[-0.3, 0.3].map((x) => cyl(x, 2.58, -0.38, 0.13, 0.13, 0.1, BROWN, Q)), ...[-0.15, 0.15].map((x) => box(x, 2.32, 0.05, 0.06, 0.07, 0.04, DARK)), box(0, 1.98, 0.06, 0.62, 0.26, 0.3, 0xe8eef2),
      ...[-0.32, 0.32].map((x) => cyl(x, 0.45, -0.2, 0.2, 0.24, 0.5, BROWN)), cyl(0.55, 1.45, -0.1, 0.13, 0.15, 0.8, BROWN, 0.9), cyl(-0.6, 1.5, -0.2, 0.13, 0.15, 0.75, BROWN, 0.5), ...cart] },
    nightmop: { size: () => 2.6, solid: () => [1.9, 1.8], make: () => [
      ...table(-0.95, -0.35), ...table(1.35, -0.6), ...person(0.2, 0, 0.55, BLUE, { arms: [1.2, 0.9] }), box(0.2, 0.95, 0.73, 0.42, 0.62, 0.05, APRON), box(0.2, 1.1, 0.29, 0.34, 0.95, 0.14, DARK, 0, 0, 0.3), box(0.02, 1.72, 0.29, 0.12, 0.5, 0.1, DARK, 0, 0, 0.3),
      cyl(0.62, 0.8, 0.95, 0.025, 0.025, 1.55, WOOD, 0.35), box(0.62, 0.08, 1.25, 0.4, 0.12, 0.25, 0xe8e2d2), cyl(1.25, 0.24, 0.75, 0.22, 0.18, 0.46, YELLOW), box(-0.75, 0.32, 1.05, 0.36, 0.62, 0.05, YELLOW, -0.2)] },
  };
}
