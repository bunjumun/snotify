/* The HELL IS REAL billboard from the road to Cincinnati, moved into town along the freeways. The spots come from tools/billboards.mjs. No rendering here. */
export const SIZE = { w: 14, h: 7, leg: 3.2, legs: [-6, -2, 2, 6] };
export const BILLBOARDS = [
  { x: 179.7, z: -1053.3, h: 1.178 }, // North Third Street
  { x: 502.6, z: 1009.6, h: 0 }, // South 4th Street
  { x: 1374, z: -727.2, h: 4.32 }, // East Spring Street
  { x: 1037.2, z: -5295.8, h: 0.393 }, // Silver Drive
  { x: 472.5, z: -7654.6, h: 5.498 }, // East North Broadway
  { x: -1880.8, z: 1405.9, h: 0.393 }, // Thomas Avenue
  { x: 1086.3, z: -1829.4, h: 0.393 }, // Cleveland Avenue
];
/** Where the legs stand. */
export const legsOf = ({ x, z, h }) => SIZE.legs.map((o) => [x + Math.cos(h) * o, z - Math.sin(h) * o]);
/** Is there room for the whole board, legs and all? overDrop: true over water or a freeway cut. */
export function clear(x, z, h, city, overDrop = () => false) {
  for (let o = -SIZE.w / 2 - 1; o <= SIZE.w / 2 + 1; o += 1) { const px = x + Math.cos(h) * o, pz = z - Math.sin(h) * o; if (city.pointInBuilding(px, pz, 0, 1.5) || city.onStreet(px, pz, 2.5) || city.freeway?.at(px, pz) || overDrop(px, pz)) return false; } return true;
}
