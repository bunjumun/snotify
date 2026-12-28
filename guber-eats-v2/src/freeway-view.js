/* Draws what tools/ramps.py cut: the ramp surfaces, the lines on the freeways, and a green sign at the top of every ramp. The freeway tarmac itself is part of the ground tiles. */
import * as THREE from 'three';
import { newSheet, ribbon } from './ground.js';

const FLOOR = -5.93, WHITE = 6, GOLD = 7, TAR = 0;

/** A strip that follows a ramp down, `from` to `to` metres off its middle. The points are shared between neighbours, so bends have no gaps. */
function slope(sheet, pts, from, to, lift, kind) {
  const side = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
  const P = (i, o) => [pts[i][0] + side[i][0] * o, pts[i][2] + lift, pts[i][1] + side[i][1] * o];
  for (let i = 1; i < pts.length; i++) for (const v of [P(i - 1, from), P(i - 1, to), P(i, to), P(i - 1, from), P(i, to), P(i, from)]) { sheet.pos.push(...v); sheet.nor.push(0, 1, 0); sheet.kind.push(kind); }
}
const face = (name) => {
  const c = document.createElement('canvas'); c.width = 256; c.height = 160; const g = c.getContext('2d'); g.fillStyle = '#0c5a3c'; g.fillRect(0, 0, 256, 160); g.strokeStyle = '#f3efe4'; g.lineWidth = 6; g.strokeRect(8, 8, 240, 144);
  g.fillStyle = '#f3efe4'; g.textAlign = 'center'; g.font = '700 66px Avenir Next, Helvetica, Arial, sans-serif'; g.fillText(name || 'Freeway', 128, 84, 220); g.font = '600 30px Avenir Next, Helvetica, Arial, sans-serif'; g.fillText('No tips below', 128, 130, 220);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
};

export function buildFreeway(freeway, ground) {
  const group = new THREE.Group(), s = newSheet();
  for (const { pts, width } of freeway.ramps) { const h = width / 2; slope(s, pts, -h - 0.3, h + 0.3, 0, TAR); slope(s, pts, h - 0.75, h - 0.6, 0.03, WHITE); slope(s, pts, 0.6 - h, 0.75 - h, 0.03, GOLD); }
  for (const { pts, width } of freeway.roads) { const half = width / 2 - 2, n = Math.max(1, Math.round((width - 4) / 3.6)); ribbon(s, pts, half, 0.15, FLOOR, WHITE, 0, 1e6); ribbon(s, pts, -half, 0.15, FLOOR, GOLD, 0, 1e6); for (let i = 1; i < n; i++) ribbon(s, pts, (i - n / 2) * 3.6, 0.13, FLOOR, WHITE, 0, 1e6, 3, 9); }
  group.add(s.mesh(ground));
  const post = new THREE.MeshStandardMaterial({ color: 0x4a4d50, roughness: 0.6 }), board = new THREE.PlaneGeometry(2.6, 1.62), pole = new THREE.CylinderGeometry(0.06, 0.06, 3.6, 6), looks = new Map();
  for (const { name, pts, width } of freeway.ramps) {
    if (!looks.has(name)) looks.set(name, new THREE.MeshStandardMaterial({ map: face(name), roughness: 0.5, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: null, emissiveIntensity: 0.02 }));
    const i = Math.min(6, pts.length - 2), [a, b] = [pts[i], pts[i + 1]], h = Math.atan2(b[0] - a[0], b[1] - a[1]), o = width / 2 + 0.9, x = a[0] - Math.cos(h) * o, z = a[1] + Math.sin(h) * o;
    const m = new THREE.Mesh(board, looks.get(name)); m.position.set(x, 3.4, z); m.rotation.y = h + Math.PI; const p = new THREE.Mesh(pole, post); p.position.set(x, 1.8, z); p.translateZ(0); p.castShadow = m.castShadow = true; p.position.x += Math.sin(h) * 0.06; p.position.z += Math.cos(h) * 0.06; group.add(p, m);
  }
  return group;
}
