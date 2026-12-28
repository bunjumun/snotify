/* Draws the billboards: a black board on four legs, readable from both sides. */
import * as THREE from 'three';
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

/** spot: {x, z, h}; y: the ground there. */
export function buildBillboard({ x, z, h }, y) {
  const P = parts(), g = new THREE.Group(), mid = SIZE.leg + SIZE.h / 2, put = (geo, mat, px, py, pz, turn = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(px, py, pz); m.rotation.y = turn; g.add(m); return m; };
  put(P.slab, P.dark, 0, mid, 0).castShadow = true; put(P.face, P.looks[0], 0, mid, DEEP / 2 + 0.02); put(P.face, P.looks[1], 0, mid, -DEEP / 2 - 0.02, Math.PI); for (const o of SIZE.legs) put(P.leg, P.dark, o, SIZE.leg / 2, 0).castShadow = true;
  g.position.set(x, y, z); g.rotation.y = h; return g;
}
