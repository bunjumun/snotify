export const DRIVE = { steer: 1.1, grip: 14, wall: 1.08, align: 1.8, speed: 0.96 }; // v1's Middle Class handling
export const Config = {
  car: { radius: 1.45, accel: 30, brake: 46, drag: 0.32, maxSpeed: 40, boostMax: 62, reverseMax: 12, steer: 2.5, gripDrift: 1.05, gravity: 24, boostImpulse: 16, boostTime: 0.9, boostCd: 2.2 },
  drive: { lowSteer: 0.4, alignWindow: 0.45, alignMinSpeed: 6 },
  cam: { dist: 10.5, height: 3.9, fov: 58, lag: 9 },
  // Broad Street, east of the river, looking west over the Scioto into the sun.
  start: { x: -250, z: 38, heading: -Math.PI / 2 },
  traffic: { count: 110, far: 430, gone: 480, hidden: 330, clear: 28 }, // metres from the camera
  // base, fastBonus, hold, stunts and combo are v1's; distances and pace are set for the real map
  order: { radius: 9, stopSpeed: 10, hold: 0.35, board: 4, boardRange: 700, maxWalk: 60, minDrop: 280, maxDrop: 900, pace: 11.5, slack: 16, minTime: 30, base: 14, perMetre: 0.06, fastBonus: 0.6, spill: 0.25, nearMiss: 2, drift: 5, driftTime: 0.4, comboWindow: 4.5, maxCombo: 30 },
  // blockPay: Guber Eats' cash bonus for a finished block, per building replaced on it
  // rent per delivery for each replaced building; tip share and open orders for each finished block (the user's go-ahead, 2026-12-24)
  gentrify: { rentStep: 5, tipStep: 0.25, orderStep: 1, blockPay: 25, minBlock: 3, hitSpeed: 3, slender: 3, minHeight: 26, maxHeight: 84 },
  doink: { time: 14, taper: 3, radius: 5.5, relight: 45, height: 15, minApart: 280, setback: 15, nag: 4 },
  baggie: { needed: 8, deck: [1, 1, 1, 2, 2, 4], radius: 3.2, respawn: 60, apart: 130 }, // worths in eighths, as in v1
  era: { quota: 6 }, // deliveries per decade, as in v1
  file: { needed: 4, deck: [1, 1, 2], radius: 3.4, respawn: 90, apart: 330 }, // folders, worths in quarters of a Bernstain file, as in v1
  // near/far: where trucks appear; caught = a truck within `reach` while the van gets no further than `spot` metres for `hold` seconds, however hard it is shoved
  hunt: { trucks: 4, near: 130, far: 280, lost: 420, top: 30, daze: 0.7, reach: 9, spot: 10, hold: 4, whistle: 9 },
  curb: 0.14, waterY: -7, trenchY: -6, deck: 1.1,
  view: 2600, treeNear: 260, treeFar: 1300, propFar: 420,
  shadow: { size: 4096, extent: 170, depth: 900 },
  sun: [-0.93, 0.165, 0.33],
};
/** Quality steps, best first: the game drops one when frames stay slow. */
export const QUALITY = [
  { pixelRatio: 1.5, shadow: 4096, reflection: 0.5, post: true },
  { pixelRatio: 1, shadow: 2048, reflection: 0.35, post: true },
  { pixelRatio: 0.8, shadow: 1024, reflection: 0.25, post: true },
  { pixelRatio: 0.7, shadow: 0, reflection: 0, post: false },
];
export const AREAS = [ // first match wins; metres from Broad and High (x east, z south)
  { name: 'German Village', test: (x, z) => z > 1050 && x > 150 },
  { name: 'Brewery District', test: (x, z) => z > 1050 && x > -500 },
  { name: 'Franklinton', test: (x) => x < -620 },
  { name: 'Short North', test: (x, z) => z < -980 && Math.abs(x + 130) < 190 },
  { name: 'Victorian Village', test: (x, z) => z < -980 && x < 0 },
  { name: 'Italian Village', test: (x, z) => z < -980 },
  { name: 'Arena District', test: (x, z) => z < -420 && x < -80 },
  { name: 'Scioto Mile', test: (x) => x < -270 },
  { name: 'Downtown', test: () => true },
];
