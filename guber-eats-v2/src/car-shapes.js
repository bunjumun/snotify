/* What is parked at the curb, by decade: four slots, each with one shape a decade. Side views in metres, [ahead, up], the back bumper always at -back so the plates and stickers of bumpers.js fit. No rendering. */
const A = 2.3, B = 2.375;
const low = (back, front, belt, hood, nose = 0.36) => [[-back, 0.42], [-back, belt - 0.1], [-back + 0.12, belt], [hood, belt], [front - 0.12, belt - 0.14], [front, belt - 0.34], [front, nose], [-back + 0.1, 0.32]];
const cabin = (z0, z1, z2, z3, belt, roof) => ({ glass: [[z0, belt - 0.02], [z1, roof - 0.05], [z2, roof - 0.05], [z3, belt - 0.02]], top: [[z1, roof], [z2, roof], [z2 - 0.06, roof - 0.08], [z1 - 0.04, roof - 0.08]] });
const car = (back, front, belt, roof, [z0, z1, z2, z3], more = {}) => ({ back, front, belt, body: low(back, front, belt, z3 + 0.05), ...cabin(z0, z1, z2, z3, belt, roof), axles: [-back + 0.85, front - 0.9], r: 0.33, w: 1.78, ...more });
const pickup = (belt, roof, r, w) => car(B, B, belt, roof, [-0.62, -0.5, 0.5, 1.05], { r, w, bed: [-B + 0.12, -0.75] });
/** null: the shape props.js has always had. */
export const PARKED = {
  sedan: { 1990: car(A, A, 0.94, 1.42, [-1.6, -1.18, 0.42, 1]), 2000: null, 2010: null, 2020: car(A, A, 1, 1.56, [-2, -1.25, 0.4, 1.35], { r: 0.36 }) },
  small: { 1990: car(A, 1.35, 0.9, 1.4, [-2.16, -1.75, -0.35, 0.3]), 2000: car(A, 1.6, 0.98, 1.5, [-2.14, -1.6, -0.3, 0.75]), 2010: car(A, 1.45, 1, 1.56, [-2.12, -1.8, -0.35, 0.6]), 2020: { back: A, front: A, belt: 1, body: [[-A, 0.42], [-A, 1.16], [-0.1, 1.86], [A, 0.9], [A, 0.4], [-A + 0.1, 0.36]], glass: [[-1.1, 1.38], [-0.1, 1.72], [1.05, 1.28], [0.9, 1.18]], top: null, axles: [-1.4, 1.4], r: 0.4, w: 1.86, pane: 0.05 } },
  suv: { 1990: car(B, B, 0.95, 1.44, [-2.24, -2.05, 0.45, 1.05]), 2000: car(B, B, 1.06, 1.76, [-2.26, -2.08, 0.5, 1.6]), 2010: null, 2020: car(B, B, 1.16, 1.88, [-2.22, -2.05, 0.55, 1.15], { r: 0.4, w: 1.92 }) },
  truck: { 1990: pickup(0.98, 1.56, 0.34, 1.74), 2000: pickup(1.04, 1.68, 0.36, 1.82), 2010: pickup(1.12, 1.8, 0.4, 1.9), 2020: pickup(1.24, 1.98, 0.44, 1.98) },
};
export const LONG = new Set(['suv', 'truck']);
/** Which shape is parked here. Follows from the place, so nothing else in the city moves. */
export function slotFor(isLong, x, z) { const r = Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1; return isLong ? (r < 0.34 ? 'truck' : 'suv') : r < 0.36 ? 'small' : 'sedan'; }
