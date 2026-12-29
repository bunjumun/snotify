/* Two bridges at full size, standing in the river beside the road deck: the towers and cables of Lane Avenue, and Main Street's single arch. No rendering.
   Local x runs along the road. The find stands 16 m south of the middle of the road; y 0 is the water, the deck is 7 m up. */
const PALE = 0xd9d6cc, CABLE = 0xf0eee8, EDGE = 0xb9b6ac, STEEL = 0xe4e2dc, TOP = 50, DECK = 7.2, MID = -16, SIDE = 12.6;
const REACH = [10, 18, 26, 34, 42, 50];
/* Main Street: one steel arch 122 m across, leaning 10 degrees, between the cars and a walking deck. How high it rises is an estimate. */
const HALF = 61, RISE = 21, LEAN = Math.tan(10 * Math.PI / 180), PARTS = 18, HANGERS = 13, WALK = 4.4;
export function bridgeShapes({ box }) {
  const cable = (z, dir, d, i) => { const from = TOP - 3 - (REACH.length - 1 - i) * 3.4, drop = from - DECK, run = d * dir; return box(run / 2, (from + DECK) / 2, z, 0.2, Math.hypot(run, drop), 0.2, CABLE, 0, 0, Math.atan2(run, drop)); };
  const side = (z) => [box(0, TOP / 2, z, 2.2, TOP, 1.8, PALE), box(0, TOP + 0.4, z, 1.5, 0.8, 1.2, EDGE), box(0, 1, z, 4.4, 2, 3.4, EDGE), box(0, DECK - 0.5, z, 104, 0.9, 0.5, EDGE), ...[-1, 1].flatMap((dir) => REACH.map((d, i) => cable(z, dir, d, i)))];
  const rib = (x) => { const y = DECK - 3 + (RISE + 3) * (1 - (x / HALF) ** 2); return { x, y, z: (y - DECK) * LEAN }; };
  const piece = (_, i) => { const a = rib(-HALF + (i * 2 * HALF) / PARTS), b = rib(-HALF + ((i + 1) * 2 * HALF) / PARTS), dx = b.x - a.x, dy = b.y - a.y; return box((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, Math.hypot(dx, dy) + 0.3, 1.5, 1.3, STEEL, 0, 0, Math.atan2(dy, dx)); };
  const hang = (x, to) => { const t = rib(x), dz = to - t.z, dy = t.y - DECK; return box(x, DECK + dy / 2, (to + t.z) / 2, 0.14, Math.hypot(dz, dy), 0.14, CABLE, Math.atan2(-dz, dy)); };
  const hangers = Array.from({ length: HANGERS }, (_, i) => (i - (HANGERS - 1) / 2) * 8).flatMap((x) => [hang(x, -2.6), hang(x, WALK - 1.4)]);
  const walk = [box(0, DECK - 0.35, WALK, 2 * HALF, 0.4, 3.4, EDGE), ...[-1.6, 1.6].map((z) => box(0, DECK + 0.9, WALK + z, 2 * HALF, 0.07, 0.07, STEEL)), ...Array.from({ length: 16 }, (_, i) => box(-HALF + 4 + i * 7.6, DECK + 0.4, WALK + 1.6, 0.07, 1, 0.07, STEEL)), ...[-HALF, HALF].map((x) => box(x, 1.6, 1, 3, 5.6, 7, EDGE))];
  return { leanarch: { size: () => 20, solid: () => null, make: () => [...Array.from({ length: PARTS }, piece), ...hangers, ...walk] }, cabletowers: { size: () => 20, solid: () => null, make: () => [MID - SIDE, MID + SIDE].flatMap(side) } };
}
