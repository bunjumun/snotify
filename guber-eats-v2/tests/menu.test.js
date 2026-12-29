import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('choosing a place never starts the game: only Start and Demo do', () => { const p = read('src/picker.js'); assert.ok(!/onPick|begin\(/.test(p)); const page = read('index.html'), main = read('src/main.js'); for (const id of ['startRun', 'demo', 'bonus', 'continueRun']) { assert.ok(page.includes(`id="${id}"`), id); assert.ok(main.includes(`$('${id}').addEventListener('click'`), id); } });
test('the script carries a version, so an old copy is never paired with a new page', () => { assert.match(read('index.html'), /src="src\/main\.js\?v=\d+"/); });
