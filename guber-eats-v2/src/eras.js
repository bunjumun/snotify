/* The four decades, the 1990s to today (the user's call, 2026-12-27; the 70s and 80s are saved in HANDOFF.md for bonus modes). An era changes money, tips, traffic and the colour of the light; the streets and the towers stay. No rendering. */
import { Config } from './config.js';

/** decade: what venues.js matches its places against. cpi: prices against today. tips and traffic are v1's figures, traffic as a share of today's. grade: tint, saturation, faded blacks. */
export const ERAS = [
  { id: '1990s', decade: 1990, tag: 'Dial-up days', cpi: 0.55, tips: 1.05, traffic: 0.79, grade: [[0.92, 1.05, 0.96], 0.8, 0.024] },
  { id: '2000s', decade: 2000, tag: 'Flip phones and SUVs', cpi: 0.72, tips: 1, traffic: 0.83, grade: [[0.9, 0.98, 1.15], 0.9, 0.004] },
  { id: '2010s', decade: 2010, tag: 'The app economy', cpi: 0.88, tips: 0.95, traffic: 0.92, grade: [[1.1, 0.98, 0.84], 1.2, 0.01] },
  { id: '2020s', decade: 2020, tag: 'Today', cpi: 1, tips: 0.9, traffic: 1, grade: [[1, 1, 1], 1, 0] },
];

/** The decades the menu lets the player start in. */
export const openEras = () => ERAS.filter((e) => Config.era.open.includes(e.id));

/** What a dollar figure from today is worth in an era. v1's curve: fares, rent and bonuses all follow it. */
export const wageOf = (era) => era.cpi ** 0.55;

/** One run through the decades. A decade's deliveries earn you the gig; playing the gig ends the decade (the user's call, 2026-12-28). */
export class Run {
  /** start: the id of the first decade, the earliest when it is unknown. */
  constructor(start) { this.index = Math.max(0, ERAS.findIndex((e) => e.id === start)); this.first = this.era; this.done = 0; this.finished = false; }
  /** A run picked up from a save: see save.js. */
  static from({ era, first, done, finished }) { const r = new Run(first); r.index = ERAS.findIndex((e) => e.id === era); r.finished = finished; r.done = finished ? 0 : Math.min(done, Config.era.quota); return r; }
  get era() { return ERAS[this.index]; }
  get wage() { return wageOf(this.era); }
  /** The deliveries are done: drive to the gig. */
  get gigDue() { return !this.finished && this.done >= Config.era.quota; }
  get tips() { return this.era.tips; }
  /** A delivery made. Returns gig when it was the last one needed, or null. */
  deliver() { if (this.finished || this.gigDue) return null; this.done += 1; return this.gigDue ? { type: 'gig' } : null; }
  /** The rest of the deliveries do not matter any more. The gig still does. */
  skip() { if (this.finished || this.gigDue) return null; this.done = Config.era.quota; return { type: 'gig' }; }
  /** The gig is played: on to the next decade. After the last one the run is won and driving simply goes on. */
  advance() {
    if (this.finished) return null; const from = this.era; this.done = 0;
    if (this.index === ERAS.length - 1) { this.finished = true; return { type: 'won', from }; }
    this.index += 1; return { type: 'era', from, to: this.era };
  }
}
