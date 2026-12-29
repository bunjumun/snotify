/* A van's dashboard radio, as big as a couch, and a bar's front door with its line. No rendering. */
const DARK = 0x26282c, STEEL = 0x8d949b, CREAM = 0xf0e8d6, RED = 0xb3392c, WOOD = 0x6a4a34, GOLD = 0xd9b04a, STICKY = 0x3a2a4a, NEON = 0xf26a9a;
const LINE = [[1, 0x3f5f8a], [1.75, 0xb8542f], [2.5, 0x5f7a4a], [3.25, 0x8a5a8a]];
export function dialShapes({ box, cyl, person }) {
  const Q = Math.PI / 2, tint = (o, or) => (o.k ? parseInt(o.k, 16) : or);
  return {
    dashradio: { size: () => 2.6, solid: () => [2, 2.2], text: (o) => ({ lines: [String(o.t)], w: 2, h: 0.75, y: 1.72, z: 0.58, bg: DARK }), make: (o) => [
      box(0, 0.35, 0, 3.6, 0.7, 0.8, WOOD), box(0, 1.5, 0, 3.8, 1.6, 0.9, DARK), box(0, 1.5, 0.46, 3.6, 1.4, 0.04, tint(o, STEEL)), box(0, 1.72, 0.5, 2.2, 0.85, 0.06, DARK),
      ...[-1.48, 1.48].flatMap((x) => [cyl(x, 1.62, 0.58, 0.25, 0.27, 0.2, STEEL, Q), box(x, 1.75, 0.69, 0.05, 0.18, 0.03, DARK)]),
      ...[-0.84, -0.42, 0, 0.42, 0.84].map((x, i) => box(x, 1.03, i ? 0.56 : 0.52, 0.34, 0.2, 0.14, i ? CREAM : RED)), cyl(1.7, 3.1, 0, 0.02, 0.03, 1.7, STEEL)] },
    stripline: { size: () => 4, solid: () => [3, 2.6], text: (o) => ({ lines: o.t.split('/'), w: 2.6, h: 0.8, y: 3, z: -0.42, bg: STICKY }), make: () => [
      box(-1.4, 1.75, -0.8, 3.2, 3.5, 0.6, 0x5a3a30), box(-1.4, 1.1, -0.48, 1.1, 2.2, 0.06, DARK), box(-1.4, 2.28, -0.46, 1.3, 0.07, 0.06, NEON), ...[-2.05, -0.75].map((x) => box(x, 1.12, -0.46, 0.07, 2.3, 0.06, NEON)),
      box(-1.4, 0.02, 0.5, 2.2, 0.03, 1.6, STICKY), ...person(-0.35, 0, 0.1, DARK, { arms: [0.4, 0.4] }), ...LINE.flatMap(([x, c]) => person(x, 0, 0.1, c)),
      ...[0.4, 2.1, 3.8].map((x) => cyl(x, 0.5, 0.75, 0.04, 0.1, 1, GOLD)), ...[1.25, 2.95].map((x) => box(x, 0.85, 0.75, 1.7, 0.06, 0.05, RED))] },
  };
}
