/* Boards with letters somebody has to change by hand. Same solids as local-shapes.js, which hands in its helpers; the words are painted by locals-view.js. */
const DARK = 0x26282c, WHITE = 0xeeeae0, BRICK = 0x8c4a38, STEEL = 0x9aa2a8, YELLOW = 0xf0b81e, Q = Math.PI / 2;
export function boardShapes({ box, cyl, ball }) {
  const words = (w, h, y, z, bg) => (o) => ({ lines: o.t.split('/'), w, h, y, z, bg: o.bg ?? bg });
  return {
    letterboard: { size: () => 1.9, solid: () => [1.2, 1], text: words(3, 1.5, 1.75, 0.16, 0xc9c2ad), make: () => [box(0, 0.4, 0, 3.5, 0.8, 0.6, BRICK), box(0, 0.83, 0, 3.7, 0.08, 0.75, WHITE), box(0, 1.75, 0, 3.2, 1.7, 0.28, DARK), ...[-1.72, 1.72].map((x) => box(x, 1.55, 0, 0.3, 1.5, 0.5, BRICK)), box(0, 2.68, 0, 3.8, 0.16, 0.6, WHITE), ...[-1.3, -0.6, 0.2, 1].map((x, i) => ball(x, 0.95, 0.5, 0.2, 0.8, i % 2 ? 0x4f7a45 : 0xc9702a))] },
    arrowsign: { size: () => 1.9, solid: () => null, text: words(2.7, 1.4, 1.6, 0.13, 0xc9c2ad), make: () => [box(0, 1.6, 0, 2.9, 1.6, 0.22, DARK), ...[-0.9, 0.9].map((x) => box(x, 0.5, 0, 0.08, 1, 0.7, STEEL)), cyl(-0.95, 0.26, 0.35, 0.26, 0.26, 0.12, DARK, 0, 0, Q), cyl(0.95, 0.26, 0.35, 0.26, 0.26, 0.12, DARK, 0, 0, Q), box(0, 2.62, 0, 2.6, 0.24, 0.16, YELLOW), box(1.35, 2.42, 0, 0.62, 0.62, 0.16, YELLOW, 0, 0, Q / 2), ...Array.from({ length: 10 }, (_, i) => ball(-1.2 + i * 0.27, 2.62, 0.11, 0.06, 1, i % 2 ? 0xfff2c0 : 0xffc84a))] },
  };
}
