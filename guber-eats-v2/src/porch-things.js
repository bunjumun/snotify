/* What people keep on the front porch. The porches are real, what is on them is made up, the same every time. No rendering: gives back boxes {u, o, y, w, h, d, skin, tone} where u runs along the porch, o out from the wall, y up from the ground, in metres. */
const FLOOR = 0.5, TOP = 2.75;
/** The front door: at the far end of the porch. */
export const DOOR = { w: 1, h: 2.1, room: 1.7, in: 0.95 };
const thing = (skin) => (u, o, y, w, h, d, tone = 0.5) => ({ u, o, y, w, h, d, skin, tone });
export function porchThings(w, deep, rng, { PAINT, METAL, STONE, COPPER }) {
  const wood = thing(PAINT), iron = thing(METAL), white = thing(STONE), green = thing(COPPER), out = [], tone = rng(), F = FLOOR;
  const KINDS = [
    [2.1, (u) => [wood(u, 0.5, F, 1.8, 0.42, 0.75, tone), wood(u, 0.22, F + 0.42, 1.8, 0.45, 0.2, tone), wood(u - 0.9, 0.5, F, 0.2, 0.62, 0.75, tone), wood(u + 0.9, 0.5, F, 0.2, 0.62, 0.75, tone)]], // the couch
    [1.9, (u) => [-0.5, 0.5].flatMap((s) => [wood(u + s, 0.62, F + 0.36, 0.52, 0.06, 0.5, tone), wood(u + s, 0.38, F + 0.42, 0.52, 0.7, 0.06, tone), wood(u + s - 0.26, 0.6, F, 0.05, 0.62, 0.7, tone), wood(u + s + 0.26, 0.6, F, 0.05, 0.62, 0.7, tone)])], // two rockers
    [1.8, (u) => [wood(u, 0.75, F + 0.42, 1.4, 0.07, 0.5, tone), wood(u, 0.5, F + 0.49, 1.4, 0.5, 0.06, tone), ...[-0.68, 0.68].map((s) => iron(u + s, 0.72, F + 0.45, 0.03, TOP - F - 0.4, 0.03))]], // a swing
    [1, (u) => [white(u, 0.5, F, 0.68, 0.95, 0.66), iron(u, 0.86, F + 0.3, 0.42, 0.42, 0.05)]], // the washing machine
    [1.2, (u) => [wood(u, 0.6, F, 0.75, 0.38, 0.42, 0.9), white(u, 0.6, F + 0.38, 0.78, 0.09, 0.45), iron(u + 0.55, 0.5, F, 0.3, 0.3, 0.3)]], // the cooler
    [1.4, (u) => [iron(u, 0.5, F, 0.75, 0.62, 0.4), iron(u, 0.5, F + 0.64, 0.75, 0.3, 0.36), wood(u + 0.6, 0.35, F, 0.36, 1, 0.12, 0.2)]], // half stack and a guitar
    [1.3, (u) => [0, 1, 2].map((i) => wood(u, 0.5, F + i * 0.34, 0.6 - i * 0.05, 0.33, 0.5, 0.35 + i * 0.1))], // boxes nobody unpacked
  ];
  let at = 0.35; const room = w - DOOR.room, first = Math.floor(rng() * KINDS.length); // the door is at the far end
  for (let i = 0; i < 2; i += 1) { const [size, make] = KINDS[(first + i * (1 + Math.floor(rng() * 5))) % KINDS.length]; if (at + size > room || (i && rng() < 0.45)) break; out.push(...make(at + size / 2)); at += size + 1.1; }
  if (rng() < 0.3) for (let u = 0.7, n = 0; u < w - 0.4 && n < 4; u += 1.5, n += 1) out.push(green(u, deep, TOP - 0.55, 0.36, 0.26, 0.36), iron(u, deep, TOP - 0.3, 0.02, 0.3, 0.02));
  if (rng() < 0.22) out.push(iron(w - 0.1, deep + 0.45, 1.9, 0.04, 0.04, 0.9), wood(w - 0.1, deep + 0.6, 1.1, 0.03, 0.8, 0.6, rng() < 0.5 ? tone : 0.05));
  return out;
}
