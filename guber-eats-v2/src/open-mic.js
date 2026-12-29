/* Open mic: pull up outside one, stay for two songs, and leave with what is in the jar and a few people for tonight. The rooms and nights are real (sources in HANDOFF.md; years rounded); lines and money are PLACEHOLDERS for the user to change. No rendering. */
export const MICS = [
  { id: 'commongrounds', name: 'Common Grounds', night: 'Wednesday', x: -148, z: -5894, from: 1990, to: 1990 },
  { id: 'luna', name: 'Luna', night: 'Friday', x: -405, z: -2690, from: 1990, to: 1990 },
  { id: 'kerouac', name: 'Kafe Kerouac', night: 'Wednesday', x: -745.4, z: -5084, from: 2000, to: 2010 },
  { id: 'rubytuesday', name: 'Ruby Tuesday', night: 'poetry night', x: -4.6, z: -4583.5, from: 2010, to: 2010 },
  { id: 'rumba', name: 'Rumba Cafe', night: 'Wednesday', x: 32.9, z: -5828.9, from: 2010, to: 2020 },
  { id: 'bossy', name: 'Bossy Grrls', night: 'Monday', x: -912.6, z: -5884.4, from: 2020, to: 2020 },
];
export const SET = { radius: 7, still: 3, songs: 7 /* seconds for two songs */, jar: [0, 1, 2, 3, 3, 4, 5, 7, 11] /* today's dollars */ };
export const START = ['You are ninth on the list. You are also fourth. Go', 'Two songs. The host said two. The host is holding up two fingers', 'The espresso machine is in the wrong key. Begin', 'They called your name. They called it wrong, but it was yours'];
export const DONE = ['One person clapped on the two and the four. That is a drummer. Get their number', 'You forgot the second verse and sang the first one twice, slower. They cried', 'Somebody closed their laptop. All the way', 'The poet after you thanked you for warming up the stool', 'You said you had one more. The light went off. They still clapped'];
export class OpenMics {
  /** stop(x, z): where the van stops for a door, as in orders.js. usable(at): has that street loaded? */
  constructor(stop, usable = () => true, rng = Math.random) { this.rng = rng; this.usable = usable; this.all = MICS.map((m) => ({ ...m, ...stop(m.x, m.z) })).filter((m) => m.at); this.left = new Map(); this.t = 0; this.decade = null; this.n = 0; }
  open(decade) { return this.all.filter((m) => m.from <= decade && m.to >= decade); }
  /** How much of the set is played, 0 to 1. */
  get playing() { return Math.min(1, this.t / SET.songs); }
  update(dt, car, decade) {
    if (decade !== this.decade) { this.decade = decade; this.left = new Map(); this.t = 0; }
    const m = this.open(decade).find((p) => this.left.get(p.id) !== 'done' && Math.hypot(p.x - car.x, p.z - car.z) < SET.radius && this.usable(p.at)); if (!m || car.speed > SET.still) { const gone = this.t > 1.5 ? { type: 'left', mic: this.on } : null; this.t = 0; this.on = null; return gone; }
    const fresh = !this.t; this.on = m; this.t += dt; if (fresh) return { type: 'start', mic: m, line: START[this.n % START.length] }; if (this.t < SET.songs) return null;
    this.t = 0; this.left.set(m.id, 'done'); return { type: 'done', mic: m, tips: SET.jar[Math.floor(this.rng() * SET.jar.length)], line: DONE[this.n++ % DONE.length] };
  }
}
