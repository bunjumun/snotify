/* Puts the regulars of regulars.js on a sidewalk in the neighborhood each decade finds them in: node tools/regulars.mjs, after tools/buskers.mjs. Writes src/regular-list.js and nothing else. */
import { writeFileSync } from 'node:fs';
import { core } from '../tests/world.js';
import { sidewalkSpot } from './curbside.mjs';
const { REGULARS, DECADES } = await import('../src/regulars.js'), { BUSKER_LIST } = await import('../src/busker-list.js'), { areaOf } = await import('../src/order-words.js'), { LOCALS } = await import('../src/local-list.js'), { mulberry32 } = await import('../src/util.js');

const SEED = 1994, REACH = 60, APART = 120, rng = mulberry32(SEED), out = [], from = [...core.food.map(([X, Z]) => [X / 10, Z / 10]), ...LOCALS.map((l) => [l[3], l[4]])];
/** Somebody who stays put (the same area every decade) keeps the same spot if it is still free. */
REGULARS.forEach((r, i) => DECADES.forEach((decade, n) => {
  const area = r.seen[n][0], doors = from.filter(([x, z]) => areaOf(x, z) === area); if (!doors.length) throw new Error(`No doors in ${area}`); let spot = null;
  const before = r.seen.slice(0, n).findIndex(([a]) => a === area); if (before >= 0) { const o = out.find((q) => q[0] === i && q[4] === DECADES[before]); out.push([i, o[1], o[2], o[3], decade]); return; }
  for (let t = 0; t < 400 && !spot; t += 1) { const [x, z] = doors[Math.floor(rng() * doors.length)]; if (out.some((o) => Math.hypot(o[1] - x, o[2] - z) < APART)) continue; spot = sidewalkSpot(rng, x, z, REACH, [...BUSKER_LIST, ...out], (a, b) => areaOf(a, b) === area); }
  if (!spot) throw new Error(`No room for ${r.name} in ${area}`); out.push([i, ...spot, decade]);
}));
writeFileSync(new URL('../src/regular-list.js', import.meta.url), `/* Written by tools/regulars.mjs. person, x, z, heading (toward the street), decade */\nexport const REGULAR_LIST = ${JSON.stringify(out).replaceAll('],[', '],\n[')};\n`);
console.log(out.length, 'meetings');
