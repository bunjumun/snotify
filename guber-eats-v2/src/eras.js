/* The six decades, from v1. An era changes money, tips, traffic and the colour of the light; the streets and the towers stay. No rendering. */
import { Config } from './config.js';

/** cpi: prices against today. tips and traffic are v1's figures, traffic as a share of today's. grade: tint, saturation, faded blacks. */
export const ERAS = [
  { id: '1970s', tag: 'Gas lines and disco', cpi: 0.19, tips: 1, traffic: 0.67, grade: [[1.09, 1.0, 0.8], 0.82, 0.022] },
  { id: '1980s', tag: 'Neon and big hair', cpi: 0.37, tips: 1.1, traffic: 0.75, grade: [[1.05, 0.9, 1.14], 1.22, 0.004] },
  { id: '1990s', tag: 'Dial-up days', cpi: 0.55, tips: 1.05, traffic: 0.79, grade: [[0.92, 1.02, 1.04], 0.94, 0.012] },
  { id: '2000s', tag: 'Flip phones and SUVs', cpi: 0.72, tips: 1, traffic: 0.83, grade: [[0.97, 1.0, 1.08], 0.86, 0] },
  { id: '2010s', tag: 'The app economy', cpi: 0.88, tips: 0.95, traffic: 0.92, grade: [[1.03, 0.99, 0.95], 1.12, 0.006] },
  { id: '2020s', tag: 'Today', cpi: 1, tips: 0.9, traffic: 1, grade: [[1, 1, 1], 1, 0] },
];

/** One run through the decades. */
export class Run {
  constructor() { this.index = 0; this.done = 0; this.finished = false; }
  get era() { return ERAS[this.index]; }
  /** What a dollar figure from today is worth in this era. v1's curve: fares, rent and bonuses all follow it. */
  get wage() { return this.era.cpi ** 0.55; }
  get tips() { return this.era.tips; }
  /** A delivery made. Returns the era change it causes, or null. */
  deliver() { if (this.finished) return null; this.done += 1; return this.done >= Config.era.quota ? this.advance() : null; }
  /** On to the next decade. After the last one the run is won and driving simply goes on. */
  advance() {
    if (this.finished) return null; const from = this.era; this.done = 0;
    if (this.index === ERAS.length - 1) { this.finished = true; return { type: 'won', from }; }
    this.index += 1; return { type: 'era', from, to: this.era };
  }
}
