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
  /* says: which pair of billboard-words.js */
  { x: 564.5, z: -5877, h: 1.963, says: 0 }, // Beulah Road
  { x: 464.8, z: -6847.3, h: 5.105, says: 1 }, // Silver Drive
  { x: 1103.8, z: -1079.4, h: 2.749, says: 2 }, // Jack Gibbs Boulevard
  { x: -1478.7, z: 741, h: 1.571, says: 3 }, // South Sandusky Street
  { x: -742.9, z: -1193.7, h: 5.89, says: 4 }, // Neil Avenue
  { x: 1253, z: 779.1, h: 2.749, says: 5 }, // East Fulton Street
  { x: 1301.9, z: -3537.8, h: 4.32, says: 6 }, // East 11th Avenue
  { x: -1212.6, z: -1223.8, h: 5.89, says: 7 }, // Vine Street
  { x: 1331.2, z: -4248.6, h: 5.105, says: 8 }, // East 17th Avenue
  { x: 1351.6, z: -2647.5, h: 1.571, says: 9 }, // East 5th Avenue
  { x: -128.8, z: 1018.5, h: 0, says: 10 }, // West Fulton Street
  { x: -1756.6, z: -344.2, h: 3.534, says: 11 }, // Rickenbacker Drive
  { x: 1275.1, z: -3102.9, h: 1.571, says: 12 }, // Cleveland Avenue
  { x: -1870.8, z: -880.4, h: 4.712, says: 13 }, // Twin Rivers Drive
];
/** Where the legs stand. */
export const legsOf = ({ x, z, h }) => SIZE.legs.map((o) => [x + Math.cos(h) * o, z - Math.sin(h) * o]);
/** Is there room for the whole board, legs and all? overDrop: true over water or a freeway cut. */
export function clear(x, z, h, city, overDrop = () => false) {
  for (let o = -SIZE.w / 2 - 1; o <= SIZE.w / 2 + 1; o += 1) { const px = x + Math.cos(h) * o, pz = z - Math.sin(h) * o; if (city.pointInBuilding(px, pz, 0, 1.5) || city.onStreet(px, pz, 2.5) || city.freeway?.at(px, pz) || overDrop(px, pz)) return false; } return true;
}
