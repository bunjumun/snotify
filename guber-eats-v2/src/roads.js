/* The streets as a network: lanes for traffic, shortest routes for deliveries. No rendering. */
import { angDiff } from './util.js';

const WRONG_WAY = 3, U_TURN = 60, STRAIGHT = 0.6, CROSSING = 14;

/** Lane centres to the right of the centre line, for traffic heading dir (1 = as drawn). They match the painted lines in ground.js. */
export function laneOffsets(st, dir) {
  const n = Math.max(1, st.lanes), lw = Math.min(3.4, (st.width - 0.8) / n); if (st.oneway) return dir > 0 ? Array.from({ length: n }, (_, i) => (i + 0.5 - n / 2) * lw) : [];
  const k = Math.max(1, Math.floor(n / 2)); return Array.from({ length: k }, (_, j) => (n === 1 ? st.width / 4 : (n / 2 - k + j + 0.5) * lw));
}
/** Is there room to park at the kerb without sticking into the outside lane? */
export const canPark = (st) => st.width / 2 - 2.05 >= Math.max(...laneOffsets(st, 1)) + 1.0;

class Heap {
  constructor() { this.a = []; }
  push(k, v) { const a = this.a; let i = a.push([k, v]) - 1; while (i) { const p = (i - 1) >> 1; if (a[p][0] <= a[i][0]) break; [a[p], a[i]] = [a[i], a[p]]; i = p; } }
  pop() { const a = this.a, top = a[0], end = a.pop(); if (a.length) { a[0] = end; for (let i = 0; ;) { let m = i; for (const c of [2 * i + 1, 2 * i + 2]) if (c < a.length && a[c][0] < a[m][0]) m = c; if (m === i) break; [a[m], a[i]] = [a[i], a[m]]; i = m; } } return top; }
}

export class RoadGraph {
  constructor(streets) {
    this.nodes = []; this.links = []; const at = new Map(), node = ([x, z]) => { const k = `${Math.round(x * 10)},${Math.round(z * 10)}`; if (!at.has(k)) { at.set(k, this.nodes.length); this.nodes.push({ id: this.nodes.length, x, z, edges: [], out: [], into: [], users: [], queue: [] }); } return this.nodes[at.get(k)]; };
    this.edges = streets.filter((s) => s.cls < 3 && s.length > 0.5).map((st, id) => { const a = node(st.pts[0]), b = node(st.pts[st.pts.length - 1]), xs = st.pts.map((p) => p[0]), zs = st.pts.map((p) => p[1]), e = { id, st, a, b, len: st.length, open: true, box: [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)] }; a.edges.push(e); if (b !== a) b.edges.push(e); return e; });
    for (const e of this.edges) for (const dir of [1, -1]) { const lanes = laneOffsets(e.st, dir); if (!lanes.length || e.a === e.b) continue; const l = { id: this.links.length, e, dir, from: dir > 0 ? e.a : e.b, to: dir > 0 ? e.b : e.a, lanes }; l.from.out.push(l); l.to.into.push(l); this.links.push(l); }
    for (const l of this.links) { l.start = this.setback(l.from, l.e); l.end = l.e.len - this.setback(l.to, l.e); }
    this.prune(); this.main = this.whole = this.largestPart(); this.given = { edges: new Set(), links: new Set(), nodes: new Set() };
  }
  setback(n, e) { const w = Math.max(0, ...n.edges.filter((o) => o !== e).map((o) => o.st.width / 2)); return Math.min(n.edges.length > 2 ? w + 2.5 : 1.5, e.len * 0.4); }
  /** Drop links that lead nowhere, again and again, so no car is ever sent to a dead end or off the map. */
  prune() {
    const live = new Set(this.links.filter((l) => l.e.open)), left = new Map(), dead = []; for (const l of live) { const n = l.to.out.filter((o) => live.has(o) && o.e !== l.e).length; left.set(l, n); if (!n) dead.push(l); }
    for (const o of dead) { live.delete(o); for (const l of o.from.into) if (live.has(l) && l.e !== o.e) { const n = left.get(l) - 1; left.set(l, n); if (!n) dead.push(l); } }
    this.traffic = [...live]; for (const l of this.traffic) l.next = l.to.out.filter((o) => live.has(o) && o.e !== l.e);
  }
  /** Every junction you can drive to from n0 on open streets. */
  part(n0) { const part = new Set([n0]); for (const n of part) for (const e of n.edges) if (e.open) part.add(e.a).add(e.b); return part; }
  largestPart() { const seen = new Set(); let best = new Set(); for (const n0 of this.nodes) { if (seen.has(n0)) continue; const part = this.part(n0); part.forEach((n) => seen.add(n)); if (part.size > best.size) best = part; } return best; }
  /** While the city streams in, streets open bit by bit: isOpen(e) says which may be driven now, `root` is a junction the van can reach.
      Returns the streets, lanes and junctions that joined the drivable city with this call, each only once. */
  grow(isOpen, root) {
    for (const e of this.edges) e.open = isOpen(e); this.prune(); this.main = this.part(root); const G = this.given, fresh = (seen, list) => list.filter((v) => !seen.has(v) && seen.add(v)), inMain = (e) => e.open && this.main.has(e.a);
    return { edges: fresh(G.edges, this.edges.filter(inMain)), links: fresh(G.links, this.traffic.filter((l) => inMain(l.e))), nodes: fresh(G.nodes, [...this.main]) };
  }
  /** A point on a link, d metres along it, `off` metres right of the centre line. */
  point(l, d, off) { const p = l.e.st.at(l.dir > 0 ? d : l.e.len - d), h = l.dir > 0 ? p.h : p.h + Math.PI; return { x: p.x - Math.cos(h) * off, z: p.z + Math.sin(h) * off, h }; }
  /** Nearest road that connects to the rest of the city: {e, d, x, z, gap}. With a heading, a road you are crossing loses to the one you are driving along: where a bridge crosses, the two are not joined. `all` looks past the open streets at the whole city. */
  locate(x, z, h = null, all = false) {
    let best = null; const part = all ? this.whole : this.main;
    for (const e of this.edges) { if (!(all || e.open) || !part.has(e.a)) continue; if (best) { const [x0, z0, x1, z1] = e.box; if (Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1)) >= best.rank) continue; } const p = e.st.pts; let run = 0; for (let i = 1; i < p.length; i++) { const [ax, az] = p[i - 1], dx = p[i][0] - ax, dz = p[i][1] - az, l = Math.hypot(dx, dz); if (l < 1e-6) continue; const t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (l * l))), px = ax + dx * t, pz = az + dz * t, gap = Math.hypot(x - px, z - pz); if (best && gap >= best.rank) { run += l; continue; } const rank = gap + (h === null ? 0 : CROSSING * Math.abs(Math.sin(h) * dz - Math.cos(h) * dx) / l); if (!best || rank < best.rank) best = { e, d: run + l * t, x: px, z: pz, gap, rank }; run += l; } }
    return best;
  }
  /** The junction where two streets meet, by parts of their names. */
  corner(a, b) { const has = (n, s) => n.edges.some((e) => e.st.name.includes(s)); return this.nodes.filter((n) => this.whole.has(n) && has(n, a) && has(n, b)).sort((p, q) => q.edges.length - p.edges.length)[0] || null; }
  /** Can it be driven to right now? */
  reachable(e) { return e.open && this.main.has(e.a); }
  /** Where R puts the van: in the right lane of the nearest road, however far that is, facing the way it was going (one-way streets decide for themselves). */
  /** all: also streets that have not opened yet. */
  pose(x, z, h, all = false) { const s = this.locate(x, z, null, all); if (!s) return { x, z, h }; const st = s.e.st, along = st.at(s.d).h, dir = st.oneway || Math.cos(h - along) >= 0 ? 1 : -1, l = { e: s.e, dir }, lanes = laneOffsets(st, dir); return this.point(l, dir > 0 ? s.d : s.e.len - s.d, lanes[lanes.length - 1]); }
  /** Cost from every junction to one place: {at, cost[], via[]}. Built once per target, then any position can be guided cheaply. */
  field(at) {
    const cost = new Float64Array(this.nodes.length).fill(Infinity), via = new Array(this.nodes.length).fill(null), heap = new Heap(), way = (e, dir) => (e.st.oneway && dir < 0 ? WRONG_WAY : 1);
    for (const [n, c] of [[at.e.a, at.d * way(at.e, 1)], [at.e.b, (at.e.len - at.d) * way(at.e, -1)]]) if (c < cost[n.id]) { cost[n.id] = c; via[n.id] = null; heap.push(c, n); }
    while (heap.a.length) { const [c, v] = heap.pop(); if (c > cost[v.id]) continue; for (const e of v.edges) { if (!e.open) continue; const u = e.a === v ? e.b : e.a, k = c + e.len * way(e, e.a === u ? 1 : -1); if (k < cost[u.id]) { cost[u.id] = k; via[u.id] = e; heap.push(k, u); } } }
    return { at, cost, via };
  }
  /** The way from here to the field's target: {dist, points: [[x,z,runningMetres]], turn: {side, street, dist} | null}. */
  route(f, x, z, h = null) {
    const s = this.locate(x, z, h); if (!s) return null; const { e, d } = s, T = f.at, along = e.st.at(d).h, back = (dir) => (h !== null && Math.abs(angDiff(h, dir > 0 ? along : along + Math.PI)) > 2 ? U_TURN : 0);
    const options = [[e.len - d + f.cost[e.b.id] + back(1), 1], [d + f.cost[e.a.id] + back(-1), -1]]; if (T.e === e) options.push([Math.abs(T.d - d), 0]);
    const [cost, dir] = options.sort((a, b) => a[0] - b[0])[0]; if (!Number.isFinite(cost)) return null;
    const points = [[s.x, s.z, 0]], add = (px, pz) => { const q = points[points.length - 1], l = Math.hypot(px - q[0], pz - q[1]); if (l > 0.05) points.push([px, pz, q[2] + l]); };
    const walk = (edge, d0, d1) => { const st = edge.st, sgn = Math.sign(d1 - d0), inside = st.pts.map((p, i) => [st.acc[i], p]).filter(([a]) => (a - d0) * sgn > 0 && (d1 - a) * sgn > 0); if (sgn < 0) inside.reverse(); inside.forEach(([, p]) => add(...p)); const q = st.at(d1); add(q.x, q.z); };
    let turn = null, prev = e, seen = 0;
    if (dir === 0) walk(e, d, T.d);
    else for (let n = dir > 0 ? (walk(e, d, e.len), e.b) : (walk(e, d, 0), e.a); seen++ < this.nodes.length;) {
      const out = f.via[n.id], edge = out || T.e, fwd = edge.a === n, i = points.length - 1, dist = points[i][2]; walk(edge, fwd ? 0 : edge.len, out ? (fwd ? edge.len : 0) : T.d);
      if (!turn && n.edges.length > 2 && i > 0 && points[i + 1]) { const [p, q, r] = [points[i - 1], points[i], points[i + 1]], a = angDiff(Math.atan2(q[0] - p[0], q[1] - p[1]), Math.atan2(r[0] - q[0], r[1] - q[1])); if (Math.abs(a) > STRAIGHT && edge !== prev) turn = { side: Math.abs(a) > 2.6 ? 'back' : a > 0 ? 'left' : 'right', street: edge.st.name, dist }; }
      if (!out) break; prev = edge; n = fwd ? edge.b : edge.a;
    }
    return { dist: points[points.length - 1][2], points, turn, st: e.st, dir };
  }
  /** The point `m` metres down a route. */
  static ahead(route, m) { const p = route.points; let i = 1; while (i < p.length - 1 && p[i][2] < m) i++; if (p.length < 2) return { x: p[0][0], z: p[0][1], h: null }; const [a, b] = [p[i - 1], p[i]], t = Math.min(1, Math.max(0, (m - a[2]) / (b[2] - a[2] || 1))); return { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, h: Math.atan2(b[0] - a[0], b[1] - a[1]) }; }
}
