/* Which buildings are not shops: churches, schools, halls, courts, museums, and everything on campus away from High Street. Writes src/civic-list.js, building ids. Run after a rebake: node tools/civic.mjs */
import { writeFileSync } from 'node:fs';
import { buildings, city } from '../tests/world.js';
import { NAMES } from '../src/name-list.js';
import { tallestAt } from '../src/finds.js';
const CIVIC = /church|cathedral|temple|synagogue|mosque|chapel|baptist|lutheran|methodist|presbyter|ministr|library|courthouse|court of|school|museum|academy|laborator|\bhall\b|city hall|federal|seminary|hospital|clinic|fire station|firehouse|police|statehouse|state house|elementary|gymnasium|masonic|friary|convent|parish|judicial|justice|jail|convention center|pavilion|cosi\b|center of science/i;
const NOT = /shop|pizza|tavern|music hall|beer hall|food hall|pool hall|brew|grill|cafe|coffee|apartment|loft|bar\b/i;
const HIGH = (z) => 15 + z * 0.16, onCampus = (b) => { const x = (b.x0 + b.x1) / 2, z = (b.z0 + b.z1) / 2; const strip = z > -3800 || z < -4900 ? 95 : 0; /* shops on High, except where the university owns both sides of the walk: Ohio Union to Lane */ return z > -5110 && z < -3110 && x < HIGH(z) - strip; };
const ids = new Set(buildings.filter(onCampus).map((b) => b.id)); const campus = ids.size, hit = [];
for (const [x, z, name] of NAMES) { if (!CIVIC.test(name) || NOT.test(name)) continue; const b = tallestAt(city, x / 10, z / 10); if (b && b.h < 60) { ids.add(b.id); hit.push(name); } }
writeFileSync(new URL('../src/civic-list.js', import.meta.url), `/* Buildings with no shopfront, by id. Made by tools/civic.mjs. */\nexport const CIVIC = new Set(${JSON.stringify([...ids].sort((a, b) => a - b))});\n`);
console.log(`${ids.size} buildings: ${campus} on campus, ${hit.length} by name. ${hit.filter((_, i) => i % 9 === 0).join('; ')}`);
