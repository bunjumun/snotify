/* The sound person at every venue, who remembers you: a line while you load in, by how many came the last time you played there. Kept on this device. The lines are made up, PLACEHOLDERS for the user to change; the joke is on the band. No rendering. */
const KEY = 'guber-eats-v2.sound';
export const SAYS = {
  first: ['What are you called? I am writing "band"', 'One, two. That is all the levels you need', 'You get two monitors. One of them is a decoration', 'I need a stage plot. A napkin counts', 'Your line check is the first song. Most people do it that way'],
  empty: ['I remember you. You were very clear. There was nobody in the way', 'You are back. I kept your settings. They were off', 'Last time I had you all to myself. Good set', 'Same mix as last time? Nobody complained. Nobody was here'],
  some: ['I remember you. You asked for more of everything', 'You are the band with the cable. Did you get another cable', 'Last time the bartender asked who you were. That is good', 'I saved your channel strip. It says "careful"'],
  full: ['I remember you. We ran out of ice', 'You are the ones who brought people. I got you the good microphone', 'Last time I had to stand on a chair to see you. I did stand on it', 'They fixed the second monitor for you. I am as surprised as you are'],
};
/** Which lines go with a room of n people; none played yet: undefined. */
export const moodOf = (n) => (n === undefined ? 'first' : n < 1 ? 'empty' : n < 12 ? 'some' : 'full');
export class SoundCheck {
  constructor({ open = () => globalThis.localStorage, rng = Math.random } = {}) {
    this.rng = rng; this.rooms = {}; this.at = null; this.store = null;
    try { this.store = open(); const v = JSON.parse(this.store?.getItem(KEY) ?? '{}'); if (v && typeof v === 'object' && !Array.isArray(v)) this.rooms = Object.fromEntries(Object.entries(v).filter(([, n]) => Number.isInteger(n) && n >= 0)); } catch (e) { console.warn('The sound person forgot', e); }
  }
  /** Called while you stand at the venue. loading: 0 to 1. Returns a line once per load-in, or null. */
  hello(venue, loading) { if (!venue || loading <= 0) { this.at = null; return null; } if (this.at === venue.name || loading < 0.15) return null; this.at = venue.name; const l = SAYS[moodOf(this.rooms[venue.name])]; return l[Math.floor(this.rng() * l.length)]; }
  /** The gig is over and n people came. */
  played(venue, n) { if (!venue) return; this.rooms = { ...this.rooms, [venue.name]: n }; try { this.store?.setItem(KEY, JSON.stringify(this.rooms)); } catch (e) { console.warn('The sound person could not write that down', e); } }
}
