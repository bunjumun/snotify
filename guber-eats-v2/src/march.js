/* The 2020 bonus level, rules only: lead the crowd from the Statehouse lawn up High Street to Kafe Kerouac while a police line pushes from behind.
   Everything happens in street coordinates, s metres along the way and u metres right of its middle, so no wall can trap anyone. On foot, never in the van. No rendering. */
import { Config } from './config.js';
import { clamp } from './util.js';

const M = Config.march, KERB = 0.8;
/** Four stretches of the real way. from and to are z on High Street; the lawn has its own first leg. kettles and tables are shares of the stretch. */
export const STAGES = [
  { id: 'lawn', name: 'Statehouse lawn', time: 'Saturday, 4 pm', lead: [[78, 132], [44, 104], [13, 84], [7, 50]], wide: 20, from: -6, to: -190, kettles: [0.4], tables: [0.2, 0.5, 0.78] },
  { id: 'shortnorth', name: 'Short North', time: '7 pm', from: -1420, to: -1720, kettles: [0.32, 0.72], tables: [0.2, 0.5, 0.8] },
  { id: 'campus', name: 'Campus', time: '8:30 pm', from: -3900, to: -4220, kettles: [0.28, 0.55, 0.82], tables: [0.18, 0.45, 0.7] },
  { id: 'kerouac', name: 'Kafe Kerouac', time: '9:55 pm, five minutes to curfew', from: -4790, to: -5092, kettles: [0.25, 0.5, 0.78], tables: [0.18, 0.42, 0.68] },
];

/** The line people walk: points with running metres. */
export class Way {
  constructor(pts) { this.pts = pts; this.acc = [0]; for (let i = 1; i < pts.length; i++) this.acc.push(this.acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); this.len = this.acc[this.acc.length - 1]; }
  /** World place of (s, u), and the heading there. Past either end it runs on straight. */
  at(s, u = 0) {
    let i = 1; while (i < this.pts.length - 1 && this.acc[i] < s) i += 1; const [ax, az] = this.pts[i - 1], [bx, bz] = this.pts[i], l = this.acc[i] - this.acc[i - 1], t = (s - this.acc[i - 1]) / l, dx = (bx - ax) / l, dz = (bz - az) / l;
    return { x: ax + dx * t * l - dz * u, z: az + dz * t * l + dx * u, h: Math.atan2(dx, dz) };
  }
}
/** A stage's way from the middle line of High Street, given as [x, z] points running north. */
export function wayOf(stage, high) {
  const at = (z) => { for (let i = 1; i < high.length; i++) { const [a, b] = [high[i - 1], high[i]]; if (a[1] >= z && b[1] <= z && a[1] !== b[1]) return [a[0] + (b[0] - a[0]) * (a[1] - z) / (a[1] - b[1]), z]; } throw new Error(`High Street has no point at ${z}`); };
  return new Way([...(stage.lead || []), at(stage.from), ...high.filter(([, z]) => z < stage.from - 1 && z > stage.to + 1), at(stage.to)]);
}
/** High Street's middle line from its pieces: every point, south to north. */
export function highStreet(streets) {
  const pts = streets.filter((s) => /High Street/.test(s.name)).flatMap((s) => s.pts).filter(([x]) => Math.abs(x) < 1500).sort((a, b) => b[1] - a[1]), out = [];
  for (const [x, z] of pts) { const q = out[out.length - 1]; if (!q || q[1] - z > 6) out.push([x, z]); } return out;
}

export class March {
  constructor(stage, way, people, rng) {
    Object.assign(this, { stage, way, rng, time: 0, over: false, canisters: [], water: M.water, sip: 0, stun: 0, taken: 0, safe: 0, gasIn: 6 }); this.p = { s: 16, u: 0, v: 0, side: 0, eyes: 0 }; this.line = -8;
    this.kettles = stage.kettles.map((k) => ({ s: k * way.len, side: rng() < 0.5 ? -1 : 1, age: -1 })); this.tables = stage.tables.map((k, i) => ({ s: k * way.len, u: (i % 2 ? -1 : 1) * (this.half(k * way.len) - 1.5), used: false }));
    this.people = Array.from({ length: people }, (_, id) => ({ id, s: 6 + rng() * 14, u: (rng() * 2 - 1) * 7, back: -5 + (id / people) * 13, side: rng() * 2 - 1, eyes: 0, state: 'with', moving: false }));
  }
  /** Half the width you can walk at s. The lawn narrows down to the street. */
  half(s) { const wide = this.stage.wide; if (!wide) return M.half; const lead = this.way.acc[this.stage.lead.length]; return M.half + (wide - M.half) * clamp(1 - s / lead, 0, 1); }
  get free() { return this.people.filter((q) => q.state === 'with' || q.state === 'down'); }
  /** The opening in a kettle: [from, to] in u. It slides to the other side and shrinks. */
  gap(k) { const t = clamp(k.age / M.gapTime, 0, 1), w = M.gapWide + (M.gapThin - M.gapWide) * t, room = this.half(k.s) - w / 2, mid = k.side * room * (1 - 1.5 * t); return [mid - w / 2, mid + w / 2]; }
  /** Move a body, stopping at kettles and at the edge of the street. */
  move(q, ds, du) {
    let s = q.s + ds; for (const k of this.kettles) { if (k.age < 0) continue; const [a, b] = this.gap(k), through = q.u > a && q.u < b; if (!through && (q.s - k.s) * (s - k.s) <= 0 || (!through && Math.abs(s - k.s) < KERB)) s = q.s <= k.s ? Math.min(s, k.s - KERB) : Math.max(s, k.s + KERB); }
    q.s = s; const h = this.half(s) - 0.4; q.u = clamp(q.u + du, -h, h);
  }
  gasAt(s, u) { return this.canisters.some((c) => c.age > 0 && Math.hypot(c.s - s, c.u - u) < c.r); }
  /** inp: throttle, brake, steer (positive is left), act. Returns events: gas, down, rinse, douse, empty, refill, kettle, through, taken, shove, end. */
  step(dt, inp) {
    if (this.over) return []; const ev = [], p = this.p; this.time += dt; this.stun = Math.max(0, this.stun - dt); this.sip = Math.max(0, this.sip - dt);
    const slow = (this.gasAt(p.s, p.u) ? M.gassed : 1) * (this.stun ? 0.2 : 1), k = Math.min(1, dt * 9); p.v += (((inp.throttle || 0) - (inp.brake || 0)) * M.run * slow - p.v) * k; p.side += (-(inp.steer || 0) * M.run * 0.8 * slow - p.side) * k; this.move(p, p.v * dt, p.side * dt); p.s = clamp(p.s, 2, this.way.len + 6); p.eyes = clamp(p.eyes + (this.gasAt(p.s, p.u) ? 0.8 : -0.5) * dt, 0, 1);
    this.police(dt, ev); this.gas(dt, ev); for (const q of this.people) this.follow(q, dt, ev); this.crowd(); if (inp.act && !this.sip) this.act(ev);
    for (const t of this.tables) if (!t.used && Math.hypot(t.s - p.s, t.u - p.u) < 3.2) { t.used = true; this.water = M.water; ev.push({ type: 'refill' }); }
    if (!this.free.length) { this.over = true; ev.push({ type: 'end', safe: this.safe }); } return ev;
  }
  police(dt, ev) {
    const p = this.p, back = this.free.reduce((m, q) => Math.min(m, q.s), p.s); this.line += (back - this.line > M.lineGap ? M.lineFast : M.line) * dt * (this.time < 5 ? 0 : 1);
    if (p.s < this.line + 1.2) { p.s = this.line + 1.6; if (!this.stun) { this.stun = M.shove; this.water = Math.max(0, this.water - 1); ev.push({ type: 'shove' }); } }
    for (const k of this.kettles) { if (k.age < 0) { if (k.s - p.s < M.kettleSee) { k.age = 0; ev.push({ type: 'kettle' }); } continue; } k.age += dt; if (!k.through && p.s > k.s + 1) { k.through = true; ev.push({ type: 'through' }); } }
  }
  gas(dt, ev) {
    this.gasIn -= dt; if (this.gasIn <= 0 && this.free.length) { const t = clamp(this.p.s / this.way.len, 0, 1); this.gasIn = M.gasEvery[0] + (M.gasEvery[1] - M.gasEvery[0]) * t; const L = this.free, s = L[Math.floor(this.rng() * L.length)].s + this.rng() * 10 /* a little ahead of somebody, so you can steer them round it */, h = this.half(s) - 1; this.canisters.push({ s, u: (this.rng() * 2 - 1) * h, age: -M.fuse, r: 0, seed: this.rng() }); ev.push({ type: 'gas' }); }
    for (const c of this.canisters) { c.age += dt; c.s += (c.age > 0 ? 0.25 : 0) * dt; c.r = c.age > 0 ? M.gasRadius * Math.min(1, c.age / 2, Math.max(0, (M.gasTime - c.age) / 2)) : 0; } this.canisters = this.canisters.filter((c) => c.age < M.gasTime);
  }
  follow(q, dt, ev) {
    if (q.state !== 'with' && q.state !== 'down') return; const p = this.p;
    if (q.s > this.way.len) { q.state = 'safe'; this.safe += 1; ev.push({ type: 'safe' }); return; } if (q.s < this.line) { q.state = 'taken'; this.taken += 1; ev.push({ type: 'taken' }); return; }
    const gas = this.gasAt(q.s, q.u); q.eyes = clamp(q.eyes + (gas ? M.sting : -M.clear) * dt, 0, 1); if (q.state === 'down') { q.eyes = 1; q.moving = false; return; } if (q.eyes >= 1) { q.state = 'down'; ev.push({ type: 'down' }); return; }
    const home = p.s >= this.way.len && this.way.len - q.s < M.lost, lost = !home && (p.s < this.line + 3 || Math.hypot(q.s - p.s, q.u - p.u) > M.lost); /* nobody follows a leader the police are pushing along */ let ts = home ? this.way.len + 4 : p.s - q.back, tu = lost ? q.u : clamp(q.side * this.half(q.s) * 0.75, p.u - 7, p.u + 7);
    const c = this.canisters.find((o) => Math.hypot(o.s - q.s, o.u - q.u) < 5); if (c && !lost) tu += (q.u < c.u ? -4 : 4); // people step around what they can see
    const k = this.kettles.find((o) => o.age >= 0 && !(q.s > o.s + 1) && o.s - q.s < 14); if (k) { const [a, b] = this.gap(k), m = (b - a) * 0.3; tu = clamp(tu, (a + b) / 2 - m, (a + b) / 2 + m); if (o2(q.u, a, b) && k.s - q.s < 2) ts = Math.min(ts, q.s); } if (lost) ts = q.s + 9;
    const ds = ts - q.s, du = tu - q.u, d = Math.hypot(ds, du), v = Math.min(d * 2.5, lost ? M.lostWalk : M.walk) * (gas ? 0.6 : 1); q.moving = v > 0.5; if (d > 0.05) this.move(q, ds / d * v * dt, du / d * v * dt);
  }
  /** Nobody stands inside anybody. */
  crowd() { const L = this.free; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j], ds = b.s - a.s, du = b.u - a.u, d = Math.hypot(ds, du); if (d >= 0.8 || d < 1e-4) continue; const f = (0.8 - d) / d * 0.25; if (a.state !== 'down') this.move(a, -ds * f, -du * f); if (b.state !== 'down') this.move(b, ds * f, du * f); } }
  /** Water: rinse everybody down within reach, or put out a canister. */
  act(ev) {
    const p = this.p, near = (o, r) => Math.hypot(o.s - p.s, o.u - p.u) < r, down = this.people.filter((q) => q.state === 'down' && near(q, M.reach)), can = this.canisters.find((c) => c.age > 0 && near(c, M.douse)); if (!down.length && !can) return;
    this.sip = M.sip; if (this.water < 1) { ev.push({ type: 'empty' }); return; } this.water -= 1;
    if (down.length) { for (const q of down) { q.state = 'with'; q.eyes = 0; } ev.push({ type: 'rinse', n: down.length }); } else { can.age = Math.max(can.age, M.gasTime - 1); ev.push({ type: 'douse' }); }
  }
}
const o2 = (u, a, b) => u < a || u > b;
