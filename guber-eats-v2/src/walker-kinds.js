/* What the people on the sidewalk are up to, by decade. Which one somebody is follows from their number, so nothing random moves. */
import { box, ball, cyl } from './local-shapes.js';
import { MORE_KINDS } from './walker-more.js';

const DARK = 0x1c1c20, WOOD = 0x8a4b2a, Q = Math.PI / 2, wheel = (x, z, r = 0.12) => cyl(x, r, z, r, r, 0.05, DARK, 0, 0, Q);
const dog = (c, k = 1) => [box(0, 0.42 * k, 0, 0.22 * k, 0.24 * k, 0.62 * k, c), box(0, 0.6 * k, 0.38 * k, 0.19 * k, 0.2 * k, 0.24 * k, c), box(0, 0.56 * k, 0.54 * k, 0.1 * k, 0.1 * k, 0.14 * k, DARK), box(0, 0.6 * k, -0.4 * k, 0.05 * k, 0.26 * k, 0.05 * k, c, -0.5), ...[-0.08, 0.08].flatMap((x) => [-0.22, 0.22].map((z) => box(x * k, 0.16 * k, z * k, 0.07 * k, 0.32 * k, 0.07 * k, c))), ...[-0.07, 0.07].map((x) => box(x * k, 0.73 * k, 0.34 * k, 0.05 * k, 0.1 * k, 0.05 * k, DARK))];
const OF = 180;
/** share: how many in OF. pace: times a normal walk. at: where the thing is, [sideways, ahead], in metres. up: carried, so it falls when they do. */
export const KINDS = [
  { id: 'dog', share: 7, at: [0.55, 0.9], shape: [...dog(0xa8743c), cyl(-0.25, 0.8, -0.35, 0.012, 0.012, 1.05, DARK, 0.75, 0, 0.45)] },
  { id: 'small dog', share: 4, at: [0.45, 0.8], shape: [...dog(0xefe6d4, 0.55), cyl(-0.2, 0.62, -0.35, 0.012, 0.012, 1.15, 0xb3202c, 0.75, 0, 0.35)] },
  { id: 'jogger', share: 7, pace: 2.3, at: [0, 0], up: true, shape: [box(0, 1.76, 0, 0.36, 0.06, 0.36, 0xff5a2a)] },
  { id: 'guitar', share: 7, at: [0, -0.26], up: true, shape: [box(0, 1.02, 0, 0.42, 0.52, 0.15, DARK), box(0, 1.38, 0, 0.32, 0.3, 0.15, DARK), box(0, 1.78, 0, 0.13, 0.6, 0.1, DARK), box(0, 1.1, -0.085, 0.2, 0.13, 0.01, 0xf2c230)] },
  { id: 'amp', share: 3, pace: 0.6, at: [0, 0.62], shape: [box(0, 0.55, 0, 0.62, 0.62, 0.36, 0x2a2a2e), box(0, 0.5, 0.185, 0.52, 0.42, 0.02, 0x8d8168), box(0, 0.8, 0.185, 0.52, 0.08, 0.02, 0xd9d2bf), box(0, 0.2, 0, 0.66, 0.05, 0.42, 0xb3202c), wheel(-0.3, -0.14), wheel(0.3, -0.14), box(0, 0.8, -0.27, 0.5, 1.1, 0.04, 0xb3202c, 0.2)] },
  { id: 'drums', share: 2, pace: 0.55, at: [0, 0.75], shape: [cyl(0, 0.62, 0, 0.36, 0.36, 0.42, 0x2f6f8f, Q), cyl(0, 0.62, 0.215, 0.33, 0.33, 0.01, 0xf2ead6, Q), box(0, 0.2, 0, 0.7, 0.05, 0.6, DARK), wheel(-0.33, -0.2), wheel(0.33, -0.2), wheel(-0.33, 0.2), wheel(0.33, 0.2)] },
  { id: 'stroller', share: 4, pace: 0.85, at: [0, 0.75], shape: [box(0, 0.62, 0.05, 0.42, 0.28, 0.62, 0x3b6b63), ball(0, 0.86, -0.12, 0.24, 1, 0x2b5049), box(0, 0.88, -0.45, 0.42, 0.04, 0.36, DARK, -0.5), wheel(-0.22, -0.2, 0.15), wheel(0.22, -0.2, 0.15), wheel(0, 0.36)] },
  { id: 'pizza', share: 3, at: [0, 0.4], up: true, shape: [0, 1, 2].map((i) => box(0, 1.12 + i * 0.055, 0, 0.44, 0.045, 0.44, i % 2 ? 0xe9dcc0 : 0xf4ead2)) },
  { id: 'boombox', share: 8, from: 1990, to: 1999, at: [0.32, 0], up: true, shape: [box(0, 1.62, 0, 0.2, 0.32, 0.66, 0x3a3c42), ...[-0.2, 0.2].map((z) => cyl(0.11, 1.6, z, 0.11, 0.11, 0.02, 0x9aa0a6, 0, 0, Q)), box(0, 1.82, 0, 0.04, 0.04, 0.5, 0x9aa0a6)] },
  { id: 'discs', share: 6, from: 2000, to: 2009, at: [0, 0.34], up: true, shape: [box(0, 1.16, 0, 0.3, 0.3, 0.09, 0x27408f), box(0, 1.16, 0.05, 0.2, 0.2, 0.01, 0xdfe6ee)] },
  { id: 'bike', share: 4, pace: 3, at: [0, 0.1], up: true, shape: [...[-0.55, 0.6].map((z) => cyl(0, 0.34, z, 0.33, 0.33, 0.05, DARK, 0, 0, Q)), box(0, 0.62, 0, 0.05, 0.05, 0.95, 0x2f8f6f), box(0, 0.5, 0.32, 0.05, 0.62, 0.05, 0x2f8f6f, 0.55), box(0, 0.98, 0.45, 0.5, 0.05, 0.05, DARK), box(0, 0.84, -0.22, 0.2, 0.07, 0.28, DARK)] },
  { id: 'rental scooter', share: 5, from: 2018, pace: 3, at: [0, 0.18], up: true, shape: [box(0, 0.12, 0, 0.18, 0.07, 0.95, 0xe9edf0), cyl(0, 0.1, 0.5, 0.1, 0.1, 0.06, DARK, 0, 0, Q), cyl(0, 0.1, -0.48, 0.1, 0.1, 0.06, DARK, 0, 0, Q), box(0, 0.62, 0.44, 0.06, 1.05, 0.06, 0x35c96b, -0.1), box(0, 1.14, 0.38, 0.48, 0.05, 0.05, DARK)] },
  { id: 'tote', share: 6, from: 2010, at: [0.34, 0], up: true, shape: [box(0, 0.86, 0, 0.08, 0.36, 0.34, 0xeae0c8), box(0, 1.2, 0, 0.03, 0.36, 0.2, 0xeae0c8), box(0.045, 0.86, 0, 0.01, 0.14, 0.2, 0x4a7a5c)] },
  { id: 'record', share: 5, from: 2010, at: [0.33, 0.05], up: true, shape: [box(0, 1, 0, 0.03, 0.34, 0.34, 0xc9503a), box(0.02, 1, 0, 0.01, 0.2, 0.2, 0xf2d7a0)] },
  { id: 'delivery', share: 5, from: 2020, pace: 1.5, at: [0, -0.32], up: true, shape: [box(0, 1.24, 0, 0.5, 0.5, 0.4, 0x35c96b), box(0, 1.24, -0.205, 0.3, 0.16, 0.01, 0xffffff)] },
  { id: 'upright', share: 2, pace: 0.6, at: [0.5, 0], shape: [ball(0, 0.62, 0, 0.36, 1.2, WOOD), ball(0, 1.12, 0, 0.27, 1.2, WOOD), box(0, 1.7, 0, 0.07, 0.8, 0.06, DARK), box(0, 2.14, 0, 0.1, 0.16, 0.12, WOOD), cyl(0, 0.1, 0, 0.015, 0.015, 0.2, 0xb4bcc4)] },
  { id: 'chair', share: 2, pace: 0.7, at: [0, 0.1], up: true, shape: [box(0, 1.95, 0, 0.5, 0.07, 0.5, WOOD), box(0, 1.72, -0.23, 0.5, 0.5, 0.05, WOOD), ...[-0.2, 0.2].flatMap((x) => [-0.2, 0.2].map((z) => box(x, 2.2, z, 0.05, 0.46, 0.05, WOOD)))] },
  { id: 'balloons', share: 2, at: [0.35, 0], up: true, shape: [[0, 2.5, 0, 0xb3202c], [0.2, 2.75, 0.1, 0xf2c62e], [-0.12, 2.85, -0.1, 0x3f9fd0]].flatMap(([x, y, z, c]) => [ball(x, y, z, 0.17, 1.2, c), cyl(x / 2, (y + 0.9) / 2 + 0.1, z / 2, 0.006, 0.006, y - 1, 0xdfe3e6, 0, 0, -x * 0.5)]) },
  { id: 'cake', share: 2, pace: 0.6, at: [0, 0.42], up: true, shape: [cyl(0, 1.08, 0, 0.27, 0.27, 0.03, 0xdfe3e6), cyl(0, 1.2, 0, 0.22, 0.22, 0.2, 0xf08fb4), cyl(0, 1.36, 0, 0.14, 0.14, 0.14, 0xfff6df), ...[-0.07, 0, 0.07].map((x) => cyl(x, 1.49, 0, 0.012, 0.012, 0.12, 0x3f9fd0))] },
  { id: 'horn', share: 2, at: [0, 0.4], up: true, shape: [cyl(0, 1.52, 0, 0.025, 0.025, 0.6, 0xd9b04a, Q), cyl(0, 1.52, 0.34, 0.03, 0.13, 0.16, 0xd9b04a, -Q), box(0, 1.47, 0.02, 0.05, 0.16, 0.16, 0xd9b04a)] },
  { id: 'ladder', share: 2, pace: 0.7, at: [0.3, 0], up: true, shape: [...[-0.09, 0.09].map((y) => box(0, 1.45 + y * 1.6, 0, 0.05, 0.05, 2.8, 0xc9a26b)), ...[-1.1, -0.7, -0.3, 0.1, 0.5, 0.9].map((z) => box(0, 1.45, z, 0.03, 0.3, 0.04, 0xc9a26b))] },
  { id: 'board', share: 5, from: 1990, to: 2004, at: [0.32, 0], up: true, shape: [box(0, 0.98, 0, 0.04, 0.22, 0.82, 0x2f6b46), ...[-0.25, 0.25].flatMap((z) => [-0.07, 0.07].map((y) => cyl(0.05, 0.98 + y, z, 0.035, 0.035, 0.04, 0xf2f0ea, 0, 0, Q)))] },
  { id: 'headphones', share: 5, from: 1990, to: 2005, at: [0, 0], up: true, shape: [box(0, 1.8, 0, 0.32, 0.03, 0.05, DARK), ...[-0.17, 0.17].map((x) => cyl(x, 1.66, 0, 0.07, 0.07, 0.05, 0xe8742a, 0, 0, Q)), box(0.24, 0.95, 0, 0.06, 0.15, 0.11, 0xf2c62e)] },
  { id: 'little tv', share: 4, from: 1990, to: 1999, pace: 0.7, at: [0, 0.4], up: true, shape: [box(0, 1.15, 0, 0.5, 0.42, 0.4, 0x3a2f28), box(-0.05, 1.16, 0.21, 0.34, 0.3, 0.01, 0x7fb8d8), box(-0.1, 1.5, 0, 0.01, 0.4, 0.01, 0xb4bcc4, 0, 0, 0.4), box(0.1, 1.5, 0, 0.01, 0.4, 0.01, 0xb4bcc4, 0, 0, -0.4)] },
  { id: 'trucker', share: 5, from: 2000, to: 2009, at: [0, 0.02], up: true, shape: [ball(0, 1.8, 0, 0.17, 0.75, 0xf2f0ea), box(0, 1.79, 0.2, 0.24, 0.03, 0.18, 0xb3202c), box(0, 1.86, 0.13, 0.2, 0.13, 0.05, 0xb3202c)] },
  { id: 'plastic guitar', share: 4, from: 2005, to: 2012, at: [0, 0.25], up: true, shape: [box(0, 1.05, 0, 0.42, 0.28, 0.06, DARK), box(0.42, 1.2, 0, 0.5, 0.06, 0.05, DARK, 0, 0, 0.35), ...[[0.28, 0x4fc07a], [0.36, 0xe4574f], [0.44, 0xf2c62e], [0.52, 0x3f9fd0]].map(([x, c]) => box(x, 1.15 + (x - 0.28) * 0.37, 0.035, 0.05, 0.05, 0.02, c))] },
  { id: 'selfie', share: 5, from: 2012, to: 2019, pace: 0.6, at: [0.25, 0.3], up: true, shape: [cyl(0, 1.75, 0.3, 0.012, 0.012, 1, 0xb4bcc4, 1), box(0, 2.03, 0.72, 0.09, 0.17, 0.02, DARK)] },
  { id: 'bread', share: 3, from: 2020, at: [0, 0.38], up: true, shape: [ball(0, 1.18, 0, 0.2, 0.65, 0xc58a45), box(0, 1.08, 0, 0.44, 0.03, 0.34, 0xf0e8d6), box(0, 1.3, 0, 0.2, 0.01, 0.03, 0xf4e2bc, 0, 0.5)] },
  ...MORE_KINDS,
];
const open = (k, decade) => (k.from ?? 0) <= decade + 9 && (k.to ?? 9999) >= decade;
/** Person number n, any whole number. Null: just walking. */
export function kindOf(n, decade) { let r = (n * 37 + 11) % OF; for (const k of KINDS) { if (!open(k, decade)) continue; r -= k.share; if (r < 0) return k; } return null; }
