/* Puts the witnesses of trails.js on a sidewalk in their neighborhood, each a fair drive from the last: node tools/trails.mjs, after tools/regulars.mjs. Writes src/trail-list.js and nothing else. */
import { writeFileSync } from 'node:fs';
import { core } from '../tests/world.js';
import { sidewalkSpot } from './curbside.mjs';
const { TRAILS } = await import('../src/trails.js'), { BUSKER_LIST } = await import('../src/busker-list.js'), { REGULAR_LIST } = await import('../src/regular-list.js'), { LOCALS } = await import('../src/local-list.js'), { areaOf } = await import('../src/order-words.js'), { mulberry32 } = await import('../src/util.js');

const SEED = 1130, REACH = 60, rng = mulberry32(SEED), out = [], doors = [...core.food.map(([X, Z]) => [X / 10, Z / 10]), ...LOCALS.map((l) => [l[3], l[4]])];
for (const [decade, trail] of Object.entries(TRAILS)) trail.stops.forEach(([area, who], n) => {
  const from = doors.filter(([x, z]) => areaOf(x, z) === area); let spot = null; for (let t = 0; t < 400 && !spot; t += 1) { const [x, z] = from[Math.floor(rng() * from.length)]; spot = sidewalkSpot(rng, x, z, REACH, [...BUSKER_LIST, ...REGULAR_LIST, ...out], (a, b) => areaOf(a, b) === area); }
  if (!spot) throw new Error(`No room for ${who} in ${area}`); out.push([n, ...spot, Number(decade)]);
});
writeFileSync(new URL('../src/trail-list.js', import.meta.url), `/* Written by tools/trails.mjs. stop, x, z, heading (toward the street), decade */\nexport const TRAIL_LIST = ${JSON.stringify(out).replaceAll('],[', '],\n[')};\n`);
console.log(out.length, 'witnesses');
