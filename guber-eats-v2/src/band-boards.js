/* A record by a real Columbus band: a sheet of plywood with the lettering, the record half out of its sleeve, and a crate to dig in. Lettering comes from the find's own t=. Same solids as local-shapes.js, which hands in its helpers. */
const DARK = 0x17181b, WOOD = 0x8a5a34, PLY = 0xa98658, Q = Math.PI / 2;
export function bandBoardShapes({ box, cyl }) {
  const tint = (o) => (o.k ? parseInt(o.k, 16) : 0x3a2f4a);
  return {
    recordboard: { size: () => 2.2, solid: () => [1.7, 2.3], text: (o) => ({ lines: o.t.split('/'), w: 1.75, h: 1.2, y: 1.55, z: 0.05, bg: tint(o) }), make: (o) => [
      box(0, 1.35, 0, 2.7, 2, 0.06, PLY), box(-0.05, 1.55, 0.035, 1.95, 1.35, 0.02, tint(o)), ...[-1.1, 1.1].map((x) => box(x, 0.65, -0.1, 0.1, 1.3, 0.1, WOOD)),
      cyl(1.62, 0.6, 0.12, 0.5, 0.5, 0.02, DARK, Q), cyl(1.62, 0.6, 0.135, 0.17, 0.17, 0.02, tint(o), Q), box(1.27, 0.6, 0.17, 1, 1, 0.03, tint(o)), box(1.27, 0.6, 0.19, 0.7, 0.16, 0.01, 0x9a968c),
      box(-1, 0.05, 0.55, 0.7, 0.05, 0.42, 0x2f5a7a), ...[-0.33, 0.33].map((x) => box(-1 + x, 0.22, 0.55, 0.04, 0.38, 0.42, 0x2f5a7a)), ...[0.36, 0.74].map((z) => box(-1, 0.22, z, 0.7, 0.38, 0.04, 0x2f5a7a)), ...[0, 1, 2, 3, 4, 5].map((i) => box(-1.25 + i * 0.1, 0.34, 0.55, 0.035, 0.5, 0.34, [0xb3202c, 0xd9b04a, 0x3f7a4a, 0x7a4a8a, 0x9a968c, 0xe0662e][i]))] },
  };
}
