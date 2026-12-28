/* Brings the city in piece by piece: the part of town you start in first, then whatever is nearest the van. A piece goes through three states:
   waiting, solid (its ground and buildings stand) and open (its neighbours stand too, so it can be driven, delivered to and looked out of).
   When the page is left, `thin` lets go of the shapes far from the player (the browser may keep the page for its Back button); they come back the same way.
   Building is cut into short steps that fit between frames. No rendering here: the work itself is in `make`. */
const KEEP_OFF = 6, SIDES = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const around = [-1, 0, 1].flatMap((i) => [-1, 0, 1].map((j) => [i, j]));

/** Where each piece lies. bounds in metres, size of a piece in metres, keys that exist. */
export class ChunkMap {
  constructor(bounds, size, keys) { this.x0 = bounds[0]; this.z0 = bounds[1]; this.size = size; this.keys = new Set(keys); }
  cell(x, z) { return [Math.floor((x - this.x0) / this.size), Math.floor((z - this.z0) / this.size)]; }
  key(x, z) { return this.cell(x, z).join('_'); }
  /** Metres from a point to the edge of a piece; 0 inside it. */
  gap(key, x, z) { const [i, j] = key.split('_').map(Number), S = this.size, a = this.x0 + i * S, b = this.z0 + j * S; return Math.hypot(Math.max(a - x, 0, x - a - S), Math.max(b - z, 0, z - b - S)); }
  neighbours(key) { const [i, j] = key.split('_').map(Number); return around.map(([a, b]) => `${i + a}_${j + b}`).filter((k) => k !== key && this.keys.has(k)); }
  within(x, z, r) { return [...this.keys].filter((k) => this.gap(k, x, z) < r); }
  /** Every piece a street touches, with room for the van beside the centre line. */
  touched(pts, margin = 12) {
    const out = new Set(), add = (x, z) => { for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const k = this.key(x + i * margin, z + j * margin); if (this.keys.has(k)) out.add(k); } }; add(...pts[0]);
    for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 20) || 1; for (let k = 1; k <= n; k++) add(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n); }
    return [...out];
  }
}

export class CityStream {
  /** fetchPiece(key) gives a promise of its data; make = { *solid(key, data), *open(key), undress(key), *redress(key, data) }. */
  constructor({ map, fetchPiece, make, wait = (ms) => new Promise((r) => { setTimeout(r, ms); }) }) { Object.assign(this, { map, fetchPiece, make, wait, solid: new Set(), open: new Set(), asked: new Set(), queued: new Set(), bare: new Set(), dressing: new Set(), jobs: [], failed: 0, at: { x: 0, z: 0 }, first: new Set(), fetching: false, worst: 0 }); }
  /** Choose the start. `reach`: metres around it that must be open before play begins. */
  startAt(x, z, reach) { this.at = { x, z }; const open = this.map.within(x, z, reach); this.mustOpen = open; this.first = new Set(open.flatMap((k) => [k, ...this.map.neighbours(k)])); }
  get ready() { return this.mustOpen.every((k) => this.open.has(k)); }
  get done() { return this.open.size === this.map.keys.size && !this.bare.size; }
  /** Share of the start area, and of the whole city, that stands. */
  get startShare() { return ([...this.first].filter((k) => this.solid.has(k)).length + this.mustOpen.filter((k) => this.open.has(k)).length) / (this.first.size + this.mustOpen.length); }
  get share() { return (this.open.size - this.bare.size) / this.map.keys.size; }
  next() { const left = [...this.map.keys].filter((k) => !this.asked.has(k)), first = left.filter((k) => this.first.has(k)), d = (k) => this.map.gap(k, this.at.x, this.at.z); return (first.length ? first : left).sort((a, b) => d(a) - d(b))[0]; }
  /** Keep the piece at a point, those within `reach` and their neighbours; undress every other open one. Returns how many. */
  thin(x, z, reach) {
    const keep = new Set([this.map.key(x, z), ...this.map.within(x, z, reach)].flatMap((k) => [k, ...this.map.neighbours(k)])), far = [...this.open].filter((k) => !keep.has(k) && !this.bare.has(k)); this.at = { x, z };
    for (const k of far) { this.make.undress(k); this.bare.add(k); } return far.length;
  }
  nextBare() { const d = (k) => this.map.gap(k, this.at.x, this.at.z); return [...this.bare].filter((k) => !this.dressing.has(k)).sort((a, b) => d(a) - d(b))[0]; }
  /** One download at a time, because the radio box is small. A piece that fails is asked for again, for as long as it takes. */
  async pull() {
    if (this.fetching || this.jobs.length > 2) return; const again = this.nextBare(), key = again ?? this.next(), seen = again ? this.dressing : this.asked; if (key === undefined) return; this.fetching = true; seen.add(key);
    try { const data = await this.fetchPiece(key); this.failed = 0; this.jobs.push(again ? { key, step: this.make.redress(key, data), end: () => { this.bare.delete(key); this.dressing.delete(key); } } : { key, step: this.make.solid(key, data), end: () => this.stood(key) }); }
    catch (e) { this.failed += 1; seen.delete(key); console.warn(`Map piece ${key} failed, trying again`, e); await this.wait(Math.min(15000, 800 * 2 ** this.failed)); }
    this.fetching = false;
  }
  stood(key) {
    this.solid.add(key); const ripe = [key, ...this.map.neighbours(key)].filter((k) => this.solid.has(k) && !this.queued.has(k) && this.map.neighbours(k).every((n) => this.solid.has(n)));
    for (const k of ripe) { this.queued.add(k); this.jobs.unshift({ key: k, step: this.make.open(k), end: () => { this.open.add(k); this.make.opened?.(k); } }); }
  }
  /** Build for about `ms`; call once a frame. */
  tick(ms, x = this.at.x, z = this.at.z) {
    this.at = { x, z }; this.pull(); const t0 = performance.now(); let t = t0;
    while (this.jobs.length && t - t0 < ms) { const job = this.jobs[0], { done } = job.step.next(), now = performance.now(); this.worst = Math.max(this.worst, now - t); t = now; if (done) { this.jobs.splice(this.jobs.indexOf(job), 1); job.end(); } }
  }
  /** For CityQuery: pushes [nx, nz, metres] that keep the van out of what is not open yet. */
  gate(x, z, room = KEEP_OFF) {
    const M = this.map, [i, j] = M.cell(x, z), out = [], shut = (a, b) => { const k = `${a}_${b}`; return M.keys.has(k) && (!this.open.has(k) || this.bare.has(k)); }, fx = x - M.x0 - i * M.size, fz = z - M.z0 - j * M.size;
    for (const [a, b] of SIDES) { if (!shut(i + a, j + b)) continue; const left = a ? (a > 0 ? M.size - fx : fx) : (b > 0 ? M.size - fz : fz); if (left < room) out.push([-a, -b, room - left]); } return out;
  }
  /** May the street with these pieces be driven? */
  drivable(keys) { return keys.every((k) => this.open.has(k)); }
}
