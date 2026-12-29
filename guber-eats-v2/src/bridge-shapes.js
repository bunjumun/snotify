/* The two towers and the cables of the Lane Avenue Bridge, at full size, standing in the river beside the road deck. No rendering.
   Local x runs along the road. The find stands 16 m south of the middle of the road; y 0 is the water, the deck is 7 m up. */
const PALE = 0xd9d6cc, CABLE = 0xf0eee8, EDGE = 0xb9b6ac, TOP = 50, DECK = 7.2, MID = -16, SIDE = 12.6;
const REACH = [10, 18, 26, 34, 42, 50];
export function bridgeShapes({ box }) {
  const cable = (z, dir, d, i) => { const from = TOP - 3 - (REACH.length - 1 - i) * 3.4, drop = from - DECK, run = d * dir; return box(run / 2, (from + DECK) / 2, z, 0.2, Math.hypot(run, drop), 0.2, CABLE, 0, 0, Math.atan2(run, drop)); };
  const side = (z) => [box(0, TOP / 2, z, 2.2, TOP, 1.8, PALE), box(0, TOP + 0.4, z, 1.5, 0.8, 1.2, EDGE), box(0, 1, z, 4.4, 2, 3.4, EDGE), box(0, DECK - 0.5, z, 104, 0.9, 0.5, EDGE), ...[-1, 1].flatMap((dir) => REACH.map((d, i) => cable(z, dir, d, i)))];
  return { cabletowers: { size: () => 20, solid: () => null, make: () => [MID - SIDE, MID + SIDE].flatMap(side) } };
}
