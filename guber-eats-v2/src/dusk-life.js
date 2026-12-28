/* Who comes out at sundown: fireflies over the grass, bats round the street lamps, geese going home in a V, and in the 2020s small drones with somebody's dinner. No rendering here. */
export const FLIES = 280, BATS = 26, GEESE = 26, DRONES = 5, BOX = 64, CLEAR = /clear|fog/;
const wrap = (v, mid, size) => v - Math.round((v - mid) / size) * size, frac = (v) => v - Math.floor(v), noise = (n) => frac(Math.sin(n * 127.1 + 3.7) * 43758.5453);

/** Firefly i near the camera at time t: x, z, height over the grass, and how bright (0 most of the time). They stay put in the world as you drive past. */
export function firefly(i, t, cx, cz) {
  const x = wrap(noise(i) * BOX, cx, BOX), z = wrap(noise(i + 500) * BOX, cz, BOX), beat = 3.4 + noise(i + 900) * 3.2, u = frac(t / beat + noise(i + 1300));
  return { x: x + Math.sin(t * 0.5 + i) * 0.7, z: z + Math.cos(t * 0.43 + i * 2) * 0.7, y: 0.5 + noise(i + 1700) * 1.7 + (u < 0.2 ? u * 2.5 : 0.5 - (u - 0.2) * 0.6), glow: u < 0.24 ? Math.sin(u / 0.24 * Math.PI) : 0 };
}
/** Goose i of the V: metres right of and behind the leader. */
export const goosePlace = (i) => { const row = Math.ceil(i / 2), side = i % 2 ? -1 : 1; return { side: side * row * 2.1, back: row * 2.4 }; };
/** The leader of V number v: it crosses the whole town, then comes round again. */
export const leader = (v, t, cz) => { const s = (t * 13 + v * 1900) % 3800 - 1900, a = v ? 2.5 : 0.7; return { x: -300 + Math.sin(a) * s, z: cz - 260 * (v ? -1 : 1) + Math.cos(a) * s, y: 96 + v * 34, h: a }; };
/** Bat i, tumbling round a spot over the street near you. */
export function bat(i, t, cx, cz) {
  const g = i % 4, hx = wrap(noise(g + 70) * 110, cx, 110), hz = wrap(noise(g + 90) * 110, cz, 110), k = t * (1.3 + noise(i) * 0.8) + i * 1.7, r = 4 + noise(i + 40) * 7;
  return { x: hx + Math.sin(k) * r + Math.sin(k * 2.7) * 2.2, z: hz + Math.cos(k * 1.13) * r + Math.cos(k * 3.1) * 1.8, y: 8 + noise(i + 20) * 5 + Math.sin(k * 1.9) * 1.6, h: k + Math.PI / 2, flap: Math.sin(t * 26 + i) };
}
/** Drone i, on a straight line over the roofs, one block after another. */
export function drone(i, t, cx, cz) { const a = i * 1.9, s = wrap(t * (9 + i) + i * 140, 0, 520); return { x: cx + Math.sin(a) * s + Math.cos(a) * (i - 2) * 45, z: cz + Math.cos(a) * s - Math.sin(a) * (i - 2) * 45, y: 38 + i * 5, h: a, blink: frac(t * 1.2 + i * 0.3) < 0.18 }; }
