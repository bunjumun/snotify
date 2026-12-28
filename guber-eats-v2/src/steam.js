/* Steam from the manholes and grates downtown. A few always leak, and every one does when it snows. No rendering. */
import { MARKS, marksOf } from './road-marks.js';

export const TOWN = { x0: -620, x1: 620, z0: -900, z1: 900 }, VENTS = 10, PUFFS = 16, REACH = 280; const LEAKS = 0.45, LIFE = 4.6, RISE = 1.15, HOLES = new Set(['manhole', 'grate'].map((id) => MARKS.findIndex((m) => m.id === id))), SNOW = /blizzard|flurries/, NONE = /storm|windstorm/;
/** Every manhole and grate downtown: {x, z, k}, k from 0 to 1 decides which ones leak on a mild day. */
export function ventsOf(streets) { return streets.filter((s) => s.cls < 3 && s.pts[0][0] > TOWN.x0 && s.pts[0][0] < TOWN.x1 && s.pts[0][1] > TOWN.z0 && s.pts[0][1] < TOWN.z1).flatMap((s) => marksOf(s).filter((m) => HOLES.has(m.tile)).map(({ x, z }) => ({ x, z, k: Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1 }))); }
export const steaming = (v, sky) => (NONE.test(sky) ? false : SNOW.test(sky) || v.k < LEAKS);
/** The nearest that steam, no more than VENTS. */
export function nearest(vents, x, z, sky) { return vents.filter((v) => steaming(v, sky) && Math.hypot(v.x - x, v.z - z) < REACH).map((v) => ({ v, d: Math.hypot(v.x - x, v.z - z) })).sort((a, b) => a.d - b.d).slice(0, VENTS).map((e) => e.v); }
/** One puff at time t: where it is over its hole, and how thick, 0 at both ends of its life. */
export function puff(v, i, t) { const a = ((t / LIFE + i / PUFFS + v.k) % 1 + 1) % 1, sway = Math.sin(t * 0.7 + v.k * 40 + i * 1.7); return { x: v.x + a * a * 1.5 + sway * a * 0.45, y: 0.15 + a * LIFE * RISE, z: v.z + a * 0.5 + Math.cos(t * 0.5 + i * 2.3) * a * 0.45, thick: Math.sin(Math.PI * Math.sqrt(a)) * (1 - a * 0.45) }; }
