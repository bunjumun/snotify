/* The tiny things on the sidewalk: gum, picks, chalk, names in the cement. Worked out from the street alone, so a square of sidewalk always has the same gum. No rendering. */
import { mulberry32 } from './util.js';

/** w, h in metres; wild: any way round; n: how many in a deck. The last eight change with the decade. */
export const TINY = [
  { id: 'gum', w: 0.9, h: 0.9, wild: 1, n: 9 }, { id: 'pick', w: 0.2, h: 0.2, wild: 1, n: 3 }, { id: 'penny', w: 0.17, h: 0.17, wild: 1, n: 3 }, { id: 'cap', w: 0.17, h: 0.17, wild: 1, n: 3 },
  { id: 'ants', w: 0.8, h: 0.5, wild: 1, n: 3 }, { id: 'hop', w: 0.75, h: 3, n: 3 }, { id: 'initials', w: 0.9, h: 0.7, n: 4 }, { id: 'hands', w: 0.7, h: 0.5, n: 3 },
  { id: 'paws', w: 0.6, h: 1.3, n: 3 }, { id: 'stamp', w: 0.8, h: 0.55, n: 4 }, { id: 'crack', w: 1.4, h: 1, wild: 1, n: 6 }, { id: 'utility', w: 1, h: 1, n: 4 },
  { id: 'cone', w: 0.5, h: 0.5, wild: 1, n: 2 }, { id: 'snail', w: 0.8, h: 0.35, wild: 1, n: 2 }, { id: 'key', w: 0.22, h: 0.22, wild: 1, n: 2 }, { id: 'receipt', w: 0.2, h: 0.45, wild: 1, n: 3 },
  { id: 'chalkcat', w: 0.9, h: 0.9, n: 2 }, { id: 'rainbow', w: 1.4, h: 0.8, n: 2 }, { id: 'mic', w: 0.35, h: 0.9, wild: 1, n: 1 }, { id: 'leaf', w: 0.4, h: 0.4, wild: 1, n: 5 },
  { id: 'band', w: 1.1, h: 0.7, n: 3 }, { id: 'worm', w: 0.35, h: 0.2, wild: 1, n: 2 }, { id: 'fry', w: 0.4, h: 0.4, wild: 1, n: 2 }, { id: 'weed', w: 0.5, h: 0.5, wild: 1, n: 5 },
  ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ id: `then${i}`, w: 1.1, h: 0.8, n: 2 })),
];
/** Written on the ground: five in chalk, two scratched in wet cement, one stenciled. A slash starts a new line. */
export const GROUND_WORDS = {
  1990: ['GRUNGE/IS/DEAD', 'BIKES > CARS', 'TAPE TRADE/SAT 2 PM', 'KEITH/OWES ME/$4', 'WATCH YOUR/PAGER', 'T + K/1994', 'WE WERE/ALL HERE/’96', 'NO/LOITERING/PLEASE LOITER'],
  2000: ['Y2K/DID NOTHING', 'CREW/STEW', 'MY OTHER/SIDEWALK IS/ON DIAL UP', 'BASEMENT/SHOW ↑', 'EMO/KIDS/CROSSING', 'B + M/’03', 'DRUMMER/WANTED/2005', 'POST/NO/BLOGS'],
  2010: ['LIVE/LAUGH/LEASE', 'FREE/PICKLE/1 BLOCK', 'THIS SQUARE/IS A POP UP', 'KALE/YES', '#SIDEWALK', 'A + A/2014', 'POURED/BY AN/INTERN 2016', 'PLEASE/CURB YOUR/STARTUP'],
  2020: ['WAVE AT/YOUR/NEIGHBOR', 'STAND HERE/AND SIGH', 'BE KIND/OR BE/ON MUTE', 'MASK UP/ROCK OUT', '1 STAR/SIDEWALK', 'J + J/2021', 'RENT WAS/DUE HERE/2023', 'SCAN/TO/WALK'],
};
const DECK = TINY.flatMap((t, i) => Array(t.n).fill(i)), STEP = 13, END = 7, SPREAD = 0.55, OUT = 1.35;
/** Every tiny thing along a street with sidewalks: {tile, x, z, h}. Read from the road. */
export function tinyOf(st) {
  if (st.cls === 3 || st.length < END * 2) return []; const [x0, z0] = st.pts[0], rng = mulberry32((Math.round(x0 * 10) * 83492791) ^ (Math.round(z0 * 10) * 19349663) ^ Math.round(st.length * 11)), out = [];
  for (let d = END + rng() * STEP; d < st.length - END; d += STEP * (0.4 + rng() * 1.2)) { const p = st.at(d), side = rng() < 0.5 ? -1 : 1, off = side * (st.width / 2 + OUT + (rng() - 0.5) * 2 * SPREAD), tile = DECK[Math.floor(rng() * DECK.length)]; out.push({ tile, x: p.x - Math.cos(p.h) * off, z: p.z + Math.sin(p.h) * off, h: TINY[tile].wild ? rng() * 6.283 : p.h + (side > 0 ? -Math.PI / 2 : Math.PI / 2) }); }
  return out;
}
