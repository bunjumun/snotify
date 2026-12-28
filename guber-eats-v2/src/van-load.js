/* What piles up on the van as the run goes on: things tied to the roof and stickers on the back doors. need: how much of a life it takes. No rendering.
   A life is every delivery made this run and one more for every FINDS places found, so a save brings the load back by itself. */
import { ball, box, cyl, ring } from './local-shapes.js';

const DARK = 0x2b2d31, STEEL = 0xb4bcc4, WOOD = 0x8a6540, WHITE = 0xf0e8d6, RED = 0xc4333b, BLUE = 0x2f62b5, GOLD = 0xe8b23a, GREEN = 0x3f7a4a, ORANGE = 0xe8742a, PINK = 0xe86fa8, HALF = Math.PI / 2, FINDS = 4;
/** y is counted from the rack for roof things and from the ground for tail things; z from the middle of the van for roof, from the back bumper for tail. */
export const LOAD = [
  { need: 2, name: 'a traffic cone', on: 'roof', make: () => [box(0.55, 0.02, 0.35, 0.36, 0.04, 0.36, ORANGE), cyl(0.55, 0.34, 0.35, 0.14, 0.03, 0.6, ORANGE), cyl(0.55, 0.4, 0.35, 0.115, 0.08, 0.13, WHITE)] },
  { need: 5, name: 'a guitar case', on: 'roof', make: () => [box(-0.5, 0.1, -0.05, 0.42, 0.16, 0.6, DARK), box(-0.5, 0.1, 0.45, 0.16, 0.14, 0.6, DARK), box(-0.5, 0.19, -0.05, 0.12, 0.01, 0.12, RED), box(-0.5, 0.19, 0.4, 0.13, 0.01, 0.1, GOLD)] },
  { need: 8, name: 'cans on a string', on: 'tail', make: () => [[-0.5, 0.35, STEEL], [-0.3, 0.6, RED], [-0.62, 0.8, GREEN]].flatMap(([x, z, c]) => [cyl(x, 0.07, -z, 0.05, 0.05, 0.13, c, 0, 0, HALF), box((x - 0.45) / 2, 0.22, -z / 2, 0.012, 0.012, Math.hypot(z, 0.32), WHITE, -0.55, 0.1)]) },
  { need: 11, name: 'a milk crate of cables', on: 'roof', make: () => [box(0.05, 0.15, 0.1, 0.36, 0.28, 0.36, BLUE), ring(0.05, 0.31, 0.1, 0.12, 0.03, ORANGE, HALF), ring(0.08, 0.35, 0.08, 0.1, 0.03, DARK, HALF)] },
  { need: 14, name: 'a mop, for reasons', on: 'tail', make: () => [cyl(0.93, 1.25, -0.06, 0.02, 0.02, 1.6, WOOD), ball(0.93, 2.1, -0.06, 0.13, 1.3, WHITE)] },
  { need: 17, name: 'a flamingo', on: 'roof', make: () => [ball(-0.05, 0.62, -0.32, 0.17, 0.8, PINK), box(-0.05, 0.85, -0.17, 0.05, 0.42, 0.05, PINK, 0.25), ball(-0.05, 1.05, -0.12, 0.07, 1, PINK), box(-0.05, 1.03, -0.03, 0.03, 0.03, 0.1, DARK), cyl(-0.05, 0.28, -0.32, 0.015, 0.015, 0.5, STEEL)] },
  { need: 21, name: 'a floor tom', on: 'roof', make: () => [cyl(0.52, 0.25, -0.1, 0.24, 0.24, 0.42, RED), cyl(0.52, 0.47, -0.1, 0.25, 0.25, 0.03, WHITE), ring(0.52, 0.47, -0.1, 0.25, 0.02, STEEL, HALF)] },
  { need: 25, name: 'lights off somebody\'s porch', on: 'roof', make: () => Array.from({ length: 14 }, (_, i) => ball(i % 2 ? 0.88 : -0.88, 0.02 + (i % 4 === 0 ? 0.04 : 0), 0.6 - Math.floor(i / 2) * 0.36, 0.05, 1, [0xffe08a, 0xff8a5c, 0x8fe0ff, 0xff9ad0][i % 4])) },
  { need: 29, name: 'a lawn chair', on: 'roof', make: () => [box(-0.5, 0.5, 0.15, 0.5, 0.04, 0.45, GREEN), box(-0.5, 0.78, -0.1, 0.5, 0.55, 0.04, GREEN, -0.25), ...[-0.72, -0.28].flatMap((x) => [box(x, 0.34, 0.32, 0.03, 0.34, 0.03, STEEL), box(x, 0.34, -0.05, 0.03, 0.34, 0.03, STEEL)])] },
  { need: 34, name: 'a trophy from nobody', on: 'roof', make: () => [box(0.05, 0.34, 0.42, 0.18, 0.08, 0.18, DARK), cyl(0.05, 0.45, 0.42, 0.03, 0.05, 0.16, GOLD), cyl(0.05, 0.62, 0.42, 0.14, 0.06, 0.22, GOLD), ...[-0.13, 0.23].map((x) => ring(x, 0.62, 0.42, 0.06, 0.015, GOLD))] },
  { need: 40, name: 'a pickle, inflatable', on: 'roof', make: () => [cyl(0.5, 0.95, -0.1, 0.17, 0.17, 0.75, GREEN), ball(0.5, 1.33, -0.1, 0.17, 1, GREEN), ...[0.7, 0.9, 1.1].map((y, i) => ball(0.5 + (i - 1) * 0.12, y, 0.05, 0.03, 1, 0x9ad06a))] },
];
/** Stickers for the back doors: words, need. */
export const STICKERS = [['LOUD PIPES/SAVE NOTHING', 1], ['MY OTHER VAN/IS ALSO THIS VAN', 3], ['HONK IF YOU/OWE ME $50', 6], ['ASK ME ABOUT/MY DEMO', 9], ['I BRAKE FOR/LOAD-IN', 12], ['614/AREA CODE', 15], ['MY DRUMMER IS/AN HONOR STUDENT', 19], ['KEEP COLUMBUS/AFFORDABLE HA', 23], ['EVERY BAND IS/A LOCAL BAND', 27], ['STILL HERE', 31], ['TIPS ARE/NOT RENT', 36], ['DOINK', 42]];
export const lifeOf = (run, quota, finds) => run.index * quota + run.done + (run.finished ? quota : 0) + Math.floor(finds / FINDS);
export const carried = (life) => ({ load: LOAD.filter((l) => l.need <= life), stickers: STICKERS.filter(([, need]) => need <= life).map(([t]) => t) });
