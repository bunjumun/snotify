// The shared art loader. A game paints its own art first and hands it here; anything the user has
// drawn in the sprite tool goes on top. No dependencies, so any game can use it.
// Rule: whatever goes wrong with an override, the game keeps the art it was built with.
//
//   const art = new Art(MANIFEST, '../art/kelpie/');
//   art.skin('coat', canvas, () => { texture.needsUpdate = true; });   // canvas already painted
//   art.colour('leaf')                                                // '#rrggbb'
//   art.load().then(startGame);                                       // never rejects
//
// Copies: esp music v1/game/src/core/ArtLoader.js is this file, byte for byte (test/copies.test.mjs checks).
export const ART_LIST = 'art.json';
const HEX = /^#[0-9a-f]{6}$/i, FILE = /^[a-z0-9][a-z0-9-]*\.png$/i;

/** art.json -> { slots, colours }, keeping only entries this game knows and that make sense. Throws when it is not an art list. */
export function parseArt(data, manifest) {
  if (!data || typeof data !== 'object' || Array.isArray(data) || typeof (data.slots ?? {}) !== 'object' || typeof (data.colours ?? {}) !== 'object') throw new SyntaxError('not an art list');
  const slots = {}, colours = {}, given = data.slots || {}, tints = data.colours || {};
  for (const { id } of manifest.slots) { const s = given[id]; if (s && typeof s.file === 'string' && FILE.test(s.file)) slots[id] = { file: s.file, rev: String(s.rev ?? '').slice(0, 40), on: s.on !== false }; }
  for (const { id } of manifest.colours) if (typeof tints[id] === 'string' && HEX.test(tints[id])) colours[id] = tints[id].toLowerCase();
  return { slots, colours };
}

/** The saved list, or null when nothing has ever been saved. Anything else that goes wrong throws. */
export async function fetchArt(base, manifest, get = (...a) => fetch(...a)) {
  const r = await get(`${base}${ART_LIST}?t=${Date.now()}`, { cache: 'no-store' });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return parseArt(await r.json(), manifest);
}
/** A drawing's address changes with every save, so the radio's one-hour cache never shows an old one. */
export const artUrl = (base, slot) => `${base}${slot.file}?r=${encodeURIComponent(slot.rev)}`;

export function loadPicture(url) {
  return new Promise((ok, no) => { const i = new Image(); i.onload = () => (i.naturalWidth ? ok(i) : no(new Error('empty picture'))); i.onerror = () => no(new Error('picture did not load')); i.src = url; });
}

export class Art {
  /** keepOriginals: the sprite tool asks for a copy of each slot's built-in art. Games leave it off. */
  constructor(manifest, base, { keepOriginals = false } = {}) {
    this.manifest = manifest; this.base = base;
    this.slots = new Map(manifest.slots.map((s) => [s.id, s])); this.defaults = new Map(manifest.colours.map((c) => [c.id, c.value]));
    this.pictures = new Map(); this.colours = new Map(); this.worn = new Map(); this.originals = keepOriginals ? new Map() : null;
  }
  has(id) { return this.pictures.has(id); }
  colour(id) { const v = this.colours.get(id) ?? this.defaults.get(id); if (!v) throw new Error(`art: no colour called "${id}" in the manifest`); return v; }

  /** Register a canvas the game has just painted. `changed` runs whenever it is painted over. */
  skin(id, canvas, changed = () => {}) {
    if (!this.slots.has(id)) throw new Error(`art: no slot called "${id}" in the manifest`);
    if (this.originals && !this.originals.has(id)) this.originals.set(id, copyOf(canvas));
    this.worn.set(id, [...(this.worn.get(id) || []), { canvas, changed }]);
    if (this.has(id)) this.paint(id, canvas, changed);
    return canvas;
  }
  paint(id, canvas, changed) {
    try {
      const g = canvas.getContext('2d'), { width: W, height: H } = canvas, { back } = this.slots.get(id); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      if (back) { g.fillStyle = back; g.fillRect(0, 0, W, H); } else g.clearRect(0, 0, W, H);
      g.drawImage(this.pictures.get(id), 0, 0, W, H); g.restore(); changed();
    } catch (e) { console.warn(`art: "${id}" could not be painted`, e); }
  }
  /** Wear a picture (image or canvas) from now on. */
  put(id, picture) { if (!this.slots.has(id)) return; this.pictures.set(id, picture); for (const w of this.worn.get(id) || []) this.paint(id, w.canvas, w.changed); }
  /** Tool only: back to the built-in art. */
  drop(id) { const o = this.originals?.get(id); if (o) this.put(id, o); this.pictures.delete(id); }
  tint(id, hex) { if (hex) this.colours.set(id, hex); else this.colours.delete(id); }

  /**
   * Fetch the user's art. Resolves when everything is on, or after `patience` ms; a drawing that turns
   * up later is still painted on. Never rejects. Says what happened: list is 'none', 'read' or 'failed'.
   */
  async load({ patience = 1500, get, picture = loadPicture } = {}) {
    const report = { list: 'waiting', worn: [], failed: [] };
    const all = (async () => {
      const list = await fetchArt(this.base, this.manifest, get); if (!list) { report.list = 'none'; return; }
      for (const [id, hex] of Object.entries(list.colours)) this.tint(id, hex);
      report.list = 'read';
      await Promise.all(Object.entries(list.slots).filter(([, s]) => s.on).map(async ([id, s]) => {
        try { this.put(id, await picture(artUrl(this.base, s))); report.worn.push(id); } catch (e) { report.failed.push(id); console.warn(`art: "${id}" not loaded, using the built-in art`, e); }
      }));
    })().catch((e) => { report.list = 'failed'; console.warn('art: could not read the art list, using the built-in art', e); });
    let timer; await Promise.race([all, new Promise((ok) => { timer = setTimeout(ok, patience); })]); clearTimeout(timer);
    return report;
  }
}

function copyOf(canvas) { const c = document.createElement('canvas'); c.width = canvas.width; c.height = canvas.height; c.getContext('2d').drawImage(canvas, 0, 0); return c; }
