/* The names over the shop doors. Every piece of town paints its own sheet of lettering when it opens; the sheet holds one byte a pixel
   (how much ink), and each board brings its own two colours, so 600 names cost a phone little memory. One draw call a piece. */
import * as THREE from 'three';
import { boardRatio, shopSpots } from './shop-spots.js';
import { boardsOf } from './then-names.js';

const ROW = 64, WIDE = 1024, GLOW = 0.45, FONTS = ['900 {}px Helvetica,Arial,sans-serif', 'bold {}px Georgia,serif', '900 {}px "Avenir Next Condensed","Arial Narrow",Helvetica,sans-serif'];
const PAINT = [['#7a1f1a', '#fff0d0'], ['#143d33', '#f6e7bd'], ['#f3ead6', '#24201c'], ['#1c2433', '#ffd27a'], ['#c8502a', '#fff6e6'], ['#24201c', '#ff9a5c'], ['#e8b73a', '#2a1c10'], ['#2f5d7c', '#fdf6e3'], ['#efe3d0', '#8c1d18'], ['#4b2a4a', '#f7d9e8']].map((p) => p.map((c) => new THREE.Color(c)));
const hash = (t) => [...t].reduce((h, c) => (Math.imul(h, 31) + c.codePointAt(0)) >>> 0, 7);

/** Give every name a cell on the sheet: rows of one height, filled left to right. */
export function layOut(names, wide = WIDE, row = ROW) {
  const cells = new Map(); let x = 0, y = 0; for (const n of new Set(names)) { const w = Math.min(wide, Math.ceil(boardRatio(n) * row)); if (x + w > wide) { x = 0; y += row; } cells.set(n, { x, y, w }); x += w; } return { cells, height: y + row };
}
function sheet(names) {
  const { cells, height } = layOut(names), c = document.createElement('canvas'); c.width = WIDE; c.height = height; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, WIDE, height); g.fillStyle = g.strokeStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 2;
  for (const [n, { x, y, w }] of cells) { g.strokeRect(x + 5, y + 5, w - 10, ROW - 10); g.font = FONTS[hash(n) % FONTS.length].replace('{}', 42); g.fillText(n, x + w / 2, y + ROW / 2 + 3, w - 26); }
  const t = new THREE.CanvasTexture(c); t.format = THREE.RedFormat; t.anisotropy = 8; t.onUpdate = () => { c.width = c.height = 1; t.onUpdate = null; }; return { cells, height, map: t };
}
const decade = { value: 2020 };
/** Which boards are up: a shop that was not here yet has an older one in its place. */
export const setBoardEra = (d) => { decade.value = d; };
/** One program for all sheets: the red channel mixes board and ink. */
function material(map) {
  const m = new THREE.MeshStandardMaterial({ map, roughness: 0.6 });
  m.onBeforeCompile = (s) => {
    s.uniforms.uDecade = decade;
    s.vertexShader = `uniform float uDecade; attribute vec2 aYears; attribute vec3 aBoard; attribute vec3 aInk; varying vec3 vBoard; varying vec3 vInk;\n${s.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\nvBoard = aBoard; vInk = aInk; if (uDecade < aYears.x || uDecade > aYears.y) transformed = vec3(0.0);');
    s.fragmentShader = `varying vec3 vBoard; varying vec3 vInk;\n${s.fragmentShader}`.replace('#include <map_fragment>', 'diffuseColor.rgb = mix(vBoard, vInk, texture2D(map, vMapUv).r);').replace('#include <emissivemap_fragment>', `totalEmissiveRadiance += diffuseColor.rgb * ${GLOW};`);
  };
  m.customProgramCacheKey = () => 'shop-boards'; return m;
}
export class ShopView {
  /** food: the map's rows [x, z, name] in decimetres. homeOf(x, z): the piece of town a door belongs to. */
  constructor({ food, graph, query, homeOf }) {
    this.query = query; this.hung = new Map(); this.byPiece = new Map(); this.spots = new Map(); this.count = 0;
    for (const [x, z, name] of food) { const at = graph.locate(x / 10, z / 10, null, true); if (!at) continue; const k = homeOf(x / 10, z / 10); if (!this.byPiece.has(k)) this.byPiece.set(k, []); this.byPiece.get(k).push({ name, boards: boardsOf(name, Math.abs(x)), salt: Math.abs(x), x0: x / 10, z0: z / 10, at }); }
  }
  /** The boards of one piece as a mesh that knows which vertices hang on which building, or null. */
  build(key) {
    const spots = shopSpots(this.byPiece.get(key) || [], this.query, this.hung).sort((a, b) => a.id - b.id); this.byPiece.delete(key); if (!spots.length) return null; this.count += spots.length; this.spots.set(key, spots);
    const { cells, height, map } = sheet(spots.flatMap((s) => s.boards.map((b) => b.name))), out = { position: [], normal: [], uv: [], aBoard: [], aInk: [], aYears: [] }, ranges = new Map();
    for (const s of spots.flatMap((p) => p.boards.map((b) => { const r = boardRatio(b.name), h = Math.min(p.h, p.w / r); return b.name === p.name ? { ...p, years: b } : { ...p, name: b.name, w: h * r, h, years: b }; }))) {
      const c = cells.get(s.name), [board, ink] = PAINT[(hash(s.name) >>> 3) % PAINT.length], u0 = c.x / WIDE, u1 = (c.x + c.w) / WIDE, v1 = 1 - c.y / height, v0 = 1 - (c.y + ROW) / height, from = ranges.get(s.id)?.[0] ?? out.position.length / 3;
      for (const [i, j] of [[-1, -1], [-1, 1], [1, 1], [-1, -1], [1, 1], [1, -1]]) { out.position.push(s.x + s.u[0] * i * s.w / 2, s.y + j * s.h / 2, s.z + s.u[1] * i * s.w / 2); out.normal.push(s.n[0], 0, s.n[1]); out.uv.push(i < 0 ? u1 : u0, j < 0 ? v0 : v1); out.aBoard.push(board.r, board.g, board.b); out.aInk.push(ink.r, ink.g, ink.b); out.aYears.push(s.years.from, s.years.to); }
      ranges.set(s.id, [from, out.position.length / 3 - from]);
    }
    const g = new THREE.BufferGeometry(); for (const [k, a] of Object.entries(out)) g.setAttribute(k, new THREE.Float32BufferAttribute(a, k === 'uv' || k === 'aYears' ? 2 : 3)); const m = new THREE.Mesh(g, material(map)); m.receiveShadow = true; m.userData.ranges = ranges; return m;
  }
}
