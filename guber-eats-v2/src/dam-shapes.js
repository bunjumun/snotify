/* The low dam across the Scioto: a concrete wall, water sliding over it and foam at its foot. Its foot is at the water. No rendering. */
const WALL = 0xa39c8c, DARK = 0x6f6a5e, SHEET = 0x8fb0b8, FOAM = 0xe6eef0, WIDE = 90;
export function damShapes({ box, ball }) {
  const across = (n, f) => Array.from({ length: n }, (_, i) => f(-WIDE / 2 + (i + 0.5) / n * WIDE, i));
  return { lowdam: { size: () => WIDE / 2, solid: () => [1, 1], make: () => [
    box(0, 0.1, 0, WIDE, 2.2, 1.3, WALL), box(0, 1.24, -0.1, WIDE, 0.1, 1.5, SHEET), box(0, 0.5, 1.05, WIDE, 0.1, 1.9, SHEET, 0.8),
    ...across(20, (x, i) => ball(x, -0.2, 2.1 + (i % 3) * 0.4, 1.7 + (i % 4) * 0.2, 0.22, FOAM)), ...across(9, (x) => box(x, 0.95, 0.72, 0.5, 0.9, 0.6, DARK)),
    ...[-1, 1].map((s) => box(s * (WIDE / 2 - 1), 1.6, 0, 3, 5, 3, DARK)) ] } };
}
