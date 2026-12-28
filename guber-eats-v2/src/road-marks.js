/* What is on the road itself: potholes, patches, manholes, chalk, tire marks. Worked out from the street alone, so the same street always has the same potholes. No rendering. */
import { laneOffsets } from './roads.js';
import { MORE_MARKS } from './road-pictures-more.js';
import { THIRD_MARKS } from './road-pictures-third.js';
import { mulberry32 } from './util.js';

/** Tiles of the sheet. The last four change with the decade. size: metres. wild: any way round. weight: how many in a deck for a street, and for an alley. */
export const MARKS = [
  { id: 'pothole', w: 1.5, h: 1.2, wild: 1, street: 8, alley: 12 }, { id: 'patch', w: 2.4, h: 1.8, street: 6, alley: 3 }, { id: 'manhole', w: 0.95, h: 0.95, wild: 1, street: 13, alley: 3 }, { id: 'snakes', w: 3, h: 3, wild: 1, street: 6, alley: 3 },
  { id: 'skid', w: 1.9, h: 5, street: 4, alley: 2 }, { id: 'oil', w: 1.3, h: 1.3, wild: 1, street: 4, alley: 5 }, { id: 'dig', w: 1.8, h: 1.8, street: 3, alley: 1 }, { id: 'leaves', w: 2.2, h: 1.6, wild: 1, street: 4, alley: 6 },
  { id: 'grate', w: 0.7, h: 1.1, street: 3, alley: 1 }, { id: 'pizza', w: 0.6, h: 0.6, wild: 1, street: 1, alley: 2 }, { id: 'glove', w: 0.5, h: 0.5, wild: 1, street: 1, alley: 1 }, { id: 'hopscotch', w: 1.1, h: 4.2, street: 1, alley: 2 },
  { id: 'era0', w: 1.6, h: 1.6, street: 2, alley: 2 }, { id: 'era1', w: 1.6, h: 1.6, street: 1, alley: 2 }, { id: 'era2', w: 0.9, h: 0.9, wild: 1, street: 2, alley: 2 }, { id: 'era3', w: 1.6, h: 1.6, street: 1, alley: 1 },
  ...MORE_MARKS, ...THIRD_MARKS,
];
const EVERY = { street: 18, alley: 22 }, END = 9; // metres from one to the next; none on a crossing
const DECKS = Object.fromEntries(['street', 'alley'].map((k) => [k, MARKS.flatMap((m, i) => Array(m[k] || 0).fill(i))]));
const seedOf = (st) => { const [x, z] = st.pts[0]; return (Math.round(x * 10) * 73856093) ^ (Math.round(z * 10) * 19349663) ^ Math.round(st.length * 7); };

/** Every mark of a street: {tile, x, z, h}. */
export function marksOf(st) {
  const rng = mulberry32(seedOf(st)), alley = st.cls === 3, kind = alley ? 'alley' : 'street', deck = DECKS[kind], step = EVERY[kind], lanes = alley ? [0] : [...laneOffsets(st, 1), ...laneOffsets(st, -1).map((o) => -o)], out = [];
  for (let d = END + rng() * step; d < st.length - END; d += step * (0.4 + rng() * 1.2)) { const p = st.at(d), tile = deck[Math.floor(rng() * deck.length)], off = (lanes[Math.floor(rng() * lanes.length)] || 0) + (rng() - 0.5) * 1.1; out.push({ tile, x: p.x - Math.cos(p.h) * off, z: p.z + Math.sin(p.h) * off, h: MARKS[tile].wild ? rng() * 6.283 : p.h + (off < 0 ? Math.PI : 0) }); }
  return out;
}
