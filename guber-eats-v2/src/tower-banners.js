/* The banners hung down the front of every highrise you caused. All of them are jokes on the building. */
import * as THREE from 'three';
import { litTexture } from './signs.js';
import { once } from './util.js';

export const TOWER_WORDS = ['NOW|LEASING', 'IF YOU|LIVED HERE|YOU WOULD|BE BROKE', 'STUDIOS|FROM THE|KIDNEYS', 'ROOFTOP|POOL|(DRY)', 'LOCAL|FEEL|NO LOCALS', 'FIRST|MONTH|FREE*', 'A HOUSE|WAS|HERE', 'DOG SPA|NO DOGS', 'LUXURY|BEIGE', 'ASK ABOUT|THE FEE|FEE', 'LIVE|WORK|OWE', 'ARTIST|INSPIRED|NO ARTISTS', 'WALK TO|WHAT WE|TORE DOWN', 'QUIET|HOURS|6 TO 6', '1 LEFT|OF 212', 'THANK YOU|VAN'];
const COLS = 8, CW = 192, CH = 384, WIDE = 3, TALL = 6, OFF = 0.28, LOW = 5.5, LOOK = 3, INKS = [['#d8202c', '#fff'], ['#20242c', '#f2c62e'], ['#f4efe4', '#1a1a1e'], ['#0f6d5c', '#fff'], ['#e86fa8', '#1a1a1e']];
const cloth = once(() => litTexture(COLS * CW, Math.ceil(TOWER_WORDS.length / COLS) * CH, (g) => TOWER_WORDS.forEach((text, i) => {
  const x = (i % COLS) * CW, y = Math.floor(i / COLS) * CH, [paper, ink] = INKS[i % INKS.length], lines = text.split('|'); g.fillStyle = paper; g.fillRect(x, y, CW, CH); g.fillStyle = ink; g.fillRect(x + 10, y + 12, CW - 20, 5); g.fillRect(x + 10, y + CH - 17, CW - 20, 5); g.textAlign = 'center'; g.textBaseline = 'middle';
  const step = Math.min(78, (CH - 70) / lines.length); lines.forEach((l, k) => { g.font = `900 ${Math.min(60, step * 0.85)}px Impact,"Arial Narrow",sans-serif`; g.fillText(l, x + CW / 2, y + CH / 2 + (k - (lines.length - 1) / 2) * step, CW - 24); });
}), 0.3));
/** Where they hang: [middle x, z, the wall's direction, how high the middle is, which words]. Two walls at most, one or two on each. gap(x, z): how far the street is, so the banners face it. */
export function bannerSpots(b, h, gap = () => 0) {
  const walls = b.pts.map((p, i) => { const q = b.pts[(i + 1) % b.pts.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return { p, q, L, far: gap((p[0] + q[0]) / 2 + (q[1] - p[1]) / L * LOOK, (p[1] + q[1]) / 2 - (q[0] - p[0]) / L * LOOK) }; }).filter((w) => w.L > WIDE + 2).sort((m, n) => m.far - n.far || n.L - m.L).slice(0, 2), out = [], seed = Math.abs(Math.round(b.pts[0][0] * 7 + b.pts[0][1] * 13));
  walls.forEach((w, k) => { const many = w.L > 14 ? 2 : 1, size = w.L > 20 && h > 24 ? 1.6 : 1; for (let i = 0; i < many; i += 1) { const t = (i + 1) / (many + 1), ux = (w.q[0] - w.p[0]) / w.L, uz = (w.q[1] - w.p[1]) / w.L; out.push({ x: w.p[0] + ux * w.L * t + uz * OFF, z: w.p[1] + uz * w.L * t - ux * OFF, ux, uz, y: size * TALL / 2 + LOW, size, word: (seed + k * 5 + i * 3) % TOWER_WORDS.length }); } }); return out;
}
export function towerBanners(b, h, gap) {
  const spots = bannerSpots(b, h, gap); if (!spots.length || h < TALL + 7) return null; const pos = [], nor = [], uv = [], rows = Math.ceil(TOWER_WORDS.length / COLS);
  for (const s of spots) { const u0 = (s.word % COLS) / COLS, v1 = 1 - Math.floor(s.word / COLS) / rows; for (const [a, t] of [[-1, -1], [-1, 1], [1, 1], [-1, -1], [1, 1], [1, -1]]) { pos.push(s.x + s.ux * a * s.size * WIDE / 2, s.y + t * s.size * TALL / 2, s.z + s.uz * a * s.size * WIDE / 2); nor.push(s.uz, 0, -s.ux); uv.push(u0 + (a < 0 ? 1 / COLS : 0), t < 0 ? v1 - 1 / rows : v1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return new THREE.Mesh(g, cloth());
}
