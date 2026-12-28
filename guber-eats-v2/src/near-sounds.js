/* What a place sounds like from the street: one bar at a time, from the nearest thing that makes a noise, on the same dial as every other effect. No recordings and no real tunes. */
import { standing } from './finds.js';

const HEAR = 46, LOUD = 0.05, CLOSE = 9, note = (n) => 440 * 2 ** ((n - 69) / 12), SCALE = [0, 3, 5, 7, 10, 12], RIFF = { 0: [40, 40, 43, 38], 1: [40, 47, 45, 47], 2: [45, 52, 50, 57], 3: [38, 38, 50, 41] };
const kick = (s, v, at) => s.tone(95, 0.16, 'sine', v * 1.6, { at, slide: 42 }), tap = (s, v, at, f = 1900) => s.burst(0.07, v, f, 'bandpass', at), pluck = (s, v, at, n, len = 0.4) => s.tone(note(n), len, 'triangle', v, { at });
/** bar: seconds a bar lasts. play(s, v, n, o): sound bar number n at volume v. */
export const TUNES = {
  drumcircle: { bar: 1.8, play: (s, v, n) => { for (const at of [0, 0.45, 0.675, 1.125]) kick(s, v * 0.7, at); for (let i = 0; i < 8; i += 1) if ((i * 5 + n) % 3) tap(s, v * 0.5, i * 0.225, 700 + (i % 3) * 260); } },
  bucketdrums: { bar: 1.6, play: (s, v, n) => { for (let i = 0; i < 16; i += 1) if ((i * 7 + n * 3) % 4) tap(s, v * (i % 4 ? 0.4 : 0.9), i * 0.1, i % 3 ? 900 : 420); } },
  garageband: { bar: 1.7, play: (s, v, n, o) => { const riff = RIFF[o.i] || RIFF[0]; kick(s, v, 0); kick(s, v, 0.85); tap(s, v, 0.425); tap(s, v, 1.275); riff.forEach((m, i) => s.tone(note(m + (n % 4 === 3 ? 2 : 0)), 0.36, 'sawtooth', v * 0.28, { at: i * 0.425 })); } },
  busker: { bar: 2, play: (s, v, n) => [0, 2, 3, 1].forEach((k, i) => pluck(s, v * 0.7, i * 0.5, 55 + SCALE[(k + n) % 6], 0.6)) },
  onemanband: { bar: 1.2, play: (s, v, n) => { kick(s, v * 0.8, 0); tap(s, v * 0.5, 0.3, 3200); kick(s, v * 0.6, 0.6); tap(s, v * 0.5, 0.9, 3200); for (const i of [0, 1, 2]) s.tone(note(60 + [0, 4, 7, 9][(i + n) % 4]), 0.22, 'square', v * 0.16, { at: i * 0.4 }); } },
  boombox: { bar: 2, play: (s, v) => { for (const at of [0, 0.75, 1.25]) kick(s, v, at); for (const at of [0.5, 1.5]) tap(s, v * 0.8, at); for (let i = 0; i < 8; i += 1) tap(s, v * 0.2, i * 0.25, 6000); } },
  /** From outside, all you get is the low end. */
  doorline: { bar: 1.9, play: (s, v, n) => { for (let i = 0; i < 4; i += 1) kick(s, v * 0.9, i * 0.475); s.tone(note(33 + [0, 0, 5, 3][n % 4]), 0.8, 'sine', v * 0.7, { at: 0.24 }); } },
  micstand: { bar: 9, play: (s, v) => { s.tone(2300, 0.7, 'sine', v * 0.25, { slide: 2650 }); tap(s, v * 0.6, 1.2, 500); tap(s, v * 0.6, 1.6, 500); } },
  piano: { bar: 2.4, play: (s, v, n) => [0, 1, 3, 2, 4].forEach((k, i) => pluck(s, v * 0.55, i * 0.4 + (i % 2) * 0.05, 60 + SCALE[(k + n * 2) % 6], 0.7)) },
  bell: { bar: 3.2, play: (s, v) => { for (const [f, k] of [[392, 1], [784, 0.5], [1085, 0.3]]) s.tone(f, 2.6, 'sine', v * k); } },
  washers: { bar: 1.4, play: (s, v) => { s.burst(1.3, v * 0.35, 240, 'lowpass'); kick(s, v * 0.4, 0); kick(s, v * 0.3, 0.2); } },
  ghost: { bar: 6, play: (s, v, n) => { s.tone(420 + (n % 3) * 40, 1.6, 'sine', v * 0.4, { slide: 620 }); s.tone(620, 1.8, 'sine', v * 0.35, { at: 1.5, slide: 330 }); } },
  arcade: { bar: 3, play: (s, v, n) => [0, 1, 2, 3].forEach((i) => s.tone(note(72 + SCALE[(i * 2 + n) % 6]), 0.09, 'square', v * 0.2, { at: i * 0.11 })) },
  script: { bar: 2, play: (s, v, n) => { for (const at of [0, 0.5, 1, 1.5]) kick(s, v * 0.7, at); for (const at of [0.25, 0.75, 1.25, 1.5, 1.75]) tap(s, v * 0.5, at); [0, 2, 1, 3].forEach((k, i) => s.tone(note(53 + [0, 4, 7, 12][(k + n) % 4]), 0.4, 'sawtooth', v * 0.2, { at: i * 0.5 })); } },
};
/** The ice cream truck's tune: made up, and a little out of true. */
const SCOOP = [76, 79, 84, 79, 81, 79, 76, 72, 74, 77, 81, 77, 79, 76, 72, 67]; const TUNE_BAR = 3.4;
export const iceCream = (s, v) => SCOOP.forEach((n, i) => s.tone(note(n) * (1 + (i % 3 - 1) * 0.004), 0.3, 'triangle', v * 0.6, { at: i * 0.2 }));
export const volumeAt = (metres) => (metres >= HEAR ? 0 : LOUD * (1 - metres / HEAR) / (1 + Math.max(0, metres - CLOSE) / 14));

export class NearSounds {
  constructor(places, sounds) { this.places = places.filter((p) => TUNES[p.kind] && !p.o.sky); this.sounds = sounds; this.wait = 0; this.bar = 0; this.at = null; }
  /** The one place you would hear, or null. */
  nearest(x, z, decade) { let best = null; for (const p of this.places) { const d = Math.hypot(p.x - x, p.z - z); if (d < HEAR && (!best || d < best.d) && standing(p, decade)) best = { p, d }; } return best; }
  /** cars: the traffic, for the one that sings. */
  update(dt, x, z, decade, cars = []) {
    this.wait -= dt; if (this.wait > 0) return; const truck = cars.filter((c) => c.job?.id === 'ice cream truck').map((c) => Math.hypot(c.x - x, c.z - z)).sort((a, b) => a - b)[0]; if (truck < HEAR && this.sounds.may('near', 0.3)) { iceCream(this.sounds, volumeAt(truck)); this.wait = TUNE_BAR; this.at = null; return; } const n = this.nearest(x, z, decade); if (!n || !this.sounds.may('near', 0.3)) { this.wait = 0.5; this.at = null; return; }
    if (this.at !== n.p) { this.at = n.p; this.bar = 0; } const t = TUNES[n.p.kind]; t.play(this.sounds, volumeAt(n.d), this.bar, n.p.o || {}); this.bar += 1; this.wait = t.bar;
  }
}
