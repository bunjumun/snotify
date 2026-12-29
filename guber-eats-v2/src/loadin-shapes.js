/* The sign by the back of a venue that says where the band may not park: a sandwich board, two cones, a hand truck with one amp on it, and somebody who has read the sign. No rendering. */
const WOOD = 0x8a6540, DARK = 0x1c1d21, STEEL = 0xb4bcc4, ORANGE = 0xf0702a, WHITE = 0xf0e8d6;
export function loadinShapes({ box, cyl, person }) {
  const cone = (x, z) => [box(x, 0.03, z, 0.38, 0.05, 0.38, DARK), cyl(x, 0.36, z, 0.03, 0.15, 0.62, ORANGE), cyl(x, 0.4, z, 0.075, 0.105, 0.14, WHITE)];
  const truck = [box(1.45, 0.72, -0.2, 0.05, 1.3, 0.05, STEEL, -0.12), box(1.85, 0.72, -0.2, 0.05, 1.3, 0.05, STEEL, -0.12), box(1.65, 0.1, 0.05, 0.5, 0.04, 0.4, STEEL), box(1.65, 1.34, -0.28, 0.45, 0.05, 0.05, DARK), ...[1.38, 1.92].map((x) => cyl(x, 0.13, -0.16, 0.13, 0.13, 0.07, DARK, 0, 0, Math.PI / 2)), box(1.65, 0.45, 0.06, 0.62, 0.62, 0.32, DARK), box(1.65, 0.4, 0.23, 0.54, 0.42, 0.02, 0x8d8168), box(1.65, 0.69, 0.23, 0.5, 0.06, 0.02, 0xd9b04a)];
  return { loadrules: { size: () => 1.9, solid: () => null, text: (o) => ({ lines: o.t.split('/'), w: 1.4, h: 1.25, y: 0.9, z: 0.07, bg: o.k ? parseInt(o.k, 16) : DARK }), make: () => [box(0, 0.85, 0, 1.55, 1.5, 0.08, WOOD), box(0, 0.72, -0.35, 1.45, 1.5, 0.05, WOOD, 0.35), ...cone(-1.15, 0.35), ...cone(-1.5, -0.35), ...truck, ...person(2.45, 0, -0.1, 0x7a4a8a, { arms: [0.3, 1.3] })] } };
}
