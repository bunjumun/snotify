/* Before the gig (the user's idea): pick up your three bandmates and find your gear. Without the band there is no gig, so the big arrow goes to them first.
   Gear you did not find is rented from the opener, so nobody gets stuck. The gear leans on things from the finds list. No rendering. */
import { BAND, GEAR } from './band-list.js';

export const RULE = { mate: { near: 220, far: 1300, apart: 260, radius: 7, still: 2, hold: 0.5 }, gear: { near: 130, far: 1700, apart: 220, radius: 6.5, beside: 1.5 }, full: 60 /* what a whole kit adds at the door, in today's money */ };
const shuffled = (a, rng) => a.map((v) => [rng(), v]).sort((p, q) => p[0] - q[0]).map(([, v]) => v), dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
/** n of these, some way off and not all in one place. The rules give way before the band does. */
function spread(pool, from, n, { near, far, apart }, rng) {
  for (const k of [1, 0.6, 0.3, 0]) { const out = []; for (const p of shuffled(pool, rng)) { if (out.length === n) break; const d = dist(p, from); if (d < near * k || d > far * (2 - k) || out.some((o) => dist(o, p) < apart * k)) continue; out.push(p); } if (out.length === n) return out; }
  return shuffled(pool, rng).slice(0, n);
}
export class LoadIn {
  /** homes(): places to stop in the streets that are open. marks(decade): finds to lean things on. room(x, z): is this spot free? */
  constructor({ homes, marks, room = () => true, rng = Math.random }) { Object.assign(this, { homes, marks, room, rng, mates: [], gear: [], held: 0, turn: 0 }); }
  /** A new decade: everybody has gone home and everything is lost again. got: ids already in the van, from a save. */
  deal(decade, from, got = []) {
    const { rng } = this, has = new Set(got), away = BAND.filter((b) => !has.has(b.id)), lost = GEAR.filter((g) => !has.has(g.id)); this.held = 0; this.turn += 1;
    const at = spread(this.homes(), from, away.length, RULE.mate, rng), by = spread(this.marks(decade).flatMap((m) => { const s = this.beside(m); return s ? [s] : []; }), from, lost.length, RULE.gear, rng);
    const b0 = lost.findIndex((g) => g.id === this.behind?.id), near = by.reduce((k, p, i) => (k < 0 || dist(p, from) < dist(by[k], from) ? i : k), -1); if (b0 >= 0 && b0 < by.length) [by[b0], by[near]] = [by[near], by[b0]]; this.behind = null;
    this.mates = BAND.map((b) => ({ ...b, got: has.has(b.id), line: b.says[decade], place: at[away.indexOf(b)] || null })).map((b) => (b.place ? { ...b, x: b.place.x, z: b.place.z } : { ...b, got: true })); this.gear = GEAR.map((g) => ({ ...g, got: has.has(g.id), ...(by[lost.indexOf(g)] || { got: true }) }));
  }
  /** Packing up after the gig: one thing you had stays behind. Returns it, or null. It turns up closest to you in the next deal. */
  forget() { const had = this.gear.filter((g) => g.got); this.behind = had.length ? had[Math.floor(this.rng() * had.length) % had.length] : null; return this.behind; }
  /** On the ground next to a find, on whichever side is free. */
  beside(m) { const side = m.size + RULE.gear.beside; for (const k of [side, -side]) { const x = m.x + Math.cos(m.h) * k + Math.sin(m.h) * 0.8, z = m.z - Math.sin(m.h) * k + Math.cos(m.h) * 0.8; if (this.room(x, z)) return { x, z, h: m.h, by: m.name, area: m.area, reach: m.reach || 0, mx: m.x, mz: m.z }; } return null; }
  get waiting() { return this.mates.filter((m) => !m.got); }
  get missing() { return this.gear.filter((g) => !g.got); }
  get inVan() { return [...this.mates, ...this.gear].filter((i) => i.got).map((i) => i.id); }
  next(list, car) { return list.reduce((best, i) => (!best || dist(i, car) < dist(best, car) ? i : best), null); }
  /** What happened: {type: 'mate' | 'gear' | 'noroom', item, left}. seats: can the band ride in this? */
  update(dt, car, seats = true) {
    const R = RULE.mate, m = this.waiting.find((b) => dist(b, car) < R.radius), out = []; this.held = m && car.speed < R.still ? this.held + dt : 0;
    if (m && this.held > R.hold && seats) { this.held = 0; this.mates = this.mates.map((b) => (b === m ? { ...b, got: true } : b)); this.turn += 1; out.push({ type: 'mate', item: m, left: this.waiting.length }); }
    else if (m && this.held > R.hold && this.told !== m.id) { this.told = m.id; out.push({ type: 'noroom', item: m, left: this.waiting.length }); } else if (!m) this.told = null;
    const g = this.missing.find((i) => dist(i, car) < RULE.gear.radius || Math.hypot(i.mx - car.x, i.mz - car.z) < i.reach); if (g) { this.gear = this.gear.map((i) => (i === g ? { ...i, got: true } : i)); this.turn += 1; out.push({ type: 'gear', item: g, left: this.missing.length }); }
    return out;
  }
  /** At the door: what the missing gear costs, or what a whole kit brings in. wage: prices of the decade. */
  settle(wage) { const miss = this.missing; return miss.length ? { missing: miss, money: -miss.reduce((a, g) => a + g.rent, 0) * wage } : { missing: [], money: RULE.full * wage }; }
}
/** After the gig: {gear} is what stayed. PLACEHOLDERS for the user to change. */
export const FORGOT = ['Everybody thought somebody else had the {gear}', 'The {gear}: last seen on the stage, looking comfortable', 'The bartender is holding up your {gear}. You are four lights away', 'You counted heads. You did not count the {gear}', 'The {gear} went home with the opening band. They thought it was a gift'];
/** "strings, cables and an amp" */
export const listOf = (gear) => { const w = gear.map((g) => g.name.toLowerCase()); return w.length < 2 ? w.join('') : `${w.slice(0, -1).join(', ')} and ${w.at(-1)}`; };
