/* Iron fire escapes down the backs of the old brick buildings: a landing with a rail at each floor, a flight between them and a drop ladder. Which wall has one is made up, the same every time. No rendering: gives back flat four sided pieces, corners in metres. */
const FLOOR = 3.9, CAP = 1.05, DEEP = 1.15, WIDE = 3.6, RAIL = 0.95, BAR = 0.06, LOW = 3;
/** Tall enough to need one, not so tall that it has stairs inside. */
export const FITS = { low: 9, high: 24, wall: 7, share: 0.45 };
export const wants = (h, L, seed) => h >= FITS.low && h <= FITS.high && L >= FITS.wall && (seed * 137.31) % 1 < FITS.share;
/** a to q: the foot of the wall, seen from outside. h: how high it is. */
export function fireEscape(a, q, h, seed) {
  const L = Math.hypot(q[0] - a[0], q[1] - a[1]), t = [(q[0] - a[0]) / L, (q[1] - a[1]) / L], n = [t[1], -t[0]], mid = L * (0.35 + 0.3 * ((seed * 53.7) % 1)), u0 = Math.max(0.3, Math.min(L - WIDE - 0.3, mid - WIDE / 2)), u1 = u0 + WIDE;
  const floors = Math.max(1, Math.floor((h - CAP) / FLOOR)), each = (h - CAP) / floors, P = (u, o, y) => [a[0] + t[0] * u + n[0] * o, y, a[1] + t[1] * u + n[1] * o], out = [];
  const strip = (u, o, y, u2, o2, y2, k = BAR) => out.push([P(u, o, y), P(u2, o2, y2), P(u2, o2, y2 + k), P(u, o, y + k)]), post = (u, o, y, tall) => out.push([P(u, o, y), P(u + BAR, o, y), P(u + BAR, o, y + tall), P(u, o, y + tall)]);
  const flight = (y, y2, left) => { const [from, to] = left ? [u0 + 0.5, u1 - 0.5] : [u1 - 0.5, u0 + 0.5]; for (const o of [0.35, 0.95]) strip(from, o, y, to, o, y2, 0.16); };
  for (let k = 1; k < floors; k += 1) {
    const y = each * k + 0.25; out.push([P(u0, 0.02, y), P(u1, 0.02, y), P(u1, DEEP, y), P(u0, DEEP, y)]); strip(u0, DEEP, y - 0.12, u1, DEEP, y - 0.12, 0.12);
    for (const r of [0.45, RAIL]) { strip(u0, DEEP, y + r, u1, DEEP, y + r); for (const u of [u0, u1]) strip(u, 0.02, y + r, u, DEEP, y + r); } for (let i = 0; i < 5; i += 1) post(u0 + (WIDE - BAR) * i / 4, DEEP, y, RAIL); if (k + 1 < floors) flight(y, y + each, k % 2 === 0);
  }
  if (floors > 1) { const y = each + 0.25, foot = Math.min(LOW, y - 1); for (const u of [u0 + 0.3, u0 + 0.75]) post(u, DEEP + 0.04, foot, y - foot); for (let r = foot + 0.2; r < y; r += 0.35) strip(u0 + 0.3, DEEP + 0.04, r, u0 + 0.8, DEEP + 0.04, r, 0.04); }
  return out;
}
