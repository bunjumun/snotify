/* How the van gets fixed after you hit things: no money, only tape. need: how many hard knocks this run (a highrise counts for two). No rendering.
   x is out from the middle of the van, y up from the ground, z toward the nose, metres. side() mirrors nothing: + is the driver's right as seen from behind. */
import { ball, box, cyl, ring } from './local-shapes.js';

const DARK = 0x2b2d31, TAPE = 0xb4bcc4, WHITE = 0xf0e8d6, RED = 0xc4333b, GOLD = 0xe8b23a, WOOD = 0xb98850, RUST = 0x8a4a28, SKIN = 0xe8b48a, PINK = 0xe86fa8, BLUE = 0x2f62b5, Q = Math.PI / 2, OUT = 1.012;
const flat = (s, y, z, h, l, c, r = 0, d = 0) => box(s * (OUT + d), y, z, 0.018, h, l, c, r), row = (n, f) => Array.from({ length: n }, (_, i) => f(i)).flatMap((l) => (Array.isArray(l[0]) ? l : [l]));
export const WEAR = [
  { need: 1, name: 'A scrape', line: 'It will buff out. You do not own a buffer', make: () => row(3, (i) => flat(1, 1.02 + i * 0.05, 0.1 - i * 0.12, 0.018, 1.1 - i * 0.2, WHITE, 0.04)) },
  { need: 3, name: 'Duct tape', line: 'The good kind. Eleven dollars a roll now', make: () => [flat(-1, 1.05, 0.2, 0.08, 0.7, TAPE, 0.7), flat(-1, 1.05, 0.2, 0.08, 0.7, TAPE, -0.7, 0.004)] },
  { need: 5, name: 'A big bandage', line: 'It is a real one. The drummer had it on him', make: () => [flat(1, 1.25, -0.75, 0.2, 0.75, SKIN, 0.35), flat(1, 1.25, -0.75, 0.2, 0.24, 0xf2cdb0, 0.35, 0.006), ...row(6, (i) => flat(1, 1.25 + (i % 2 ? 0.04 : -0.04) + (i < 3 ? 0.1 : -0.1), -0.75 + (i < 3 ? -0.29 : 0.22) + (i % 3) * 0.035, 0.02, 0.02, RUST, 0, 0.008))] },
  { need: 8, name: 'Zip ties', line: 'The bumper is now decorative', make: () => row(5, (i) => [cyl(-0.8 + i * 0.4, 0.44, 2.56, 0.13, 0.13, 0.02, DARK, 0, 0, Q), box(-0.8 + i * 0.4, 0.62, 2.62, 0.02, 0.24, 0.015, DARK, 0.3, 0, (i % 2 ? 1 : -1) * 0.4)]) },
  { need: 11, name: 'A door off another van', line: 'It was red. It is still red. It was four dollars', make: () => [flat(-1, 1.02, -0.62, 0.72, 0.95, RED), flat(-1, 1.02, -0.14, 0.72, 0.03, DARK, 0, 0.004), flat(-1, 1.02, -1.1, 0.72, 0.03, DARK, 0, 0.004), flat(-1, 1.12, -0.28, 0.04, 0.16, TAPE, 0, 0.02)] },
  { need: 14, name: 'Plywood', line: 'Matches the kick drum', make: () => [flat(1, 1.06, 0.45, 0.62, 0.66, WOOD, 0.05), ...[-1, 1].flatMap((a) => [-1, 1].map((b) => flat(1, 1.06 + a * 0.26, 0.45 + b * 0.28, 0.04, 0.04, DARK, 0, 0.01)))] },
  { need: 18, name: 'A pizza box', line: 'Structural. Large, no olives', make: () => [flat(-1, 1.3, 0.75, 0.5, 0.5, WOOD, 0.2), flat(-1, 1.3, 0.75, 0.3, 0.3, RED, 0.2, 0.004), flat(-1, 1.56, 0.75, 0.07, 0.3, TAPE, 0.2, 0.008), flat(-1, 1.04, 0.75, 0.07, 0.3, TAPE, 0.2, 0.008)] },
  { need: 22, name: 'Rust, blooming', line: 'It is not a hole. It is a vent', make: () => row(9, (i) => flat(1, 0.98 + (i * 0.37) % 0.3, -0.35 + (i * 0.53) % 0.7, 0.05 + (i % 3) * 0.05, 0.06 + (i % 4) * 0.04, i % 2 ? RUST : 0x6a3820, i, 0.003 + i * 0.0006)) },
  { need: 26, name: 'Googly eyes', line: 'Over the headlights. The van can see what you did', make: () => [-1, 1].flatMap((s) => [cyl(s * 0.68, 1.12, 2.5, 0.19, 0.19, 0.05, WHITE, Q), cyl(s * 0.68 + 0.05, 1.07, 2.535, 0.09, 0.09, 0.03, DARK, Q)]) },
  { need: 31, name: 'A record, for a hubcap', line: 'It was the second copy. It was nobody’s favorite', make: () => [cyl(1.23, 0.5, 1.55, 0.4, 0.4, 0.03, DARK, 0, 0, Q), cyl(1.25, 0.5, 1.55, 0.14, 0.14, 0.03, GOLD, 0, 0, Q)] },
  { need: 36, name: 'Knitting', line: 'Somebody in Clintonville got to it overnight', make: () => row(6, (i) => box(-0.72 + i * 0.29, 0.46, -2.6, 0.29, 0.24, 0.26, [PINK, GOLD, BLUE, WHITE, RED, 0x3f9fa8][i])) },
  { need: 42, name: 'More tape', line: 'At this point the van is a tape with a van in it', make: () => [...row(4, (i) => flat(1, 0.92 + i * 0.13, -1.0 + i * 0.35, 0.09, 1.2, TAPE, (i - 1.5) * 0.3, 0.02 + i * 0.002)), ...row(4, (i) => flat(-1, 0.92 + i * 0.13, 0.4 - i * 0.35, 0.09, 1.2, TAPE, (1.5 - i) * 0.3, 0.02 + i * 0.002))] },
  { need: 50, name: 'A ribbon', line: 'Fifty. The van won a prize. There is no prize', make: () => [ring(0, 1.13, 2.49, 0.13, 0.05, BLUE), ball(0, 1.13, 2.5, 0.1, 1, GOLD), box(-0.07, 0.94, 2.5, 0.07, 0.3, 0.02, BLUE, 0, 0, 0.15), box(0.07, 0.94, 2.5, 0.07, 0.3, 0.02, BLUE, 0, 0, -0.15)] },
];
const TOWER = 2;
/** knocks: hard hits since you started driving. towers: highrises this run, which a save remembers. */
export const wornBy = (knocks, towers) => { const n = Math.max(knocks, towers * TOWER); return WEAR.filter((w) => w.need <= n); };
