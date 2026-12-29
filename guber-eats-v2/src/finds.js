/* Local Knowledge: real things around Columbus, logged for good the first time you drive up to one. Far more than anybody finds in one run,
   and some stand only in their own decades. The log is kept in this browser, apart from the run, so losing a run never loses it. No rendering. */
import { AREAS, Config } from './config.js';
import { pointInRing } from './util.js';
import { LOCALS } from './local-list.js';
import { SHAPES } from './local-shapes.js';

const KEY = 'guber-eats-v2.finds', F = Config.finds;
/** Everything on the list. Rows without a name are scenery and cannot be found. */
export const PLACES = LOCALS.map(([id, kind, name, x, z, h, from, to, unsure, line, o]) => ({ id, kind, name, x, z, h, from, to, unsure: !!unsure, line, o, size: SHAPES[kind].size(o), area: AREAS.find((a) => a.test(x, z)).name }));
/** Does it stand in this decade? Any year of the ten will do. */
export const standing = (p, decade) => p.from <= decade + 9 && p.to >= decade;
/** Some things only come out in the right weather, and stay while it lasts. w: weather.js. */
const OUT = { snow: (w) => w.snow > 0.3, rain: (w) => w.wet > 0.4, fog: (w) => w.thick > 0.5, wind: (w) => w.wind > 0.3 };
export const outNow = (p, w) => !p.o.sky || (!!w && OUT[p.o.sky](w));
/** What locals call you, by the share you have found. */
export const RANKS = [[0, 'Just moved here'], [0.04, 'Transplant'], [0.12, 'Has a parking spot'], [0.25, 'Regular'], [0.4, 'Townie'], [0.6, 'Knows a guy'], [0.8, 'Local legend'], [1, 'Founding member']];
export const rankOf = (n, all) => RANKS.filter(([k]) => n >= k * all).at(-1)[1];

/** Is this ground clear of everything on the list that stands on the ground? */
const CELL = 16, onGround = new Map(), cellOf = (x, z) => `${Math.floor(x / CELL)},${Math.floor(z / CELL)}`;
for (const p of PLACES) if (!SHAPES[p.kind].wall && !p.o.h0 && !p.o.afloat) { const k = cellOf(p.x, p.z); if (!onGround.has(k)) onGround.set(k, []); onGround.get(k).push(p); }
export const clearOfFinds = (x, z, r) => { for (let i = -1; i <= 1; i += 1) for (let j = -1; j <= 1; j += 1) for (const p of onGround.get(cellOf(x + i * CELL, z + j * CELL)) || []) if (Math.hypot(p.x - x, p.z - z) < r + Math.min(p.size, 6)) return false; return true; };

/** Things of this decade you can lean something on and drive up to: {x, z, h, name, size, area, reach}. */
export const landmarks = (decade) => PLACES.filter((p) => standing(p, decade) && p.name && !SHAPES[p.kind].wall && !p.o.h0 && !p.o.afloat && !p.o.sky && p.size < 5).map((p) => ({ x: p.x, z: p.z, h: p.h, name: p.name, size: p.size, area: p.area, reach: p.o.near || F.radius + p.size }));
const VIEW = { deep: 11, wide: 4.4 };
/** Would a parked car here stand between something on the list and the street it faces? */
export const hidesFind = (x, z) => { for (let i = -1; i <= 1; i += 1) for (let j = -1; j <= 1; j += 1) for (const p of onGround.get(cellOf(x + i * CELL, z + j * CELL)) || []) { const dx = x - p.x, dz = z - p.z, s = Math.sin(p.h), c = Math.cos(p.h), out = dx * s + dz * c; if (out > 0 && out < VIEW.deep && Math.abs(dx * c - dz * s) < VIEW.wide) return true; } return false; };

const MURALS = PLACES.filter((p) => SHAPES[p.kind].wall && p.kind !== 'roofsign');
/** Would a tree here stand between a mural and whoever looks at it? */
export const hidesMural = (x, z) => MURALS.some((p) => { const dx = x - p.x, dz = z - p.z, s = Math.sin(p.h), c = Math.cos(p.h), out = dx * s + dz * c; return out > -1 && out < 18 && Math.abs(dx * c - dz * s) < SHAPES[p.kind].wall(p.o).w / 2 + (p.kind === 'mural' ? 3 : 6); });

/** Buildings can overlap on the map; the tall one is the one you see. */
export function tallestAt(query, x, z) { let best = null; for (const b of query.houses.near(x, z)) if (pointInRing(x, z, b.pts) && (!best || b.h > best.h)) best = b; return best; }
/** The building a mural or sign hangs on, once that part of town is there. */
export function wallOf(p, query) { if (!SHAPES[p.kind].wall) return null; const x = p.x - Math.sin(p.h) * 0.6, z = p.z - Math.cos(p.h) * 0.6; return tallestAt(query, x, z); }

const WAYS = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'];
export class Finds {
  constructor({ places = PLACES, open = () => globalThis.localStorage } = {}) {
    this.list = places.filter((p) => p.name); this.wait = 0; this.store = null; this.found = new Set();
    try { this.store = open(); const known = new Set(this.list.map((p) => p.id)), kept = JSON.parse(this.store?.getItem(KEY) ?? '[]'); if (Array.isArray(kept)) this.found = new Set(kept.filter((id) => known.has(id))); } catch (e) { console.warn('The list of finds could not be read', e); }
  }
  get count() { return this.found.size; }
  /** Not found yet, and not out on a clear day. */
  get shy() { return this.list.filter((p) => p.o.sky && !this.found.has(p.id)).length; }
  get rank() { return rankOf(this.count, this.list.length); }
  /** Looks around the van a few times a second. Returns what is new. */
  update(dt, car, decade, there = () => true) {
    this.wait -= dt; if (this.wait > 0 || car.y < -2) return []; this.wait = F.every;
    const now = this.list.filter((p) => !this.found.has(p.id) && standing(p, decade) && Math.hypot(p.x - car.x, p.z - car.z) < (p.o.near || F.radius + p.size) && there(p)); if (!now.length) return now;
    this.found = new Set([...this.found, ...now.map((p) => p.id)]); this.keep(); return now;
  }
  /** Hints at the nearest things not found yet: what people say about them, how many metres and which way, but never what they are. */
  rumors(car, decade, n = 3) { return this.list.filter((p) => !this.found.has(p.id) && !p.o.sky && standing(p, decade)).map((p) => ({ p, d: Math.hypot(p.x - car.x, p.z - car.z) })).sort((a, b) => a.d - b.d).slice(0, n).map(({ p, d }) => ({ line: p.line, far: Math.round(d), way: WAYS[(Math.round(Math.atan2(p.x - car.x, car.z - p.z) / (Math.PI / 4)) + 8) % 8] })); }
  keep() { if (!this.store) return; try { this.store.setItem(KEY, JSON.stringify([...this.found])); } catch (e) { console.warn('The list of finds could not be saved', e); this.store = null; } }
  /** Found and there to be found, by part of town, fullest first. */
  areas() { const m = new Map(); for (const p of this.list) { const a = m.get(p.area) || { name: p.area, found: [], all: 0 }; m.set(p.area, { ...a, all: a.all + 1, found: this.found.has(p.id) ? [...a.found, p] : a.found }); } return [...m.values()].sort((a, b) => b.all - a.all); }
}
