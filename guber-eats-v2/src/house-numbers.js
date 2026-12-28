/* What number a house has. Counted the way the city counts, from Broad Street north and south and from High Street east and west, but worked out here from the distance: none is the real address of the house. No rendering. */
const PER_METRE = 0.5, HIGH = { x: 0, lean: 0.15 }, LEAST = 11, HALVES = 0.06;
/** x, z: the door. n: the way it faces. seed: the building's own number, 0 to 1. */
export function numberOf(x, z, n, seed) {
  const alongNorth = Math.abs(n[0]) > Math.abs(n[1]), far = alongNorth ? Math.abs(z) : Math.abs(x - (HIGH.x + z * HIGH.lean)), even = alongNorth ? n[0] < 0 : n[1] > 0, raw = Math.max(LEAST, Math.round(far * PER_METRE)), num = raw % 2 === (even ? 0 : 1) ? raw : raw + 1;
  return String(num) + ((seed * 997) % 1 < HALVES ? 'h' : ''); // h: a half, for whoever rents the back
}
