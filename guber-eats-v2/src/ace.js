/* The demo's driver. Reads the bends well ahead and brakes late for them, slides the sharp ones, changes line to go round slower cars, dashes down clear straights, and only stops when it has to. */
import { Autopilot } from './autopilot.js';
import { RoadGraph } from './roads.js';
import { angDiff, clamp } from './util.js';

export const ACE = { top: 38, brake: 26, calm: 90 /* m/s off per radian still to turn */, bend: 18 /* m/s round a right angle */, see: 100, room: 48, dashAt: 24, dashRoom: 95, slide: [13, 0.75, 0.22] /* m/s, how sharp a bend, how far round it still has to go */, shift: 9 /* m/s sideways */, eager: 1, body: 1.7 /* half the van and some air */ };
const STEP = 0.16, TIMES = Array.from({ length: 18 }, (_, i) => i * STEP);
const AHEAD = [0, 4, 8, 14, 20, 27, 35, 44, 54, 65, 77, 90];
export class Ace extends Autopilot {
  constructor(graph, orders, traffic) { super(graph, orders, traffic, ACE.top); this.off = 0; this.since = 0; }
  drive(c, dt) {
    const T = this.tour?.next(c, dt) || this.orders.target, idle = { throttle: 0, brake: 0, steer: 0, hand: false }; if (!T) return idle; if (T.direct) return this.lunge(T, c, dt);
    this.t -= dt; this.since += c.speed * dt; if (this.t <= 0 || !this.route || this.for !== T.place) { this.t = 0.12; this.since = 0; this.for = T.place; this.route = this.graph.route(T.field, c.x, c.z, c.h); } if (!this.route) return idle;
    const st = this.route.st; this.held = this.spot && Math.hypot(c.x - this.spot[0], c.z - this.spot[1]) < 14 ? this.held + dt : 0; if (!this.held) this.spot = [c.x, c.z]; if (this.held > 11) { this.spot = null; this.stuck = this.reverse = 0; return { ...idle, reset: true }; }
    const r = this.route, left = Math.hypot(T.x - c.x, T.z - c.z), at = (m) => RoadGraph.ahead(r, Math.min(r.dist, this.since + m)), close = left < 16, near = at(3), look = 5 + c.speed * 0.36, a = at(look);
    const lane = this.line(c, r, near, at, dt), off = r.dist > 12 && a.h !== null ? lane.off : 0, ax = close ? T.x : a.x - Math.cos(a.h ?? 0) * off, az = close ? T.z : a.z + Math.sin(a.h ?? 0) * off, want = angDiff(c.h, Math.atan2(ax - c.x, az - c.z));
    let v = ACE.top, sharp = 0, straight = true; if (near.h !== null) for (const m of AHEAD) { if (this.since + m > r.dist) break; const p = at(m), q = at(m + 12), bend = p.h === null || q.h === null ? 0 : Math.abs(angDiff(p.h, q.h)); if (bend < 0.22) continue; straight = false; if (m < 27) sharp = Math.max(sharp, bend); const round = clamp(ACE.bend * Math.sqrt(1.57 / bend) * clamp(st.width / 13, 0.7, 1), 8, ACE.top); v = Math.min(v, Math.sqrt(round * round + 2 * ACE.brake * Math.max(0, m - 6))); }
    v = Math.min(v, clamp(ACE.top - (Math.abs(want) - 0.12) * ACE.calm, Math.abs(want) > 1.1 ? 8 : 12, ACE.top)); /* gas only once it points the right way */ const soft = !T.through && T.what === 'sight' ? 0 : 8; v = Math.min(v, Math.sqrt(soft * soft + 2 * ACE.brake * 0.7 * Math.max(0, left - (soft ? 8 : 3)))); if (left < 6 && !soft) v = 0; if (T.through && left < 30) v = Math.max(v, 14);
    if (this.stuck < 2) v = Math.min(v, lane.v);
    this.stuck = c.speed < 1 && left > 6 ? this.stuck + dt : Math.max(0, this.stuck - dt * 0.5); if (this.stuck > 2.5 && this.reverse <= 0) this.reverse = 1.1; if (this.reverse > 0) { this.reverse -= dt; if (this.reverse <= 0) this.stuck = 1; return { throttle: 0, brake: 1, steer: clamp(-want * 2, -1, 1), hand: false }; }
    const hand = Math.abs(want) > ACE.slide[2] && Math.abs(want) < 1.3 && c.speed > ACE.slide[0] && sharp > ACE.slide[1], dash = straight && lane.room >= 200 && left > 140 && r.dist > 130 && Math.abs(want) < 0.06 && c.speed > ACE.dashAt && c.boostCd <= 0 && c.grounded;
    return { throttle: clamp((v - c.speed) * 0.4, 0, 1), brake: c.speed > v + 1 ? clamp((c.speed - v) * 0.22, 0.15, 1) : 0, steer: clamp(want * 2.6, -1, 1), hand, dash };
  }
  /** Straight at something, off the road if need be. Nose against a wall: back off, swing round, and go for another. */
  lunge(T, c, dt) {
    const want = angDiff(c.h, Math.atan2(T.x - c.x, T.z - c.z)); this.pressed = c.speed < 2 ? (this.pressed || 0) + dt : 0; if (this.pressed > 0.35 && !(this.back > 0)) { this.back = 1.1; this.pressed = 0; if (T.what === 'ram') this.tour?.hit(); }
    if (this.back > 0) { this.back -= dt; this.pressed = 0; return { throttle: 0, brake: 1, steer: clamp(-want * 2, -1, 1), hand: false }; } const inp = this.aim(T, c); return Math.abs(want) < 0.5 ? { ...inp, throttle: 1, brake: 0, dash: T.what === 'ram' && Math.abs(want) < 0.15 && c.boostCd <= 0 } : inp;
  }
  /** Which side of the road to be on: the right lane, unless something is, or will be, in the way and another line is clear. {off: metres right of the middle, v: how fast that allows, room} */
  line(c, r, p, at, dt) {
    const st = r.st, half = Math.max(1.6, st.width / 2 - 1.9), oneway = st.oneway, home = oneway ? 0 : Math.min(half, st.width / 4 + (st.lanes > 2 ? 0.8 : 0)); if (p.h === null) return { off: this.off, v: ACE.top, room: 200 };
    const cars = (this.traffic?.cars || []).filter((o) => Math.abs(o.x - c.x) < 120 && Math.abs(o.z - c.z) < 120), speed = Math.max(c.speed, 9), path = TIMES.map((t) => { const m = speed * t, q = at(m), h = q.h ?? p.h; return { t, m, x: q.x, z: q.z, fx: Math.sin(h), fz: Math.cos(h) }; }), hits = [];
    for (const o of cars) { const len = (o.job?.len || 4.7) / 2 + 2.4, wide = ACE.body + (o.job?.half ?? 0.95), ox = o.vx || 0, oz = o.vz || 0, ahead = (o.x - c.x) * path[0].fx + (o.z - c.z) * path[0].fz; if (ahead < -1 && ox * path[0].fx + oz * path[0].fz < c.speed + 2) continue; /* left behind */ for (const q of path) { const dx = o.x + ox * q.t - q.x, dz = o.z + oz * q.t - q.z, f = dx * q.fx + dz * q.fz, along = Math.abs(Math.sin(o.h) * q.fx + Math.cos(o.h) * q.fz), long = len * along + (wide + 1.4) * (1 - along), side = wide * along + len * (1 - along); if (Math.abs(f) > long + speed * STEP / 2) continue; hits.push({ t: q.t, m: q.m, s: dz * q.fx - dx * q.fz, w: side, v: ox * q.fx + oz * q.fz, long }); } }
    const side = (c.z - p.z) * Math.sin(p.h) - (c.x - p.x) * Math.cos(p.h), tries = new Set([home, this.off, -half, -half * 0.75, -half / 2, -half / 4, 0, half / 4, half / 2, half * 0.75, half]); let best = null;
    for (const off of tries) { if (off > half + 0.01 || off < -half - 0.01) continue; let v = ACE.top, there = ACE.top, room = 200; for (const o of hits) { if (Math.abs(o.s - off) <= o.w) there = Math.min(there, Math.max(0, o.v) + Math.max(0, o.m - o.long) * 0.25); const reach = 5.5 * o.t, mine = side + clamp(off - side, -reach, reach); if (Math.abs(o.s - mine) > o.w) continue; const gap = Math.max(0, o.m - Math.max(0, o.v) * o.t - o.long - 1); room = Math.min(room, gap); const cap = Math.max(0, o.v) + Math.sqrt(2 * 17 * gap * (o.v < -1 ? 0.6 : 1)); v = Math.min(v, cap); } const cost = (ACE.top - v) * 0.5 + (ACE.top - there) * ACE.eager + Math.abs(off - home) * 0.7 + (off < 0 && !oneway ? 2.5 : 0) + Math.abs(off - this.off) * 0.5; if (!best || cost < best.cost) best = { off, v, room, cost }; }
    this.off += clamp(best.off - this.off, -ACE.shift * dt, ACE.shift * dt); return { off: this.off, v: best.v, room: best.room };
  }
}
