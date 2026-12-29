/* Postcards: pull up beside one of the big cameras, stop, and it takes your picture with the landmark behind you. The pictures stay on this device. No rendering. */
import { POSTCARDS } from './postcard-list.js';

export const SNAP = { near: 10, still: 1.6, hold: 0.7, back: 9.5, aside: 3.4, up: 2.7 };
const KEY = 'guber-eats-v2.postcards';
export const CARDS = POSTCARDS.map(([area, title, x, z, tx, tz, line], id) => ({ id, area, title, x, z, tx, tz, line, h: Math.atan2(tx - x, tz - z) }));
/** Where to stand for the picture: [camera, looking at], the van in front and the landmark over its roof. blocked(x, z): inside a wall there? */
export function framing(card, car, blocked = () => false) {
  const d = Math.hypot(car.x - card.tx, car.z - card.tz) || 1, ux = (car.x - card.tx) / d, uz = (car.z - card.tz) / d;
  for (const k of [1, 0.75, 0.55]) for (const s of [1, -1]) { const x = car.x + ux * SNAP.back * k - uz * SNAP.aside * s, z = car.z + uz * SNAP.back * k + ux * SNAP.aside * s; if (!blocked(x, z)) return [[x, car.y + SNAP.up * (0.6 + k * 0.4), z], [car.x - ux * 6, car.y + 3.1, car.z - uz * 6]]; }
  return [[car.x + ux * 5, car.y + 5, car.z + uz * 5], [car.x - ux * 6, car.y + 2.4, car.z - uz * 6]];
}
export class Postcards {
  constructor({ open = () => globalThis.localStorage } = {}) {
    this.list = CARDS; this.pictures = {}; this.store = null; this.wait = 0; this.at = null;
    try { this.store = open(); const kept = JSON.parse(this.store?.getItem(KEY) ?? '{}'); if (kept && typeof kept === 'object' && !Array.isArray(kept)) this.pictures = Object.fromEntries(Object.entries(kept).filter(([k, v]) => CARDS.some((c) => c.title === k) && (v === '' || /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(v)))); } catch (e) { console.warn('The postcards could not be read', e); }
  }
  get count() { return Object.keys(this.pictures).length; }
  has(c) { return c.title in this.pictures; }
  /** Returns the card to take now, once per stop, or null. */
  update(dt, car) {
    const c = this.list.find((p) => Math.hypot(p.x - car.x, p.z - car.z) < SNAP.near); if (!c) { this.at = null; this.wait = 0; return null; } if (this.at === c) return null;
    this.wait = car.speed < SNAP.still && car.grounded ? this.wait + dt : 0; if (this.wait < SNAP.hold) return null; this.at = c; this.wait = 0; return c;
  }
  /** picture: a small jpeg as text. Too full to keep them all? The card still counts, without its picture. */
  keep(c, picture) {
    this.pictures = { ...this.pictures, [c.title]: picture }; if (!this.store) return; try { this.store.setItem(KEY, JSON.stringify(this.pictures)); } catch (e) { console.warn('No room for that postcard', e); try { this.store.setItem(KEY, JSON.stringify({ ...this.pictures, [c.title]: '' })); } catch (e2) { console.warn('The postcards could not be saved', e2); } }
  }
}
