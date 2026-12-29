/* What each kind of local detail looks like, as a list of plain solids. Own simple shapes, never a copy of the real artwork. No rendering here:
   a solid is [form, x, y, z, a, b, c, colour, turn about x, y, z]. box: width, height, depth. cyl: bottom radius, top radius, height. ball: radius, stretch up. ring: radius, tube.
   +z is the front. size: how much ground it takes. solid: radius and height that stop the van, none = drive through. */
import { actShapes } from './act-shapes.js';
import { boardShapes } from './board-shapes.js';
import { expoShapes } from './expo-shapes.js';
import { downtownShapes } from './downtown-shapes.js';
import { gigShapes } from './gig-shapes.js';
import { luckShapes } from './luck-shapes.js';
import { strayShapes } from './stray-shapes.js';
import { lawnShapes } from './lawn-shapes.js';
import { nookShapes } from './nook-shapes.js';
import { rivalShapes } from './rival-shapes.js';
import { lastcallShapes } from './lastcall-shapes.js';
import { rentShapes } from './rent-shapes.js';
import { loadinShapes } from './loadin-shapes.js';
import { mallShapes } from './mall-shapes.js';
import { dungareesShapes } from './dungarees-shapes.js';
import { rebuiltShapes } from './rebuilt-shapes.js';
import { damShapes } from './dam-shapes.js';
import { crewShapes } from './crew-shapes.js';
import { stationShapes } from './station-shapes.js';
import { dialShapes } from './dial-shapes.js';
import { aroundShapes } from './around-shapes.js';
import { shiftShapes } from './shift-shapes.js';
import { bridgeShapes } from './bridge-shapes.js';
import { dockShapes } from './dock-shapes.js';
import { rebuildShapes } from './rebuild-shapes.js';
import { coachShapes } from './coach-shapes.js';
import { clubShapes } from './club-shapes.js';
import { bandBoardShapes } from './band-boards.js';
import { archShapes } from './arch-shapes.js';
import { seventhShapes } from './seventh-shapes.js';
import { junkShapes } from './junk-shapes.js';
import { edgeShapes } from './edge-shapes.js';
import { faroutShapes } from './farout-shapes.js';
import { walkupShapes } from './walkup-shapes.js';
import { cornerShapes } from './corner-shapes.js';
import { oddShapes } from './odd-shapes.js';
import { skyShapes } from './sky-shapes.js';
import { waterShapes } from './water-shapes.js';
import { campusShapes } from './campus-shapes.js';
import { loreShapes } from './lore-shapes.js';
import { parkShapes } from './park-shapes.js';
import { sceneShapes } from './scene-shapes.js';
import { townShapes } from './town-shapes.js';
import { wallSigns } from './wall-signs.js';

const BRONZE = 0xb08350, GREEN = 0x86b39f, STONE = 0xcfc6b5, DARK = 0x3d4044, STEEL = 0xb4bcc4, WHITE = 0xeeeae0, WOOD = 0x6e4d32, BUTTER = 0xf3dc8a;
export const box = (x, y, z, w, h, d, c, rx = 0, ry = 0, rz = 0) => ['box', x, y, z, w, h, d, c, rx, ry, rz], cyl = (x, y, z, r0, r1, h, c, rx = 0, ry = 0, rz = 0) => ['cyl', x, y, z, r0, r1, h, c, rx, ry, rz], ball = (x, y, z, r, k, c) => ['ball', x, y, z, r, k, 0, c, 0, 0, 0], ring = (x, y, z, r, t, c, rx = 0, ry = 0, rz = 0) => ['ring', x, y, z, r, t, 0, c, rx, ry, rz];
/** Somebody standing, feet at y. arms: [turn out left, turn out right]. */
const person = (x, y, z, c, { k = 1, arms = [0.15, 0.15], wide = 1 } = {}) => [box(x - 0.13 * k, y + 0.42 * k, z, 0.2 * k, 0.84 * k, 0.24 * k, c), box(x + 0.13 * k, y + 0.42 * k, z, 0.2 * k, 0.84 * k, 0.24 * k, c), box(x, y + 1.13 * k, z, 0.52 * k * wide, 0.62 * k, 0.3 * k, c), ball(x, y + 1.64 * k, z, 0.15 * k, 1.2, c),
  ...arms.map((a, i) => { const s = i ? 1 : -1, r = 0.33 * k * wide; return box(x + s * (r + Math.sin(a) * 0.3 * k), y + 1.4 * k - Math.cos(a) * 0.3 * k, z, 0.13 * k, 0.62 * k, 0.15 * k, c, 0, 0, s * a); })];
const SKIN = [0x5a3a28, 0x8a5a3c, 0xb9774f, 0xd9a07a, 0xefc6a2], LEGS = [0x2f3a52, 0x3a3a40, 0x5a4a38, 0x46505c], HAIR = [0x1c1714, 0x3a2618, 0x7a5230, 0x9a9690, 0xb8542a], MASKS = [0xf2f0ea, 0x8fc4dc, 0x24262b, 0xb3202c, 0x3f7a4a];
/** Somebody alive: a person with trousers, skin, hair, hands and the face mask everyone in this town wears. White clothes stay white to the shoes. Statues use person. */
const folk = (x, y, z, c, o = {}) => {
  const k = o.k || 1, n = Math.abs(Math.round(x * 7 + z * 13 + (c % 97))), skin = SKIN[n % 5], legs = c >= 0xeeeae0 ? c : LEGS[n % 4], dye = (s, hue) => s.map((v, i) => (i === 7 ? hue : v)), [left, right, chest, head, ...arms] = person(x, y, z, c, o);
  const hands = arms.map(([, ax, ay, az, , h, , , , , rz]) => box(ax + Math.sin(rz) * h * 0.5, ay - Math.cos(rz) * h * 0.5, az, 0.12 * k, 0.12 * k, 0.13 * k, skin, 0, 0, rz));
  return [dye(left, legs), dye(right, legs), chest, dye(head, skin), ...arms, ...hands, ball(x, y + 1.7 * k, z - 0.03 * k, 0.158 * k, 1, HAIR[(n >> 1) % 5]), box(x, y + 1.59 * k, z + 0.115 * k, 0.2 * k, 0.13 * k, 0.08 * k, MASKS[(n >> 2) % 5])];
};
/** Everybody outdoors, dressed and masked. */
export { folk as person };
/** The same person holding their arms out in front, as radians up from hanging; null leaves an arm alone. The hands end up at y 1.4 - 0.6 cos, z 0.6 sin. */
export const reaching = (who, left, right) => { const [, x, , z] = who[2], y = who[0][2] - who[0][5] / 2; return who.map((s, i) => { const at = [4, 5, 6, 7].indexOf(i); if (at < 0) return s; const up = at % 2 ? right : left; if (up === null) return s; const far = at > 1 ? 0.6 : 0.3, t = [...s]; [t[1], t[2], t[3], t[8], t[9], t[10]] = [x + (at % 2 ? 1 : -1) * 0.29, y + 1.4 - Math.cos(up) * far, z + Math.sin(up) * far, -up, 0, 0]; return t; }); };
const plinth = (h, w = 1.5, c = STONE) => [box(0, 0.15, 0, w + 0.5, 0.3, w + 0.5, c), box(0, 0.3 + h / 2, 0, w, h, w, c), box(0, 0.36 + h, 0, w + 0.24, 0.14, w + 0.24, c)];
const top = (h) => h + 0.43;
/* Which bars of a pocket calculator digit are on: top, top right, bottom right, bottom, bottom left, top left, middle. */
const BARS = ['1111110', '0110000', '1101101', '1111001', '0110011', '1011011', '1011111', '1110000', '1111111', '1111011'];
const digit = (d, k, c) => [[0, 2, 1, 0], [0.5, 1.5, 0, 1], [0.5, 0.5, 0, 1], [0, 0, 1, 0], [-0.5, 0.5, 0, 1], [-0.5, 1.5, 0, 1], [0, 1, 1, 0]].flatMap(([x, y, flat], i) => (BARS[d][i] === '1' ? [box(x * k, 0.15 + (y + 0.06) * k, 0, flat ? 1.15 * k : 0.18 * k, flat ? 0.18 * k : 1.05 * k, 0.4, c)] : []));
const cannon = () => [cyl(0, 0.95, 0.25, 0.2, 0.14, 2.2, GREEN, Math.PI / 2), ...[-0.6, 0.6].flatMap((x) => [ring(x, 0.7, 0, 0.62, 0.07, WOOD, 0, Math.PI / 2), box(x, 0.7, 0, 0.06, 1.2, 0.08, WOOD), box(x, 0.7, 0, 0.06, 0.08, 1.2, WOOD)]), cyl(0, 0.7, 0, 0.06, 0.06, 1.25, WOOD, 0, 0, Math.PI / 2), box(0, 0.45, -1.1, 0.3, 0.2, 1.7, WOOD, -0.25)];
const fourLegs = (w, l, h, t, c) => [-1, 1].flatMap((i) => [-1, 1].map((j) => cyl(i * w, h / 2, j * l, t, t * 1.15, h, c)));

/** Low sun washes the words off a pale banner, so those get a dark panel and pale letters. */
const NIGHT = 0x2b2d30, isPale = (c) => ((c >> 16) + ((c >> 8) & 255) + (c & 255)) / 3 > 185;
export const SHAPES = {
  statue: { size: () => 1.6, solid: (o) => [1.2, 3 + (o.plinth || 1.2)], make: (o) => { const h = o.plinth || 1.2, y = top(h), n = o.n || 1; return [...(n > 1 ? plinth(h, 2.4) : plinth(h)), ...(n > 1 ? Array.from({ length: n }, (_, i) => person(Math.cos(i / n * 6.283) * 0.85, y, Math.sin(i / n * 6.283) * 0.85, BRONZE, { k: 1.1 })).flat() : []), ...person(0, n > 1 ? y + 1.2 : y, 0, o.wings ? GREEN : BRONZE, { k: 1.45, arms: o.wings ? [0.3, 2.4] : [0.15, 0.5] }), ...(n > 1 ? [cyl(0, y + 0.6, 0, 0.5, 0.42, 1.2, STONE)] : []), ...(o.wings ? [-1, 1].map((s) => box(s * 0.6, y + 2, -0.3, 0.9, 1.9, 0.08, GREEN, 0, s * 0.5, s * 0.35)) : [])]; } },
  flex: { size: () => 1.6, solid: () => [1.2, 4], make: () => [...plinth(0.7, 1.7, DARK), ...person(0, 1.13, 0, BRONZE, { k: 1.5, wide: 1.5, arms: [1.5, 1.5] }), ...[-1, 1].map((s) => box(s * 1.3, 3.65, 0, 0.24, 0.75, 0.26, BRONZE)), ...[-1, 1].map((s) => ball(s * 0.92, 3.35, 0, 0.2, 0.9, BRONZE))] },
  coach: { size: () => 1.5, solid: () => [1.1, 3], make: () => [...plinth(0.5, 1.6, DARK), ...person(0, 0.93, 0, BRONZE, { k: 1.4, wide: 1.2, arms: [0.9, 0.3] }), box(0, 2.6, 0.24, 0.1, 0.75, 0.04, 0x9d1b22), cyl(0, 3.38, 0, 0.24, 0.2, 0.2, DARK), box(0, 3.3, 0.24, 0.34, 0.04, 0.26, DARK)] },
  player: { size: () => 1.5, solid: () => [1.1, 3], make: () => [...plinth(0.8, 1.6, STONE), ...person(0, 1.23, 0, BRONZE, { k: 1.4, wide: 1.45, arms: [0.8, 1.2] }), ball(0, 3.55, 0, 0.27, 1, STEEL), ball(0.62, 2.7, 0.35, 0.2, 1.4, WOOD)] },
  bust: { size: () => 1.3, solid: () => [0.9, 3], make: () => [...plinth(1.9, 0.9), box(0, 2.65, 0, 0.85, 0.5, 0.42, BRONZE), ball(0, 3.2, 0, 0.27, 1.25, BRONZE)] },
  figure: { size: () => 1.6, solid: () => [0.9, 3], make: () => [...plinth(0.4, 1.7, DARK), ...Array.from({ length: 9 }, (_, i) => { const u = (i - 4) / 4, h = 3.2 - Math.abs(u) * 1.2; return box(u * 0.75, 0.83 + h / 2, 0, 0.05, h, 0.9 - Math.abs(u) * 0.4, STEEL); })] },
  gavel: { size: () => 4.2, solid: () => [1.8, 3], make: () => [cyl(0, 1.5, -1.6, 1.35, 1.35, 3.6, STEEL, 0, 0, Math.PI / 2), ...[-1.95, 1.95].map((x) => cyl(x, 1.5, -1.6, 1.55, 1.55, 0.4, STEEL, 0, 0, Math.PI / 2)), cyl(0, 1.15, 2, 0.3, 0.42, 5.6, STEEL, Math.PI / 2 + 0.12)] },
  arch: { size: () => 6, solid: () => null, make: () => [...[-4.2, 4.2].flatMap((x) => [box(x, 4, 0, 2.6, 8, 2.6, WHITE), box(x, 0.5, 0, 3.1, 1, 3.1, STONE), ...[-0.8, 0.8].map((o) => cyl(x + o, 4.3, 1.5, 0.28, 0.24, 6.6, WHITE))]), box(0, 9.6, 0, 11.6, 3.2, 3, WHITE), box(0, 11.4, 0, 12.4, 0.5, 3.6, STONE), ...Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (i + 0.5) / 9; return box(Math.cos(a) * 3.05, 5.2 + Math.sin(a) * 3.05, 0, 1.2, 0.6, 2.8, STONE, 0, 0, a + Math.PI / 2); }), box(0, 12.2, 0, 4.4, 1.2, 1.4, WHITE)] },
  head: { size: () => 2.6, solid: () => [2, 4.6], make: () => [cyl(0, 0.35, 0, 1.6, 1.4, 0.7, DARK), cyl(0, 1.1, 0, 0.75, 0.7, 1, STEEL), ball(0, 2.9, 0, 1.35, 1.25, WHITE), box(0, 2.75, 1.35, 0.32, 0.75, 0.4, WHITE), ...[-0.5, 0.5].map((x) => box(x, 3.15, 1.22, 0.38, 0.13, 0.15, DARK)), box(0, 2.05, 1.2, 0.8, 0.1, 0.15, 0xa8574b), ...[1.6, 2.2, 2.8, 3.4, 4].map((y) => ring(0, y, 0, Math.sqrt(Math.max(0.1, 1 - ((y - 2.9) / 1.69) ** 2)) * 1.36, 0.025, STEEL, Math.PI / 2))] },
  stag: { size: () => 1.8, solid: () => [1, 2.6], make: () => [box(0, 1.35, 0, 0.62, 0.7, 1.7, BRONZE), ...fourLegs(0.2, 0.68, 1.1, 0.09, BRONZE), box(0, 1.95, 0.95, 0.28, 0.95, 0.32, BRONZE, 0.45), box(0, 2.45, 1.3, 0.26, 0.3, 0.6, BRONZE), ...[-1, 1].flatMap((s) => [cyl(s * 0.3, 2.95, 1.05, 0.04, 0.02, 1, BRONZE, 0, 0, -s * 0.55), cyl(s * 0.52, 3.1, 1.2, 0.03, 0.015, 0.55, BRONZE, 0.7, 0, 0), cyl(s * 0.35, 2.85, 1.25, 0.03, 0.015, 0.45, BRONZE, 0.9, 0, 0)])] },
  cannon: { size: () => 1.8, solid: () => [1.1, 1.4], make: cannon },
  plaque: { size: () => 0.9, solid: () => null, make: () => [cyl(0, 1.05, 0, 0.05, 0.05, 2.1, DARK), box(0, 2.05, 0, 1.15, 1.05, 0.08, 0x4b3420), box(0, 2.05, 0, 1.25, 1.15, 0.05, 0xc9a24a), ...[0.3, 0.12, -0.04, -0.2, -0.34].map((y, i) => box(0, 2.05 + y, 0.045, i ? 0.85 - (i % 2) * 0.15 : 0.6, i ? 0.05 : 0.11, 0.01, 0xe6cf8f)), box(0, 2.72, 0, 0.34, 0.22, 0.07, 0xc9a24a)] },
  stone: { size: () => 1.6, solid: () => [1, 1.8], make: () => [box(0, 0.15, 0, 2.4, 0.3, 1.3, STONE), box(0, 1.05, 0, 1.7, 1.6, 0.45, 0x8f8a82), box(0, 1.15, 0.24, 1.2, 0.9, 0.03, BRONZE)] },
  wall: { size: () => 3, solid: () => [2, 3], make: () => [box(0, 0.12, 0, 5.4, 0.24, 2.4, STONE), box(-1.35, 1.7, 0, 2.4, 3, 0.35, 0x77736d), box(1.35, 1.7, 0, 2.4, 3, 0.35, 0x77736d), box(-1.35, 1.8, 0.19, 1.9, 1.6, 0.02, WHITE), box(1.35, 1.8, 0.19, 1.9, 1.6, 0.02, WHITE)] },
  rock: { size: () => 1.3, solid: () => [0.8, 1.1], make: () => [ball(0, 0.35, 0, 0.95, 0.8, 0x847d74), ball(0.45, 0.25, 0.15, 0.6, 0.8, 0x7a746c), box(0, 0.65, 0.8, 0.62, 0.42, 0.06, BRONZE, -0.35)] },
  artsign: { size: () => 7, solid: () => null, make: () => { const R = 0xd8282f, leg = (x, s) => box(x, 14, 0, 2, 28.6, 2.4, R, 0, 0, s * 0.17); return [leg(-2.4, -1), leg(2.4, 1), box(0, 9, 0, 6, 1.7, 2, R), box(-9.5, 14, 0, 1.6, 28, 2, R), box(-7.2, 27.2, 0, 4, 1.6, 2, R), box(-7.2, 15.5, 0, 4, 1.6, 2, R), box(-5.3, 21.3, 0, 1.6, 12, 2, R), box(-7, 7.4, 0, 1.5, 16, 2, R, 0, 0, 0.22), box(8.5, 14, 0, 1.7, 28, 2, R), box(8.5, 27.2, 0, 7, 1.6, 2, R)]; } },
  ring: { size: () => 2.6, solid: () => null, make: () => [ring(0, 2.6, 0, 2.2, 0.2, STEEL), box(0, 0.2, 0, 2.6, 0.4, 1.2, STONE)] },
  star: { size: (o) => Math.max(0.8, o.r), solid: (o) => [Math.max(0.35, o.r * 0.6), 1.4 + o.r * 2], make: (o) => [cyl(0, 0.6, 0, 0.35, 0.22, 1.2, DARK), ball(0, 1.2 + o.r, 0, o.r, 1, o.c), ...(o.ring ? [ring(0, 1.2 + o.r, 0, o.r * 1.65, 0.1, 0xcdb68a, Math.PI / 2 - 0.4)] : [])] },
  digit: { size: () => 0.9, solid: () => [0.6, 2.6], make: (o) => digit(o.d, 1.15, [0x6e8f86, 0x8a6f4d, 0x7c8794][o.d % 3]) },
  mounds: { size: () => 3.6, solid: () => null, make: () => [[0, 0, 1.7], [2, 0.6, 1.2], [-1.9, 0.9, 1.4], [0.7, 2, 1.1], [-0.9, -1.8, 1.2]].map(([x, z, r]) => cyl(x, r * 0.36, z, r, 0.1, r * 0.75, 0x8fc4b4)) },
  slab: { size: () => 1.6, solid: () => [1, 3], make: (o) => [box(0, 0.12, 0, 2.2, 0.24, 1.6, STONE), box(-0.35, 1.7, 0, 0.9, 3, 0.5, o.c), box(0.5, 1.2, 0.25, 0.7, 2, 0.5, WHITE), box(0.35, 2.55, 0, 0.55, 0.7, 0.45, DARK)] },
  beam: { size: () => 1.8, solid: () => [0.9, 4], make: (o) => [box(0, 0.12, 0, 2.6, 0.24, 2.6, STONE), box(0, 2.9, 0, 0.45, 5.4, 0.45, o.c, 0, 0, 0.12), box(0.5, 2.1, 0, 0.35, 3.6, 0.35, o.c, 0.35, 0, -0.5), box(-0.4, 3.6, 0.1, 2, 0.3, 0.3, o.c, 0, 0.5, 0.2)] },
  wave: { size: () => 4.5, solid: () => [1.4, 5], make: (o) => Array.from({ length: 8 }, (_, i) => { const u = i / 7; return box(-3.6 + u * 6.4, 1.2 + Math.sin(u * 2.9) * 3.4, 0, 1.7, 0.5, 1.4, o.c, 0, 0, Math.cos(u * 2.9) * 1.05); }).concat([box(-3.2, 0.7, 0, 0.6, 1.6, 1.2, o.c), box(2.9, 1, 0, 0.6, 2, 1.2, o.c)]) },
  pavilion: { size: () => 3.2, solid: () => [2.4, 2.6], make: () => [ring(0, 2.6, 0, 2.6, 0.06, STEEL, Math.PI / 2), ring(0, 0.2, 0, 2.6, 0.06, STEEL, Math.PI / 2), ...Array.from({ length: 10 }, (_, i) => { const a = i / 11 * 6.283; return box(Math.sin(a) * 2.6, 1.4, Math.cos(a) * 2.6, 1.35, 2.3, 0.05, 0xa9c6cc, 0, a, 0); })] },
  column: { size: () => 2.4, solid: () => [1.8, 5], make: () => [-1.6, 0, 1.6].flatMap((x, i) => [box(x, 0.2, 0, 1.1, 0.4, 1.1, STONE), cyl(x, 2.6 - i * 0.5, 0, 0.4, 0.34, 4.6 - i, WHITE), box(x, 5.05 - i, 0, 1, 0.3, 1, STONE)]) },
  sundial: { size: () => 1.6, solid: () => [1, 1.3], make: () => [cyl(0, 0.5, 0, 0.9, 0.7, 1, STONE), cyl(0, 1.05, 0, 1.2, 1.2, 0.12, GREEN), box(0, 1.4, -0.1, 0.06, 0.75, 0.8, BRONZE, 0.6)] },
  buttercow: { size: () => 2, solid: () => [1.2, 2.2], make: () => [box(0, 0.2, 0, 2.6, 0.4, 3.6, WHITE), box(0, 1.7, 0, 0.95, 1, 2.1, BUTTER), ...fourLegs(0.32, 0.8, 1.25, 0.13, BUTTER).map((l) => [...l.slice(0, 2), l[2] + 0.4, ...l.slice(3)]), box(0, 2.1, 1.35, 0.5, 0.55, 0.75, BUTTER, 0.15), ...[-0.4, 0.4].map((x) => box(x, 2.3, 1.15, 0.35, 0.14, 0.14, BUTTER)), ball(0, 1.2, -0.6, 0.35, 0.8, BUTTER), cyl(0, 1.6, -1.12, 0.04, 0.05, 1.1, BUTTER)] },
  bear: { size: () => 1.8, solid: () => [1.2, 4.4], make: () => { const F = 0x5a3a22, J = 0x34507c; return [cyl(0, 1, 0, 0.75, 0.7, 2, J), ball(0, 2.5, 0, 0.88, 1.05, F), ball(0, 3.75, 0, 0.55, 1, F), ball(0, 3.62, 0.48, 0.25, 0.8, 0xb08a5c), cyl(0, 4.15, 0, 0.95, 0.95, 0.08, 0xb79a5a), cyl(0, 4.4, 0, 0.48, 0.34, 0.5, 0xb79a5a), box(-0.95, 2.6, 0.2, 0.32, 1.2, 0.34, F, 0, 0, -0.3), box(0.95, 2.4, 0.3, 0.32, 1.2, 0.34, F, 0, 0, 0.3), cyl(1.2, 1.5, 0.45, 0.05, 0.05, 2.8, WOOD), box(1.2, 0.35, 0.45, 0.38, 0.6, 0.06, STEEL)]; } },
  fish: { size: () => 2.6, solid: () => [1.4, 2.6], make: () => [cyl(0, 0.5, 0, 0.3, 0.2, 1, DARK), ball(0, 1.8, 0.9, 0.95, 0.95, 0x6b7a6a), ball(0, 1.75, -0.4, 0.75, 0.9, 0x5c6a5d), ball(0, 1.8, -1.4, 0.45, 0.9, 0x5c6a5d), box(0, 1.95, -2.2, 0.1, 1.5, 0.7, 0x4d594e, 0.3), box(0, 1.55, 1.75, 0.8, 0.12, 0.35, WHITE), ...[-0.62, 0.62].map((x) => ball(x, 2.15, 1.45, 0.14, 1, 0xf0d060)), box(0, 2.85, 0, 0.08, 0.6, 0.8, 0x4d594e)] },
  bird: { size: () => 1.6, solid: () => [1, 3], make: () => [...plinth(0.6, 1.3), ball(0, 1.9, 0, 0.65, 1.15, 0xc3202b), ball(0, 2.75, 0.2, 0.42, 1, 0xc3202b), cyl(0, 3.25, 0.1, 0.25, 0.02, 0.6, 0xc3202b, -0.25), cyl(0, 2.7, 0.7, 0.16, 0.02, 0.35, 0xf09a2a, Math.PI / 2), box(0, 2.72, 0.5, 0.45, 0.22, 0.2, DARK), box(0, 1.35, -0.85, 0.35, 0.1, 1.1, 0x9a1620, 0.6)] },
  tree: { size: () => 1.8, solid: () => [0.6, 4], make: () => [cyl(0, 1.6, 0, 0.28, 0.16, 3.2, STEEL), ...Array.from({ length: 9 }, (_, i) => { const a = i * 2.4, r = 0.5 + (i % 3) * 0.45; return cyl(Math.cos(a) * r, 3.1 + (i % 4) * 0.45, Math.sin(a) * r, 0.42, 0.42, 0.05, [0xc3202b, 0xe8b23a, 0x4f8f5b][i % 3], 0.4, a, 0.3); })] },
  tipi: { size: () => 2.6, solid: () => [1.6, 3], make: () => [cyl(0, 2, 0, 2.2, 0.15, 4, 0xe6d9ba), ...[0, 1, 2, 3, 4].map((i) => cyl(Math.cos(i * 1.257) * 0.2, 4.2, Math.sin(i * 1.257) * 0.2, 0.05, 0.04, 1.1, WOOD, Math.sin(i * 1.257) * 0.35, 0, -Math.cos(i * 1.257) * 0.35)), box(0, 0.85, 1.72, 0.75, 1.6, 0.1, WOOD, -0.47)] },
  bookcase: { size: () => 0.8, solid: () => null, make: () => [box(0, 0.6, 0, 0.12, 1.2, 0.12, WOOD), box(0, 1.5, 0, 0.62, 0.65, 0.42, 0x2f6f7a), box(0, 1.5, 0.2, 0.48, 0.48, 0.04, 0xe9dcb8), ...[-0.15, -0.05, 0.06, 0.16].map((x, i) => box(x, 1.42, 0.23, 0.08, 0.3 - (i % 2) * 0.05, 0.02, [0xb5382f, 0x3d5a8a, 0xd9a13a, 0x4f7a4c][i])), box(0, 1.95, 0, 0.8, 0.1, 0.62, 0xb5382f, 0.2)] },
  fountain: { size: (o) => o.r + 0.4, solid: () => null, make: (o) => [ring(0, 0.25, 0, o.r, 0.22, STONE, Math.PI / 2), cyl(0, 0.14, 0, o.r, o.r, 0.12, 0x6fa9bd), ...Array.from({ length: 8 }, (_, i) => { const a = i / 8 * 6.283; return cyl(Math.cos(a) * o.r * 0.6, 1, Math.sin(a) * o.r * 0.6, 0.12, 0.04, 1.8, 0xd8ecf2); }), cyl(0, 1.7, 0, 0.22, 0.06, 3.2, 0xe6f4f8)] },
  pole: { size: () => 1, solid: () => [0.35, 9], make: (o) => [cyl(0, 0.3, 0, 0.9, 0.7, 0.6, STONE), cyl(0, o.h / 2, 0, 0.16, 0.07, o.h, WHITE), ball(0, o.h + 0.1, 0, 0.18, 1, 0xd9b04a), box(1.5, o.h - 1.2, 0, 2.8, 1.7, 0.05, 0xb3273a), box(0.65, o.h - 0.8, 0.01, 1.1, 0.9, 0.06, 0x27406f)] },
  cabin: { size: () => 3.4, solid: () => [2.8, 3], make: () => [...Array.from({ length: 7 }, (_, i) => box(0, 0.25 + i * 0.36, 0, 5.2 + (i % 2) * 0.3, 0.3, 4, i % 2 ? 0x6e4d32 : 0x7b583a)), box(0, 3.25, 1.05, 5.8, 0.12, 2.6, 0x4a3a2c, 0.6), box(0, 3.25, -1.05, 5.8, 0.12, 2.6, 0x4a3a2c, -0.6), box(0.6, 1.05, 2.02, 0.9, 1.9, 0.06, DARK), box(2.95, 2, 0, 0.8, 4.4, 1.1, 0x8f8a82)] },
  tower: { size: () => 2.4, solid: () => [1.6, 9], make: (o) => [...[-1, 1].flatMap((i) => [-1, 1].map((j) => cyl(i * 1.15, o.h / 2, j * 1.15, 0.14, 0.1, o.h, STEEL, j * -0.03, 0, i * 0.03))), ...Array.from({ length: Math.floor(o.h / 3) }, (_, i) => box(0, 2 + i * 3, 0, 2.5, 0.1, 2.5, STEEL)), box(0, o.h + 1.2, 0, 2.8, 2.4, 2.8, 0x8d9a86), cyl(0, o.h + 2.9, 0, 2.2, 0.1, 1.1, 0x9c3a2c)] },
  ship: { size: () => 14, solid: () => null, make: () => { const H = 0x5a3a24, D = 0x8a6540, S = 0xe9dfc6; return [box(0, 0.9, 0, 6.6, 3.4, 17, H), box(0, 0.9, 10, 4.6, 3.4, 5, H), box(0, 1.6, 13, 2.4, 2.6, 3, H), box(0, 3.4, -8.6, 6.8, 3.2, 6, H), box(0, 5.4, -9.6, 5.6, 1.4, 4, D), box(0, 3.1, 11.6, 4.6, 1.8, 4.6, D), box(0, 2.65, 1.6, 6, 0.12, 14, D), box(0, 1.7, 0, 6.75, 0.3, 17.2, 0xb5392c),
    cyl(0, 11, 1, 0.34, 0.2, 18, WOOD), cyl(0, 8, 9.5, 0.26, 0.15, 12, WOOD), cyl(0, 9, -8, 0.24, 0.14, 11, WOOD), cyl(0, 5.6, 15.6, 0.2, 0.1, 7, WOOD, 1.05), ...[[11.2, 1, 10.5, 6.4], [16.6, 1, 5.5, 2.6], [9.6, 9.5, 6.4, 4]].flatMap(([y, z, w, h]) => [cyl(0, y + h / 2, z + 0.3, 0.12, 0.12, w + 0.8, WOOD, 0, 0, Math.PI / 2), box(0, y, z + 0.45, w, h, 0.08, S)]), box(0, 11.2, 1.52, 0.8, 5.4, 0.04, 0xb5392c), box(0, 11.6, 1.52, 5.2, 0.8, 0.04, 0xb5392c), cyl(0, 17.2, 1, 0.75, 0.9, 0.8, H), box(0.9, 20.2, 1, 1.8, 0.7, 0.04, 0xb5392c)]; } },
  /* Things with words on them: text says where the board is. w, h: its size; y: its middle; z: how far its faces stand out. */
  sign: { size: () => 1.9, solid: () => null, text: (o) => ({ lines: o.t.split('/'), w: 3.5, h: 1.75, y: 2.35, z: 0.07, bg: o.bg }), make: (o) => [box(0, 2.35, 0, 3.7, 1.95, 0.1, 0xf0e8d6), ...[-1.5, 1.5].map((x) => box(x, 1.2, 0, 0.14, 2.4, 0.14, WOOD))] },
  ...wallSigns({ box, ball }),
  ...actShapes({ box, cyl, ball, ring, person: folk, statue: person }),
  ...campusShapes({ box, cyl, ball, ring, person: folk }),
  ...loreShapes({ box, cyl, ball, ring, person: folk }),
  ...boardShapes({ box, cyl, ball }),
  ...expoShapes({ box, cyl, ball, ring, person: folk }),
  ...downtownShapes({ box, cyl, ball, person: folk }),
  ...gigShapes({ box, cyl, ball, ring, person: folk }),
  ...luckShapes({ box, cyl, ball, ring, person: folk }), ...rivalShapes({ box, cyl, ball, person: folk }), ...lastcallShapes({ box, cyl, person: folk }), ...rentShapes({ box, cyl, person: folk }), ...mallShapes({ box, cyl, ball, person: folk }), ...dungareesShapes({ box, cyl, person: folk }), ...rebuiltShapes({ box, cyl, ball, person: folk }), ...damShapes({ box, ball }), ...crewShapes({ box, cyl, person: folk }), ...stationShapes({ box, cyl, person: folk }), ...dialShapes({ box, cyl, person: folk }), ...aroundShapes({ box, cyl, ball, person: folk }), ...shiftShapes({ box, cyl, ball, person: folk }), ...bridgeShapes({ box }), ...dockShapes({ box, cyl }), ...rebuildShapes({ box, cyl, person: folk }), ...coachShapes({ box, cyl, person: folk }), ...loadinShapes({ box, cyl, person: folk }), ...clubShapes({ box, cyl, person: folk }), ...bandBoardShapes({ box, cyl }), ...archShapes({ box, cyl, ball, person: folk }), ...seventhShapes({ box, cyl, ball, ring, person: folk }), ...oddShapes({ box, cyl, ball, ring, person: folk }), ...strayShapes({ box, cyl, ball, ring, person: folk }), ...cornerShapes({ box, cyl, ball, ring, person: folk }), ...lawnShapes({ box, cyl, ball, ring, person: folk }), ...walkupShapes({ box, cyl, ball, ring, person: folk }), ...faroutShapes({ box, cyl, ball, ring, person: folk }), ...edgeShapes({ box, cyl, ball, ring, person: folk }), ...nookShapes({ box, cyl, ball, ring, person: folk }), ...junkShapes({ box, cyl, ball, ring, person: folk }),
  ...skyShapes({ box, cyl, ball, ring, person: folk }),
  ...waterShapes({ box, cyl, ball, ring, person: folk }),
  ...parkShapes({ box, cyl, ball, ring }),
  ...sceneShapes({ box, cyl, ball, ring, person: folk }),
  ...townShapes({ box, cyl, ball, ring, person: folk, plinth }),
  banner: { size: () => 4.4, solid: () => null, text: (o) => ({ lines: [o.t], w: 7.4, h: 1.3, y: 5, z: 0.05, bg: isPale(o.c) ? NIGHT : o.c }), make: (o) => [box(0, 5, 0, 7.5, 1.4, 0.06, o.c), ...[-3.9, 3.9].flatMap((x) => [cyl(x, 3, 0, 0.11, 0.08, 6, WHITE), ball(x, 6.1, 0, 0.17, 1, 0xd9b04a)])] },
  stage: { size: () => 5, solid: () => [4, 5], make: (o) => [box(0, 0.55, 0, 8, 1.1, 5.4, DARK), box(0, 3, -2.5, 8, 4.2, 0.12, o.c), box(0, 5.3, 0, 8.6, 0.25, 6, STEEL), ...[-3.9, 3.9].flatMap((x) => [box(x, 3.1, 2.5, 0.22, 4.4, 0.22, STEEL), box(x, 3.1, -2.5, 0.22, 4.4, 0.22, STEEL), box(x * 0.82, 2, 1.7, 1, 1.9, 0.9, 0x1c1c20), cyl(x * 0.82, 1.7, 2.17, 0.32, 0.32, 0.04, 0x6a6a70, Math.PI / 2)]), ...[-2.4, -1.2, 0, 1.2, 2.4].map((x, i) => cyl(x, 5, 2.5, 0.2, 0.14, 0.4, [0xff5a36, 0xffd23f, 0x5dffa0, 0x58c8ff, 0xff6fb5][i], 0.6)),
    ...person(-1.5, 1.1, 0.9, 0x7a4b8f, { arms: [0.5, 1.1] }), ...person(1.4, 1.1, 0.8, 0x3d7a6a, { arms: [1.1, 0.5] }), box(-1.5, 2.15, 1.15, 1.1, 0.3, 0.1, 0xc4532e, 0, 0, 0.35), box(1.4, 2.15, 1.05, 1.2, 0.26, 0.1, 0x2f62b5, 0, 0, -0.35), ...person(0, 1.1, -1.4, 0xb0522f, { arms: [1.2, 1.2] }), cyl(0, 1.75, -0.7, 0.45, 0.45, 0.7, 0xc3202b, Math.PI / 2), cyl(-0.75, 1.9, -0.9, 0.3, 0.3, 0.35, 0xc3202b), cyl(0.8, 2.5, -0.9, 0.36, 0.36, 0.03, 0xe0b84a, 0.2)] },
  tent: { size: () => 2, solid: () => [1.5, 2.4], make: (o) => [...fourLegs(1.35, 1.35, 2.3, 0.05, WHITE), cyl(0, 2.85, 0, 2.15, 0.08, 1.15, o.c), box(0, 0.5, 0.9, 2.4, 1, 0.7, WHITE), box(0, 1.02, 0.9, 2.5, 0.06, 0.8, WOOD), ...[-0.8, -0.2, 0.4, 0.9].map((x, i) => box(x, 1.17 + (i % 2) * 0.05, 0.9, 0.3, 0.25 + (i % 2) * 0.1, 0.25, [0xc4532e, 0x3f7fc4, 0xe0b36a, 0x4f8f5b][(i + o.i) % 4])), ...person(0.3, 0, -0.1, [0x7a4b8f, 0x3d7a6a, 0xb0522f][o.i % 3], {})] },
  crowd: { size: () => 2.6, solid: () => [2.2, 1.9], make: (o) => Array.from({ length: 9 }, (_, i) => { const a = i * 2.4 + o.i, r = 0.65 * Math.sqrt(i) + 0.1, up = (i + o.i) % 3 === 0; return person(Math.cos(a) * r, 0, Math.sin(a) * r, [0x7a4b8f, 0x3d7a6a, 0xb0522f, 0x3f5f9a, 0xc79a3a, 0x8f3a4a, 0x5b6b72][(i * 3 + o.i) % 7], { k: 0.92 + (i % 4) * 0.05, arms: up ? [2.7, 2.6] : [0.2, 0.5] }); }).flat() },
  flags: { size: () => 3.4, solid: () => null, make: (o) => [...[-3, 3].map((x) => cyl(x, 2.4, 0, 0.07, 0.05, 4.8, WHITE)), ...Array.from({ length: 11 }, (_, i) => { const u = i / 5 - 1; return cyl(u * 2.75, 3.95 + u * u * 0.65, 0, 0.03, 0.26, 0.5, [0xd8282f, 0xef8a2c, 0xf2d13a, 0x3f9a51, 0x2f62b5, 0x7b3f98][(i + o.i) % 6]); })] },
  chairs: { size: () => 3, solid: () => null, make: () => Array.from({ length: 8 }, (_, i) => { const x = (i % 4) * 1.3 - 1.95, z = Math.floor(i / 4) * 1.5 - 0.75, c = i % 2 ? 0x4f9a6a : 0xe8e2d0; return [box(x, 0.45, z, 0.6, 0.06, 0.55, c), box(x, 0.85, z - 0.32, 0.6, 0.8, 0.06, c, -0.25), ...[-0.32, 0.32].map((s) => box(x + s, 0.4, z, 0.05, 0.78, 0.6, STEEL))]; }).flat() },
  easels: { size: () => 2.8, solid: () => null, make: () => [-1.8, 0, 1.8].flatMap((x, i) => [box(x - 0.35, 0.9, 0, 0.06, 1.8, 0.06, WOOD, -0.12), box(x + 0.35, 0.9, 0, 0.06, 1.8, 0.06, WOOD, -0.12), box(x, 1.45, 0.08, 1.1, 0.95, 0.05, WHITE, -0.12), box(x - 0.15, 1.5, 0.12, 0.5, 0.5, 0.03, [0xc4532e, 0x2f62b5, 0xe8b23a][i], -0.12), box(x + 0.22, 1.32, 0.12, 0.3, 0.42, 0.03, [0x3d7a6a, 0xd8622b, 0x7b3f98][i], -0.12)]) },
  float: { size: () => 3.6, solid: () => [2.4, 3], make: () => [box(0, 0.75, 0, 2.6, 0.5, 6, 0xf0e6d0), ...[-1.1, 1.1].flatMap((x) => [-2, 2].map((z) => cyl(x, 0.4, z, 0.4, 0.4, 0.3, 0x1c1c20, 0, 0, Math.PI / 2))), box(0, 0.75, 0, 2.7, 0.2, 6.1, 0xd8282f), cyl(0, 1.7, -1.2, 0.95, 0.8, 1.4, 0xffffff), box(0, 2.6, -1.2, 1.7, 0.45, 1.7, 0x2f62b5), ball(0, 1.75, 1.4, 0.75, 1, 0xf2a0b8), box(0, 1.75, 2.1, 0.42, 0.3, 0.25, 0xe8879f), ...[-0.28, 0.28].map((x) => cyl(x, 2.45, 1.4, 0.16, 0.02, 0.35, 0xe8879f))] },
  tubes: { size: () => 2.2, solid: () => [1.4, 1.4], make: () => [box(0, 0.2, 0, 3.6, 0.4, 1.6, WOOD), ...Array.from({ length: 10 }, (_, i) => cyl((i % 5) * 0.65 - 1.3, 0.95, Math.floor(i / 5) * 0.7 - 0.35, 0.2, 0.2, 1.2, [0xb3273a, 0xf0e6d0, 0x27406f][i % 3], 0, 0, ((i % 5) - 2) * -0.08))] },
  wheel: { size: () => 5, solid: () => [2.2, 9], make: () => [ring(0, 11, -0.7, 9, 0.16, WHITE), ring(0, 11, 0.7, 9, 0.16, WHITE), cyl(0, 11, 0, 0.6, 0.6, 2.2, 0xb3273a, Math.PI / 2), ...Array.from({ length: 6 }, (_, i) => box(0, 11, 0, 0.12, 18, 1.5, WHITE, 0, 0, i * Math.PI / 6)), ...Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return box(Math.cos(a) * 9, 11 + Math.sin(a) * 9 - 0.6, 0, 1.2, 1, 1.2, [0xd8282f, 0xf2d13a, 0x3f7fc4, 0x3f9a51][i % 4]); }), ...[-1.3, 1.3].flatMap((z) => [box(-2.4, 5.5, z, 0.35, 12, 0.35, 0xb3273a, 0, 0, -0.42), box(2.4, 5.5, z, 0.35, 12, 0.35, 0xb3273a, 0, 0, 0.42)])] },
  mast: { size: () => 2, solid: () => [1.2, 9], make: (o) => [...[0, 2.094, 4.189].map((a) => cyl(Math.cos(a) * 0.8, o.h / 2, Math.sin(a) * 0.8, 0.13, 0.07, o.h, 0xb8402f)), ...Array.from({ length: Math.floor(o.h / 4) }, (_, i) => box(0, 2 + i * 4, 0, 1.5, 0.18, 1.5, i % 2 ? WHITE : 0xb8402f)), cyl(0, o.h + 2, 0, 0.09, 0.03, 4, WHITE), ball(0, o.h + 4, 0, 0.35, 1, 0xff4a3a)] },
};
