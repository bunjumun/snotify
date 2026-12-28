/* Stands a signal control box a few steps from each traffic light: node tools/artboxes.mjs   (last, after alleys.mjs). Writes src/artbox-list.js and nothing else. */
import { writeFileSync } from 'node:fs';
import { city, overDrop } from '../tests/world.js';
import { LOCALS } from '../src/local-list.js';
import { STREET } from '../src/street-list.js';
import { StreetProps, unpack } from '../src/street-props.js';

const APART = 45, ROOM = 0.75, stood = [...new StreetProps().items.map((t) => [t.x, t.z, 0.6]), ...LOCALS.map((l) => [l[3], l[4], 2.2])], out = [];
const free = (x, z) => !city.onStreet(x, z, ROOM + 0.1) && !city.pointInBuilding(x, z, 1, ROOM) && !overDrop(x, z) && !city.freeway?.at(x, z) && !city.freeway?.ramp(x, z) && !stood.some(([a, b, r]) => Math.abs(a - x) < 4 && Math.hypot(a - x, b - z) < r + ROOM);
for (const s of unpack(STREET.signal)) {
  if (out.some((o) => Math.hypot(o[0] - s.x, o[1] - s.z) < APART)) continue; let done = false;
  for (let r = 2; r < 9 && !done; r += 0.7) for (let k = 0; k < 14 && !done; k += 1) { const a = k / 14 * 6.2832 + s.x, x = s.x + Math.cos(a) * r, z = s.z + Math.sin(a) * r; if (!free(x, z)) continue; const w = city.street(x, z); if (!w || w.d > 12) continue; out.push([x, z, Math.atan2(w.x - x, w.z - z)]); done = true; }
}
out.sort((a, b) => a[1] - b[1]); const bytes = Buffer.alloc(out.length * 5); out.forEach(([x, z, h], i) => { bytes.writeInt16LE(Math.round(x * 4), i * 5); bytes.writeInt16LE(Math.round(z * 4), i * 5 + 2); bytes.writeUInt8(Math.round(h / 6.283185 * 256 + 512) % 256, i * 5 + 4); });
writeFileSync(new URL('../src/artbox-list.js', import.meta.url), `/* Written by tools/artboxes.mjs. Five bytes each: x, z (quarter metres, 16 bit), heading. */\nexport const ARTBOXES = '${bytes.toString('base64')}';\n`); console.log(out.length, 'boxes');
