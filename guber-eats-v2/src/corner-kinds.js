/* The poles at the corners. The street names and the red faces are drawn by corner-signs-view.js. Where they stand: tools/corners.mjs. */
import { box, cyl } from './local-shapes.js';

const STEEL = 0x8f979d;
export const CORNER_KINDS = [
  { id: 'cornersign', r: 0.35, where: {}, name: 'A street sign', line: 'Now nobody knows where they are. Rent is the same', make: () => [cyl(0, 1.45, 0, 0.032, 0.032, 2.9, STEEL), box(0, 2.62, 0, 0.09, 0.05, 0.09, STEEL)] },
  { id: 'stopsign', r: 0.35, where: {}, name: 'A stop sign', line: 'It asked for one thing', make: () => [box(0, 1.2, -0.02, 0.06, 2.4, 0.03, STEEL)] },
];
