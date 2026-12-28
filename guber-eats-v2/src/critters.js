/* Pigeons, geese, squirrels, crows, rabbits, raccoons and, up north, deer. They keep to real ground near the van and get out of the way in time: nobody is ever hurt. No rendering here. */
const RING = [38, 105], GONE = 135, FLY = 4.5;
/** n: how many in a flock. shy: metres at which they notice you. fly: they take off, otherwise they run. pace: metres a second when they go. */
export const SPECIES = [
  { id: 'pigeon', flocks: 7, n: 8, spread: 1.7, shy: 9, fly: true, pace: 8, line: ['Pigeons', 'They were eating a bagel. It was a whole bagel'] },
  { id: 'goose', flocks: 3, n: 6, spread: 3, shy: 7, fly: true, pace: 6, line: ['Canada geese', 'They have been here longer than the condos and they are meaner'] },
  { id: 'squirrel', flocks: 6, n: 2, spread: 3, shy: 11, fly: false, pace: 7, line: ['Squirrel', 'He started left, then right, then left. You know the type'] },
  { id: 'crow', flocks: 2, n: 5, spread: 2.6, shy: 12, fly: true, pace: 8, line: ['Crows', 'They remember faces. They remember the van'] },
  { id: 'rabbit', flocks: 3, n: 2, spread: 2.4, shy: 10, fly: false, pace: 8, line: ['Rabbits', 'The only locals who are still expanding'] },
  { id: 'raccoon', flocks: 2, n: 3, spread: 1.4, shy: 8, fly: false, pace: 5, line: ['Raccoons', 'They rate you two stars and they know where you keep the sauces'] },
  { id: 'deer', flocks: 2, n: 3, spread: 3.4, shy: 15, fly: false, pace: 10, north: -5600, line: ['Deer', 'They came up the ravine in the nineties and never left. They pay no rent'] },
];
export class Critters {
  constructor(city, rng) { Object.assign(this, { city, rng, flocks: [], wait: 0, told: new Set() }); }
  /** Pigeons like pavement, the others grass. */
  suits(kind, x, z) { const C = this.city; if (z > (kind.north ?? Infinity) || C.onStreet(x, z, 0.6) || C.pointInBuilding(x, z, 0, 0.8) || !(C.groundAt(x, z) > 0)) return false; const s = C.street(x, z), off = s ? s.d - s.street.width / 2 : 99; return kind.id === 'pigeon' ? off < 4.5 && z < 1900 : off > 4 && off < 45; }
  spawn(kind, view) {
    for (let k = 0; k < 6; k++) { const a = this.rng() * 6.2832, r = RING[0] + this.rng() * (RING[1] - RING[0]), x = view.x + Math.sin(a) * r, z = view.z + Math.cos(a) * r; if (Math.cos(a - view.h) > 0.6 && r < 60) continue; /* not out of thin air in front of you */ if (!this.suits(kind, x, z)) continue;
      const list = Array.from({ length: kind.n }, (_, i) => { const b = i * 2.4, d = kind.spread * Math.sqrt(i / kind.n); return { x: x + Math.sin(b) * d, z: z + Math.cos(b) * d, y: 0, h: this.rng() * 6.28, peck: this.rng() * 6, vx: 0, vy: 0, vz: 0 }; }).filter((c) => this.suits(kind, c.x, c.z)); if (list.length < 2) continue; this.flocks.push({ kind, x, z, y: this.city.groundAt(x, z), away: 0, list }); return true; } return false;
  }
  /** Returns the kinds met for the first time. view: x, z, h of the camera. */
  update(dt, car, view) {
    this.flocks = this.flocks.filter((f) => f.away < FLY && Math.hypot(f.x - view.x, f.z - view.z) < GONE); this.wait -= dt; if (this.wait <= 0) { this.wait = 0.4; const kind = SPECIES.find((k) => this.flocks.filter((f) => f.kind === k).length < k.flocks); if (kind) this.spawn(kind, view); }
    const news = []; for (const f of this.flocks) {
      const speed = Math.hypot(car.vx || 0, car.vz || 0); if (!f.away && Math.hypot(f.x - car.x, f.z - car.z) < f.kind.shy + speed * 0.35) { f.away = 1e-3; f.scared = true; if (!this.told.has(f.kind.id)) { this.told.add(f.kind.id); news.push(f.kind); } for (const c of f.list) { const dx = c.x - car.x, dz = c.z - car.z, d = Math.hypot(dx, dz) || 1, s = f.kind.pace * (0.8 + this.rng() * 0.5), turn = (this.rng() - 0.5) * 1.1, a = Math.atan2(dx / d, dz / d) + turn; c.vx = Math.sin(a) * s; c.vz = Math.cos(a) * s; c.vy = f.kind.fly ? 3 + this.rng() * 2.5 : 0; c.h = a; c.lag = this.rng() * 0.25; } }
      if (!f.away) { for (const c of f.list) c.peck += dt; continue; } f.away += dt; for (const c of f.list) { if (f.away < c.lag) continue; c.peck += dt * 3; const x = c.x + c.vx * dt, z = c.z + c.vz * dt; if (!f.kind.fly && this.city.pointInBuilding(x, z, 0, 0.3)) { [c.vx, c.vz] = [-c.vz, c.vx]; c.h = Math.atan2(c.vx, c.vz); continue; } c.x = x; c.z = z; c.y += c.vy * dt; }
    } return news;
  }
}
