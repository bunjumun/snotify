/* A whole Bernstain file and you know too much: army trucks come for the van. Blow the whistle at a corner of High Street to skip to the next era, or
   hit a DOINK to lose them. Stay boxed in by a truck too long and they take what you have. No rendering. */
import { Config } from './config.js';
import { RoadGraph } from './roads.js';
import { Traffic } from './traffic.js';
import { angDiff, clamp } from './util.js';

const H = Config.hunt;
export class Hunt {
  constructor(graph, city, rng) {
    Object.assign(this, { graph, city, rng, trucks: [], on: false, held: 0, whistle: null, spot: null, field: null, look: 0, pace: 1 /* below 1 for slow rides, so the chase stays fair */ });
    this.corners = H.corners.flatMap(([a, b, name]) => { const n = graph.corner(a, b); return n ? [{ x: n.x, z: n.z, name, node: n }] : []; });
  }
  /** Where the whistle goes: the nearest corner that is still a real drive away. Null while no corner can be reached. */
  goal(car) { const d = (c) => Math.hypot(c.x - car.x, c.z - car.z), open = this.corners.filter((c) => this.graph.main.has(c.node)).sort((a, b) => d(a) - d(b)); return open.find((c) => d(c) > H.minRun) || open[open.length - 1] || null; }
  start(car) { this.on = true; this.held = 0; this.look = 0; this.whistle = this.goal(car); this.trucks = []; for (let i = 0; i < H.trucks; i++) this.trucks.push(this.place({ id: i }, car)); }
  /** They lost you. The trucks stop where they are and go once you have left them behind. */
  end() { this.on = false; this.held = 0; }
  /** Out of sight if it can be, on a road, near enough to matter. */
  place(t, car) {
    const pool = this.graph.traffic.filter((l) => { const p = l.e.st.at(l.e.len / 2), m = Math.hypot(p.x - car.x, p.z - car.z); return m > H.near && m < H.far; }), away = (l) => { const p = l.e.st.at(l.e.len / 2); return (p.x - car.x) * Math.sin(car.h) + (p.z - car.z) * Math.cos(car.h) < 0; };
    const behind = pool.filter(away), from = behind.length ? behind : pool.length ? pool : this.graph.traffic, l = from[Math.floor(this.rng() * from.length)], p = this.graph.point(l, l.e.len / 2, l.lanes[0]);
    return Object.assign(t, { x: p.x, z: p.z, h: p.h, v: 0, vx: 0, vz: 0, kx: 0, kz: 0, spin: 0, dazed: 0, nearCd: 0, stuck: 0, route: null });
  }
  /** `live` is false during a trip. Returns caught or whistle. */
  update(dt, car, cars = [], live = true) {
    const ev = []; if (dt <= 0) return ev; this.trucks = this.on ? this.trucks : this.trucks.filter((t) => Math.hypot(t.x - car.x, t.z - car.z) < H.near);
    if (live && this.whistle && Math.hypot(this.whistle.x - car.x, this.whistle.z - car.z) < H.whistle) { this.whistle = null; this.end(); ev.push({ type: 'whistle' }); }
    this.look -= dt; const think = this.on && this.look <= 0; if (think) { this.look = 0.25; const at = this.graph.locate(car.x, car.z); this.field = at && this.graph.field(at); }
    for (const t of this.trucks) this.drive(t, dt, car, cars, think);
    if (!this.on) return ev;
    const close = this.trucks.some((t) => Math.hypot(t.x - car.x, t.z - car.z) < H.reach); if (!this.spot || Math.hypot(this.spot.x - car.x, this.spot.z - car.z) > H.spot) { this.spot = { x: car.x, z: car.z }; this.held = 0; } this.held = close ? this.held + dt : Math.max(0, this.held - dt * 2);
    if (this.held >= H.hold) { this.end(); this.whistle = null; ev.push({ type: 'caught' }); } return ev;
  }
  drive(t, dt, car, cars, think) {
    const gap = Math.hypot(car.x - t.x, car.z - t.z); if (think && (gap > H.lost || (t.stuck > 3 && gap > 40))) this.place(t, car);
    if (think && this.field) t.route = this.graph.route(this.field, t.x, t.z, t.v > 3 ? t.h : null);
    let want = 0, top = 0; t.dazed = Math.max(0, Math.min(t.dazed, H.daze) - dt);
    if (this.on && t.dazed <= 0) {
      const r = t.route, direct = gap < 14 || !r || r.dist < 24, a = direct ? car : RoadGraph.ahead(r, 5 + t.v * 0.4); want = angDiff(t.h, Math.atan2(a.x - t.x, a.z - t.z)); top = H.top * this.pace; if (direct) top = Math.min(top, gap < 7 ? Math.max(3, car.speed * 0.8) : car.speed + 9); /* ram, then fall back: pushing would give the van a free ride */
      else for (const m of [10, 20, 32]) { const q = RoadGraph.ahead(r, Math.min(r.dist, m)), b = q.h === null ? 0 : Math.abs(angDiff(t.h, q.h)); if (b > 0.5) top = Math.min(top, Math.sqrt(81 + 2 * 12 * Math.max(0, m - 10))); } if (Math.abs(want) > 0.8) top = Math.min(top, 6);
      for (const o of this.trucks) if (o !== t && this.behind(t, o, 9)) top = Math.min(top, Math.max(2, o.v - 2)); // queue up, do not push
    }
    t.h += clamp(want * 4, -2.4, 2.4) * dt * Math.min(1, t.v / 3 + 0.3); t.v = clamp(top, t.v - 20 * dt, t.v + 13 * dt); const x0 = t.x, z0 = t.z, k = Math.max(0, 1 - 4 * dt);
    const p = { x: t.x + (Math.sin(t.h) * t.v + t.kx * 0.4) * dt, z: t.z + (Math.cos(t.h) * t.v + t.kz * 0.4) * dt }; t.kx *= k; t.kz *= k; t.spin = 0;
    for (const o of this.trucks) { const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz); if (o !== t && d > 0.01 && d < 5 && (this.behind(t, o, 5) || !this.behind(o, t, 5))) { p.x += dx / d * (5 - d) * 0.3; p.z += dz / d * (5 - d) * 0.3; } }
    if (this.city.collide(p, 1.3, 0, false).length) t.v = Math.min(t.v, Math.max(5, t.v - 30 * dt)); t.x = p.x; t.z = p.z; t.vx = (t.x - x0) / dt; t.vz = (t.z - z0) / dt;
    t.stuck = this.on && top > 5 && Math.hypot(t.vx, t.vz) < 1.5 ? t.stuck + dt : 0;
    if (t.v > 3) for (const c of cars) { const dx = c.x - t.x, dz = c.z - t.z, d = Math.hypot(dx, dz); if (d > 0.01 && d < 4 && c.dazed <= 0) Traffic.shove(c, dx / d, dz / d, t.v * 0.7, 1); } // cars in the way are pushed aside
  }
  /** Is truck t right behind truck o? */
  behind(t, o, reach) { const dx = o.x - t.x, dz = o.z - t.z, f = dx * Math.sin(t.h) + dz * Math.cos(t.h); return f > 0 && f < reach && Math.abs(dx * Math.cos(t.h) - dz * Math.sin(t.h)) < 2.6; }
  /** Circles for the van's collision test. */
  solids(x, z) { return this.trucks.filter((t) => Math.abs(t.x - x) < 7 && Math.abs(t.z - z) < 7).flatMap((t) => [-1.9, 0, 1.9].map((o) => ({ x: t.x + Math.sin(t.h) * o, z: t.z + Math.cos(t.h) * o, r: 1.15, mover: t }))); }
}
