// The front door. Fetches any art drawn in the sprite tool (games/sprite-tool), puts its
// colours into the palette, then starts the game in boot.js. The palette has to be right
// before the first mesh is built, which is the only reason this step is separate.
//
// It never holds the game up: no drawings, a slow radio or a broken file all mean the
// built-in art, and a drawing that arrives late is still painted on.
import { art, applyPalette } from './core/Look.js';

art.load().then(() => { applyPalette(); return import('./boot.js'); });
