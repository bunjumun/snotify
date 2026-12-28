/* Three buildings known by their outsides. Called by buildings.js with its Shell (s), the building and its skins. The map has no names for them: found by the first corner of the outline. */
/** The first corner of each, in metres. A new bake can move them: tests/landmarks.test.js says so. */
export const LANDMARKS = [[-42.4, -977.1, 'Greater Columbus Convention Center'], [176.3, 297.6, 'Ohio Theatre'], [-323, -1107.3, 'North Market']];
export const landmarkAt = ([x, z]) => LANDMARKS.find(([a, b]) => Math.hypot(a - x, b - z) < 1.5)?.[2] || '';

const BRICK = 0, OFFICE = 3, GLASS = 4, BROWN = 5, NO_SHOP = 0.2, EDGE = 0.5;
/** Where a line running east-west cuts the outline, west to east. */
export const cuts = (pts, z) => pts.flatMap((a, i) => { const b = pts[(i + 1) % pts.length]; return a[1] > z !== b[1] > z ? [a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1])] : []; }).sort((p, q) => p - q);

/** Peter Eisenman's front on High Street, 1993: eleven pavilions, masonry and glass by turns, beige, brown, terra cotta and turquoise, each turned a little its own way, with curved strips of roof running back from them (knowltondl.osu.edu, docomomo-us.org). */
const FRONT = { from: -1003, to: -1288, many: 11, deep: 9, out: 0.6 }, LOOKS = [[OFFICE, 0.05], [GLASS, 0.9], [BROWN, 0.85], [GLASS, 0.3], [BRICK, 0.02]], TALL = [12, 10.5, 14, 11, 13], TURN = [0.05, -0.07, 0.02, -0.04, 0.08];
export function pavilions(pts) {
  const wide = (FRONT.from - FRONT.to) / FRONT.many; return Array.from({ length: FRONT.many }, (_, i) => { const z = FRONT.from - (i + 0.5) * wide, wall = Math.max(...[-0.45, -0.2, 0, 0.2, 0.45].map((k) => cuts(pts, z + k * wide)[0] ?? -Infinity)); return { z, wide, wall, x: wall + FRONT.deep / 2 - FRONT.out, tall: TALL[i % 5], turn: TURN[i % 5], look: LOOKS[i % 5], east: Math.min(...[-0.4, 0, 0.4].map((k) => cuts(pts, z + k * wide)[1] ?? Infinity)) }; });
}
export function convention(s, b, sd, SKIN) {
  s.prism(b.pts, 0, b.h, OFFICE + NO_SHOP, 0.3); s.flat(b.pts, b.h - EDGE, SKIN.ROOF, sd);
  for (const [i, p] of pavilions(b.pts).entries()) {
    s.box(p.x, 0, p.z, FRONT.deep, p.tall, p.wide - 1.6, p.turn, p.look[0] + NO_SHOP, p.look[1]); s.box(p.x - 0.1, p.tall - 1.5, p.z, FRONT.deep + 0.5, 0.7, p.wide - 1.1, p.turn, i % 2 ? SKIN.COPPER : SKIN.STONE, 0.4);
    const x0 = p.wall + FRONT.deep, x1 = Math.min(p.east - 2, x0 + 130), w = p.wide * 0.42, BENDS = 6, RISE = 3.4, at = (k, x) => { const a = Math.PI * k / BENDS; return [x, b.h - EDGE + Math.sin(a) * RISE, p.z - Math.cos(a) * w]; }; if (x1 - x0 < 12) continue;
    for (let k = 0; k < BENDS; k += 1) { s.face([at(k, x0), at(k + 1, x0), at(k + 1, x1), at(k, x1)], i % 3 ? SKIN.METAL : SKIN.COPPER, 0.4); const mid = [0, b.h - EDGE, p.z]; s.face([[x0, mid[1], mid[2]], at(k + 1, x0), at(k, x0)], SKIN.PLAIN, 0.4); s.face([[x1, mid[1], mid[2]], at(k, x1), at(k + 1, x1)], SKIN.PLAIN, 0.4); }
  }
}

/** The Ohio, 1928: a plain brick box with a stone front on State Street, five bays with flat columns between them and the doors set back in the middle three (National Register form), and the stage house standing up behind. */
const OHIO = { bays: 5, stage: 0.3, over: 9, door: 5.2 };
export function ohioTheatre(s, b, sd, SKIN) {
  const [, , a, q] = b.pts, back = [b.pts[1], b.pts[0]], L = Math.hypot(q[0] - a[0], q[1] - a[1]), t = [(q[0] - a[0]) / L, (q[1] - a[1]) / L], n = [t[1], -t[0]], ang = Math.atan2(t[1], t[0]), at = (u, o) => [a[0] + t[0] * u + n[0] * o, a[1] + t[1] * u + n[1] * o], bay = L / OHIO.bays;
  b.pts.forEach((p, i) => { const e = b.pts[(i + 1) % b.pts.length]; if (i === 2) s.wallQuad(p, e, 0, b.h, OFFICE + NO_SHOP, 0.3); else s.wallQuad(p, e, 0, b.h, SKIN.PLAIN, 0.1); }); s.flat(b.pts, b.h - EDGE, SKIN.ROOF, sd);
  const deep = (i, k) => [back[i][0] + ([a, q][i][0] - back[i][0]) * k, back[i][1] + ([a, q][i][1] - back[i][1]) * k], tower = [back[1], back[0], deep(0, OHIO.stage), deep(1, OHIO.stage)]; s.prism(tower, b.h - EDGE, b.h + OHIO.over, SKIN.PLAIN, 0.1); s.flat(tower, b.h + OHIO.over, SKIN.ROOF, sd);
  const put = (u, o, y, w, h, d, skin, tone) => { const [x, z] = at(u, o); s.box(x, y, z, w, h, d, ang, skin, tone); };
  for (let i = 0; i <= OHIO.bays; i += 1) { const u = Math.min(L - 0.6, Math.max(0.6, i * bay)); put(u, 0.25, 0, 1.2, b.h - 2.4, 0.6, SKIN.STONE, 0.5); put(u, 0.35, b.h - 2.9, 1.7, 0.7, 0.9, SKIN.STONE, 0.6); put(u, 0.2, b.h + 1, 0.8, 1.7, 0.8, SKIN.STONE, 0.6); }
  put(L / 2, 0.4, b.h - 2.2, L + 0.4, 1, 1.2, SKIN.STONE, 0.6); put(L / 2, 0.1, b.h - 0.2, L, 1.2, 0.5, SKIN.STONE, 0.5); put(L / 2, 0.3, OHIO.door, L, 0.7, 0.8, SKIN.STONE, 0.6);
  for (let i = 1; i < 4; i += 1) { put((i + 0.5) * bay, 0.06, 0, bay - 1.6, OHIO.door - 0.6, 0.1, SKIN.PAINT, 0.6); for (const k of [-0.22, 0, 0.22]) put((i + 0.5) * bay + k * bay, 0.14, 0.1, bay * 0.17, 2.6, 0.08, SKIN.METAL, 0.2); }
}

/** North Market: a 1915 farm machine warehouse, a market since 1995 (northmarket.org). The brick is right; the raised strip of roof and the green canopies are a guess at the feel of it. */
export function northMarket(s, b, sd, SKIN) {
  s.prism(b.pts, 0, b.h, BRICK + NO_SHOP, 0.02); s.flat(b.pts, b.h - EDGE, SKIN.ROOF, sd); const x = (b.x0 + b.x1) / 2, z0 = b.z0 + 8, z1 = b.z1 - 8, long = z1 - z0, turn = 0.03;
  s.box(x, b.h - EDGE, (z0 + z1) / 2, 7.5, 2.6, long, turn, GLASS + NO_SHOP, 0.3); s.box(x, b.h + 2.1, (z0 + z1) / 2, 9, 0.35, long + 1.4, turn, SKIN.COPPER, 0.4);
  for (const z of [b.z0 + 1, b.z1 - 2.6]) s.box(x + 0.4, b.h - EDGE, z, 12, 2.3, 0.5, 0.05, SKIN.PLAIN, 0.1);
  s.box(b.x0 + 14, 3.7, b.z0 - 0.4, 24, 0.25, 2.2, 0.057, SKIN.COPPER, 0.4); s.box(b.x1 + 0.2, 3.7, b.z0 + 13, 2.2, 0.25, 21, 0.057, SKIN.COPPER, 0.4);
}
