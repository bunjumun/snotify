/* What a DOINK does to the songs, from v1: a slow phaser and a lowpass that closes in. The song only goes through here once a first DOINK has been hit, and only if the browser really lets this play. */
const OPEN = 20000, SHUT = 0.85, WET = 0.45;
export class TripSound {
  constructor({ Ctx = globalThis.AudioContext || globalThis.webkitAudioContext } = {}) { this.Ctx = Ctx; this.ctx = null; this.el = null; this.last = -1; }
  /** Call when a DOINK is hit. el: the playing song. */
  async join(el) {
    if (!el || this.el || !this.Ctx || this.busy) return false; this.busy = true;
    try { const c = new this.Ctx({ latencyHint: 'playback' }); if (c.state !== 'running') await Promise.race([c.resume(), new Promise((r) => { setTimeout(r, 400); })]); if (c.state !== 'running') { c.close?.(); return false; } this.build(c, el); return true; } catch (e) { console.warn('The songs stay as they are', e); return false; } finally { this.busy = false; }
  }
  build(c, el) {
    const low = c.createBiquadFilter(), out = c.createGain(), wet = c.createGain(), lfo = c.createOscillator(), depth = c.createGain(); low.type = 'lowpass'; low.frequency.value = OPEN; wet.gain.value = 0; lfo.frequency.value = 0.22; depth.gain.value = 700; lfo.connect(depth); lfo.start(); low.connect(out); let p = low;
    for (let i = 0; i < 4; i += 1) { const a = c.createBiquadFilter(); a.type = 'allpass'; a.frequency.value = 500 + i * 350; a.Q.value = 0.8; depth.connect(a.frequency); p.connect(a); p = a; } p.connect(wet).connect(out); out.connect(c.destination); c.createMediaElementSource(el).connect(low); Object.assign(this, { ctx: c, el, low, wet, out });
    c.onstatechange = () => { if (c.state === 'suspended' || c.state === 'interrupted') c.resume?.().catch?.(() => { /* back with the next tap */ }); };
  }
  /** After a tap or key: phones stop sound until one. */
  wake() { if (this.ctx && this.ctx.state !== 'running') this.ctx.resume?.()?.catch?.(() => { /* next time */ }); }
  /** v: how far gone, 0 to 1. */
  set(v) { if (!this.ctx || Math.abs(v - this.last) < 0.01 && !(v === 0 && this.last !== 0)) return; this.last = v; const t = this.ctx.currentTime; this.wet.gain.setTargetAtTime(v * WET, t, 0.08); this.low.frequency.setTargetAtTime(OPEN * (1 - v * SHUT), t, 0.12); }
}
