/* Painted stalls on the real parking lots: where the rows run, and which stalls have a car. Outlines (c) OpenStreetMap contributors, already in the ground tiles. No rendering here. */
export const STALL = 2.75, DEEP = 5.2, AISLE = 6.6, CARS = 0.3;
const MIN_RUN = 3, EDGE = 0.8;
const inRing = (r, x, z) => { let on = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > z) !== (r[j][1] > z) && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) on = !on; return on; };
/** The way the longest real side runs. cut(a, b): is this side only where the map was sliced? */
function axis(ring, cut) { let best = 0, h = 0; ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L > best && !cut(a, b)) { best = L; h = Math.atan2(b[0] - a[0], b[1] - a[1]); } }); return h; }
/** Rows for one lot: [{x, z, h, n, side}]. x, z: the corner where a row starts, h: the way it runs, side: 1 or -1, which side the stalls lie on. rings: [outer, ...holes] in metres. free(x, z): may a car stand here? */
export function rowsOf(rings, free, cut = () => false) {
  const h = axis(rings[0], cut), s = Math.sin(h), c = Math.cos(h), U = (p) => p[0] * s + p[1] * c, V = (p) => p[0] * c - p[1] * s, at = (u, v) => [u * s + v * c, u * c - v * s], us = rings[0].map(U), vs = rings[0].map(V), [u0, u1, v0, v1] = [Math.min(...us), Math.max(...us), Math.min(...vs), Math.max(...vs)], out = [];
  const inside = (u, v) => { const [x, z] = at(u, v); return inRing(rings[0], x, z) && !rings.slice(1).some((r) => inRing(r, x, z)); }, fits = (u, a, b) => [0.1, STALL - 0.1].every((k) => inside(u + k, a) && inside(u + k, b)) && free(...at(u + STALL / 2, (a + b) / 2));
  const row = (back, side) => { let run = 0; const end = (u) => { if (run >= MIN_RUN) { const [x, z] = at(u - run * STALL, back); out.push({ x, z, h, n: Math.min(run, 255), side }); } run = 0; }; let u = u0 + EDGE; for (; u + STALL < u1; u += STALL) { const a = back + side * 0.1, b = back + side * DEEP; if (run < 255 && fits(u, Math.min(a, b), Math.max(a, b))) run += 1; else end(u); } end(u); };
  for (let v = v0 + EDGE; v < v1 - DEEP; v += DEEP * 2 + AISLE) { row(v, 1); row(v + DEEP * 2 + AISLE, -1); } return out;
}
/** The middle of stall i of a row, and the way a car in it looks: nose to the back line. */
export function stallAt(r, i) { const s = Math.sin(r.h), c = Math.cos(r.h), u = (i + 0.5) * STALL, v = r.side * DEEP * 0.52; return { x: r.x + s * u + c * v, z: r.z + c * u - s * v, h: r.h - r.side * Math.PI / 2 }; }
const roll = (x, z, k) => Math.abs(Math.sin(x * 12.9898 + z * 78.233 + k * 3.17) * 43758.5453) % 1;
/** The cars of a row: always the same ones, some nose out, none quite straight. */
export const carsOf = (r) => Array.from({ length: r.n }, (_, i) => stallAt(r, i)).filter((p) => roll(p.x, p.z, 1) < CARS).map((p) => ({ x: p.x, z: p.z, h: p.h + (roll(p.x, p.z, 2) < 0.2 ? Math.PI : 0) + (roll(p.x, p.z, 3) - 0.5) * 0.1, long: roll(p.x, p.z, 4) < 0.4, tint: roll(p.x, p.z, 5) }));
/** Eight bytes a row: x, z in quarter metres, heading in ten-thousandths, how many stalls, which side. */
export function pack(rows) { const b = new Uint8Array(rows.length * 8), d = new DataView(b.buffer); rows.forEach((r, i) => { d.setInt16(i * 8, Math.round(r.x * 4), true); d.setInt16(i * 8 + 2, Math.round(r.z * 4), true); d.setInt16(i * 8 + 4, Math.round(r.h * 1e4), true); d.setUint8(i * 8 + 6, r.n); d.setUint8(i * 8 + 7, r.side > 0 ? 1 : 0); }); return btoa(String.fromCharCode(...b)); }
export function unpack(text) { const b = Uint8Array.from(atob(text), (c) => c.charCodeAt(0)), d = new DataView(b.buffer); return Array.from({ length: b.length / 8 }, (_, i) => ({ x: d.getInt16(i * 8, true) / 4, z: d.getInt16(i * 8 + 2, true) / 4, h: d.getInt16(i * 8 + 4, true) / 1e4, n: d.getUint8(i * 8 + 6), side: d.getUint8(i * 8 + 7) ? 1 : -1 })); }
