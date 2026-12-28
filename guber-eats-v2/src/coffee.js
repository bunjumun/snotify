/* Coffee shops, at the real ones on the map. Pull up at the curb, pay for a cup, and the van drives better for a while. No rendering. */
import { Config } from './config.js';

const C = Config.coffee, SHOP = /coffee|brioso|kerouac/i;
const LINES = ['The barista is also a drummer', 'You tipped more than the gig paid', 'Your flyer is still on the corkboard', 'Open mic is Tuesday. Bring five friends', 'The barista has your demo. Still', 'Somebody is writing a screenplay in your seat'];

export class CoffeeRun {
  /** places: the order book's places, which already know where the van stops. */
  constructor(places, graph, rng) { this.graph = graph; this.rng = rng; this.list = places.filter((p) => SHOP.test(p.name)).map((p) => ({ name: p.name, x: p.x, z: p.z, at: p.at, out: 0 })); this.left = 0; this.hold = 0; this.deck = []; }
  /** Its street has loaded and it is ready to serve. */
  serving(s) { return s.out <= 0 && s.at.e.open && this.graph.main.has(s.at.e.a); }
  nearest(car) { let best = null; for (const d of this.list) { if (!this.serving(d)) continue; const m = Math.hypot(d.x - car.x, d.z - car.z); if (!best || m < best.m) best = { d, m }; } return best; }
  /** What the barista has going on, dealt from a shuffled deck so none repeats until all have been heard. */
  line() { if (!this.deck.length) this.deck = LINES.map((t) => [this.rng(), t]).sort((a, b) => a[0] - b[0]).map(([, t]) => t); const [top, ...rest] = this.deck; this.deck = rest; return top; }
  /** Sets car.kick, which the physics reads. Returns what happened: coffee, coffeeEnd. */
  update(dt, car) {
    const ev = []; for (const s of this.list) s.out = Math.max(0, s.out - dt);
    if (this.left > 0) { this.left = Math.max(0, this.left - dt); this.hold = 0; if (!this.left) ev.push({ type: 'coffeeEnd' }); }
    else { const n = this.nearest(car); this.hold = n && n.m < C.radius && car.speed < C.stopSpeed && car.grounded ? this.hold + dt : 0; if (this.hold >= C.hold) { this.hold = 0; n.d.out = C.again; this.left = C.time; ev.push({ type: 'coffee', shop: n.d, price: C.price, line: this.line() }); } }
    car.kick = this.left > 0 ? 1 : 0; return ev;
  }
}
