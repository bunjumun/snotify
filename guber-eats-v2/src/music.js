/* The soundtrack is the songs on the radio box's SD card: Currency first, then Jupiter Gold, then the rest, round and round.
   Anywhere else there is no list and the game stays silent. ?mute turns it off. */
const AUDIO = /\.(wav|mp3|m4a|aac|flac|ogg)$/i;
/** The song that opens the game starts this many seconds in. The songs after it play from the top. */
export const INTRO = 4;
const stem = (n) => n.replace(/\.[^.]+$/, '').toLowerCase();

/** A song with a fast copy (Song.m4a beside Song.wav) plays the copy: the box's Wi-Fi is slow for WAV. */
export function playlist(files) {
  const all = (files || []).map((f) => f.name).filter((n) => AUDIO.test(n)), fast = new Set(all.filter((n) => /\.m4a$/i.test(n)).map(stem));
  const names = all.filter((n) => !(/\.wav$/i.test(n) && fast.has(stem(n)))), rank = (n) => (/^currency/i.test(n) ? 0 : /^jupiter/i.test(n) ? 1 : 2);
  return [...names].sort((a, b) => rank(a) - rank(b)).map((n) => `/sd/${encodeURIComponent(n)}`);
}

export class Music {
  constructor({ muted = false, fetchFn = (u) => fetch(u, { cache: 'no-store' }), audio = () => new Audio(), after = null } = {}) {
    this.muted = muted; this.opened = false; this.wanted = false; this.list = []; this.i = 0; this.fails = 0; this.el = null; if (muted) return;
    this.el = audio(); this.el.addEventListener('ended', () => this.next()); this.el.addEventListener('error', () => { this.fails += 1; if (this.fails < this.list.length) this.next(); }); this.el.addEventListener('playing', () => { this.fails = 0; });
    this.ready = Promise.resolve(after).catch(() => { /* the city's own error is shown elsewhere */ }).then(() => this.load(fetchFn));
  }
  async load(fetchFn, tries = 3) {
    for (let t = 0; t < tries; t += 1) {
      try { const r = await fetchFn('/api/sd'); if (r.status === 404) return; if (r.ok) { this.list = playlist((await r.json()).files); this.cue(); return; } } catch (e) { console.warn('Song list failed', e); }
      await new Promise((done) => setTimeout(done, 800));
    }
  }
  cue() { if (!this.list.length) return; this.el.src = this.list[this.i] + (this.opened ? '' : `#t=${INTRO}`); this.opened = true; if (this.wanted) this.play(); }
  next() { this.i = (this.i + 1) % this.list.length; this.cue(); }
  /** Call from a tap or key: phones only start sound inside one. */
  play() { this.wanted = true; if (this.el && this.list.length && this.el.paused) this.el.play()?.catch(() => { /* blocked until the next tap */ }); }
  pause() { this.wanted = false; this.el?.pause(); }
  toggle() { if (this.wanted && this.el && !this.el.paused) this.pause(); else this.play(); }
}
