/* City Center's lit directory, and the carousel on the Columbus Commons. No rendering. */
const DARK = 0x26282c, STEEL = 0xb4bcc4, GOLD = 0xd9b04a, CREAM = 0xf0e8d6, RED = 0xb3202c, TEAL = 0x2f7f86, WOOD = 0x8a6540;
const COATS = [0xf0e8d6, 0x8a5a34, 0x3a2f2a, 0xc9a27a, 0xb8bcc2], SADDLES = [RED, TEAL, GOLD, 0x5a3f7a], SEATS = 10, TURN = Math.PI * 2;
export function mallShapes({ box, cyl, ball, person }) {
  /** One carved horse on its pole, nose along the way it goes round. */
  const mount = (i) => {
    const a = i / SEATS * TURN, r = i % 2 ? 2.35 : 2.55, y = 1.05 + (i % 3) * 0.22, x = Math.cos(a) * r, z = Math.sin(a) * r, c = COATS[i % COATS.length], fx = -Math.sin(a), fz = Math.cos(a), turn = Math.atan2(fx, fz), at = (f, up, w, h, d, col) => box(x + fx * f, y + up, z + fz * f, w, h, d, col, 0, turn);
    return [cyl(x, 1.75, z, 0.03, 0.03, 2.9, GOLD), at(0, 0, 0.3, 0.38, 0.9, c), at(0, 0.21, 0.33, 0.08, 0.34, SADDLES[i % SADDLES.length]), at(0.5, 0.32, 0.17, 0.5, 0.2, c), at(0.66, 0.53, 0.16, 0.19, 0.38, c), at(0.42, 0.4, 0.06, 0.46, 0.08, DARK), at(-0.5, 0, 0.09, 0.4, 0.1, DARK), at(0.3, -0.36, 0.22, 0.42, 0.1, c), at(-0.3, -0.36, 0.22, 0.42, 0.1, c)];
  };
  const panels = Array.from({ length: 12 }, (_, i) => { const a = (i + 0.5) / 12 * TURN; return box(Math.cos(a) * 3.12, 3.3, Math.sin(a) * 3.12, 1.62, 0.5, 0.08, i % 2 ? RED : CREAM, 0, Math.PI / 2 - a); });
  const bulbs = Array.from({ length: 24 }, (_, i) => { const a = i / 24 * TURN; return ball(Math.cos(a) * 3.2, 3.02, Math.sin(a) * 3.2, 0.07, 1, 0xfff1b8); });
  const HALL = 10, BRICK = 0x9a5a44, GLASS = 0x7fa6b4, floor = (y) => [cyl(0, y + 1.5, 0, HALL - 0.3, HALL - 0.3, 3, GLASS), cyl(0, y + 3.6, 0, HALL, HALL, 1.2, BRICK)];
  const piers = Array.from({ length: 16 }, (_, i) => { const a = (i + 0.5) / 16 * TURN; return box(Math.cos(a) * (HALL - 0.1), 6.3, Math.sin(a) * (HALL - 0.1), 0.7, 12.6, 0.5, BRICK, 0, Math.PI / 2 - a); });
  return {
    mallhall: { size: () => HALL + 1.5, solid: () => [HALL, 13], text: () => ({ lines: ['CITY CENTER'], w: 8, h: 1.7, y: 4.6, z: HALL + 1.32, bg: 0x7a2f45 }), make: () => [...[0, 4.2, 8.4].flatMap(floor), ...piers, cyl(0, 13.1, 0, HALL * 0.75, HALL * 0.75, 0.9, CREAM), ball(0, 13.2, 0, 4.4, 0.55, GLASS), box(0, 4.6, HALL + 0.4, 8.4, 2, 1.8, CREAM), ...[-3.9, 3.9].map((x) => box(x, 1.8, HALL + 0.8, 0.5, 3.6, 0.5, CREAM)), box(0, 1.6, HALL - 0.25, 7, 3.2, 0.3, DARK), ...[-2.4, -0.8, 0.8, 2.4].flatMap((x) => [box(x, 1.45, HALL - 0.05, 1.35, 2.8, 0.1, GLASS), box(x + 0.5, 1.3, HALL + 0.04, 0.06, 0.7, 0.08, GOLD)]), ...person(-5, 0, HALL + 1, 0x4a6a8a, { arms: [0.2, 1.4] })] },
    mallmap: { size: () => 1.3, solid: () => [0.55, 2.2], text: (o) => ({ lines: o.t.split('/'), w: 1.15, h: 1.35, y: 1.35, z: 0.17, bg: o.k ? parseInt(o.k, 16) : 0x7a2f45 }), make: () => [box(0, 0.12, 0, 1.4, 0.24, 0.5, DARK), box(0, 1.25, 0, 1.3, 2.1, 0.3, STEEL), box(0, 2.38, 0, 1.4, 0.16, 0.4, GOLD), ...person(1.35, 0, 0.5, 0x4a6a8a, { turn: Math.PI, arms: [0.2, 1.4] })] },
    commonscarousel: { size: () => 3.6, solid: () => [3.3, 3], make: () => [cyl(0, 0.2, 0, 3.3, 3.3, 0.4, WOOD), cyl(0, 0.42, 0, 3.2, 3.2, 0.04, CREAM), cyl(0, 1.9, 0, 0.8, 0.8, 3, TEAL), cyl(0, 1.9, 0, 0.84, 0.84, 0.3, GOLD), cyl(0, 4.15, 0, 3.35, 0.25, 1.3, RED), ball(0, 4.9, 0, 0.2, 1, GOLD), ...panels, ...bulbs, ...Array.from({ length: SEATS }, (_, i) => mount(i)).flat()] },
  };
}
