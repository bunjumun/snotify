/* A bike share dock: a pay post, a rail of six slots, and however many bikes are left (option n). No rendering. */
const FRAME = 0x2d7fb8, STEEL = 0x9aa0a4, DARK = 0x2b2d31, SEAT = 0x1d1e20, SLOTS = 6, GAP = 0.85;
export function dockShapes({ box, cyl }) {
  const wheel = (x, z) => cyl(x, 0.34, z, 0.34, 0.34, 0.07, DARK, 0, 0, Math.PI / 2);
  const bike = (x) => [wheel(x, 0.35), wheel(x, 1.4), box(x, 0.62, 0.86, 0.09, 0.1, 0.95, FRAME, 0.25), box(x, 0.8, 1.12, 0.07, 0.6, 0.07, FRAME, 0.2), box(x, 1.1, 1.17, 0.18, 0.07, 0.3, SEAT), box(x, 0.8, 0.45, 0.07, 0.85, 0.07, FRAME, -0.18), box(x, 1.22, 0.52, 0.56, 0.05, 0.05, DARK), box(x, 1.05, 0.28, 0.34, 0.22, 0.24, STEEL), box(x, 0.68, 1.42, 0.16, 0.05, 0.6, FRAME)];
  const slotX = (i) => (i - (SLOTS - 1) / 2) * GAP + 0.4;
  return { bikedock: { size: () => 3, solid: () => [2.6, 1.2], make: (o) => {
    const left = Math.max(0, Math.min(SLOTS, Number(o.n) || 0));
    return [box(0.4, 0.05, 0.1, SLOTS * GAP + 0.3, 0.1, 0.7, STEEL), ...Array.from({ length: SLOTS }, (_, i) => box(slotX(i), 0.42, 0, 0.16, 0.75, 0.3, DARK)), box(-2.75, 1, 0.1, 0.5, 2, 0.3, FRAME), box(-2.75, 1.45, 0.27, 0.34, 0.4, 0.04, 0xdfe9ee), box(-2.75, 2.25, 0.1, 0.8, 0.45, 0.1, 0xf2efe6), ...Array.from({ length: left }, (_, i) => bike(slotX(i))).flat()];
  } } };
}
