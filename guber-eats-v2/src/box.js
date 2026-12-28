/* The Lakehorse Radio box, when the game is played off it: runs saved on its SD card, so any phone or computer on its network can pick them up, and
   points for the ship's encrypted drive (Drive B on the box's desktop). Uses only what the box already offers; anywhere else all of it stays quiet. No rendering. */
import { ERAS } from './eras.js';
import { unpack } from './save.js';

/** Only the box serves this game from under /game/. ?box pretends, for testing. */
export const ON_BOX = typeof location !== 'undefined' && (location.pathname.startsWith('/game/') || new URLSearchParams(location.search).has('box'));

/** The box counts levels 0 to 31. Guber Eats v1 has 0 to 5, the Swimulator 16; this game's decades take 20 to 23 and June 2020 takes 24. */
const FIRST_LEVEL = 20;
export const MARCH_LEVEL = FIRST_LEVEL + ERAS.length, ATTEMPT_SECONDS = 10;
export const levelOf = (era) => FIRST_LEVEL + ERAS.indexOf(era);
/** Same weight as the other games: the box gives 100 points for a clear, 5 for an attempt, a tenth of that when the demo drives. */
export const eventUrl = (id, result, demo) => `/api/alignment/event?source=level&id=${id}&result=${result}${demo ? '&demo=1' : ''}`;
/** Tells the box. Resolves to the points it gave; a box that does not answer never touches the game. */
export async function report(id, result, demo, fetchFn = fetch) {
  if (!ON_BOX) return 0; try { const r = await fetchFn(eventUrl(id, result, demo), { method: 'POST', keepalive: true }); return r.ok ? Number((await r.json()).added) || 0 : 0; } catch (e) { console.warn('The box did not take the points', e); return 0; }
}
/** The same while the page is closing. */
export function reportLeaving(id, result, demo) { if (ON_BOX) navigator.sendBeacon?.(eventUrl(id, result, demo)); }

export const SLOTS = [1, 2, 3, 4], NAME_LENGTH = 16;
const FOLDER = 'guber-eats-v2/saves', tidy = (name) => String(name ?? '').replace(/\s+/g, ' ').trim().slice(0, NAME_LENGTH);

/** Four shared slots, a small file each. Everyone on the box's network sees the same ones. */
export class BoxSaves {
  constructor(buildings, fetchFn = (...a) => fetch(...a)) { this.buildings = buildings; this.fetchFn = fetchFn; }
  /** {slot, name, run}, run is null when the slot is empty. Throws when the box does not answer. */
  async read(slot) {
    const r = await this.fetchFn(`/game/${FOLDER}/${slot}.json`, { cache: 'no-store' }); if (r.status === 404) return { slot, name: '', run: null }; if (!r.ok) throw new Error(`the box answered ${r.status}`);
    let s = null; try { s = JSON.parse(await r.text()); } catch { /* damaged: as good as empty */ } return { slot, name: tidy(s?.name) || 'Someone', run: unpack(JSON.stringify(s?.run ?? null), this.buildings) };
  }
  /** One after the other: the box is small. */
  async list() { const out = []; for (const s of SLOTS) out.push(await this.read(s)); return out; }
  /** Written, then read back: only what is really on the card counts as saved. */
  async write(slot, name, run) {
    const text = JSON.stringify({ name: tidy(name) || 'Someone', run }), r = await this.fetchFn(`/api/sd/game-upload?path=${encodeURIComponent(`${FOLDER}/${slot}.json`)}`, { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: text });
    if (!r.ok) { let why = `the box answered ${r.status}`; try { why = (await r.json()).error || why; } catch { /* no reason given */ } throw new Error(why); }
    const back = await this.read(slot); if (JSON.stringify(back.run) !== JSON.stringify(unpack(JSON.stringify(run), this.buildings))) throw new Error('the box did not keep it'); return back;
  }
}
