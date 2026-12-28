/* Who is waiting outside a venue that is open this decade, and what they are waiting with. Local metres: x along the wall, z out to the street, the door at 0. The people are made up. No rendering. */
import { ball, box, cyl, person, reaching } from './local-shapes.js';
import { mulberry32 } from './util.js';

const DARK = 0x17181b, WHITE = 0xf2f0ea, RED = 0xb3202c, GOLD = 0xd9b04a, STEEL = 0x9aa3aa, WOOD = 0x8a5a34, GLOW = 0xdff4ff, Q = Math.PI / 2;
const WEAR = { 1990: [0x7a2f2a, 0x2f4a36, 0x24262b, 0x5a4a38, 0x3a4f78, 0x8a6a3a], 2000: [0x24262b, 0xe86fa8, 0x3f7a4a, 0x6a6a70, 0xb3402c, 0x27508f], 2010: [0x6a7a5a, 0xd9b04a, 0x24262b, 0x8c4a38, 0x9fb4c4, 0x46505c], 2020: [0x24262b, 0xc9b8a0, 0x7a6aa0, 0x5f86a0, 0xe8742a, 0x3f7a4a] };
export const LINE = { gap: 0.72, apart: 1.85 /* 2020s: six feet, on dots */, out: 0.75, least: 3, most: 9 };
const solo = (x, z, h, make) => ({ x, z, h, make }), still = (make) => solo(0, 0, 0, make);
/** Things to hold, for somebody at 0,0 looking along z. */
const HOLD = {
  smoke: [cyl(0.29, 1.21, 0.56, 0.012, 0.012, 0.12, WHITE, Q), ball(0.29, 1.21, 0.63, 0.018, 1, 0xff5a36), ball(0.34, 1.5, 0.62, 0.07, 1, 0xc9ccd0), ball(0.42, 1.75, 0.6, 0.1, 1, 0xc9ccd0)],
  phone: [box(0.29, 1.22, 0.55, 0.08, 0.15, 0.012, DARK, -0.5), box(0.29, 1.225, 0.54, 0.07, 0.13, 0.012, GLOW, -0.5)],
  flip: [box(0.3, 1.52, 0.06, 0.05, 0.16, 0.09, STEEL)],
  guitar: [box(0, 1.15, -0.27, 0.4, 0.95, 0.16, DARK), box(0, 1.8, -0.27, 0.16, 0.5, 0.12, DARK)],
};
const HELD = { 1990: ['smoke', 'smoke', 'guitar', null, null], 2000: ['smoke', 'flip', 'guitar', null], 2010: ['phone', 'phone', 'guitar', null], 2020: ['phone', 'phone', 'phone', null] };
const fan = (rng, decade, x, h) => { const c = WEAR[decade][Math.floor(rng() * 6)], held = HELD[decade][Math.floor(rng() * HELD[decade].length)], k = 0.92 + rng() * 0.14, front = held === 'smoke' || held === 'phone', arms = held === 'flip' ? [0.15, 2.6] : [0.15, 0.15]; return solo(x, LINE.out + (rng() - 0.5) * 0.24, h + (rng() - 0.5) * 0.9, () => [...(front ? reaching(person(0, 0, 0, c), null, 1.1) : person(0, 0, 0, c, { arms, k })), ...(HOLD[held] || [])]); };
/** What stands by the door itself. */
const DOOR = {
  1990: () => [cyl(0.95, 0.35, 0.3, 0.2, 0.2, 0.7, DARK), cyl(0.95, 0.71, 0.3, 0.17, 0.17, 0.03, 0xc9b48a)],
  2000: () => [box(0.95, 0.5, 0.55, 0.6, 1, 0.04, DARK, -0.15), ...[0.75, 0.6, 0.45].map((y, i) => box(0.95, y, 0.61 - i * 0.02, 0.42 - i * 0.08, 0.06, 0.02, [GOLD, WHITE, RED][i], -0.15))],
  2010: () => [...[0.7, 1.7].flatMap((x) => [cyl(x, 0.5, 0.9, 0.03, 0.03, 1, GOLD), cyl(x, 0.02, 0.9, 0.15, 0.15, 0.04, GOLD)]), box(1.2, 0.85, 0.9, 1, 0.07, 0.07, RED)],
  2020: () => [box(0.95, 0.95, 0.5, 0.5, 0.65, 0.03, WHITE), box(0.95, 0.35, 0.5, 0.04, 0.7, 0.04, DARK), ...Array.from({ length: 25 }, (_, i) => i).filter((i) => (i * 7 + (i >> 1)) % 3).map((i) => box(0.79 + (i % 5) * 0.08, 1.12 - Math.floor(i / 5) * 0.08, 0.52, 0.07, 0.07, 0.01, DARK))],
};
/** The line outside venue v: a list of {x, z, h, make}. room: metres of wall on the side the line runs to. */
export function lineAt(v, decade, room) {
  const rng = mulberry32(v.id * 7919 + decade), step = decade === 2020 ? LINE.apart : LINE.gap, want = LINE.least + Math.floor(rng() * (LINE.most - LINE.least + 1)), n = Math.min(want, Math.max(0, Math.floor((room - 1.4) / step))), out = [still(DOOR[decade])];
  out.push(solo(0.45, 0.45, 0.35, () => [...person(0, 0, 0, DARK, { arms: [0.3, 0.9], wide: 1.15 }), box(0.5, 1.15, 0.12, 0.2, 0.28, 0.02, WHITE, -0.5)]));
  for (let i = 0; i < n; i += 1) { const x = -0.7 - i * step; out.push(fan(rng, decade, x, Q)); if (decade === 2020) out.push(solo(x, LINE.out, 0, () => [cyl(0, 0.045, 0, 0.26, 0.26, 0.03, GOLD)])); else if (i % 3 === 2 && rng() < 0.5) out.push(solo(x + 0.3, LINE.out + 0.75, 0, () => [cyl(0, 0.06, 0, 0.035, 0.035, 0.12, i % 2 ? RED : STEEL)])); }
  return out;
}
