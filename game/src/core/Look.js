// What the sprite tool may change in the Swimulator, and the one place the game asks for it.
// ArtLoader.js is a copy of games/sprite-tool/src/art.js: change it there, then copy it here.
import { CFG } from '../../config.js';
import { Art } from './ArtLoader.js';

const hex = (n) => `#${n.toString(16).padStart(6, '0')}`;
const BUILT_IN = CFG.palette;
const tint = (id, label, view) => ({ id, label, value: hex(BUILT_IN[id]), view });

export const MANIFEST = {
  game: 'swimulator', title: 'Swimulator',
  slots: [
    { id: 'suit', label: "Divers' suits", w: 256, h: 256, back: hex(BUILT_IN.suitLight), view: 'diver', use: 'The cloth on all four divers. It repeats twice round each body, so small bold shapes read best.' },
    { id: 'hull', label: 'Starship hull', w: 512, h: 512, back: hex(BUILT_IN.wreckDazzleLight), view: 'wreck', use: 'The skin of the sunken Starship Enias. It repeats 3 times across and 5 times along.' },
  ],
  // Named after the entries in config.js's palette, which is where they end up.
  colours: [
    tint('kelpieBody', 'Kelpie, back', 'kelpie'), tint('kelpieBelly', 'Kelpie, belly', 'kelpie'), tint('kelpieFin', 'Kelpie, fins', 'kelpie'),
    tint('kelpieMane', 'Kelpie, mane', 'kelpie'), tint('kelpieBarbel', 'Kelpie, whiskers', 'kelpie'), tint('kelpieEye', 'Kelpie, eyes', 'kelpie'),
    tint('brass', 'Brass helmets and jar lids', 'diver'), tint('wreckWood', 'Wreck timbers', 'wreck'),
  ],
};

export const art = new Art(MANIFEST, './art/swimulator/', { keepOriginals: !!globalThis.SPRITE_TOOL });

/** Put the user's colours where every part of the game already looks for them. */
export function applyPalette() {
  CFG.palette = { ...BUILT_IN, ...Object.fromEntries(MANIFEST.colours.map(({ id }) => [id, parseInt(art.colour(id).slice(1), 16)])) };
}
