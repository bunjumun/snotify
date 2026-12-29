/* The run you left, kept in this browser. Small and plain: money, decade, towers, collected things and where the van stood. What is not kept: the
   order in the van (it goes back on the board), traffic, and an army on your tail. No rendering. */
import { Config } from './config.js';
import { ERAS } from './eras.js';
import { TRAILS } from './trails.js';
import { BAND, GEAR } from './band-list.js';
import { homeOf, readBooks, touched } from './household.js';

const KEY = 'guber-eats-v2.run', VERSION = 1;
const num = (v, or = 0) => (Number.isFinite(v) ? v : or), count = (v) => Math.max(0, Math.floor(num(v)));

/** Everything worth keeping. buildings: how many the map has, because towers are remembered by building number. */
export function pack({ run, ride, house, orders, town, stash, files, hunt, doors, car, trails = null, loadIn = null, crowd = null, practice = null }, buildings) {
  const cents = (v) => Math.round(v * 100) / 100, tenth = (v) => Math.round(v * 10) / 10;
  return { v: VERSION, buildings, ride: ride.id, home: house.home.id, books: { ...house.books }, era: run.era.id, first: run.first.id, done: run.done, finished: run.finished, wallet: cents(orders.wallet), delivered: orders.delivered, missed: orders.missed, taken: [...town.log],
    stash: stash.amount, files: hunt.whistle ? files.rules.needed - 1 : files.amount /* a chase cut short: find the last folder again */, skate: doors.list.filter((d) => d.record || d.done.size).map((d) => [d.park.id, d.record, [...d.done]]), trails: { ...trails?.at }, van: loadIn?.inVan ?? [], songs: practice?.known ?? 0, crowd: [...(crowd?.got ?? [])], x: tenth(car.x), z: tenth(car.z), h: Math.round(car.h * 100) / 100 };
}
/** Has anything happened yet? A run that only just started must not wipe out the one before it. */
export const worthKeeping = (s) => s.delivered > 0 || s.taken.length > 0 || touched(s.wallet, homeOf(s.home), s.first) || s.era !== s.first || s.finished;

/** Text from storage to a run, or null when it is missing, damaged or from another version. Towers are dropped when the map has changed, the rest stays. */
export function unpack(text, buildings) {
  let s; try { s = JSON.parse(text); } catch { return null; }
  const known = (id) => ERAS.some((e) => e.id === id); if (!s || s.v !== VERSION || !known(s.era) || !known(s.first) || ![s.x, s.z, s.h].every(Number.isFinite)) return null;
  const list = (v) => (Array.isArray(v) ? v : []), taken = s.buildings === buildings ? list(s.taken).filter((t) => Array.isArray(t) && t.every(Number.isInteger) && t[0] >= 0 && t[0] < buildings) : [];
  return { ...s, ride: String(s.ride), home: homeOf(s.home).id, older: !s.home /* from before there was rent: see Game.restore */, books: readBooks(s.books), done: count(s.done), finished: !!s.finished, wallet: num(s.wallet), delivered: count(s.delivered), missed: count(s.missed), taken, stash: count(s.stash), files: count(s.files), trails: Object.fromEntries(Object.entries(s.trails && typeof s.trails === 'object' ? s.trails : {}).filter(([d, n]) => TRAILS[d] && Number.isInteger(n) && n >= 0 && n <= TRAILS[d].stops.length)), songs: Number.isInteger(s.songs) ? Math.min(3, Math.max(0, s.songs)) : 0, crowd: list(s.crowd).filter((k) => typeof k === 'string'), van: list(s.van).filter((id) => [...BAND, ...GEAR].some((i) => i.id === id)), skate: list(s.skate).filter((d) => Array.isArray(d) && Array.isArray(d[2])) };
}

/** One line for a menu. */
export const summary = (s) => `${s.era}, ${s.finished ? 'economy beaten' : s.done >= Config.era.quota ? 'gig tonight' : `${s.done} of ${Config.era.quota} delivered`}, ${s.wallet < 0 ? '-' : ''}$${Math.abs(s.wallet).toFixed(2)}`;

/** Storage can be full or switched off; then the game simply plays on without a save. */
export class SaveSlot {
  constructor(buildings, open = () => globalThis.localStorage) { this.buildings = buildings; this.store = null; try { this.store = open(); } catch (e) { console.warn('No place to save the run', e); } }
  /** That run is over. */
  clear() { try { this.store?.removeItem(KEY); } catch (e) { console.warn('The saved run could not be removed', e); } }
  read() { try { return unpack(this.store?.getItem(KEY) ?? 'null', this.buildings); } catch (e) { console.warn('The saved run could not be read', e); return null; } }
  write(s) { if (!this.store) return false; try { this.store.setItem(KEY, JSON.stringify(s)); return true; } catch (e) { console.warn('The run could not be saved', e); this.store = null; return false; } }
}
