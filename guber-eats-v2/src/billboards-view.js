/* Draws the billboards: a black board on four legs, readable from both sides. */
import * as THREE from 'three';
import { BOARDS } from './billboard-words.js';
import { SIZE } from './billboards.js';
import { litTexture } from './signs.js';
import { mulberry32, once } from './util.js';

const W = 1024, H = 512, FONT = 'Helvetica Neue,Helvetica,Arial,sans-serif', WHITE = '#ecebe4', ROSE = '#9a5566', DEEP = 0.35;
const board = (g) => { g.fillStyle = '#0b0b0c'; g.fillRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'alphabetic'; };
const weather = (g) => { const rng = mulberry32(71); g.globalAlpha = 0.12; for (let k = 0; k < 40; k++) { g.fillStyle = k % 2 ? '#fff' : '#000'; g.fillRect(rng() * W, rng() * H, 2 + rng() * 30, 1); } g.globalAlpha = 1; };
/** The side everybody from Ohio knows, first H faded to rose. */
function hell(g) { board(g); g.font = `900 210px ${FONT}`; g.textAlign = 'left'; const a = g.measureText('H').width, x = (W - a - g.measureText('ELL IS').width) / 2; g.fillStyle = ROSE; g.fillText('H', x, 215); g.fillStyle = WHITE; g.fillText('ELL IS', x + a, 215); g.textAlign = 'center'; g.fillText('REAL', W / 2, 438); weather(g); }
/** The side for the drive home. */
function lease(g) { board(g); g.fillStyle = WHITE; g.font = `900 104px ${FONT}`; g.fillText('IF YOU DIED TONIGHT', W / 2, 150, W - 60); g.font = `900 128px ${FONT}`; g.fillText('WHO WOULD GET', W / 2, 295, W - 60); g.fillStyle = ROSE; g.fillText('YOUR LEASE?', W / 2, 440, W - 60); weather(g); }
const parts = once(() => ({ face: new THREE.PlaneGeometry(SIZE.w, SIZE.h), slab: new THREE.BoxGeometry(SIZE.w, SIZE.h, DEEP), leg: new THREE.BoxGeometry(0.4, SIZE.leg + 0.4, 0.4), dark: new THREE.MeshStandardMaterial({ color: 0x1c1c20, roughness: 0.9 }), looks: [hell, lease].map((paint) => litTexture(W, H, paint, 0.5)) }));

const looks = new Map(), changed = new Map();
/** Any other board: a big line, a second one in the accent color's bar, small print. */
const painter = (i) => (g) => { const [bg, ink, pop] = BOARDS[i % BOARDS.length], [a, b, small] = changed.get(i) || BOARDS[i % BOARDS.length].slice(3); g.save(); g.scale(0.5, 0.5); g.fillStyle = bg; g.fillRect(0, 0, W, H); g.textAlign = 'center'; g.fillStyle = ink; g.font = `900 150px ${FONT}`; g.fillText(a, W / 2, 178, W - 70); g.fillStyle = pop; g.fillRect(0, 226, W, 150); g.fillStyle = bg; g.font = `900 112px ${FONT}`; g.fillText(b, W / 2, 340, W - 90); g.fillStyle = ink; g.font = `700 54px ${FONT}`; g.fillText(small, W / 2, 452, W - 90); weather(g); g.restore(); };
const look = (i) => { if (!looks.has(i)) looks.set(i, litTexture(W / 2, H / 2, painter(i), 0.22)); return looks.get(i); };
/** Paste new words over both sides of a board. */
export function repaint(i, words) { for (const k of [i, i + 1]) { changed.set(k, words); const m = looks.get(k); if (!m) continue; const c = m.map.image.getContext('2d'); painter(k)(c); m.map.needsUpdate = true; } }

/** spot: {x, z, h}; y: the ground there. */
export function buildBillboard({ x, z, h, says }, y) {
  const P = parts(), g = new THREE.Group(), mid = SIZE.leg + SIZE.h / 2, put = (geo, mat, px, py, pz, turn = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(px, py, pz); m.rotation.y = turn; g.add(m); return m; };
  put(P.slab, P.dark, 0, mid, 0).castShadow = true; const [front, back] = says === undefined ? P.looks : [says * 2, says * 2 + 1].map(look);
  put(P.face, front, 0, mid, DEEP / 2 + 0.02); put(P.face, back, 0, mid, -DEEP / 2 - 0.02, Math.PI); for (const o of SIZE.legs) put(P.leg, P.dark, o, SIZE.leg / 2, 0).castShadow = true;
  g.position.set(x, y, z); g.rotation.y = h; return g;
}
