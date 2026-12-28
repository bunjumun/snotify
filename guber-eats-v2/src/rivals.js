/* Rival Guber vans. They race you to the pickup you are heading for and drive off with the order. Bump one that carries an order while you have none and
   it is yours; bump an empty one while you carry something and it is theirs. During a DOINK they fly. No rendering. */
import { Config } from './config.js';
import { RoadGraph } from './roads.js';
import { bends, roll, rolling } from './roll.js';
import { angDiff } from './util.js';

const R = Config.rival, KEEP_RIGHT = 2.4;
export class Rivals {
  constructor(graph, city, rng, count = R.count) { Object.assign(this, { graph, city, rng, look: 0, pace: 1 /* below 1 for slow rides */ }); this.vans = Array.from({ length: count }, (_, id) => ({ id, rival: true, x: 0, z: 0, h: 0, ...rolling(), order: null, cash: 0, wait: R.start * (1 + id * 0.6), grace: 0, hold: 0, goal: null, field: null, fly: null, placed: false })); }
  /** On a road, behind the player's back if possible. False when no street is open there. */
  place(r, car) {
    const mid = (l) => l.e.st.at(l.e.len / 2), pool = this.graph.traffic.filter((l) => { const p = mid(l), m = Math.hypot(p.x - car.x, p.z - car.z); return m > R.near && m < R.far; }), behind = pool.filter((l) => { const p = mid(l); return (p.x - car.x) * Math.sin(car.h) + (p.z - car.z) * Math.cos(car.h) < 0; }), from = behind.length ? behind : pool; if (!from.length) return false;
    const l = from[Math.floor(this.rng() * from.length)], p = this.graph.point(l, l.e.len / 2, l.lanes[0]); Object.assign(r, { x: p.x, z: p.z, h: p.h, ...rolling(), goal: null, field: null, hold: 0, fly: null, placed: true, cash: R.cash[0] + this.rng() * (R.cash[1] - R.cash[0]) }); return true;
  }
  /** What this van is after: the drop it owes, the pickup you want, or any other place to loiter. */
  want(r, orders) {
    const loiter = !r.order && (r.wait > 0 || orders.target?.kind !== 'pickup'), was = r.idle; r.idle = loiter; if (r.order) return r.order.to; if (!loiter) return orders.target.place; if (was && r.goal) return r.goal;
    const spots = orders.places.filter((p) => { const m = Math.hypot(p.x - r.x, p.z - r.z); return m > 80 && m < R.far && this.graph.reachable(p.at.e); }); return spots.length ? spots[Math.floor(this.rng() * spots.length)] : null;
  }
  aim(r, goal) { if (goal === r.goal) return; r.goal = goal; r.hold = 0; r.field = goal && this.graph.reachable(goal.at.e) ? this.graph.field(goal.at) : null; r.route = null; }
  /** Returns took: {rival, order}, when one of them was first. */
  update(dt, car, orders, cars = []) {
    const ev = []; if (dt <= 0) return ev; this.look -= dt; const think = this.look <= 0; if (think) this.look = 0.25;
    for (const r of this.vans) {
      r.wait = Math.max(0, r.wait - dt); r.grace = Math.max(0, r.grace - dt); if (r.fly) { this.soar(r, dt); continue; } if (!r.placed && !(think && this.place(r, car))) continue;
      const gap = Math.hypot(car.x - r.x, car.z - r.z); if (think && gap < 1e4 && (gap > R.lost || (r.stuck > 3 && gap > 60))) { if (gap > R.lost) r.order = null; if (!this.place(r, car)) { r.placed = false; continue; } }
      if (think) { this.aim(r, this.want(r, orders)); if (r.field) r.route = this.graph.route(r.field, r.x, r.z, r.v > 3 ? r.h : null); } this.drive(r, dt, cars);
      const g = r.goal, left = g ? Math.hypot(g.x - r.x, g.z - r.z) : Infinity; if (left > R.radius) { r.hold = 0; continue; } r.hold += dt; if (r.hold < R.hold) continue;
      if (r.order) { r.order = null; r.wait = R.again * 0.5; r.goal = null; } else if (r.idle) r.goal = null;
      else if (orders.board.includes(g) && Math.hypot(g.x - car.x, g.z - car.z) > R.fair) { const o = orders.give(g, r); r.order = o; r.wait = R.again; r.goal = null; ev.push({ type: 'took', rival: r, order: o }); }
    }
    return ev;
  }
  drive(r, dt, cars) {
    r.dazed = Math.max(0, Math.min(r.dazed, R.daze) - dt); const g = r.goal, left = g ? Math.hypot(g.x - r.x, g.z - r.z) : 0; let want = 0, top = 0;
    if (g && r.route && r.dazed <= 0) { const direct = left < 16 || r.route.dist < 16, a = RoadGraph.ahead(r.route, 6 + r.v * 0.45), off = a.h === null ? 0 : KEEP_RIGHT, x = direct ? g.x : a.x - Math.cos(a.h ?? 0) * off, z = direct ? g.z : a.z + Math.sin(a.h ?? 0) * off; want = angDiff(r.h, Math.atan2(x - r.x, z - r.z)); top = bends(r, r.route, RoadGraph.ahead, angDiff, (r.idle ? R.idle : R.top) * this.pace); top = Math.min(top, left < R.radius * 0.6 ? 0 : 5 + left * 0.45); if (Math.abs(want) > 0.8) top = Math.min(top, 6); }
    roll(r, dt, { want, top, city: this.city, cars, keen: left > R.radius, apart: (p) => { for (const o of this.vans) { const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz); if (o !== r && o.placed && d > 0.01 && d < 4.5) { p.x += dx / d * (4.5 - d) * 0.3; p.z += dz / d * (4.5 - d) * 0.3; } } } });
  }
  /** You and van r touched, hard enough to matter. trip: a DOINK protects you. Returns gave (it has your order now), got (you have its order) or launched, each with what changed hands, or null. */
  bump(r, orders, car, trip = false) {
    if (r.fly) return null;
    if (trip) { const cash = r.cash, order = r.order && !orders.order ? r.order : null; if (order) orders.receive(order, car); r.order = null; r.cash = 0; r.fly = { t: 0, y: 0, vy: R.lift, vx: car.vx * 0.9, vz: car.vz * 0.9 }; return { type: 'launched', cash, order }; }
    if (r.grace > 0) return null;
    if (r.order && !orders.order) { const order = r.order; r.order = null; r.grace = R.grace; r.wait = R.again * 0.5; r.goal = null; orders.receive(order, car); return { type: 'got', order }; }
    if (!r.order && orders.order) { r.order = orders.hand(); r.grace = R.grace; r.goal = null; return { type: 'gave', order: r.order }; }
    return null;
  }
  soar(r, dt) { const f = r.fly; f.t += dt; f.vy -= Config.car.gravity * dt; f.y = Math.max(0, f.y + f.vy * dt); r.x += f.vx * dt; r.z += f.vz * dt; if (f.y <= 0 && f.t > 0.3) Object.assign(r, { fly: null, placed: false, wait: R.again }); }
  /** The nearest van that carries an order: {d, m}, or null. */
  loaded(car) { return this.vans.filter((r) => r.placed && r.order && !r.fly).map((d) => ({ d, m: Math.hypot(d.x - car.x, d.z - car.z) })).sort((a, b) => a.m - b.m)[0] || null; }
  solids(x, z) { return this.vans.filter((r) => r.placed && !r.fly && Math.abs(r.x - x) < 7 && Math.abs(r.z - z) < 7).flatMap((r) => [-1.55, 0, 1.55].map((o) => ({ x: r.x + Math.sin(r.h) * o, z: r.z + Math.cos(r.h) * o, r: 1, mover: r }))); }
}
