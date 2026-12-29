/* What hangs on real walls and stands on real roofs: murals, theatre blades, marquees, roof signs. `wall` says how much wall it needs and how high it goes; `panels` are the lit pictures on it, each with its own painter. The wall is at z 0, the street at +z. */
import { MURALS } from './murals.js';

const FACE = '900 {}px "Avenir Next Condensed","Arial Narrow",Impact,sans-serif';
/** One line of lettering, squeezed to fit. */
function line(g, t, x, y, size, color, max) { g.font = FACE.replace('{}', Math.round(size)); g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y, max); }
function bulbs(g, w, h, r, step) { const nx = Math.round(w / step), ny = Math.round(h / step); for (let i = 0; i <= nx; i++) for (const y of [r * 1.8, h - r * 1.8]) dot(g, r * 1.8 + (w - r * 3.6) * i / nx, y, r); for (let i = 1; i < ny; i++) for (const x of [r * 1.8, w - r * 1.8]) dot(g, x, r * 1.8 + (h - r * 3.6) * i / ny, r); }
function dot(g, x, y, r) { g.fillStyle = '#fff1b8'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
const css = (c) => `#${c.toString(16).padStart(6, '0')}`;

export function wallSigns({ box, ball }) {
  return {
    mural: { size: () => 3, solid: () => null, wall: (o) => ({ w: o.w || 9, tall: o.t || 4.6 }), make: (o) => [box(0, 0, -0.02, (o.w || 9) + 0.16, (o.t || 4.6) + 0.16, 0.04, 0xf0e8d6)],
      panels: (o) => [{ w: o.w || 9, h: o.t || 4.6, at: [0, 0, 0.05], glow: 0.14, draw: MURALS[o.m] }] },
    /** The tall sign that sticks out over the sidewalk, its name stacked letter by letter. */
    blade: { size: () => 1, solid: () => null, wall: (o) => ({ w: 1.4, tall: 3, y: 4.9 + (o.h || 8) / 2 }), make: (o) => { const h = o.h || 8; return [box(0, 0, 1.25, 0.42, h, 1.7, o.bg), box(0, h / 2 + 0.2, 1.25, 0.6, 0.4, 2, 0xd9b04a), box(0, -h / 2 - 0.14, 1.25, 0.6, 0.28, 2, 0xd9b04a), ...[-0.32, 0.32].map((k) => box(0, k * h, 0.2, 0.14, 0.14, 0.6, 0x3d4044))]; },
      panels: (o) => [1, -1].map((s) => ({ w: 1.6, h: o.h || 8, at: [s * 0.22, 0, 1.25], turn: s * Math.PI / 2, glow: 0.75, draw: (g, w, h) => { g.fillStyle = css(o.bg); g.fillRect(0, 0, w, h); bulbs(g, w, h, w * 0.035, w * 0.17); const t = String(o.t), k = (h * 0.9) / t.length; [...t].forEach((c, i) => line(g, c, w / 2, h * 0.05 + k * (i + 0.53), Math.min(k * 0.98, w * 0.82), '#fff6df', w * 0.72)); } })) },
    /** A lit canopy with changeable letters. n: the house. t: lines, split by a slash. */
    marquee: { size: () => 2, solid: () => null, wall: (o) => ({ w: o.fit || o.w || 8.5, tall: 2.4, y: 4.6 }), make: (o) => { const w = o.w || 8.5; return [box(0, 0, 1.3, w, 2.1, 2.6, o.bg), box(0, 1.12, 1.3, w + 0.3, 0.16, 2.8, 0xd9b04a), box(0, -1.12, 1.3, w + 0.3, 0.16, 2.8, 0xd9b04a), ...Array.from({ length: 12 }, (_, i) => ball(-w / 2 + w * (i % 6 + 0.5) / 6, -1.24, i < 6 ? 0.8 : 1.9, 0.09, 1, 0xfff1b8))]; },
      panels: (o) => { const w = o.w || 8.5, face = (g, W, H) => { g.fillStyle = css(o.bg); g.fillRect(0, 0, W, H); bulbs(g, W, H, H * 0.018, H * 0.09); line(g, o.n, W / 2, H * 0.17, H * 0.19, '#ffe08a', W * 0.86); g.fillStyle = '#f6efdc'; g.fillRect(W * 0.04, H * 0.3, W * 0.92, H * 0.62); const L = o.t.split('/'); L.forEach((t, i) => line(g, t, W / 2, H * (0.3 + 0.62 * (i + 0.54) / L.length), H * 0.6 / L.length, i === L.length - 1 ? '#b3202c' : '#1d1a18', W * 0.86)); };
        return [{ w, h: 2, at: [0, 0, 2.62], glow: 0.6, draw: face }, ...[1, -1].map((s) => ({ w: 2.5, h: 2, at: [s * (w / 2 + 0.02), 0, 1.3], turn: s * Math.PI / 2, glow: 0.6, draw: (g, W, H) => { g.fillStyle = css(o.bg); g.fillRect(0, 0, W, H); bulbs(g, W, H, H * 0.018, H * 0.09); line(g, o.n, W / 2, H / 2, H * 0.3, '#ffe08a', W * 0.84); } }))]; } },
    /** A brass plate for a place that is gone. t: name, then decades. */
    stood: { size: () => 1, solid: () => null, wall: () => ({ w: 1.7, tall: 1.2, y: 2.3 }), make: () => [box(0, 0, 0, 1.74, 1.24, 0.05, 0x3a2a16), box(0, 0, 0.03, 1.64, 1.14, 0.03, 0xb8893a), ...[-1, 1].flatMap((i) => [-1, 1].map((k) => ball(i * 0.74, k * 0.49, 0.06, 0.035, 1, 0x5a4220)))],
      panels: (o) => [{ w: 1.5, h: 0.92, at: [0, 0, 0.055], glow: 0.12, draw: (g, w, h) => { const [name, when] = o.t.split('/'); g.fillStyle = '#94702f'; g.fillRect(0, 0, w, h); g.strokeStyle = '#4a3414'; g.lineWidth = h * 0.02; g.strokeRect(h * 0.04, h * 0.04, w - h * 0.08, h * 0.92); line(g, 'ON THIS SPOT', w / 2, h * 0.2, h * 0.13, '#4a3414', w * 0.8); line(g, name.toUpperCase(), w / 2, h * 0.47, h * 0.27, '#1c1206', w * 0.88); line(g, when, w / 2, h * 0.75, h * 0.17, '#4a3414', w * 0.8); } }] },
    /** Big letters on a frame along the edge of the roof. */
    roofsign: { size: () => 3, solid: () => null, wall: (o) => ({ w: o.w || 12, tall: 2, roof: (o.h || 2.6) / 2 + 0.9 }), make: (o) => { const w = o.w || 12, h = o.h || 2.6; return [box(0, 0, -0.6, w, h, 0.18, o.bg), ...[-0.42, -0.14, 0.14, 0.42].flatMap((k) => [box(k * w, -h / 2 - 0.4, -0.6, 0.12, 1.2, 0.12, 0x3d4044), box(k * w, -0.35, -1.2, 0.1, h + 0.9, 0.1, 0x3d4044, 0.42)])]; },
      panels: (o) => [{ w: o.w || 12, h: o.h || 2.6, at: [0, 0, -0.5], glow: 0.8, draw: (g, w, h) => { g.fillStyle = css(o.bg); g.fillRect(0, 0, w, h); bulbs(g, w, h, h * 0.02, h * 0.12); const L = o.t.split('/'); L.forEach((t, i) => line(g, t, w / 2, h * (i + 0.56) / L.length, h * (L.length > 1 ? (i ? 0.3 : 0.5) : 0.78), i ? '#ffe08a' : '#fff6df', w * 0.92)); } }] },
  };
}
