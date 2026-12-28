/* Who is waiting for the bus, what they brought, and what they say if you stop next to them. Everybody is made up. Local metres: x along the curb, z toward the street, the stop at 0. No rendering. */
import { ball, box, cyl, person, reaching, ring } from './local-shapes.js';
import { areaOf } from './order-words.js';
import { mulberry32 } from './util.js';

const DARK = 0x17181b, WHITE = 0xf2f0ea, RED = 0xb3202c, GOLD = 0xd9b04a, STEEL = 0x9aa3aa, WOOD = 0x8a5a34, BLUE = 0x27508f, GREEN = 0x3f7a4a, PINK = 0xe86fa8, BONE = 0xe9e2cf, GLOW = 0xdff4ff, Q = Math.PI / 2;
/** make(color): one person and their things at 0,0 looking along z. from, to: years. n: how many in the deck. */
export const RIDERS = [
  { id: 'reader', n: 4, make: (c) => [...reaching(person(0, 0, 0, c), 1.1, 1.1), box(0, 1.24, 0.54, 0.56, 0.36, 0.03, WHITE, -0.3), box(0, 1.24, 0.56, 0.03, 0.36, 0.03, STEEL, -0.5)] },
  { id: 'sax', n: 3, make: (c) => [...person(0, 0, 0, c, { arms: [0.2, 0.2] }), box(0.42, 0.42, 0, 0.2, 0.8, 0.32, DARK), box(0.42, 0.9, 0.05, 0.05, 0.08, 0.16, GOLD)] },
  { id: 'bass', n: 2, make: (c) => [...person(0, 0, 0, c, { arms: [0.4, 0.9] }), cyl(0.62, 0.65, -0.05, 0.42, 0.36, 0.3, DARK, Q), cyl(0.62, 1.15, -0.05, 0.28, 0.26, 0.3, DARK, Q), box(0.62, 1.75, -0.05, 0.14, 0.9, 0.14, DARK)] },
  { id: 'groceries', n: 4, make: (c) => [...person(0, 0, 0, c, { arms: [0.15, 0.15] }), ...[-0.42, 0.42].flatMap((x) => [box(x, 0.3, 0.05, 0.3, 0.5, 0.2, BONE), cyl(x, 0.62, 0.05, 0.05, 0.02, 0.25, GREEN)])] },
  { id: 'cake', n: 2, make: (c) => [...reaching(person(0, 0, 0, c), 1.1, 1.1), box(0, 1.13, 0.5, 0.5, 0.05, 0.4, STEEL), cyl(0, 1.24, 0.5, 0.18, 0.18, 0.18, PINK), cyl(0, 1.38, 0.5, 0.015, 0.015, 0.12, WHITE), ball(0, 1.46, 0.5, 0.02, 1, GOLD)] },
  { id: 'lamp', n: 2, make: (c) => [...reaching(person(0, 0, 0, c), null, 0.35), cyl(0.29, 0.04, 0.26, 0.18, 0.18, 0.06, GOLD), cyl(0.29, 0.8, 0.26, 0.02, 0.02, 1.5, GOLD), cyl(0.29, 1.65, 0.26, 0.26, 0.14, 0.3, BONE)] },
  { id: 'fish', n: 2, make: (c) => [...reaching(person(0, 0, 0, c), 1.1, 1.1), ball(0, 1.25, 0.5, 0.2, 1, 0x9fd0ea), ball(0.03, 1.24, 0.68, 0.04, 0.7, 0xe8742a)] },
  { id: 'umbrella', n: 3, make: (c) => [...reaching(person(0, 0, 0, c), null, 1.2), cyl(0.29, 1.65, 0.56, 0.015, 0.015, 1, DARK), cyl(0.29, 2.2, 0.56, 0.7, 0.03, 0.3, RED)] },
  { id: 'nurse', n: 3, make: () => [...reaching(person(0, 0, 0, 0x5f9aa8), null, 1.0), cyl(0.29, 1.17, 0.52, 0.04, 0.05, 0.13, WHITE)] },
  { id: 'mascot', n: 1, make: () => [...person(0, 0, 0, 0x8a5a34, { arms: [0.3, 0.3], wide: 1.3 }), ball(0.5, 0.35, 0.1, 0.32, 0.95, 0x4a2a1a), ball(0.5, 0.42, 0.28, 0.2, 0.8, 0xc9a26b)] }, // head off, long day
  { id: 'cat', n: 2, make: (c) => [...person(0, 0, 0, c, { arms: [0.2, 0.2] }), box(0.5, 0.22, 0.1, 0.34, 0.36, 0.5, STEEL), box(0.5, 0.22, 0.36, 0.26, 0.26, 0.02, DARK), ball(0.44, 0.24, 0.38, 0.02, 1, GOLD), ball(0.54, 0.24, 0.38, 0.02, 1, GOLD)] },
  { id: 'chess', n: 1, make: (c) => [...person(0, 0, 0, c, { arms: [0.9, 0.2] }), box(0.6, 0.7, 0.1, 0.5, 0.04, 0.5, WOOD), cyl(0.6, 0.35, 0.1, 0.04, 0.04, 0.7, DARK), ...[0, 1, 2, 3].map((i) => cyl(0.45 + (i % 2) * 0.3, 0.79, -0.04 + (i >> 1) * 0.28, 0.035, 0.02, 0.14, i % 2 ? WHITE : DARK))] },
  { id: 'boombox', n: 4, to: 1999, make: (c) => [...person(0, 0, 0, c, { arms: [0.2, 2.7] }), box(0.36, 1.68, 0, 0.2, 0.3, 0.6, DARK), ...[-0.18, 0.18].map((z) => cyl(0.47, 1.68, z, 0.1, 0.1, 0.02, STEEL, 0, 0, Q))] },
  { id: 'pager', n: 3, to: 1999, make: (c) => [...reaching(person(0, 0, 0, c), null, 1.1), box(0.29, 1.2, 0.55, 0.1, 0.06, 0.03, DARK)] },
  { id: 'cdman', n: 3, from: 1995, to: 2008, make: (c) => [...reaching(person(0, 0, 0, c), null, 1.0), cyl(0.29, 1.15, 0.52, 0.09, 0.09, 0.03, STEEL), ring(0, 1.64, 0, 0.16, 0.02, DARK)] },
  { id: 'flip', n: 3, from: 2000, to: 2009, make: (c) => [...person(0, 0, 0, c, { arms: [0.15, 2.6] }), box(0.3, 1.52, 0.06, 0.05, 0.16, 0.09, STEEL)] },
  { id: 'emo', n: 2, from: 2000, to: 2009, make: () => [...person(0, 0, 0, DARK, { arms: [0.1, 0.1] }), box(0.08, 1.72, 0.1, 0.26, 0.14, 0.14, DARK), box(0, 0.95, 0.16, 0.3, 0.05, 0.02, WHITE)] },
  { id: 'phone', n: 5, from: 2010, make: (c) => [...reaching(person(0, 0, 0, c), null, 1.1), box(0.29, 1.22, 0.55, 0.08, 0.15, 0.012, DARK, -0.5), box(0.29, 1.225, 0.54, 0.07, 0.13, 0.012, GLOW, -0.5)] },
  { id: 'terrarium', n: 2, from: 2010, to: 2019, make: (c) => [...reaching(person(0, 0, 0, c), 1.1, 1.1), cyl(0, 1.2, 0.46, 0.13, 0.13, 0.26, 0xbfe0d8), ball(0, 1.16, 0.46, 0.09, 0.8, GREEN)] },
  { id: 'typist', n: 2, from: 2010, to: 2019, make: (c) => [...reaching(person(0, 0, 0, c), 1.1, 1.1), box(0, 1.1, 0.46, 0.4, 0.12, 0.3, 0x3f9fa8), box(0, 1.24, 0.36, 0.26, 0.2, 0.01, WHITE, 0.2)] },
  { id: 'laptop', n: 3, from: 2020, make: (c) => [...reaching(person(0, 0, 0, c), 1.1, 1.1), box(0, 1.08, 0.46, 0.36, 0.02, 0.24, STEEL), box(0, 1.2, 0.58, 0.36, 0.24, 0.02, STEEL, 0.2), box(0, 1.2, 0.565, 0.32, 0.2, 0.01, GLOW, 0.2)] },
  { id: 'plant', n: 2, from: 2020, make: (c) => [...reaching(person(0, 0, 0, c), 0.85, 0.85), cyl(0, 0.95, 0.42, 0.14, 0.18, 0.26, 0xb8674a), ...[0, 1, 2, 3, 4].map((i) => ball(Math.cos(i * 1.26) * 0.16, 1.3 + (i % 2) * 0.16, 0.42 + Math.sin(i * 1.26) * 0.12, 0.12, 0.7, GREEN))] },
];
const CLOTHES = [0x7a2f2a, 0x2f4a36, 0x3a4f78, 0x8a6a3a, 0x5a4a68, 0x46505c, 0xb3402c, 0x3f7a4a], SPACE = 0.95;
const standing = (r, decade) => (r.from ?? 0) <= decade && (r.to ?? 9999) >= decade;
/** Who waits at stop i this decade: [{x, z, h, make}], nobody at some. sheltered: under a roof. */
export function waiting(i, decade, sheltered) {
  const rng = mulberry32(i * 6151 + decade * 13 + 7), n = Math.floor(rng() * (sheltered ? 4 : 3)), deck = RIDERS.filter((r) => standing(r, decade)).flatMap((r) => Array(r.n).fill(r)), out = [], had = new Set();
  while (out.length < n) { const r = deck[Math.floor(rng() * deck.length)]; if (had.has(r.id)) continue; had.add(r.id); const c = CLOTHES[Math.floor(rng() * CLOTHES.length)], k = out.length; out.push({ id: r.id, x: sheltered ? (k - 1) * SPACE : (k + 1) * SPACE * (k % 2 ? -0.6 : 1), z: sheltered ? 0.2 : -0.15, h: (rng() - 0.5) * 0.9, make: () => r.make(c) }); }
  return out;
}

const SAY = ['I have been here since the last mayor', 'You are not the bus. You are the right size though', 'It said four minutes. That was a season ago', 'If I sit down it comes. If I stand it does not', 'I could have walked. I could have moved', 'Are you hiring? Are you hiring anybody who is not you?', 'I am not waiting. I live at this stop now', 'The bus went by. It waved', 'I only take the bus to write lyrics. I have a double album', 'Do you do airport runs? Do you do Tuesday?', 'That is my order you have there. I can smell it', 'Every bus I miss is somebody else’s bus I made'];
const SAY_THEN = {
  1990: ['I need two quarters and a dream', 'My walkman ate the tape. It was mostly your tape', 'I will page you when it comes', 'The schedule is printed. That is how you know it is wrong'],
  2000: ['They say it will have a satellite. It does not have a heater', 'I texted the bus. It costs ten cents to be ignored', 'I am burning a CD for this ride. It needs to be longer', 'I met my last three drummers right here'],
  2010: ['The app says it is here. Look at me. Look at the app', 'I would take a scooter but I have a face', 'They painted the bus. It is late in a new color', 'This stop has a food truck now. It has better hours'],
  2020: ['It is six feet or six stops, your choice', 'There is a dot on the ground, so I stand on the dot', 'I am on mute. I have been on mute since March', 'They are building a faster bus. I plan to be here for it'],
};
const SAY_AT = {
  Downtown: 'It is after five. That was the last person', Campus: 'I have a final in a building I have never seen', 'Short North': 'I got off here to look at one painting. That was brunch ago', Clintonville: 'I brought soup for the driver. There is enough for you', Linden: 'My grandmother says slow down. She is not even here and she says it',
  'German Village': 'The wheels do not like these bricks. Neither do my fillings', Franklinton: 'I am carrying a sculpture. It is this bench', 'Old North': 'I play at nine. It is ten', SoHud: 'I am going home. Home is a basement with a stage', 'Weinland Park': 'I rode this line when it had ashtrays',
  'Olde Towne East': 'I bought a doorknob. The house is next', 'King-Lincoln': 'My uncle played every room on this street, twice a night', 'Milo-Grogan': 'The train has it. The train always has it', 'Italian Village': 'My stop was an orchard, then a garage, and now it is a lobby', 'Vic Village': 'I am dressed like this for a tour. I am not on the tour',
  'Harrison West': 'I can hear the river and somebody’s podcast', 'Arena District': 'Forty dollars to park, two to sit here with me', 'Scioto Mile': 'A goose is ahead of me in line', 'Brewery District': 'I came for one drink in 1996',
};
export const linesAt = (x, z, decade) => [...(SAY_AT[areaOf(x, z)] ? [SAY_AT[areaOf(x, z)]] : []), ...SAY_THEN[decade], ...SAY];
export const TALK = { near: 7, slow: 2.5, rest: 40 };
/** Somebody at a stop talks to you when you pull up slowly: once a stop, and not all the time. stops: [{x, z, people(decade)}]. */
export class BusTalk {
  /** near: metres at which they speak. */
  constructor(stops, rng, areas = linesAt, near = TALK.near) { Object.assign(this, { stops, rng, near, lines: areas, told: new Set(), used: new Set(), rest: 0, look: 0 }); }
  update(dt, car, decade) {
    this.rest -= dt; this.look -= dt; if (this.look > 0 || this.rest > 0 || car.y < -2 || Math.hypot(car.vx, car.vz) > TALK.slow) return null; this.look = 0.4;
    const s = this.stops.find((t) => !this.told.has(t) && Math.hypot(t.x - car.x, t.z - car.z) < this.near && t.people(decade).length); if (!s) return null; this.told.add(s); this.rest = TALK.rest;
    const all = this.lines(s.x, s.z, decade), fresh = all.filter((l) => !this.used.has(l)), from = fresh.length ? fresh : all, line = from[0] === all[0] && this.rng() < 0.4 ? from[0] : from[Math.floor(this.rng() * from.length)]; this.used.add(line); return line;
  }
}
