/* A warehouse studio with the door rolled up: canvases, paint, a painter at work. Option n=1 is after the rent went up. No rendering. */
const BRICK = 0x8a4a38, DOOR = 0x9aa0a4, WOOD = 0x8a6a45, CANVAS = 0xf2ede0, DARK = 0x2b2d31, SMOCK = 0x5a7a8a;
const PAINT = [0xd9483b, 0xe8b23a, 0x3f8fa3, 0x4f9a5a, 0x8a5aa8];
export function rebuildShapes({ box, cyl, person }) {
  const canvas = (x, z, w, h, i, lean = -0.18) => [box(x, h / 2 + 0.05, z, w, h, 0.06, CANVAS, lean), box(x - w * 0.12, h * 0.6, z + 0.06, w * 0.5, h * 0.4, 0.03, PAINT[i % 5], lean), box(x + w * 0.2, h * 0.32, z + 0.1, w * 0.35, h * 0.28, 0.03, PAINT[(i + 2) % 5], lean)];
  const tin = (x, z, i) => [cyl(x, 0.14, z, 0.12, 0.12, 0.28, DOOR), cyl(x, 0.29, z, 0.1, 0.1, 0.02, PAINT[i % 5])];
  const easel = (x, z, w, h, i) => [box(x - 0.35, 0.85, z, 0.06, 1.75, 0.06, WOOD, 0, 0, -0.16), box(x + 0.35, 0.85, z, 0.06, 1.75, 0.06, WOOD, 0, 0, 0.16), box(x, 0.8, z - 0.35, 0.06, 1.75, 0.06, WOOD, 0.36), box(x, 0.85, z + 0.06, 0.9, 0.06, 0.12, WOOD), box(x, 0.9 + h / 2, z + 0.08, w, h, 0.05, CANVAS), box(x, 0.9 + h / 2, z + 0.12, w * 0.55, h * 0.5, 0.02, PAINT[i])];
  return { studiodoor: { size: () => 3.2, solid: () => [2.8, 3], make: (o) => {
    const after = Number(o.n) === 1, wall = [box(-2.4, 1.6, -1, 0.8, 3.2, 0.4, BRICK), box(2.4, 1.6, -1, 0.8, 3.2, 0.4, BRICK), box(0, 3.4, -1, 5.6, 0.7, 0.4, BRICK), box(0, 1.5, -1.1, 4, 3, 0.1, DARK), box(0, 2.85, -0.75, 4, 0.36, 0.36, DOOR), box(0, 0.04, 0.3, 5.4, 0.08, 2.4, 0xb9b2a4)];
    const work = after ? [...easel(0.5, 0.2, 0.3, 0.24, 0), ...tin(-0.2, 0.9, 0), box(-1.6, 0.35, 0.2, 0.8, 0.7, 0.6, WOOD), box(-1.6, 0.9, 0.2, 0.6, 0.4, 0.5, WOOD), box(1.9, 1.7, -0.76, 0.5, 0.65, 0.04, 0xffffff), box(1.9, 1.85, -0.73, 0.36, 0.12, 0.02, 0xd9483b)]
      : [...easel(0.5, 0.2, 1.1, 0.95, 0), ...canvas(-1.4, -0.45, 1.3, 1.7, 1), ...canvas(1.7, -0.5, 0.9, 1.3, 2), ...canvas(-2.4, 0.2, 0.9, 1.1, 3), ...[0, 1, 2, 3].flatMap((i) => tin(-0.6 + i * 0.32, 1, i))];
    return [...wall, ...work, ...person(-0.35, 0, 0.55, SMOCK, { arms: [0.3, 1.6] })];
  } } };
}
