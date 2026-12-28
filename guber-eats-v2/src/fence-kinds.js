/* Fences along the front yards, one 1.8 m panel at a time, so the van takes out a bite and not the whole yard. Where they stand: tools/fences.mjs. share: how many in a deck, by sort of neighborhood. */
import { ball, box, cyl } from './local-shapes.js';

const PANEL = 1.8, WHITE = 0xeeeae0, WOOD = 0x8a6540, IRON = 0x1d1f23, STEEL = 0x9aa3aa, n = (k, f) => Array.from({ length: k }, (_, i) => f((i + 0.5) / k * PANEL - PANEL / 2, i)).flat();
const picket = (c) => [box(0, 0.3, -0.02, PANEL, 0.07, 0.03, c), box(0, 0.72, -0.02, PANEL, 0.07, 0.03, c), ...n(11, (x) => [box(x, 0.48, 0.01, 0.09, 0.92, 0.02, c)]), box(-PANEL / 2, 0.52, 0, 0.1, 1.04, 0.1, c)];
export const FENCE_KINDS = [
  { id: 'fencewhite', share: { old: 1, wood: 5, wire: 1 }, name: 'A white picket fence', line: 'The dream had a gate. It does not now', make: () => picket(WHITE) },
  { id: 'fencewood', share: { old: 1, wood: 4, wire: 2 }, name: 'A picket fence, unpainted', line: 'They were going to stain it this summer. Every summer', make: () => picket(WOOD) },
  { id: 'fenceiron', share: { old: 9, wood: 1, wire: 1 }, name: 'An iron fence', line: 'It outlasted eleven owners and a streetcar', make: () => [box(0, 0.16, 0, PANEL, 0.04, 0.03, IRON), box(0, 0.82, 0, PANEL, 0.04, 0.03, IRON), ...n(12, (x) => [box(x, 0.52, 0, 0.022, 1, 0.022, IRON)]), ...n(4, (x) => [ball(x, 1.05, 0, 0.04, 1.6, IRON)]), box(-PANEL / 2, 0.56, 0, 0.07, 1.12, 0.07, IRON), ball(-PANEL / 2, 1.16, 0, 0.06, 1, IRON)] },
  { id: 'fencechain', share: { old: 0, wood: 2, wire: 9 }, name: 'A chain-link fence', line: 'It rang like a cymbal. Not a good cymbal', make: () => [cyl(0, 1.08, 0, 0.022, 0.022, PANEL, STEEL, 0, 0, Math.PI / 2), cyl(-PANEL / 2, 0.55, 0, 0.032, 0.032, 1.12, STEEL), ...n(9, (x) => [box(x, 0.54, 0, 0.012, 1.44, 0.012, STEEL, 0, 0, 0.78), box(x, 0.54, 0, 0.012, 1.44, 0.012, STEEL, 0, 0, -0.78)]).filter((s) => Math.abs(s[1]) < 0.45)] },
  { id: 'fencehedge', share: { old: 4, wood: 4, wire: 1 }, name: 'A hedge', line: 'Trimmed by somebody with opinions', make: () => [box(0, 0.42, 0, PANEL, 0.8, 0.55, 0x3d5a2e), ...n(4, (x, i) => [ball(x, 0.76 + (i % 2) * 0.05, 0.02, 0.3, 0.6, i % 2 ? 0x466634 : 0x37522a)])] },
  { id: 'fencewire', share: { old: 1, wood: 3, wire: 2 }, name: 'A little garden fence', line: 'It was there to stop rabbits. It never met a van', make: () => n(6, (x) => [box(x - 0.12, 0.16, 0, 0.015, 0.32, 0.015, WHITE), box(x + 0.12, 0.16, 0, 0.015, 0.32, 0.015, WHITE), box(x, 0.33, 0, 0.25, 0.015, 0.015, WHITE)]) },
].map((k) => ({ r: 0.75, span: PANEL / 2, where: {}, ...k }));
export { PANEL };
