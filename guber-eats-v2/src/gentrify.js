/* The gentrification rules: what a hit building becomes, what it does to rent, and when a block is finished. No rendering. */
import { Config } from './config.js';
import { clamp } from './util.js';

const G = Config.gentrify;
const area = (p) => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;
/** A generic apartment tower for this footprint: never a needle on a cottage, never lower than what stood there. */
export const towerHeight = (b) => Math.max(b.h, clamp(Math.sqrt(area(b.pts)) * G.slender, G.minHeight, G.maxHeight) * (0.85 + b.seed * 0.3));

export class Town {
  /** sealed = ids of buildings the van cannot reach (tools/reach.py); they do not hold a block back. */
  constructor(buildings, sealed = []) {
    const shut = new Set(sealed); this.taken = new Set(); this.log = []; this.done = new Set(); this.blocks = new Map();
    for (const b of buildings) { if (!this.blocks.has(b.block)) this.blocks.set(b.block, { size: 0, need: 0, got: 0 }); const k = this.blocks.get(b.block); k.size += 1; if (!shut.has(b.id)) k.need += 1; }
  }
  /** The same from the counts in the city file: [[size, need]] by block id, for when the buildings themselves are still on their way. */
  static sized(rows) { const t = new Town([]); rows.forEach(([size, need], i) => t.blocks.set(i, { size, need, got: 0 })); return t; }
  get rent() { return this.taken.size * G.rentStep; }
  get tipBoost() { return this.done.size * G.tipStep; }
  get extraOrders() { return this.done.size * G.orderStep; }
  count(id, block) {
    this.taken.add(id); this.log.push([id, block]); const k = this.blocks.get(block) || { size: 0, need: 0, got: 0 }; k.got += 1;
    const finished = k.size >= G.minBlock && k.got >= k.need && !this.done.has(block); if (finished) this.done.add(block); return { k, finished };
  }
  /** The towers of a saved run: [[building, block]]. No bonuses, those were paid. */
  restore(log) { for (const [id, block] of log) if (!this.taken.has(id)) this.count(id, block); }
  /** A building was hit during a trip. Null if it is already a tower; otherwise what changed. */
  take(b) {
    if (!b || this.taken.has(b.id)) return null; const { k, finished } = this.count(b.id, b.block); return { building: b, height: towerHeight(b), got: k.got, need: Math.max(k.need, k.got), counts: k.size >= G.minBlock, finished, bonus: finished ? k.got * G.blockPay : 0 };
  }
}
