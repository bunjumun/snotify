/* Decides when the band speaks up. Neighborhood lines come when you stay in one, the decade's conversation fills long quiet drives, and they notice what you do. No rendering. */
import { AFTER, ARC, PLACE, WHO } from './band-lines.js';

export const PACE = { settle: 7, between: 34, chat: 26, after: 75 }; // seconds: in a new part of town first, between any two lines, between two of the conversation, between two reactions
export const spoken = (row) => { const [who, line] = row.split('|'); return { who: WHO[who], line }; };
const EVERYDAY = ['tower', 'paid', 'hit'];
export class BandTalk {
  constructor(rng) { Object.assign(this, { rng, area: null, stay: 0, rest: 20, chat: PACE.chat, calm: 0, due: null, used: new Set(), at: {}, told: new Set() }); }
  /** One not said yet, or any once all have been. */
  fresh(list) { const left = list.filter((l) => !this.used.has(l)), from = left.length ? left : list, row = from[Math.floor(this.rng() * from.length)]; this.used = new Set([...this.used, row]); return spoken(row); }
  /** Something happened: one of the keys of AFTER. They may have a word about it; the everyday things not every time. */
  after(what) { if (AFTER[what] && (this.calm <= 0 || !EVERYDAY.includes(what))) this.due = { what, wait: 3.2 }; }
  /** Returns { who, line } or null. quiet: something else is being said. */
  update(dt, area, decade, quiet = false) {
    this.rest -= dt; this.calm -= dt; this.chat -= dt; if (this.due) this.due = { ...this.due, wait: this.due.wait - dt };
    if (area !== this.area) { this.area = area; this.stay = 0; } this.stay += dt; if (quiet) return null;
    if (this.due && this.due.wait <= 0) { const { what, wait } = this.due; this.due = null; if (wait > (what === 'crowd' || what === 'empty' ? -40 : -8) /* after a gig there is a lot to say first */) { this.calm = PACE.after; return this.say(this.fresh(AFTER[what])); } }
    if (this.rest > 0) return null;
    const here = PLACE[area]; if (here && this.stay > PACE.settle && this.told.size < 400 && !this.told.has(`${decade} ${area}`)) { this.told.add(`${decade} ${area}`); return this.say(this.fresh(here)); }
    const arc = ARC[decade], i = this.at[decade] ?? 0; if (this.chat > 0 || !arc || i >= arc.length) return null; this.at = { ...this.at, [decade]: i + 1 }; return this.say(spoken(arc[i]), i % 12 < 11 ? 0.45 : 1);
  }
  say(row, soon = 1) { this.rest = PACE.between * soon; this.chat = PACE.chat * soon; return row; }
}
