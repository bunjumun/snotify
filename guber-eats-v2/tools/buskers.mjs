/* Puts the street musicians of buskers.js on corners people walk past, a set for each decade: node tools/buskers.mjs, after the other placers. Writes src/busker-list.js and nothing else. */
import { writeFileSync } from 'node:fs';
import { core } from '../tests/world.js';
import { sidewalkSpot } from './curbside.mjs';
const { PLAYERS, DECADES, fits } = await import('../src/buskers.js'), { VENUES } = await import('../src/venues.js'), { mulberry32 } = await import('../src/util.js');

const SEED = 911, REACH = 30, EACH = 60, APART = 85, rng = mulberry32(SEED), out = [];
const stops = [...core.food.map(([X, Z]) => [X / 10, Z / 10]), ...VENUES.map((v) => [v.x, v.z])], shuffled = (l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i -= 1) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
for (const decade of DECADES) {
  let bag = [], n = 0; for (const [fx, fz] of shuffled(stops)) {
    if (n >= EACH) break; if (out.some((o) => o[4] === decade && Math.hypot(o[1] - fx, o[2] - fz) < APART)) continue; const spot = sidewalkSpot(rng, fx, fz, REACH, out); if (!spot) continue;
    if (!bag.length) bag = shuffled(PLAYERS.map((_, i) => i).filter((i) => fits(PLAYERS[i], decade))); out.push([bag.pop(), ...spot, decade]); n += 1;
  }
}
writeFileSync(new URL('../src/busker-list.js', import.meta.url), `/* Written by tools/buskers.mjs. player, x, z, heading (toward the street), decade */\nexport const BUSKER_LIST = ${JSON.stringify(out).replaceAll('],[', '],\n[')};\n`);
console.log(DECADES.map((d) => `${d}: ${out.filter((o) => o[4] === d).length}`).join(', '));
