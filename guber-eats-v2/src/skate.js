/* Skating: one board, one room, a clock. Same controls as driving: gas pushes, drift is the ollie (hold, let go), dash flips the board in the air and
   starts a manual on the ground, brake grabs in the air. No rendering, so the tests can run it.
   On the ground the board has a speed `s` along its heading `h` and follows the floor; in the air it is a thrown stone that can be turned. */
import { Config } from './config.js';
import { angDiff, clamp, damp, dampAngle } from './util.js';

const S = Config.skate, R = 3.2, RUN = 2.9, LIP = R - Math.sqrt(R * R - RUN * RUN); // quarter pipes: radius, length on the floor, height
const SIDE = { n: [0, 1], s: [0, -1], w: [1, 0], e: [-1, 0] }, EDGE = 0.35;
const FLIPS = [['Heelflip', 'Varial Heelflip'], ['Kickflip', 'Double Kickflip'], ['Pop Shove-It', '360 Flip']], GRABS = ['Melon', 'Load-Out Grab', 'Indy'];
export const RAMP = { r: R, run: RUN, lip: LIP };

export class Room {
  constructor(park) {
    this.park = park; const { w, d } = park; this.pipes = park.quarters.map((q) => { const [nx, nz] = SIDE[q.side]; return { ...q, nx, nz, wall: nx ? w / 2 : d / 2 }; });
    const edge = (b) => { const x = b.w / 2, z = b.d / 2, long = b.w >= b.d, y = b.h; return long ? [[b.x - x, b.z - z, b.x + x, b.z - z, y, b.name], [b.x - x, b.z + z, b.x + x, b.z + z, y, b.name]] : [[b.x - x, b.z - z, b.x - x, b.z + z, y, b.name], [b.x + x, b.z - z, b.x + x, b.z + z, y, b.name]]; };
    const coping = this.pipes.map((q) => { const o = q.wall - 0.1; return q.nx ? [-q.nx * o, q.from, -q.nx * o, q.to, LIP, 'Coping'] : [q.from, -q.nz * o, q.to, -q.nz * o, LIP, 'Coping']; });
    this.rails = [...park.rails, ...park.boxes.flatMap(edge), ...coping].map(([x0, z0, x1, z1, y, name]) => { const len = Math.hypot(x1 - x0, z1 - z0); return { x0, z0, x1, z1, y, name, len, dx: (x1 - x0) / len, dz: (z1 - z0) / len }; });
  }
  /** The quarter pipe under this spot, with the distance to its wall. */
  pipe(x, z) { for (const q of this.pipes) { const along = q.nx ? z : x, t = q.wall + (q.nx ? x * q.nx : z * q.nz); if (t < RUN && along >= q.from && along <= q.to) return { q, t }; } return null; }
  height(x, z) {
    let y = 0; const p = this.pipe(x, z); if (p) { const u = RUN - Math.max(0, p.t); y = R - Math.sqrt(R * R - u * u); }
    for (const k of this.park.kickers) { const s = Math.sin(k.dir), c = Math.cos(k.dir), dx = x - k.x, dz = z - k.z, a = dx * s + dz * c + k.len / 2, b = dx * c - dz * s; if (a >= 0 && a <= k.len && Math.abs(b) <= k.w / 2) y = Math.max(y, k.h * (a / k.len) ** 1.25); }
    for (const b of this.park.boxes) if (Math.abs(x - b.x) <= b.w / 2 && Math.abs(z - b.z) <= b.d / 2) y = Math.max(y, b.h); return y;
  }
}

export class Skater {
  constructor(park, card) { this.room = new Room(park); this.park = park; this.card = card; this.left = S.time; this.tape = false; this.over = false; this.reset(); }
  reset() { const [x, z, h] = this.park.start; Object.assign(this, { x, z, h, y: this.room.height(x, z), yaw: h, s: 0, vx: 0, vy: 0, vz: 0, mode: 'ground', charge: 0, spin: 0, flipT: 0, flips: 0, grab: null, trick: null, down: 0, since: 0, bal: 0, vert: null, rail: null, railCd: 0, prev: { hand: false, brake: 0 } }); }
  get speed() { return this.mode === 'ground' || this.mode === 'grind' ? Math.abs(this.s) : Math.hypot(this.vx, this.vz); }
  get air() { return this.mode === 'air'; }
  slope(h) { const e = 0.08, dx = Math.sin(h) * e, dz = Math.cos(h) * e, at = this.room.height(this.x, this.z), fore = (this.room.height(this.x + dx, this.z + dz) - at) / e, aft = (at - this.room.height(this.x - dx, this.z - dz)) / e, ok = (m) => Math.abs(m) < 3; return ok(fore) && ok(aft) ? (fore + aft) / 2 : ok(aft) ? aft : ok(fore) ? fore : 0; } // steeper than any ramp is an edge: a kicker keeps its slope right up to the lip
  /** The dash button: a flip in the air, a manual on the ground. Taken up by the next step, which can report it. */
  flip() { this.wantFlip = true; }
  /** Returns what happened: ollie, trick, bank, bail, letter, tape, goal, end. */
  step(dt, inp) {
    const ev = this.ev = []; if (this.over) return ev; this.left -= dt; this.railCd = Math.max(0, this.railCd - dt); const press = this.wantFlip; this.wantFlip = false;
    if (this.mode === 'down') { this.down -= dt; if (this.down <= 0) { const q = this.room.pipe(this.x, this.z)?.q; this.mode = 'ground'; this.s = 0; this.y = this.room.height(this.x, this.z); if (q) this.h = Math.atan2(q.nx, q.nz); this.yaw = this.h; } }
    else if (this.mode === 'ground') this.ground(dt, inp, press); else if (this.mode === 'grind') this.grind(dt, inp); else this.fly(dt, inp, press);
    this.prev = { hand: inp.hand, brake: inp.brake }; if (this.mode !== 'down') this.collect(); if (this.left <= 0 && (this.mode === 'ground' && !this.card.mult || this.mode === 'down' || this.left < -6)) { this.bank(); this.over = true; ev.push({ type: 'end' }); } return ev; // the last combo may finish
  }
  goal(id) { this.ev.push({ type: 'goal', id }); }
  add(name, pts) { this.trick = this.card.trick(name, pts); this.ev.push({ type: 'trick', name }); return this.trick; }
  bank() { const b = this.card.bank(); if (b) { this.ev.push({ type: 'bank', ...b }); b.goals.forEach((g) => this.goal(g)); } }
  bail() { const lost = this.card.drop(); this.mode = 'down'; this.down = S.bail; this.s = 0; this.bal = 0; this.manual = null; this.grab = null; this.flipT = 0; this.charge = 0; this.vert = null; this.rail = null; this.y = this.room.height(this.x, this.z); this.ev.push({ type: 'bail', lost }); }
  collect() {
    const { letters, tape } = this.park, by = (p, r) => Math.hypot(p[0] - this.x, p[2] - this.z) < r && Math.abs(p[1] - (this.y + 0.9)) < 1.3;
    letters.forEach((p, i) => { if (this.card.letters.has(i) || !by(p, 1.2)) return; const all = this.card.letter(i); this.ev.push({ type: 'letter', i }); if (all) this.goal('word'); });
    if (!this.tape && by(tape, 1.3)) { this.tape = true; this.ev.push({ type: 'tape' }); if (this.card.reach('tape')) this.goal('tape'); }
  }
  /** Staying up on a rail or two wheels: the lean grows by itself, steering against it holds it. */
  sway(dt, inp) { this.bal += (this.bal * S.sway - inp.steer * S.lean) * dt; return Math.abs(this.bal) < 1; }
  pops(inp, dt) { if (inp.hand) { this.charge = Math.min(S.charge, this.charge + dt); return 0; } if (!this.prev.hand || !this.charge) return 0; const k = this.charge / S.charge; this.charge = 0; return S.pop[0] + (S.pop[1] - S.pop[0]) * k; }
  leave(vx, vy, vz, vert = null) { Object.assign(this, { mode: 'air', vx, vy, vz, vert, spin: 0, flips: 0, flipT: 0, grab: null, manual: null, hang: 0 }); }
  /** Straight up off a quarter pipe: along the wall the speed carries on, across it there is just enough to come down on the ramp. */
  launch(q, up, along) { this.leave(q.nx ? 0.45 * q.nx : along, up, q.nx ? along : 0.45 * q.nz, q); }
  ground(dt, inp, press) {
    if (press) { if (this.manual) this.manual = null; else { this.manual = this.add('Manual', 60); this.bal = this.card.mult % 2 ? 0.12 : -0.12; } }
    if (this.manual) { this.card.hold(this.manual, 110 * dt); if (!this.sway(dt, inp)) { this.bail(); return; } } else { this.h += inp.steer * S.turn * dt * clamp(0.45 + this.s / 6, 0.45, 1); this.since += dt; if (this.card.mult && this.since > S.bank) this.bank(); }
    const m = this.slope(this.h), c = 1 / Math.hypot(1, m), over = this.room.pipe(this.x, this.z);
    if (inp.throttle && this.s < S.pushTop && !this.manual && m < 0.3) this.s += S.push * dt; if (inp.brake && !this.manual) this.s = Math.max(0, this.s - S.brake * dt); this.s = Math.min(S.top, this.s - (S.drag * this.s + S.slope * m * c) * dt);
    if (over) { const down = Math.atan2(over.q.nx, over.q.nz); if (over.t < RUN - 0.3 && this.s < 2.5) this.h = dampAngle(this.h, down, 5, dt); } // runs out of speed and turns back down
    if (this.s < 0) { if (Math.abs(m) > 0.05) { this.h += Math.PI; this.s = -this.s; } else this.s = 0; }
    const sin = Math.sin(this.h), cos = Math.cos(this.h), pop = this.pops(inp, dt), flat = this.s * c, vx = sin * flat, vz = cos * flat, vy = this.s * m * c;
    if (pop) { this.ev.push({ type: 'ollie' }); this.since = 0; if (over && over.t < RUN - 0.5) this.launch(over.q, Math.max(0, vy) + pop * 0.75, over.q.nx ? vz : vx); else this.leave(vx, Math.max(0, vy) + pop, vz); return; }
    const nx = this.x + vx * dt, nz = this.z + vz * dt, next = this.room.pipe(nx, nz), was = this.y;
    if (next && next.t < 0.12) { const { q } = next, up = -(sin * q.nx + cos * q.nz) * this.s; if (up > 1.5) { this.launch(q, up * 0.95, (q.nx ? cos : sin) * this.s); return; } this.h = Math.atan2(q.nx, q.nz); this.s = Math.max(0.5, this.s * 0.4); return; }
    if (this.wall(nx, nz)) return; const y = this.room.height(nx, nz);
    if (y - was > EDGE) { if (this.s > 7) { this.bail(); return; } this.h += Math.PI; this.s *= 0.3; return; } // ran into the side of something
    this.x = nx; this.z = nz; if (was + (vy - S.gravity * dt) * dt - y > 0.03) { this.leave(vx, Math.max(0, vy), vz); this.since = 0; return; } this.y = y; this.yaw = dampAngle(this.yaw, Math.cos(this.yaw - this.h) >= 0 ? this.h : this.h + Math.PI, 14, dt);
  }
  /** The plain walls of the room. Bounces and returns true if this step would go through one. */
  wall(nx, nz) { const X = this.park.w / 2 - 0.35, Z = this.park.d / 2 - 0.35; if (this.room.pipe(nx, nz) || (Math.abs(nx) <= X && Math.abs(nz) <= Z)) return false; const sin = Math.sin(this.h), cos = Math.cos(this.h), hitX = Math.abs(nx) > X, into = Math.abs(hitX ? sin : cos); this.h = hitX ? Math.atan2(-sin * 0.4, cos) : Math.atan2(sin, -cos * 0.4); this.s *= 1 - 0.6 * into; this.x = clamp(this.x, -X, X); this.z = clamp(this.z, -Z, Z); return true; }
  fly(dt, inp, press) {
    const T = S.flip; this.vy -= S.gravity * dt; this.hang += dt; const turn = inp.steer * S.spin * dt; this.yaw += turn; this.spin += turn; const pick = inp.steer > 0.3 ? 0 : inp.steer < -0.3 ? 2 : 1;
    if (press && this.flipT <= 0 && !this.grab) { this.flipT = T; const n = Math.min(1, this.flips); this.flips += 1; this.add(FLIPS[pick][n], n ? 260 : 120); } this.flipT = Math.max(0, this.flipT - dt);
    if (inp.brake && !this.prev.brake && !this.grab && this.flipT <= 0) this.grab = this.add(GRABS[pick], 90); if (this.grab) { if (inp.brake) this.card.hold(this.grab, 320 * dt); else this.grab = null; }
    this.x += this.vx * dt; this.z += this.vz * dt; this.y += this.vy * dt; const X = this.park.w / 2 - 0.12, Z = this.park.d / 2 - 0.12; if (Math.abs(this.x) > X) { this.x = clamp(this.x, -X, X); this.vx *= -0.3; } if (Math.abs(this.z) > Z) { this.z = clamp(this.z, -Z, Z); this.vz *= -0.3; }
    if (this.vy < 1 && this.railCd <= 0 && this.flipT <= 0 && this.catchRail()) return; const y = this.room.height(this.x, this.z); if (this.y > y) return;
    if (y - this.y > EDGE + 0.25) { this.x -= this.vx * dt * 2; this.z -= this.vz * dt * 2; this.vx *= -0.3; this.vz *= -0.3; return; } // the side of a box
    this.land(y);
  }
  land(y) {
    this.y = y; if (this.flipT > 0.12 || (this.grab && this.hang > 0.25)) { this.bail(); return; } const half = Math.round(Math.abs(this.spin) / Math.PI), over = this.room.pipe(this.x, this.z);
    let vx = this.vx, vz = this.vz; if (over && over.t < RUN) { const q = over.q, fall = Math.max(1, -this.vy * 0.95); if (q.nx) vx = q.nx * fall; else vz = q.nz * fall; this.h = Math.atan2(vx, vz); this.s = Math.min(S.top, Math.hypot(vx, vz)); if (!half) this.yaw = this.h; } // down the ramp, whichever way you face
    else { const v = Math.hypot(vx, vz); if (v > 1) this.h = Math.atan2(vx, vz); const off = Math.abs(angDiff(this.yaw, this.h)), m = this.slope(this.h); if (v > 2 && Math.min(off, Math.PI - off) > 0.95) { this.bail(); return; } this.s = clamp((v + this.vy * m) / Math.hypot(1, m), 0, S.top); }
    if (half) this.add(`${half * 180}`, 80 * half * half + 40); this.mode = 'ground'; this.since = 0; this.vert = null; this.grab = null; this.manual = null; this.charge = 0; if (this.card.mult) this.ev.push({ type: 'land' });
  }
  catchRail() {
    const v = Math.hypot(this.vx, this.vz); if (v < 2) return false;
    for (const r of this.room.rails) {
      const px = this.x - r.x0, pz = this.z - r.z0, a = px * r.dx + pz * r.dz; if (a < 0 || a > r.len || Math.abs(px * r.dz - pz * r.dx) > S.grindReach || this.y < r.y - 0.3 || this.y > r.y + 0.35) continue; const along = this.vx * r.dx + this.vz * r.dz; if (Math.abs(along) < v * 0.72) continue;
      if (this.grab) return false; const half = Math.round(Math.abs(this.spin) / Math.PI); if (half) this.add(`${half * 180}`, 80 * half * half + 40); Object.assign(this, { mode: 'grind', rail: r, at: a, dir: Math.sign(along), s: Math.max(4.5, Math.abs(along)), bal: this.card.mult % 2 ? 0.1 : -0.1, y: r.y, x: r.x0 + r.dx * a, z: r.z0 + r.dz * a, vert: null, charge: 0 }); this.h = Math.atan2(r.dx * this.dir, r.dz * this.dir); this.grindTrick = this.add(`${r.name} Grind`, 150); if (r.name === this.park.goals.grind && this.card.reach('grind')) this.goal('grind'); return true;
    }
    return false;
  }
  grind(dt, inp) {
    const r = this.rail; this.card.hold(this.grindTrick, 260 * dt); this.at += this.dir * this.s * dt; this.s = damp(this.s, 4, 0.25, dt); this.yaw = dampAngle(this.yaw, this.h, 12, dt); this.x = r.x0 + r.dx * this.at; this.z = r.z0 + r.dz * this.at; if (!this.sway(dt, inp)) { this.bail(); return; }
    const pop = this.pops(inp, dt), end = this.at < 0 || this.at > r.len; if (!pop && !end) return; this.railCd = 0.3; this.rail = null; this.leave(r.dx * this.dir * this.s, pop || 1, r.dz * this.dir * this.s); if (pop) this.ev.push({ type: 'ollie' });
  }
}
