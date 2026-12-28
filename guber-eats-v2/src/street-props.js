/* Benches, hydrants, bus stops and the rest of the sidewalk: where they stand, in which decade, and which the van has just run over. No rendering, so it can be tested in Node. */
import { CORNERS } from './corner-list.js';
import { FENCES } from './fence-list.js';
import { FREEWAY } from './fw-list.js';
import { ALLEYS } from './alley-list.js';
import { JOBS } from './job-list.js';
import { METER_KINDS } from './meter-kinds.js';
import { METERS } from './meter-list.js';
import { KINDS } from './street-kinds.js';
import { STREET } from './street-list.js';
import { YARD_KINDS } from './yard-kinds.js';
import { YARDS } from './yard-list.js';

export const CELL = 160; const HIT = 1.2, MIN_SPEED = 3, BACK = 320;
const keyOf = (x, z) => `${Math.floor(x / CELL)},${Math.floor(z / CELL)}`;
/** Five bytes a piece, see tools/street.mjs. */
export function unpack(text) {
  const s = atob(text), b = Uint8Array.from(s, (c) => c.charCodeAt(0)), v = new DataView(b.buffer), out = [];
  for (let i = 0; i + 5 <= b.length; i += 5) out.push({ x: v.getInt16(i, true) / 4, z: v.getInt16(i + 2, true) / 4, h: b[i + 4] / 256 * Math.PI * 2 }); return out;
}
export const around = (kind, decade) => (kind.from ?? 0) <= decade + 9 && (kind.to ?? 9999) >= decade;

const DOWN_THERE = -2; // lower than this the van is on the freeway, under the streets
export class StreetProps {
  constructor(list = { ...STREET, ...YARDS, ...CORNERS, ...FENCES, ...FREEWAY, ...JOBS, ...ALLEYS, ...METERS }, kinds = [...KINDS, ...YARD_KINDS, ...METER_KINDS]) {
    this.kinds = kinds; this.items = kinds.flatMap((kind) => unpack(list[kind.id] || '').map((p) => ({ ...p, kind, down: false }))); this.cells = new Map(); this.fallen = new Set(); this.told = new Set(); this.count = 0;
    for (const it of this.items) { const k = keyOf(it.x, it.z); if (!this.cells.has(k)) this.cells.set(k, []); this.cells.get(k).push(it); }
  }
  /** What the van bumps into rather than over: [x, z, radius, height, item]. */
  posts() { return this.items.filter((i) => i.kind.solid).map((i) => [i.x, i.z, ...i.kind.solid, i]); }
  *near(x, z) { for (const k of new Set([keyOf(x - 3, z - 3), keyOf(x + 3, z - 3), keyOf(x - 3, z + 3), keyOf(x + 3, z + 3)])) yield* this.cells.get(k) || []; }
  /** Returns the pieces run over since the last call, once each; `first` marks the first of its kind this drive. What fell is put back when the van is far away. */
  update(car, decade) {
    for (const it of this.fallen) if (Math.hypot(it.x - car.x, it.z - car.z) > BACK) { it.down = false; this.fallen.delete(it); }
    if (car.y > 1 || Math.hypot(car.vx, car.vz) < MIN_SPEED) return []; const out = [];
    for (const it of this.near(car.x, car.z)) { if (it.down || !it.kind.r || !!it.kind.low !== car.y < DOWN_THERE || !around(it.kind, decade) || Math.hypot(it.x - car.x, it.z - car.z) > it.kind.r + HIT) continue; it.down = true; this.fallen.add(it); this.count += 1; out.push({ item: it, first: !this.told.has(it.kind.id) }); this.told.add(it.kind.id); }
    return out;
  }
}
