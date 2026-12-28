/* Streets, pavements, parks, embankments and freeway cuts: one mesh per tile, one material that shades by kind. */
import * as THREE from 'three';
import { Config } from './config.js';
import { pairs } from './util.js';

const KINDS = { street: [0, 0], walk: [1, Config.curb], lot: [2, 0.05], park: [3, Config.curb - 0.02], land: [4, Config.curb - 0.02], trench: [5, Config.trenchY], fw: [0, Config.trenchY + 0.04], paint: [6, 0.02], gold: [7, 0.02] };

const GLSL = `varying float vKind; varying vec3 vPosW;
vec3 gCol; float gRough;
void ground() {
  vec2 p = vPosW.xz; float k = floor(vKind + .5), fw = fwidth(p.x) + fwidth(p.y), near = 1. - smoothstep(.05, .3, fw), n = aFbm(p * .11), m = aFbm(p * .9 + 7.), g = aNoise(p * 24.); gRough = .9;
  vec3 tar = vec3(.075, .072, .074) * (.72 + .55 * n + .3 * (g - .5) * near); float patchy = smoothstep(.60, .62, aNoise(floor(p / vec2(5.5, 3.6)) * 7.3)); tar *= 1. - .25 * patchy * near;
  float crack = 1. - smoothstep(.0, .012, abs(aFbm(p * .9 + 3.) - .5)); tar *= 1. - .32 * crack * near * smoothstep(.45, .6, n);
  if (k < .5) { gCol = tar; gRough = mix(.9, .55, smoothstep(.5, .75, n)); }
  else if (k < 1.5) { vec2 j = abs(fract(p / 1.6) - .5); float joint = smoothstep(.485, .5, max(j.x, j.y)); gCol = vec3(.33, .31, .285) * (.65 + .55 * n + .15 * m) * (.9 + .16 * aHash(floor(p / 1.6)) * near) * (1. - .45 * joint * near) * (.93 + .14 * g * near); }
  else if (k < 2.5) { gCol = tar * 1.45 + .012; }
  else if (k < 3.5) { gCol = mix(vec3(.075, .135, .035), vec3(.17, .19, .06), n * .8) * (.65 + .55 * m + .4 * (g - .5) * near); gRough = 1.; }
  else if (k < 4.5) { vec3 gr = mix(vec3(.10, .13, .045), vec3(.20, .17, .08), m), pv = vec3(.25, .235, .215) * (.7 + .6 * m); gCol = mix(gr, pv, smoothstep(.42, .52, aNoise(p * .045 + 11.) * .7 + n * .3)) * (.9 + .2 * g * near); gRough = 1.; }
  else if (k < 5.5) { gCol = mix(vec3(.12, .13, .055), vec3(.24, .22, .18), smoothstep(.4, .6, n)) * (.7 + .5 * m); }
  else { float worn = smoothstep(.30, .62, aFbm(p * 1.6)); gCol = mix(tar * 1.6, k < 6.5 ? vec3(.62, .60, .56) : vec3(.60, .40, .07), .35 + .6 * worn); gRough = .7; }
}`;

export function groundMaterial() {
  const m = new THREE.MeshStandardMaterial();
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aKind; varying float vKind; varying vec3 vPosW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvKind = aKind; vPosW = (modelMatrix * vec4(position, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <fog_pars_fragment>', `#include <fog_pars_fragment>\n${GLSL}`).replace('#include <color_fragment>', 'ground(); diffuseColor.rgb = gCol;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gRough;');
  };
  return m;
}

class Sheet {
  constructor() { this.pos = []; this.nor = []; this.kind = []; }
  tri(a, b, c, y, kind) { for (const p of [a, b, c]) { this.pos.push(p[0], y, p[1]); this.nor.push(0, 1, 0); this.kind.push(kind); } }
  /** Triangulate [outer, ...holes]; winding is fixed per triangle so every face looks up. */
  poly(rings, y, kind, down = false) {
    const R = rings.map((r) => pairs(r).map(([x, z]) => new THREE.Vector2(x, z))), all = R.flat();
    for (const f of THREE.ShapeUtils.triangulateShape(R[0], R.slice(1))) {
      const [a, b, c] = f.map((i) => [all[i].x, all[i].y]), up = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]) > 0;
      if (up !== down) this.tri(a, b, c, y, kind); else this.tri(a, c, b, y, kind);
    }
  }
  quad(a, b, c, d, y, kind) { this.tri(a, b, c, y, kind); this.tri(a, c, d, y, kind); }
  /** Kerb faces round a raised ring, facing out of the pavement (into the gap, for holes). */
  kerb(ring, y0, y1, kind, hole) {
    const p = pairs(ring), area = p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0), sg = area > 0 !== hole ? 1 : -1;
    p.forEach((a, i) => {
      const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.05) return; const nx = (b[1] - a[1]) / l * sg, nz = -(b[0] - a[0]) / l * sg, [s, e] = sg > 0 ? [a, b] : [b, a];
      for (const [q, y] of [[s, y0], [s, y1], [e, y1], [s, y0], [e, y1], [e, y0]]) { this.pos.push(q[0], y, q[1]); this.nor.push(nx, 0, nz); this.kind.push(kind); }
    });
  }
  mesh(mat) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3)); g.setAttribute('aKind', new THREE.Float32BufferAttribute(this.kind, 1));
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; return m;
  }
}

export function buildGroundTile(tile, mat) {
  const s = new Sheet();
  for (const [key, [kind, y]] of Object.entries(KINDS)) for (const rings of tile[key] || []) { s.poly(rings, y, kind); if (key === 'walk') rings.forEach((r, i) => s.kerb(r, 0, y, kind, i > 0)); }
  for (const rings of tile.under || []) { const n = s.nor.length; s.poly(rings, -Config.deck, 1, true); for (let i = n + 1; i < s.nor.length; i += 3) s.nor[i] = -1; } // bridges, seen from the freeway
  return s.pos.length ? s.mesh(mat) : null;
}

export const ribbon = (sheet, pts, off, w, y, kind, from, to, dash, gap) => {
  let run = 0;
  for (let i = 1; i < pts.length; i++) {
    const [ax, az] = pts[i - 1], [bx, bz] = pts[i], l = Math.hypot(bx - ax, bz - az); if (l < 0.01) continue; const dx = (bx - ax) / l, dz = (bz - az) / l, nx = -dz, nz = dx;
    for (let t = 0; t < l;) {
      const s = run + t, phase = dash ? s % (dash + gap) : 0, on = !dash || phase < dash, end = Math.min(l, dash ? t + (on ? dash - phase : dash + gap - phase) + 1e-3 : l), a = Math.max(t, from - run), b = Math.min(end, to - run);
      if (on && b > a) { const P = (q, o) => [ax + dx * q + nx * o, az + dz * q + nz * o]; sheet.quad(P(a, off - w / 2), P(a, off + w / 2), P(b, off + w / 2), P(b, off - w / 2), y, kind); }
      t = end;
    }
    run += l;
  }
};

/** Lane lines, stop bars and crosswalks for one street edge, kept clear of the junctions at its ends. */
export function paintStreet(sheet, st) {
  const { cls, width, oneway, lanes, pts, length, junctionA, junctionB } = st; if (cls === 3 || length < 16) return;
  const from = junctionA ? 11 : 0, to = length - (junctionB ? 11 : 0), y = 0.02, half = width / 2; if (to - from < 4) return;
  if (!oneway && cls < 2) for (const o of [-0.14, 0.14]) ribbon(sheet, pts, o, 0.11, y, 7, from, to);
  const n = Math.max(1, lanes), lw = Math.min(3.4, (width - 0.8) / n);
  if (cls < 2) for (let i = 1; i < n; i++) { const o = (i - n / 2) * lw; if (!oneway && Math.abs(o) < 0.5) continue; ribbon(sheet, pts, o, 0.12, y, 6, from, to, 3, 6); }
  if (cls < 2) for (const [on, a, b] of [[junctionA, 7.2, 10.2], [junctionB, length - 10.2, length - 7.2]]) if (on) for (let o = -half + 0.7; o < half - 0.5; o += 1.25) ribbon(sheet, pts, o, 0.6, y, 6, a, b);
}
export const newSheet = () => new Sheet();
