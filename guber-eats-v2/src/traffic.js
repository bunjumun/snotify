/* Moving cars on the real lanes. They follow each other, take turns at junctions, brake for the van and get shoved when it hits them. No rendering. */
import { Config } from './config.js';
import { jobOf } from './traffic-kinds.js';
import { angDiff, clamp, damp, dampAngle } from './util.js';

const T = Config.traffic, SPEED = [13, 11.5, 9], ACCEL = 3.2, BRAKE = 6.5, SOFT = 3.5, LENGTH = 4.7, GAP = 2.6, PATIENCE = 4, SHY = 9 /* tall ones stop behind the camera, not between it and the van */, BOLD = 5, GREEN = 7;
const bez = (p, t) => { const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t, f = (k) => a * p[0][k] + b * p[1][k] + c * p[2][k] + d * p[3][k], g = (k) => u * u * (p[1][k] - p[0][k]) + 2 * u * t * (p[2][k] - p[1][k]) + t * t * (p[3][k] - p[2][k]); return { x: f(0), z: f(1), h: Math.atan2(g(0), g(1)) }; };

/** How long a car is, and how far from another its middle has to stay. */
const longOf = (c) => c.job?.len ?? LENGTH, apart = (a, b) => (longOf(a) + longOf(b)) / 2;

export class Traffic {
  constructor(graph, city, rng, count = T.count) { this.graph = graph; this.city = city; this.rng = rng; this.count = count; this.cars = []; this.refresh = 0; this.time = 0; this.decade = 0; /* 0: ordinary cars only */ this.stats = { spawned: 0, stuck: 0 }; for (const n of graph.nodes) Object.assign(n, { users: [], queue: [], last: null, since: 0 }); }
  /** view: {x, z, h} of the camera, so nothing appears in plain sight. first = fill the streets before the player looks. */
  populate(view, first = false) {
    const near = this.graph.traffic.filter((l) => { const p = l.e.st.at(l.e.len / 2); return Math.hypot(p.x - view.x, p.z - view.z) < T.far; }), metres = near.reduce((s, l) => s + l.lanes.length * Math.max(0, l.end - l.start), 0), most = Math.min(this.count, metres / T.spread), weigh = (l) => l.lanes.length * Math.max(0, l.end - l.start) * [1.6, 1.2, 0.5][l.e.st.cls], total = near.reduce((s, l) => s + weigh(l), 0);
    for (let tries = 0; total && this.cars.length < most && tries < most * 3; tries++) {
      let r = this.rng() * total, l = near[0]; for (l of near) { r -= weigh(l); if (r <= 0) break; } const lane = Math.floor(this.rng() * l.lanes.length), d = l.start + this.rng() * (l.end - l.start), p = this.graph.point(l, d, l.lanes[lane]);
      const dx = p.x - view.x, dz = p.z - view.z, dist = Math.hypot(dx, dz), seen = dx * Math.sin(view.h) + dz * Math.cos(view.h) > -10 && dist < T.hidden; if (dist < T.clear || dist > T.far || (!first && seen) || this.cars.some((c) => Math.hypot(c.x - p.x, c.z - p.z) < 13)) continue;
      const v = SPEED[l.e.st.cls] * 0.7, id = this.stats.spawned++, job = jobOf(id, this.decade, l.e.st.cls); this.cars.push(this.choose({ id, job, kind: this.rng() < 0.5 ? 'suv' : 'sedan', paint: this.rng(), pace: (0.85 + this.rng() * 0.3) * (job?.pace ?? 1), link: l, lane, d, turn: null, v, still: 0, bold: 0, x: p.x, z: p.z, h: p.h, px: p.x, pz: p.z, vx: 0, vz: 0, ox: 0, oz: 0, oh: 0, kx: 0, kz: 0, spin: 0, dazed: 0, nearCd: 0, braking: false, node: null }));
    }
  }
  /** Decide the next street early, by lane: outside lanes do not turn left, inside lanes do not turn right. */
  choose(c) {
    const from = this.graph.point(c.link, c.link.end, 0).h, all = c.link.next.map((l) => ({ l, a: angDiff(from, this.graph.point(l, l.start, 0).h) })), many = c.link.lanes.length > 1, last = c.link.lanes.length - 1;
    const fits = all.filter(({ a }) => Math.abs(a) < 2.5 && (!many || !((a > 0.6 && c.lane > 0) || (a < -0.6 && c.lane < last)))), pool = fits.length ? fits : all, w = ({ l, a }) => (Math.abs(a) < 0.6 ? 4 : 1) * (c.job?.main ? [6, 1.5, 0.01] : [2, 1.5, 0.7])[l.e.st.cls];
    let r = this.rng() * pool.reduce((s, o) => s + w(o), 0), pick = pool[0]; for (pick of pool) { r -= w(pick); if (r <= 0) break; }
    c.next = pick.l; c.angle = pick.a; c.nextLane = pick.a > 0.6 ? 0 : pick.a < -0.6 ? pick.l.lanes.length - 1 : Math.min(c.lane, pick.l.lanes.length - 1); return c;
  }
  release(c) { if (!c.node) return; c.node.users = c.node.users.filter((u) => u !== c); c.node.queue = c.node.queue.filter((u) => u !== c); c.node = null; }
  /** Two cars may share a junction when they come from the same street, or face each other and neither turns left. */
  compatible(a, b) { return a.link === b.link || (Math.abs(angDiff(this.graph.point(a.link, a.link.end, 0).h, this.graph.point(b.link, b.link.end, 0).h)) > 2.5 && a.angle < 0.6 && b.angle < 0.6); }
  mayEnter(c) {
    const n = c.link.to; if (n.edges.length < 3) return true; c.node = n; if (n.users.includes(c)) return true; if (!n.queue.includes(c)) n.queue.push(c);
    const flowing = n.last && this.compatible(n.last, c) && this.time - n.since < GREEN; // one direction moves as a group, like a green light, then lets the longest waiter go
    if (n.users.some((u) => !this.compatible(u, c)) || !flowing && n.queue.some((q) => q !== c && q.still > 2 && q.still > c.still && !this.compatible(q, c))) return false;
    if (this.cars.some((o) => o !== c && o.link === c.next && !o.turn && o.lane === c.nextLane && o.d < c.next.start + apart(c, o) + GAP + 1 && o.v < 3)) return false; // never block the box
    n.queue = n.queue.filter((q) => q !== c); n.users.push(c); if (!n.last || !this.compatible(n.last, c)) n.since = this.time; n.last = { link: c.link, angle: c.angle }; return true;
  }
  /** Free road ahead of c, in metres. */
  room(c, others) {
    const fx = Math.sin(c.h), fz = Math.cos(c.h); let best = Infinity;
    for (const o of others) { if (o === c) continue; const dx = o.x - c.x, dz = o.z - c.z; if (Math.abs(dx) > 40 || Math.abs(dz) > 40) continue; const f = dx * fx + dz * fz, side = Math.abs(dx * fz - dz * fx); if (f <= 0.5 || side > 1.75) continue; const same = Math.cos(o.h - c.h); if (!o.player && ((same < -0.5 && !o.dazed) || (same < 0.6 && c.bold > 0))) continue; best = Math.min(best, f - apart(c, o) - (o.player && c.job && same > 0.6 ? SHY : 0) + (same > 0.6 ? 0 : 1)); }
    return best;
  }
  update(dt, player, view, hooks = {}) {
    this.refresh -= dt; if (this.refresh <= 0) { this.refresh = 0.5; this.cars = this.cars.filter((c) => { const away = Math.hypot(c.x - view.x, c.z - view.z), stuck = c.still > 30 && away > 120; if (stuck) this.stats.stuck += 1; if (away < T.gone && !stuck) return true; this.release(c); return false; }); this.populate(view); }
    if (dt <= 0) return; this.time += dt; const others = player ? [...this.cars, { x: player.x, z: player.z, h: player.h, player: true }] : this.cars;
    for (const c of this.cars) { this.drive(c, dt, others); this.pose(c, dt); if (player) { this.nearMiss(c, dt, player, hooks); this.impatient(c, dt, player, hooks); } }
  }
  drive(c, dt, others) {
    if (c.dazed > 0) { c.dazed -= dt; c.v = 0; c.still = 0; c.braking = true; return; }
    let want = SPEED[c.link.e.st.cls] * c.pace; const slow = Math.abs(c.angle) > 1 ? 4.6 : Math.abs(c.angle) > 0.45 ? 7 : 99;
    if (c.turn) want = Math.min(want, slow); else { const left = c.link.end - c.d - (longOf(c) - LENGTH) / 2; want = Math.min(want, Math.sqrt(slow * slow + 2 * SOFT * Math.max(0, left))); if (left < c.v * c.v / (2 * SOFT) + 4 && !this.mayEnter(c)) want = Math.min(want, Math.sqrt(2 * SOFT * Math.max(0, left - 0.4))); }
    const room = Math.min(this.room(c, others) - GAP, this.crossing ? this.crossing(c.x, c.z, c.h) : Infinity); if (room < 40) want = Math.min(want, Math.sqrt(2 * SOFT * Math.max(0, room))); if (Math.hypot(c.ox, c.oz) > 0.4) want = Math.min(want, 3);
    c.braking = want < c.v - 0.3 || c.v < 0.4; c.v = clamp(want, c.v - BRAKE * dt * (room < 2 ? 2.5 : 1), c.v + ACCEL * dt); if (c.v < 0.05) c.v = 0; c.still = c.v < 0.3 ? c.still + dt : 0; c.bold = c.still > PATIENCE ? BOLD : Math.max(0, c.bold - dt); /* once it decides to squeeze past a crossing car it sees it through */ c.d += c.v * dt;
    if (c.turn && c.d >= c.turn.len) { c.d = c.next.start + c.d - c.turn.len; c.link = c.next; c.lane = c.nextLane; c.turn = null; this.release(c); this.choose(c); }
    else if (!c.turn && c.d >= c.link.end) { const a = this.graph.point(c.link, c.link.end, c.link.lanes[c.lane]), b = this.graph.point(c.next, c.next.start, c.next.lanes[c.nextLane]), k = Math.max(0.5, Math.hypot(b.x - a.x, b.z - a.z)) * 0.38, p = [[a.x, a.z], [a.x + Math.sin(a.h) * k, a.z + Math.cos(a.h) * k], [b.x - Math.sin(b.h) * k, b.z - Math.cos(b.h) * k], [b.x, b.z]]; let len = 0, q = p[0]; for (let i = 1; i <= 8; i++) { const s = bez(p, i / 8); len += Math.hypot(s.x - q[0], s.z - q[1]); q = [s.x, s.z]; } c.d -= c.link.end; c.turn = { p, len: Math.max(0.3, len) }; }
  }
  pose(c, dt) {
    const p = c.turn ? bez(c.turn.p, clamp(c.d / c.turn.len, 0, 1)) : this.graph.point(c.link, c.d, c.link.lanes[c.lane]); c.px = p.x; c.pz = p.z; c.ph = dampAngle(c.ph ?? p.h, p.h, 9, dt); const sp = Math.hypot(c.kx, c.kz);
    if (sp > 0.05) { const k = Math.max(0, sp - 11 * dt) / sp; c.ox += c.kx * dt; c.oz += c.kz * dt; c.kx *= k; c.kz *= k; c.oh += c.spin * dt; c.spin = damp(c.spin, 0, 2.5, dt); const q = { x: p.x + c.ox, z: p.z + c.oz }; if (this.city?.collide(q, 1.1, 0, false).length) { c.ox = q.x - p.x; c.oz = q.z - p.z; c.kx *= 0.4; c.kz *= 0.4; } }
    else if (c.dazed <= 0) { const o = Math.hypot(c.ox, c.oz), k = o > 0.01 ? Math.max(0, o - Math.min(2.6, 0.4 + c.v) * dt) / o : 0; c.ox *= k; c.oz *= k; c.oh = dampAngle(c.oh, 0, 1.8, dt); }
    const x = p.x + c.ox, z = p.z + c.oz; c.vx = (x - c.x) / dt; c.vz = (z - c.z) / dt; c.x = x; c.z = z; c.h = c.ph + c.oh;
  }
  nearMiss(c, dt, p, hooks) { c.nearCd -= dt; if (c.nearCd > 0 || c.dazed > 0 || !p.grounded) return; const dx = p.x - c.x, dz = p.z - c.z, f = Math.abs(dx * Math.sin(c.h) + dz * Math.cos(c.h)), side = Math.abs(dx * Math.cos(c.h) - dz * Math.sin(c.h)); if (f < longOf(c) / 2 && side > 1.15 + (c.job?.half ?? 0.95) && side < 2.35 + (c.job?.half ?? 0.95) && Math.hypot(p.vx - c.vx, p.vz - c.vz) > 14) { c.nearCd = 2.5; hooks.nearMiss?.(c); } }
  /** Stuck behind the player: honks after a while, then now and again. */
  impatient(c, dt, p, hooks) {
    c.honkCd = (c.honkCd || 0) - dt; const dx = p.x - c.x, dz = p.z - c.z, f = dx * Math.sin(c.h) + dz * Math.cos(c.h), side = Math.abs(dx * Math.cos(c.h) - dz * Math.sin(c.h));
    if (c.dazed > 0 || c.v > 1 || f < 0 || f > 9 || side > 1.9) { c.fed = 0; return; } c.fed = (c.fed || 0) + dt; if (c.fed > Config.sound.patience && c.honkCd <= 0) { c.honkCd = Config.sound.again * c.pace; hooks.honk?.(c); }
  }
  /** Circles for the van's collision test, only for cars it could touch. */
  solids(x, z) { const out = []; for (const c of this.cars) { const reach = 3.65 + longOf(c) / 2; if (Math.abs(c.x - x) > reach || Math.abs(c.z - z) > reach) continue; const r = c.job ? c.job.half * 0.97 : 0.92, end = longOf(c) / 2 - r + 0.02, n = Math.max(3, Math.ceil(end / 0.75)); for (let i = 0; i < n; i += 1) { const o = -end + i * 2 * end / (n - 1); out.push({ x: c.x + Math.sin(c.h) * o, z: c.z + Math.cos(c.h) * o, r, mover: c }); } } return out; }
  /** The van hit car c: it slides off along n at speed v, spins, and its driver needs a moment. */
  static shove(c, nx, nz, v, side) { c.kx = clamp(c.kx + nx * v, -16, 16); c.kz = clamp(c.kz + nz * v, -16, 16); c.spin = clamp(c.spin + side * v * 0.12, -2.4, 2.4); if (v > 2) c.dazed = 2.2; c.nearCd = 3; }
}
