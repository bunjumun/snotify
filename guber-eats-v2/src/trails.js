/* The mysteries: one for each decade, six people in six parts of town who each know a little and send you to the next. Everybody is always standing there; they only talk in order. All made up. No rendering.
   Shapes face +z, toward the street. */
import { ball, box, cyl, person as folk, reaching, ring } from './local-shapes.js';

const DARK = 0x26282c, WHITE = 0xeeeae0, WOOD = 0x8a6540, PALE = 0xc9a26b, STEEL = 0xb4bcc4, GOLD = 0xd9b04a, RED = 0xb3202c, BLUE = 0x3f6fa8, GREEN = 0x3f7a4a, PURPLE = 0x7a4a8a, ORANGE = 0xe0662e, TEAL = 0x3f9fa8, PINK = 0xe86fa8, Q = Math.PI / 2;
const by = (c, l = 0.2, r = 0.2) => reaching(folk(0, 0, 0, c), l, r), amp = (x, z, c = DARK) => [box(x, 0.5, z, 0.8, 1, 0.42, c), box(x, 0.42, z + 0.22, 0.7, 0.7, 0.01, 0x4a4d52), box(x, 0.88, z + 0.22, 0.7, 0.12, 0.01, GOLD)], hat = (c) => [cyl(0, 1.86, 0, 0.16, 0.15, 0.16, c), cyl(0, 1.79, 0, 0.27, 0.27, 0.02, c)];
/** first: how it starts. done: what you hear at the end, after the last line. pay: dollars. stops: neighborhood, who, what they say, what they look like. */
export const TRAILS = {
  1990: { name: 'The Stolen Amp', short: 'Amp', pay: 120, first: 'It was on the sidewalk for one minute. Somebody in Short North saw it go', stops: [
    ['Short North', 'A Man With A Pager', '“Loud thing, on wheels? It went up High with two guys and a sandwich. Try Campus”', () => [...by(BLUE, 0.3, 1.6), box(0.29, 1.46, 0.62, 0.1, 0.07, 0.05, DARK)]],
    ['Campus', 'A Student, Sixth Year', '“They plugged it in at a party. It blew the fuses to the whole block. It left for Old North”', () => [...by(RED, 1, 0.3), cyl(-0.3, 1.12, 0.54, 0.05, 0.04, 0.12, RED), box(0.4, 0.2, 0.2, 0.5, 0.4, 0.3, BLUE)]],
    ['Old North', 'The Upstairs Neighbor', '“I heard it. I heard ALL of it. They sold it to a church in Linden. Praise be”', () => [...by(PURPLE, 2.6, 2.6), ball(0, 1.74, 0, 0.2, 0.7, PINK)]],
    ['Linden', 'The Choir Director', '“It was too much for the altos. We traded it for a piano. The piano man is in Milo-Grogan”', () => [...by(WHITE, 1.4, 1.4), box(0, 1.32, 0.62, 0.5, 0.02, 0.36, PALE, 0.5)]],
    ['Milo-Grogan', 'The Piano Man', '“I gave it to my nephew. He is in a band now, which is your fault. He is in Franklinton”', () => [...by(GREEN, 0.9, 0.9), ...hat(DARK), box(0, 1, 0.5, 0.9, 0.1, 0.3, WHITE)]],
    ['Franklinton', 'The Nephew', '“This is YOUR amp? I wrote nine songs on it.” They are good. That is the worst part', () => [...by(ORANGE, 0.9, 0.7), box(0.05, 1.1, 0.27, 0.42, 0.32, 0.08, RED, 0, 0, 0.3), ...amp(0.95, 0)]],
  ], done: 'You let the kid keep it. The kid’s mom gave you $120 and a look' },
  2000: { name: 'The Missing Drummer', short: 'Drummer', pay: 150, first: 'You have a show in a week and no drummer. Somebody in Italian Village had him last', stops: [
    ['Italian Village', 'His Old Roommate', '“He left owing two months and a blender. He said he was going to find himself, in SoHud”', () => [...by(TEAL, 0.9, 0.9), cyl(0, 1.12, 0.46, 0.09, 0.12, 0.3, 0xbfe0e8), box(0, 0.94, 0.46, 0.2, 0.1, 0.2, DARK)]],
    ['SoHud', 'His Bandmate, Other Band', '“He is in five bands. We share him. It is my week, and he is not here. Ask in Clintonville”', () => [...by(DARK, 0.9, 0.7), box(0, 1.1, 0.27, 0.42, 0.32, 0.08, GOLD, 0, 0, 0.3), box(-0.45, 1.2, 0.27, 0.7, 0.06, 0.05, WOOD, 0, 0, -0.3)]],
    ['Clintonville', 'His Mother', '“He was here for laundry. He took a casserole to a girl in Vic Village. Tell him to call”', () => [...by(PINK, 1.2, 1.2), box(0, 1.2, 0.6, 0.5, 0.12, 0.34, BLUE), cyl(0.7, 0.3, 0.2, 0.3, 0.24, 0.5, WHITE)]],
    ['Vic Village', 'The Girl', '“I got the casserole. I did not get the drummer. He took a job at a brewery, down in the district”', () => [...by(PURPLE, 0.9, 0.3), box(0, 1, 0.5, 0.5, 0.12, 0.34, BLUE), cyl(0, 1.14, 0.5, 0.02, 0.02, 0.24, STEEL, 0.4)]],
    ['Brewery District', 'His Boss, For One Shift', '“He tapped on every keg. They all sound flat now. He got on a bus toward Olde Towne”', () => [...by(BLUE, 0.2, 1), cyl(0.75, 0.35, 0.1, 0.27, 0.27, 0.7, STEEL), cyl(0.75, 0.5, 0.1, 0.29, 0.29, 0.05, 0x8d969e), box(0, 0.8, 0.17, 0.44, 0.6, 0.02, WHITE)]],
    ['Olde Towne East', 'The Drummer', '“Oh, hey. Was that this week?” He has been one street over from practice the whole time', () => [...by(RED, 1.1, 1.1).map((s) => [s[0], s[1], s[2], s[3] - 0.3, ...s.slice(4)]), cyl(0, 0.6, 0.3, 0.2, 0.2, 0.18, WHITE), cyl(0, 0.26, 0.3, 0.02, 0.02, 0.52, STEEL), ...[-0.2, 0.2].map((x) => cyl(x, 0.95, 0.35, 0.012, 0.012, 0.42, WOOD, 1))]],
  ], done: 'He is in. He needs a ride, gas money, and a kit. You got $150 for the blender' },
  2010: { name: 'The Lost Master Tape', short: 'Tape', pay: 200, first: 'Your only good recording is on one reel. The studio is a juice bar now. Ask in German Village', stops: [
    ['German Village', 'The Studio Owner, Retired', '“I sold the board, the room and the name. The tapes went to an estate sale in King-Lincoln”', () => [...by(0x7a6a5a, 0.3, 0.9), ...hat(0x5a4a38), cyl(-0.38, 0.45, 0.3, 0.018, 0.018, 0.9, WOOD), cyl(0.3, 1.1, 0.5, 0.16, 0.16, 0.03, STEEL, Q)]],
    ['King-Lincoln', 'The Estate Sale Lady', '“A box of round things? A man in a scarf bought it for the box. He has a loft Downtown”', () => [...by(GOLD, 0.6, 0.6), box(-0.8, 0.4, 0.1, 0.7, 0.8, 0.5, PALE), box(0.8, 0.3, 0.1, 0.6, 0.6, 0.5, PALE), box(0.8, 0.75, 0.1, 0.3, 0.3, 0.2, TEAL)]],
    ['Downtown', 'The Man In The Scarf', '“It is on my wall. It is about analog.” The reel on his wall is empty. “The tape? Weinland Park”', () => [...by(DARK, 0.2, 2), ring(0, 1.44, 0.04, 0.17, 0.07, RED, Q), box(0.12, 1.2, 0.19, 0.1, 0.5, 0.04, RED), ring(0.29, 1.7, 0.55, 0.16, 0.03, STEEL)]],
    ['Weinland Park', 'A Gardener', '“It keeps the birds off the tomatoes. The good part is over there. No, the rest blew to the Arena”', () => [...by(GREEN, 0.9, 0.4), ...[-0.9, 0.9].map((x) => cyl(x, 0.6, 0.4, 0.025, 0.025, 1.2, WOOD)), ...[0.7, 1, 1.15].map((y) => box(0, y, 0.4, 1.8, 0.02, 0.01, 0x4a2f22)), ...[-0.5, 0.1, 0.6].map((x) => ball(x, 0.35, 0.4, 0.11, 0.9, RED))]],
    ['Arena District', 'A Zamboni Driver, Off Duty', '“I scooped up a mile of it. My kid made a costume. The school is up in Harrison West”', () => [...by(BLUE, 0.3, 0.3), cyl(0, 1.84, 0, 0.17, 0.15, 0.12, WHITE), box(0.6, 0.1, 0.2, 0.7, 0.2, 0.3, WHITE)]],
    ['Harrison West', 'A Child, As A Mummy', '“It is my COSTUME.” You ask to hear one arm. It is the guitar solo. It is the good take', () => reaching(folk(0, 0, 0, 0x4a2f22), 1.5, 1.5).map((s) => (s[0] === 'ball' ? ['ball', s[1] * 0.65, s[2] * 0.65, s[3] * 0.65, s[4] * 0.65, ...s.slice(5)] : [s[0], ...s.slice(1, 7).map((v) => v * 0.65), ...s.slice(7)]))],
  ], done: 'You recorded the kid standing still. A label paid $200 for it. They think it is a concept' },
  2020: { name: 'The Band Password', short: 'Password', pay: 250, first: 'All your songs are in one account. Six people each know a piece of the password. Start on Campus', stops: [
    ['Campus', 'The First Bassist', '“It starts with the name of the cat. I do not remember the cat. Ask the singer, in the Short North”', () => [...by(PURPLE, 0.9, 0.7), box(0, 1.1, 0.27, 0.42, 0.32, 0.08, DARK, 0, 0, 0.3), box(-0.5, 1.22, 0.27, 0.8, 0.06, 0.05, WOOD, 0, 0, -0.3)]],
    ['Short North', 'The Singer', '“Mister Biscuits. Then it is a year, but which one? He knows, the money guy. Scioto Mile”', () => [...by(PINK, 0.4, 2.1), cyl(0.29, 1.78, 0.5, 0.03, 0.05, 0.2, DARK)]],
    ['Scioto Mile', 'The Manager', '“The year we almost made it. 2011.” He takes ten percent of that. “Then a symbol. German Village”', () => [...by(0x3a4a66, 1.6, 0.2), box(-0.29, 1.5, 0.6, 0.09, 0.18, 0.03, 0x8fd0ff), box(0.4, 0.5, 0.1, 0.12, 0.34, 0.46, WOOD)]],
    ['German Village', 'The Album Artist', '“It is a tiny van. I drew it.” It is a dollar sign. “Then it is a food. Ask him, in Italian Village”', () => [...by(WHITE, 0.9, 1.5), ...[-0.3, 0.3].map((x) => cyl(-0.85 + x, 0.75, 0, 0.02, 0.02, 1.55, WOOD, 0, 0, x * 0.3)), box(-0.85, 1.15, 0.08, 0.8, 0.65, 0.04, WHITE), box(-0.85, 1.1, 0.11, 0.4, 0.2, 0.01, PALE)]],
    ['Italian Village', 'The Second Drummer', '“Burrito, capital B. Then the word sorry. She had it changed, in Clintonville. After the van thing”', () => [...by(RED, 1.2, 0.3), cyl(-0.29, 1.24, 0.62, 0.05, 0.05, 0.2, STEEL, 0, 0, Q)]],
    ['Clintonville', 'The Person You Wrote The Songs About', '“You could have just asked me.” She already has it typed in. It has been her account since 2014', () => [...by(TEAL, 0.9, 0.9), box(0, 1.02, 0.5, 0.4, 0.02, 0.28, STEEL), box(0, 1.16, 0.63, 0.4, 0.28, 0.02, STEEL, -0.2), box(0, 1.16, 0.617, 0.36, 0.23, 0.01, 0x8fd0ff, -0.2)]],
  ], done: 'You are in. There are 212 songs. There is also $250 nobody knew about' },
};
export const RULE = { first: 40, near: 7.5, still: 1.8, hold: 0.4 };
/** list: [stop, x, z, heading, decade]. One mystery per decade; each starts by itself a little way into the drive. */
export class Trails {
  constructor(list) { this.all = list.map(([n, x, z, h, decade]) => { const [area, who, line, make] = TRAILS[decade].stops[n]; return { n, x, z, h, decade, area, who, line, kind: { make } }; }); this.at = {}; this.wait = RULE.first; this.stood = 0; this.shy = null; }
  /** Who to see next, or null before it starts and after it ends. */
  goal(decade) { const n = this.at[decade]; return n === undefined ? null : this.all.find((s) => s.decade === decade && s.n === n) ?? null; }
  /** {type: 'start' | 'clue' | 'end' | 'early', trail, stop} or null. */
  update(dt, car, decade) {
    const trail = TRAILS[decade]; if (!trail) return null; if (this.at[decade] === undefined) { this.wait -= dt; if (this.wait > 0) return null; this.wait = RULE.first; this.at[decade] = 0; return { type: 'start', trail }; }
    const s = this.all.find((p) => p.decade === decade && Math.hypot(p.x - car.x, p.z - car.z) < RULE.near); if (!s) { this.stood = 0; this.shy = null; return null; } this.stood = car.speed < RULE.still ? this.stood + dt : 0; if (this.stood < RULE.hold) return null; this.stood = 0;
    const n = this.at[decade]; if (s.n !== n) { if (this.shy === s || s.n < n) return null; this.shy = s; return { type: 'early', trail, stop: s }; }
    this.at[decade] = n + 1; return { type: n + 1 === trail.stops.length ? 'end' : 'clue', trail, stop: s };
  }
}
