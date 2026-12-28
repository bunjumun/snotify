/* Three real playing fields to drive on, the doors into the two that are walled in, and what counts as scoring. No rendering here.
   True: Ohio Stadium, Huntington Park (first season 2009) and the downtown soccer stadium (first match 2021) stand where the map has them. The staff doors and every score are ours. */
export const LOW = 0.14, REARM = 9, REACH = 3.2;
/** x, z: the middle of the field, or home plate. h: the way it runs. w, l: metres. from: first year. */
export const FIELDS = [
  { id: 'gridiron', from: 0, x: -1625.3, z: -4374, h: -0.122, w: 48.8, l: 109.7 },
  { id: 'diamond', from: 2009, x: -915, z: -735, h: 0.748, w: 88, l: 88 },
  { id: 'pitch', from: 2021, x: -1385, z: -679, h: 0.136, w: 64, l: 104 },
];
const field = (id) => FIELDS.find((f) => f.id === id);
/** Drive into one end, come out of the other. h: the way the van faces when it comes out there. */
export const DOORS = [
  { id: 'gridiron', name: 'Staff entrance', line: 'The badge reader is broken. It has been broken since 1998', from: 0, out: { x: -1625, z: -4517.5, h: Math.PI }, in: { x: -1614, z: -4435, h: -0.122 } },
  { id: 'pitch', name: 'Staff entrance', line: 'You said catering. You were not even lying', from: 2021, out: { x: -1385, z: -571.5, h: 0 }, in: { x: -1402.4, z: -629, h: Math.PI + 0.136 } },
];
export const toField = (f, x, z) => { const dx = x - f.x, dz = z - f.z, s = Math.sin(f.h), c = Math.cos(f.h); return { u: dx * c - dz * s, v: dx * s + dz * c }; }, fromField = (f, u, v) => { const s = Math.sin(f.h), c = Math.cos(f.h); return { x: f.x + u * c + v * s, z: f.z - u * s + v * c }; };
const SIDE = 27.4 / Math.SQRT2;
/** Home, first, second, third, in field metres. */
export const BASES = [[0, 0], [-SIDE, SIDE], [0, SIDE * 2], [SIDE, SIDE]];
export const BALL = { r: 1.1, goal: 7.3, drag: 0.55, bounce: 0.6 };
const TOUCHDOWN = [['Touchdown', 'Nobody saw it. It still counts'], ['Touchdown again', 'The extra point is a service fee'], ['Six more', 'The band would play, but the band has a day job']], GOAL = [['Goal', 'With a van. The referee is checking the rule book'], ['Goal again', 'They are building you a statue. It is a condo'], ['Hat trick', 'Three goals, no benefits']];
/** The van comes out this far in front of a door, so that the camera is not behind the crowd. */
const CLEAR = 12;
export const ahead = (d) => ({ x: d.x + Math.sin(d.h) * CLEAR, z: d.z + Math.cos(d.h) * CLEAR, h: d.h });
const open = (o, decade) => o.from <= decade + 9;

export class Grounds {
  constructor() { this.busy = null; this.ready = true; this.at = -1; this.scores = { touchdown: 0, goal: 0, run: 0 }; this.ball = { u: 0, v: 0, vu: 0, vv: 0, roll: 0, still: 0 }; }
  say(kind, list) { const n = this.scores[kind]; this.scores[kind] += 1; return { say: list[Math.min(n, list.length - 1)], score: true }; }
  /** Returns what happened: {go: {x, z, h}} through a door, {say: [title, line], score}. */
  update(dt, car, decade) {
    const out = [], door = this.doors(car, decade); if (door) out.push(door); if (car.y > 3) return out;
    const g = field('gridiron'), p = toField(g, car.x, car.z), deep = Math.abs(p.v); if (Math.abs(p.u) < g.w / 2 && deep < g.l / 2) { if (deep > g.l / 2 - 9.1 && this.ready) { this.ready = false; out.push(this.say('touchdown', TOUCHDOWN)); } else if (deep < 30) this.ready = true; }
    if (open(field('diamond'), decade)) out.push(...this.bases(car)); if (open(field('pitch'), decade)) out.push(...this.kick(dt, car)); return out;
  }
  doors(car, decade) {
    if (this.busy) { if (Math.hypot(car.x - this.busy.x, car.z - this.busy.z) > REARM) this.busy = null; return null; }
    for (const d of DOORS) if (open(d, decade)) for (const [a, b] of [['out', 'in'], ['in', 'out']]) if (Math.hypot(car.x - d[a].x, car.z - d[a].z) < REACH) { const to = d[b]; this.busy = to; this.ready = false; return { go: ahead(to), say: a === 'out' ? [d.name, d.line] : ['Back to work', 'Your order is getting cold'] }; }
    return null;
  }
  bases(car) {
    const p = toField(field('diamond'), car.x, car.z), i = BASES.findIndex(([u, v]) => Math.hypot(p.u - u, p.v - v) < 3.4); if (i < 0 || i === this.at) return [];
    if (i === 0) { const home = this.at === 3; this.at = 0; return home ? [this.say('run', [['Home run', 'Dime a dog night is a different night'], ['Another one', 'The scoreboard operator has gone home']])] : []; }
    this.at = i === this.at + 1 ? i : -1; return [];
  }
  /** The big ball: the van pushes it, the boards send it back, and the net is a goal. */
  kick(dt, car) {
    const f = field('pitch'), b = this.ball, p = toField(f, car.x, car.z); if (Math.abs(p.u) > f.w || Math.abs(p.v) > f.l) return [];
    const du = b.u - p.u, dv = b.v - p.v, d = Math.hypot(du, dv) || 1, touch = BALL.r + 1.5; if (d < touch) { const to = toField({ x: 0, z: 0, h: f.h }, car.vx, car.vz), into = Math.max(2, (to.u * du + to.v * dv) / d) * 1.25; b.u = p.u + du / d * touch; b.v = p.v + dv / d * touch; b.vu = du / d * into; b.vv = dv / d * into; }
    const slow = Math.exp(-BALL.drag * dt); b.u += b.vu * dt; b.v += b.vv * dt; b.vu *= slow; b.vv *= slow; b.roll += Math.hypot(b.vu, b.vv) * dt / BALL.r; const U = f.w / 2 - BALL.r, V = f.l / 2;
    if (Math.abs(b.v) > V && Math.abs(b.u) < BALL.goal / 2 + 1) { Object.assign(b, { u: 0, v: 0, vu: 0, vv: 0 }); return [this.say('goal', GOAL)]; }
    if (Math.abs(b.u) > U) { b.u = Math.sign(b.u) * U; b.vu *= -BALL.bounce; } if (Math.abs(b.v) > V - BALL.r && Math.abs(b.u) >= BALL.goal / 2 + 1) { b.v = Math.sign(b.v) * (V - BALL.r); b.vv *= -BALL.bounce; } return [];
  }
}
