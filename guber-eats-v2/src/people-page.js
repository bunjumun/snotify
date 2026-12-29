/* The People page of the pause screen: where the mystery stands, and which regulars you have met in which decades. No rendering. */
import { DECADES, REGULARS } from './regulars.js';
import { TRAILS } from './trails.js';

/** at: Trails.at. Returns [heading, text] rows, this decade's mystery first. */
export function mysteryRows(at, decade) {
  const order = [decade, ...DECADES.filter((d) => d !== decade)].filter((d) => TRAILS[d] && at[d] !== undefined);
  return order.map((d) => { const t = TRAILS[d], n = at[d], all = t.stops.length, last = n > 0 ? t.stops[n - 1] : null; return [`${t.name}, ${d}s: ${n >= all ? 'solved' : `${n} of ${all}`}`, n >= all ? t.done : last ? `${last[1]}: ${last[2]}` : t.first]; });
}
/** met: Regulars.met, marks like 'dale 1990'. The ones you know best come first; people you never met stay a number. */
export function regularRows(met) {
  const known = REGULARS.map((p) => ({ p, when: DECADES.filter((d) => met.has(`${p.id} ${d}`)) })).filter((k) => k.when.length).sort((a, b) => b.when.length - a.when.length), left = REGULARS.length - known.length;
  return [...known.map(({ p, when }) => [`${p.name} ${when.length}/${DECADES.length}`, when.length === DECADES.length ? 'Known since the 1990s. Neither of you has said so' : `Met in the ${when.map((d) => `${d}s`).join(', ')}. Look in the ${DECADES.filter((d) => !when.includes(d)).map((d) => `${d}s`).join(', ')}`]), ...(left ? [[`${left} you have not met`, 'They are standing on a sidewalk somewhere. Pull up beside people']] : [])];
}
export const countMet = (met) => REGULARS.reduce((n, p) => n + DECADES.filter((d) => met.has(`${p.id} ${d}`)).length, 0), MEETINGS = REGULARS.length * DECADES.length;
