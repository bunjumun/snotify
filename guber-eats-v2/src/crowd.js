/* Who is coming tonight: your errands before the gig double as promotion. Words and numbers are PLACEHOLDERS for the user to change. No rendering.
   Each source counts once a decade per person or shop (every delivery counts); at the gig each head pays at the door. */
export const SOURCES = {
  delivery: { n: 1, line: 'You put a flyer in the bag. It has soup on it now' },
  coffee: { n: 3, line: 'Flyer up on the corkboard, over three other bands' },
  record: { n: 5, line: 'The clerk is telling everybody who buys something else' },
  busker: { n: 2, line: 'They will come if they make enough for the cover' },
  mic: { n: 3, line: 'Three people from the open mic want to know what time doors are' },
  regular: { n: 2, line: 'They said maybe. They are bringing somebody' },
};
export const HEAD = 2.5; /* what one person brings you, in today's money, on a fair night; settling.js takes the promoter's share */
/** The room, by how many came: the biggest one you reached. */
export const ROOMS = [
  [0, 'Nobody came. The bartender turned around twice'], [1, 'You outnumbered the crowd. You introduced yourselves'], [6, 'Enough people to feel bad about the quiet song'],
  [12, 'Somebody stood up front. On purpose'], [20, 'You could not see the back wall. It is a small room, but still'], [30, 'People in the street were told to wait. For you'],
];
export class Crowd {
  constructor(got = []) { this.got = new Set(got.filter((k) => SOURCES[String(k).split('/')[0]])); }
  get count() { let n = 0; for (const k of this.got) n += SOURCES[k.split('/')[0]].n; return n; }
  /** Told somebody. Returns {n, line, first} for new people, or null when they already knew. */
  tell(kind, who) { const k = `${kind}/${who}`; if (this.got.has(k)) return null; const first = ![...this.got].some((g) => g.startsWith(`${kind}/`)); this.got.add(k); return { ...SOURCES[kind], first }; }
  /** The gig: how many came, what they paid and what the room was like. The next decade has not heard of you. */
  play(wage) { const n = this.count; this.got = new Set(); return { n, money: n * HEAD * wage, line: ROOMS.reduce((l, [least, text]) => (n >= least ? text : l), '') }; }
}
