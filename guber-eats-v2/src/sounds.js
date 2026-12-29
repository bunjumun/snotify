/* Every sound that is not a song, made on the spot like v1's: nothing to download, so nothing for the box to stream. The songs play in their own element (music.js) and
   are not touched by this. Which game event makes which sound is decided in main.js. */
import { Config } from './config.js';
import { clamp } from './util.js';

const S = Config.sound, LEVEL = 'guber-eats-v2.fx';
/** Where the player left the dial, 0 to 1. Anything odd in the store counts as never touched. */
export function savedLevel(open = () => globalThis.localStorage) { try { const t = open()?.getItem(LEVEL), v = Number(t); return t && Number.isFinite(v) && v >= 0 && v <= 1 ? v : S.level; } catch { return S.level; } }
export function saveLevel(v, open = () => globalThis.localStorage) { try { open()?.setItem(LEVEL, String(v)); } catch { /* no storage: it lasts until the page closes */ } }
/** How each ride sounds. wave, base and climb: pitch in Hz at rest and per m/s. dull: where the filter sits at rest. idle and pull: loudness at rest and added by the gas. beat: one-shots the faster it goes. horn: notes in Hz. */
export const VOICES = {
  van: { wave: 'sawtooth', base: 48, climb: 3.4, dull: 320, open: 22, idle: 0.04, pull: 0.045, horn: [392, 494] },
  bus: { wave: 'sawtooth', base: 34, climb: 2, dull: 240, open: 14, idle: 0.055, pull: 0.055, horn: [233, 294] },
  scooter: { wave: 'triangle', base: 150, climb: 17, dull: 900, open: 40, idle: 0, pull: 0.045, horn: [2093, 2637], bell: true },
  pedal: { wave: 'triangle', base: 60, climb: 2, dull: 300, open: 10, idle: 0, pull: 0, beat: 'pedal', stride: 2.4, horn: [1568, 1976], bell: true },
  horse: { wave: 'triangle', base: 60, climb: 1, dull: 300, open: 10, idle: 0, pull: 0, beat: 'hoof', stride: 1.7, horn: [620, 410], neigh: true },
};
const NOTE = (m) => 440 * 2 ** ((m - 69) / 12);

export class Sounds {
  /** Ctx: the browser's AudioContext, or a stand-in. now: seconds, for the cooldowns. */
  constructor({ muted = false, level = S.level, Ctx = globalThis.AudioContext || globalThis.webkitAudioContext, now = () => performance.now() / 1000 } = {}) { Object.assign(this, { Ctx: muted ? null : Ctx, now, level, on: true, ctx: null, voice: VOICES.van, last: new Map(), sent: new Map(), run: 0 }); }
  /** Call from a tap or key: browsers only start sound inside one. */
  begin() {
    if (!this.Ctx) return; if (this.ctx) { if (this.ctx.state !== 'running') this.ctx.resume?.()?.catch?.(() => { /* blocked until the next tap */ }); return; }
    try { if (globalThis.navigator?.audioSession) navigator.audioSession.type = 'playback'; } catch { /* older iPhones: the silent switch still applies */ }
    try { this.build(new this.Ctx({ latencyHint: 'interactive' })); } catch (e) { console.warn('No sound effects', e); this.Ctx = null; this.ctx = null; }
  }
  build(c) {
    const gain = (v, to) => { const g = c.createGain(); g.gain.value = v; g.connect(to); return g; }, filter = (type, f, to) => { const n = c.createBiquadFilter(); n.type = type; n.frequency.value = f; n.connect(to); return n; };
    const top = c.createDynamicsCompressor(); top.threshold.value = -14; top.ratio.value = 8; top.connect(c.destination); this.master = gain(this.gain, top);
    this.noise = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = this.noise.getChannelData(0); for (let i = 0; i < d.length; i += 1) d[i] = Math.random() * 2 - 1;
    this.engG = gain(0, this.master); this.engF = filter('lowpass', 320, this.engG); this.eng = c.createOscillator(); this.eng.type = this.voice.wave; this.eng.connect(this.engF); this.eng.start();
    this.skidG = gain(0, this.master); const skid = c.createBufferSource(); skid.buffer = this.noise; skid.loop = true; skid.connect(filter('bandpass', 1400, this.skidG)); skid.start();
    this.rainG = gain(0, this.master); const rain = c.createBufferSource(); rain.buffer = this.noise; rain.loop = true; rain.connect(filter('lowpass', 2700, filter('highpass', 500, this.rainG))); rain.start(); this.ctx = c;
  }
  ride(id) { this.voice = VOICES[id] || VOICES.van; if (this.eng) this.eng.type = this.voice.wave; }
  toggle(on = !this.on) { this.on = on; if (this.ctx) this.glide(this.master.gain, this.gain, 0.02); return on; }
  /** Squared, because ears hear it that way: half the dial sounds about half as loud. */
  get gain() { return this.on ? S.volume * this.level ** 2 : 0; }
  setLevel(v) { this.level = clamp(Number(v) || 0, 0, 1); if (this.ctx) this.glide(this.master.gain, this.gain, 0.02); }
  /** A page nobody looks at makes no noise. */
  rest(away) { if (!this.ctx) return; const p = away ? this.ctx.suspend?.() : this.ctx.resume?.(); p?.catch?.(() => { /* comes back with the next tap */ }); }

  /** Moves a dial without piling up a queue of orders for it: at most one is ever waiting, and hardly any change sends none. */
  glide(p, v, tc) {
    const was = this.sent.get(p); if (was !== undefined && Math.abs(v - was) <= Math.abs(was) * 0.01 + 1e-4) return; const t = this.ctx.currentTime; this.sent.set(p, v);
    if (p.cancelAndHoldAtTime) p.cancelAndHoldAtTime(t); else { p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); } p.setTargetAtTime(v, t, tc);
  }
  tone(f, dur, type, vol, { at = 0, slide = 0 } = {}) {
    const c = this.ctx, t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.05);
  }
  burst(dur, vol, f, type, at = 0) {
    const c = this.ctx, t = c.currentTime + at, s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; s.loop = true; q.type = type; q.frequency.value = f;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(q); q.connect(g); g.connect(this.master); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  }
  /** False while the same sound was made less than `gap` seconds ago, or there is nothing to make it with. */
  may(name, gap) { if (!this.ctx || !this.on) return false; const t = this.now(); if (t - (this.last.get(name) ?? -1e9) < gap) return false; this.last.set(name, t); return true; }

  /** Something off the sidewalk meets the bumper. wet: and it was a hydrant. */
  knock(wet = false) { if (!this.may('knock', 0.06)) return; this.burst(0.12, 0.7, 700, 'bandpass'); this.tone(180, 0.12, 'square', 0.14, { slide: 70 }); this.tone(900, 0.18, 'triangle', 0.08, { at: 0.02, slide: 420 }); if (wet) this.burst(2.4, 0.22, 2600, 'highpass', 0.05); }
  /** Someone on the corner is playing. notes: buskers.js. */
  play(notes) { if (this.ctx && this.on) for (const n of notes) this.tone(n.f, n.dur, n.wave, n.vol, n.slide ? { slide: n.slide } : {}); }
  /** Tires on brick. k: 0 to 1. */
  brick(k) { if (this.may('brick', 0.13 - k * 0.07)) this.burst(0.06, 0.05 + 0.07 * k, 170, 'lowpass'); }
  /** A pothole, or the tracks. k: 0 to 1. */
  thump(k) { if (!this.may('thump', 0.2)) return; this.burst(0.12, 0.35 * k, 260, 'lowpass'); this.tone(72, 0.14, 'sine', 0.12 * k, { slide: 44 }); }
  /** Every frame. car: null when nobody is driving, which lets the engine fall silent. */
  drive(dt, car = null, throttle = 0) {
    if (!this.ctx) return; const V = this.voice, v = car ? car.speed : 0, boost = car?.boostT > 0;
    this.glide(this.engG.gain, car ? V.idle + V.pull * Math.max(throttle, Math.min(1, v / 25) * 0.5) : 0, 0.08); this.glide(this.skidG.gain, car?.drifting && car.grounded ? S.skid : 0, 0.05); if (!car) return;
    this.glide(this.eng.frequency, V.base + v * V.climb + (boost ? V.base * 0.6 : 0), 0.05); this.glide(this.engF.frequency, V.dull + v * V.open, 0.08);
    if (V.beat && car.grounded && v > 0.8) { this.run += v * dt; if (this.run > V.stride && this.may('beat', 0.1)) { this.run = 0; if (V.beat === 'hoof') { this.tone(210, 0.08, 'sine', 0.5, { slide: 90 }); this.burst(0.05, 0.6, 900, 'bandpass'); } else this.burst(0.05, 0.9, 2600, 'bandpass'); } }
  }
  /** Your own horn, whatever the ride has for one. */
  horn() {
    if (!this.may('horn', 0.35)) return; const V = this.voice, [a, b] = V.horn; if (V.neigh) { for (let i = 0; i < 7; i += 1) this.tone(a - i * 30 + (i % 2) * 90, 0.1, 'sawtooth', 0.28, { at: i * 0.08, slide: b }); this.burst(0.5, 0.15, 1800, 'bandpass', 0.1); return; }
    if (V.bell) { for (const at of [0, 0.14]) { this.tone(a, 0.35, 'sine', 0.16, { at }); this.tone(b, 0.25, 'sine', 0.08, { at }); } return; } this.tone(a, 0.45, 'square', 0.3); this.tone(b, 0.45, 'square', 0.3);
  }
  /** Somebody else's, `metres` away. pitch: every car has its own. */
  honk(metres, pitch = 1) { const vol = 0.2 / (1 + metres / 10); if (metres > S.earshot || !this.may('honk', 0.4)) return; for (const at of [0, 0.22]) { this.tone(370 * pitch, 0.16, 'square', vol, { at }); this.tone(466 * pitch, 0.16, 'square', vol, { at }); } }
  /** A freight train, `metres` away: two long, one short, one long, like it says in the rule book. */
  train(metres) { if (metres > 420 || !this.may('train', 26)) return; const vol = 0.13 / (1 + metres / 90); for (const [at, dur] of [[0, 1.5], [1.9, 1.5], [3.8, 0.5], [4.6, 2.2]]) for (const f of [311, 370, 415, 494]) this.tone(f, dur, 'sawtooth', vol, { at, slide: f * 0.985 }); }
  /** A shut crossing, one stroke of the bell. */
  /** Rain on the roof, or wind when it only blows. */
  rain(k) { if (this.ctx) this.glide(this.rainG.gain, k * 0.09, 0.6); }
  bell(metres) { if (metres > 70 || !this.may('bell', 0.42)) return; const vol = 0.1 / (1 + metres / 14); this.tone(1240, 0.38, 'triangle', vol); this.tone(1866, 0.2, 'sine', vol * 0.6); }
  /** power 0 to 1. */
  crash(power) { const p = clamp(power, 0, 1); if (!this.may('crash', 0.14)) return; this.burst(0.3 + p * 0.4, 0.5 + p * 2.2, 520, 'lowpass'); this.burst(0.1 + p * 0.15, 0.12 + p * 0.4, 3000, 'highpass'); this.tone(110, 0.25, 'square', 0.12 + p * 0.35, { slide: 50 }); }
  /** A building goes and a tower stands there. */
  collapse() { if (!this.may('collapse', 0.3)) return; this.burst(1.3, 2.6, 340, 'lowpass'); this.tone(90, 0.9, 'sawtooth', 0.4, { slide: 30 }); this.burst(0.5, 0.15, 2400, 'highpass', 0.05); }
  ding(big = false) { if (!this.may(big ? 'dingBig' : 'ding', 0.08)) return; this.tone(988, 0.12, 'sine', 0.2); this.tone(1319, big ? 0.5 : 0.25, 'sine', 0.2, { at: 0.08 }); if (big) this.tone(1760, 0.5, 'sine', 0.16, { at: 0.16 }); }
  /** Four notes up for good news, down for bad. */
  tune(up) { if (!this.may(up ? 'up' : 'down', 0.3)) return; (up ? [0, 4, 7, 12] : [12, 7, 3, 0]).forEach((n, i) => this.tone(NOTE(72 + n), 0.18, 'square', 0.12, { at: i * 0.07 })); }
  whoosh() { if (!this.may('whoosh', 0.2)) return; this.burst(0.5, 0.9, 900, 'bandpass'); this.tone(150, 0.4, 'sawtooth', 0.16, { slide: 600 }); }
  /** Lighting up: v1's low thump and long breath out. */
  doink() { if (!this.may('doink', 0.5)) return; this.tone(55, 0.6, 'sine', 0.35); this.tone(82, 0.4, 'triangle', 0.18); this.burst(1.8, 0.25, 900, 'lowpass'); this.tune(true); }
  bark() { if (!this.may('bark', 0.5)) return; for (const at of [0, 0.19]) { this.tone(420, 0.1, 'sawtooth', 0.06, { at, slide: 190 }); this.burst(0.07, 0.09, 900, 'bandpass', at); } }
  whistle() { if (!this.may('whistle', 0.5)) return; for (const [f, to, at, dur] of [[2350, 2500, 0, 0.45], [2600, 2400, 0.5, 0.9]]) { this.tone(f, dur, 'sine', 0.16, { at, slide: to }); this.tone(f + 30, dur, 'triangle', 0.08, { at }); } }
}
