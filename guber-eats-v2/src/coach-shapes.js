/* A long distance coach at the curb with its luggage doors up and a player arguing about an amp. Option n picks the stripe. No rendering. */
const SHELL = 0xd9dde0, GLASS = 0x26313b, DARK = 0x1d1e20, STEEL = 0x9aa0a4, WOOD = 0xb8703a, COATS = [0x8a3b3b, 0x3f6f8f, 0x5a7a4a], STRIPES = [0xa03a35, 0x2f5f9a, 0x2f7a5a];
const LONG = 10.5;
export function coachShapes({ box, cyl, person }) {
  const wheel = (x) => [-1.45, -3.55].map((z) => cyl(x, 0.5, z, 0.5, 0.5, 0.32, DARK, Math.PI / 2, 0, 0));
  return { intercity: { size: () => 5.8, solid: () => [5.2, 3.4], make: (o) => {
    const c = STRIPES[(Number(o.n) || 0) % STRIPES.length];
    const bus = [box(0, 1.95, -2.5, LONG, 2.9, 2.4, SHELL), box(-0.3, 2.65, -2.5, LONG - 1.4, 0.95, 2.6, GLASS), box(LONG / 2, 2.4, -2.5, 0.05, 1.5, 2.1, GLASS), box(0, 1.55, -2.5, LONG + 0.02, 0.28, 2.46, c), box(0, 1.2, -2.5, LONG + 0.02, 0.1, 2.46, c), box(4.5, 1.5, -1.28, 0.8, 2.1, 0.06, DARK), ...[-3.6, -2.6, 3.3].flatMap(wheel)];
    const hold = [box(0.3, 0.85, -1.28, 3.8, 0.75, 0.05, DARK), box(0.3, 1.45, -0.95, 3.8, 0.05, 0.75, SHELL, 0.5), box(-0.8, 0.75, -1.15, 0.7, 0.5, 0.3, COATS[1]), box(0.1, 0.75, -1.15, 0.6, 0.45, 0.3, COATS[2])];
    const amp = [box(1.9, 0.45, 0.2, 0.75, 0.85, 0.45, DARK), box(1.9, 0.38, 0.44, 0.62, 0.55, 0.03, 0x6a6458), box(1.9, 0.78, 0.44, 0.62, 0.1, 0.03, STEEL)];
    const guitar = [box(2.75, 0.55, -0.1, 0.42, 0.95, 0.18, WOOD, 0, 0, 0.12), box(2.64, 1.4, -0.1, 0.12, 0.85, 0.1, DARK, 0, 0, 0.12)];
    return [...bus, ...hold, ...amp, ...guitar, ...person(2.45, 0, 0.5, COATS[0], { arms: [2.3, 0.5] }), ...person(3.7, 0, -0.1, 0x33445a, { arms: [0.3, 1.3] }), ...person(-1.6, 0, 0.3, COATS[2], { arms: [0.2, 0.2] })];
  } } };
}
