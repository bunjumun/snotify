/* Where a flyer hangs exactly. The list is only good to a quarter of a metre, so each spot looks for its wall again. No rendering, so it can be tested in Node. */
const FAR = 0.5, SAME_WAY = 0.99;
/** The wall a spot belongs to: {x, z, h, b}, or null when the building is not there. */
export function onWall(query, { x, z, h }) {
  let best = null; const s = Math.sin(h), c = Math.cos(h);
  for (const b of query.houses.near(x, z)) b.pts.forEach((p, i) => {
    const q = b.pts[(i + 1) % b.pts.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (L < 1) return; const u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], n = [u[1], -u[0]]; if (n[0] * s + n[1] * c < SAME_WAY) return;
    const along = (x - p[0]) * u[0] + (z - p[1]) * u[1], off = Math.abs((x - p[0]) * n[0] + (z - p[1]) * n[1]); if (along < 0.2 || along > L - 0.2 || off > FAR || (best && off >= best.off)) return; best = { x: p[0] + u[0] * along, z: p[1] + u[1] * along, h: Math.atan2(n[0], n[1]), b, off };
  }); return best;
}
