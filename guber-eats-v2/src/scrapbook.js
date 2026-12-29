/* The scrapbook: everything that has been said to you or drifted past, kept for good like Local Knowledge. Pages fill up when a line is shown on screen. No rendering. */
import { AMENITIES } from './amenities.js';
import { BACK_KINDS } from './back-doors.js';
import { AFTER, PLACE } from './band-lines.js';
import { TRAILS } from './trails.js';
import { WEAR } from './van-wear.js';
import { PLAYERS } from './buskers.js';
import { DECADES, REGULARS } from './regulars.js';
import { RUNAWAYS } from './runaways.js';
import { BIKE_CREWS } from './bike-crews.js';
import { LOADS } from './car-loads.js';
import { CREWS } from './crew-kinds.js';
import { HOUSE, NIGHTS } from './gig-words.js';
import { DJS } from './djs.js';
import { GARAGE_KINDS } from './garages.js';
import { KEEPSAKES } from './keepsakes.js';
import { LEGENDS } from './legend-kinds.js';
import { MESSAGES } from './messages.js';
import { PARTY_KINDS } from './party-kinds.js';
import { PATIO_KINDS } from './patio-kinds.js';
import { RIVERSIDE_KINDS } from './riverside-kinds.js';
import { SKY_KINDS } from './sky-odd.js';
import { STAND_KINDS } from './stand-kinds.js';
import { TRACKSIDE_KINDS } from './trackside-kinds.js';

const KEY = 'guber-eats-v2.scraps', kinds = (list) => list.map((k) => ({ id: k.id, name: k.name, lines: [k.line, k.said].filter(Boolean) })), said = (list) => list.map((k) => ({ id: k.id, lines: [k.said] }));
/** One page: what it is called, what to say when it is full, and what can be on it. */
export const PAGES = [
  { id: 'sky', name: 'Up in the sky', full: 'You looked up more than anybody in the county', items: SKY_KINDS.map((k) => ({ id: k.id, lines: [k.line] })) },
  { id: 'walk', name: 'Walking groups', full: 'You have met every procession in town and joined none', items: kinds(CREWS) },
  { id: 'bike', name: 'People on bikes', full: 'They all wave now. Some of them use the whole hand', items: kinds(BIKE_CREWS) },
  { id: 'dj', name: 'DJ stories', full: 'You heard every story to the end. They know. They were lonely', items: Object.entries(DJS).flatMap(([d, list]) => list.flatMap((dj, i) => dj.lines.map((l, n) => ({ id: `${d}.${i}.${n}`, name: dj.who, lines: [l] })))) },
  { id: 'mail', name: 'Messages', full: 'Four decades of messages and not one of them was good news', items: Object.entries(MESSAGES).flatMap(([d, list]) => list.map(([who, what], i) => ({ id: `${d}.${i}`, name: who, lines: [what] }))) },
  { id: 'river', name: 'By the water', full: 'You know everybody on both banks', items: said(RIVERSIDE_KINDS) },
  { id: 'track', name: 'By the tracks', full: 'You could conduct', items: said(TRACKSIDE_KINDS) },
  { id: 'party', name: 'Block parties', full: 'You were invited to none and stopped at all', items: said(PARTY_KINDS) },
  { id: 'table', name: 'At the tables', full: 'You have overheard every table in town', items: said(PATIO_KINDS) },
  { id: 'stand', name: 'Trucks, yard sales and corner stores', full: 'You have watched everything in this town get unloaded', items: said(STAND_KINDS) },
  { id: 'garage', name: 'Open garages', full: 'You have looked in every garage in town. They have all looked back', items: kinds(GARAGE_KINDS.filter((k) => k.open)) },
  { id: 'roof', name: 'Highrise amenities', full: 'You have seen every amenity. You built them all', items: kinds(AMENITIES) },
  { id: 'back', name: 'Behind the venues', full: 'You have loaded in everywhere. Nobody carried anything for you', items: kinds(BACK_KINDS) },
  { id: 'band', name: 'What the band said', full: 'You have heard them out. They will start over', items: Object.entries({ ...PLACE, 'About the highrises': AFTER.tower, 'About a lost venue': AFTER.venue, 'About the money': AFTER.paid, 'About your driving': AFTER.hit, 'About the record store': AFTER.shop, 'About a sale': AFTER.sold, 'About a good crowd': AFTER.crowd, 'About a bad crowd': AFTER.empty, 'About a last night': AFTER.lastcall }).map(([name, list]) => ({ id: name, name, lines: list.map((l) => l.split('|')[1]) })) },
  { id: 'gig', name: 'Gigs played', full: 'You have played every room in town. You are still the opener', items: [...Object.entries(NIGHTS).map(([name, l]) => ({ id: name, name, lines: [l] })), { id: 'house', name: 'A house show', lines: [HOUSE] }] },
  { id: 'wear', name: 'Repairs', full: 'Every repair there is. None of them are repairs', items: WEAR.map((w) => ({ id: w.name, name: w.name, lines: [w.line] })) },
  { id: 'busk', name: 'Street musicians', full: 'You have tipped everyone who ever had a hat', items: PLAYERS.map((p) => ({ id: p.id, name: p.name, lines: p.lines })) },
  { id: 'regular', name: 'Regulars, by decade', full: 'You have known them all for forty years. You look great', items: REGULARS.flatMap((r) => r.seen.map(([, line], n) => ({ id: `${r.id}.${DECADES[n]}`, name: `${r.name}, ${DECADES[n]}s`, lines: [line] }))) },
  { id: 'loose', name: 'Things that got loose', full: 'All of it is back where it goes. For now', items: RUNAWAYS.map((k) => ({ id: k.id, name: k.name, lines: [k.got] })) },
  { id: 'clue', name: 'Witnesses', full: 'Four mysteries, solved by a delivery driver. The police sent nothing', items: Object.entries(TRAILS).flatMap(([d, t]) => t.stops.map(([, who, line], n) => ({ id: `${d}.${n}`, name: who, lines: [line] }))) },
  { id: 'keep', name: 'Keepsakes', full: 'The glove box will not close. It never will again', items: KEEPSAKES.map((k) => ({ id: k.id, name: k.name, lines: [k.line] })) },
  { id: 'legend', name: 'Enormous things', full: 'You have seen every enormous thing. The regular sized ones are next', items: said(LEGENDS.map((k) => ({ id: k.id, said: k.line }))) },
  { id: 'car', name: 'What people strap to cars', full: 'You have seen every bad idea and a rope to go with it', items: said(LOADS) },
];
const WHERE = new Map(PAGES.flatMap((p) => p.items.flatMap((it) => it.lines.map((l) => [l, `${p.id}/${it.id}`]))));
export const SCRAPS = PAGES.reduce((n, p) => n + p.items.length, 0);
export class Scrapbook {
  constructor({ open = () => globalThis.localStorage } = {}) {
    this.got = new Set(); this.store = null;
    try { this.store = open(); const known = new Set(WHERE.values()), kept = JSON.parse(this.store?.getItem(KEY) ?? '[]'); if (Array.isArray(kept)) this.got = new Set(kept.filter((k) => known.has(k))); } catch (e) { console.warn('The scrapbook could not be read', e); }
  }
  get count() { return this.got.size; }
  page(p) { return p.items.filter((it) => this.got.has(`${p.id}/${it.id}`)); }
  /** A line was shown. Returns the page it filled, if it was the last thing missing from one. */
  hear(line) {
    const key = WHERE.get(line); if (!key || this.got.has(key)) return null; this.got = new Set([...this.got, key]); this.keep();
    const p = PAGES.find((x) => key.startsWith(`${x.id}/`)); return this.page(p).length === p.items.length ? p : null;
  }
  has(line) { return this.got.has(WHERE.get(line)); }
  keep() { if (!this.store) return; try { this.store.setItem(KEY, JSON.stringify([...this.got])); } catch (e) { console.warn('The scrapbook could not be saved', e); this.store = null; } }
  /** For the pause screen: each page, how full, and the last few things on it. */
  pages(last = 4) { return PAGES.map((p) => { const have = this.page(p); return { name: p.name, have: have.length, all: p.items.length, last: have.slice(-last).map((it) => it.name ?? it.lines[0]) }; }); }
}
