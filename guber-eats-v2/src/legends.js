/* Picks a couple of legends for this run and notices when you find one. No rendering. */
import { LEGENDS } from './legend-kinds.js';
import { areaOf } from './order-words.js';

export const RULE = { each: 3, apart: 900, see: 95, near: 17, still: 2.5, hold: 0.4, pay: 50, rumor: 110 };
export const about = (k, decade) => (k.from ?? 0) <= decade + 9 && (k.to ?? 9999) >= decade;
const shuffled = (list, rng) => list.map((v) => [rng(), v]).sort((a, b) => a[0] - b[0]).map(([, v]) => v);
export class Legends {
  /** spots: [x, z, heading]. known: ids already found on this device come last, so new ones turn up first. */
  constructor(spots, decade, rng = Math.random, known = () => false) {
    const kinds = shuffled(LEGENDS.filter((k) => about(k, decade)), rng), order = [...kinds.filter((k) => !known(k)), ...kinds.filter(known)], out = [];
    for (const [x, z, h] of shuffled(spots, rng)) { if (out.length >= RULE.each) break; if (out.every((o) => Math.hypot(o.x - x, o.z - z) > RULE.apart)) out.push({ kind: order[out.length], x, z, h, area: areaOf(x, z), seen: false, found: false }); }
    this.all = out; this.wait = 0;
  }
  /** Returns {type: 'seen' | 'found', legend} or null. */
  update(dt, car) {
    for (const l of this.all) { const d = Math.hypot(l.x - car.x, l.z - car.z); if (d < RULE.see && !l.seen) { l.seen = true; return { type: 'seen', legend: l }; } if (d < RULE.near && !l.found) { this.wait = car.speed < RULE.still ? this.wait + dt : 0; if (this.wait < RULE.hold) return null; this.wait = 0; l.found = true; return { type: 'found', legend: l }; } }
    return null;
  }
  /** What people say at the start of a run. */
  rumor(rng = Math.random) { const left = this.all.filter((l) => !l.found); if (!left.length) return null; return `Something enormous is standing in ${left[Math.floor(rng() * left.length)].area}. Nobody will say what`; }
}
